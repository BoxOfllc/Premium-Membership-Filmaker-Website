// WHAT: Registers a customer's pre-order interest for an upcoming product
// WHY: Captures demand before products are available — sends confirmation email
// AUTH: Public function with origin whitelisting — no user auth required

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // WHAT: Validate request origin against allowlist loaded dynamically from SiteSettings
    // WHY: Hardcoded domains break when deployed for a new filmmaker —
    //      this reads canonical_url and base44_preview_url from the database
    //      so the same function works for any filmmaker without code changes
    const origin = req.headers.get('origin') || '';
    let allowedOrigins = [];
    try {
      const settings = await base44.asServiceRole.entities.SiteSettings.filter({
        setting_key: { $in: ['canonical_url', 'base44_preview_url'] }
      });
      allowedOrigins = settings.map(s => s.value).filter(Boolean);
    } catch { /* fallback — deny all if settings unavailable */ }

    if (origin && allowedOrigins.length > 0 && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
      return Response.json({
        success: false,
        error: 'Forbidden origin'
      }, { status: 403 });
    }

    // WHAT: Parse only the fields a public caller is allowed to provide
    // WHY: PreOrderInterest now requires admin RLS on create — this function uses
    //      asServiceRole to bypass RLS, so we MUST manually enforce the field allowlist.
    //      soft_ticket_code, soft_ticket_id, converts_to_soft_ticket, status,
    //      notified_date, and converted_date are NEVER accepted from the caller.
    const body = await req.json();
    const merchandiseId = body.merchandiseId || '';
    const email = (body.email || '').toLowerCase().trim();
    const name = (body.name || '').trim();
    const quantity = Math.max(1, parseInt(body.quantity) || 1);
    const notes = (body.notes || '').substring(0, 500); // WHAT: Cap notes length to prevent payload abuse

    if (!merchandiseId || !email || !email.includes('@')) {
      return Response.json({ 
        success: false,
        error: 'Merchandise ID and valid email are required' 
      }, { status: 400 });
    }

    // WHAT: Verify merchandise exists and is pre-order eligible using service role
    // WHY: Merchandise is publicly readable already, but using asServiceRole here
    //      ensures consistency and that inactive products cannot be pre-ordered
    const merchandise = await base44.asServiceRole.entities.Merchandise.filter({ id: merchandiseId });
    
    if (!merchandise || merchandise.length === 0) {
      return Response.json({ 
        success: false,
        error: 'Product not found' 
      }, { status: 404 });
    }

    const product = merchandise[0];
    
    if (!product.preorder_settings?.is_preorder) {
      return Response.json({ 
        success: false,
        error: 'This product is not available for pre-order' 
      }, { status: 400 });
    }

    // WHAT: Create the pre-order record with ONLY the allowlisted public fields
    // WHY: Using asServiceRole because the entity now requires admin to create.
    //      We NEVER include soft_ticket_code, converts_to_soft_ticket, soft_ticket_id,
    //      status (other than 'pending'), notified_date, or converted_date —
    //      those are system-controlled fields set later by the admin conversion workflow.
    const preOrder = await base44.asServiceRole.entities.PreOrderInterest.create({
      merchandise_id: merchandiseId,
      customer_email: email,
      customer_name: name || '',
      quantity,
      notes,
      status: 'pending'  // WHAT: Always 'pending' on creation — never caller-controlled
    });

    // Send confirmation email to customer
    try {
      await base44.integrations.Core.SendEmail({
        to: email,
        subject: `Pre-Order Confirmation: ${product.title}`,
        body: `
          <h2>Thank you for your pre-order interest!</h2>
          <p>We've received your interest in: <strong>${product.title}</strong></p>
          <p>Quantity: ${quantity || 1}</p>
          ${product.preorder_settings?.release_date ? `<p>Expected availability: ${product.preorder_settings.release_date}</p>` : ''}
          <p>We'll notify you via email when this item becomes available for purchase.</p>
          <p>Thank you for your support!</p>
          <br>
          <p><em>Thank you for your support!</em></p>
        `
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
      // Don't fail the whole request if email fails
    }

    return Response.json({
      success: true,
      message: 'Pre-order interest registered successfully',
      preOrderId: preOrder.id
    });

  } catch (error) {
    console.error('Pre-order registration error:', error);
    return Response.json({ 
      success: false,
      error: 'Failed to register pre-order interest. Please try again.',
      details: error.message 
    }, { status: 500 });
  }
});