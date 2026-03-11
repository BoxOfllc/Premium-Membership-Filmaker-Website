// WHAT: Registers a customer's pre-order interest for an upcoming product
// WHY: Captures demand before products are available — sends confirmation email
// AUTH: Public function with origin whitelisting — no user auth required

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // WHAT: Validate request origin against allowlist
    // WHY: Prevents abuse — only our production site and Base44 preview can call this
    const origin = req.headers.get('origin');
    const allowedOrigins = [
      'https://www.seedofdoubtmovie.com',
      'https://seedofdoubtmovie.com',
      'https://preview--seed-of-doubt.base44.app'
    ];
    if (origin && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
      return Response.json({ 
        success: false,
        error: 'Forbidden origin' 
      }, { status: 403 });
    }

    const { merchandiseId, email, name, quantity, notes } = await req.json();

    if (!merchandiseId || !email) {
      return Response.json({ 
        success: false,
        error: 'Merchandise ID and email are required' 
      }, { status: 400 });
    }

    // Verify merchandise exists and is set for pre-order
    const merchandise = await base44.entities.Merchandise.filter({ id: merchandiseId });
    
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

    // Create pre-order interest record
    const preOrder = await base44.entities.PreOrderInterest.create({
      merchandise_id: merchandiseId,
      customer_email: email,
      customer_name: name || '',
      quantity: quantity || 1,
      notes: notes || '',
      status: 'pending'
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