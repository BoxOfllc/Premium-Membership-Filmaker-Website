// WHAT: Creates a Stripe checkout session for direct merchandise purchases
// WHY: Uses the filmmaker's own Stripe account for merch — 90% filmmaker minus Stripe fees
// AUTH: Public function with origin whitelisting — no user auth required

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';
import Stripe from 'npm:stripe@17.5.0';

Deno.serve(async (req) => {
  const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');

  if (!stripeSecretKey) {
    return Response.json({ 
      success: false,
      error: 'Stripe is not configured. Please contact support.' 
    }, { status: 500 });
  }

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2024-12-18.acacia',
  });

  try {
    const base44 = createClientFromRequest(req);

    // Validate origin to prevent abuse
    const origin = req.headers.get('origin');
    // WHAT: Origin allowlist loaded from SiteSettings — never hardcoded
    // WHY: Template must work for any filmmaker — each has a different domain
    const canonicalArr = await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'canonical_url' }).catch(() => []);
    const previewArr = await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'base44_preview_url' }).catch(() => []);
    const allowedOrigins = [canonicalArr[0]?.value, previewArr[0]?.value].filter(Boolean);
    if (origin && allowedOrigins.length > 0 && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
      return Response.json({ 
        success: false,
        error: 'Forbidden origin' 
      }, { status: 403 });
    }
    
    const { productId, successUrl, cancelUrl } = await req.json();

    if (!productId) {
      return Response.json({ 
        success: false,
        error: 'Product ID is required' 
      }, { status: 400 });
    }

    const merchandiseItem = await base44.entities.Merchandise.filter({ id: productId });

    if (!merchandiseItem || merchandiseItem.length === 0) {
      return Response.json({ 
        success: false,
        error: 'Product not found' 
      }, { status: 404 });
    }

    const product = merchandiseItem[0];

    if (!product.stripe_price_id) {
      return Response.json({ 
        success: false,
        error: 'This product is not yet available for purchase. The administrator needs to sync it to Stripe first. Please contact support or try again later.',
        hint: 'Missing Stripe Price ID - Admin: Use "Sync to Stripe" in Merchandise Manager'
      }, { status: 400 });
    }

    // WHAT: Use the validated origin, falling back to the canonical URL from SiteSettings
    // WHY: The hardcoded fallback was filmmaker-specific — this makes it template-safe
    //      allowedOrigins was already fetched above for the origin check
    const requestOrigin = req.headers.get('origin') || allowedOrigins[0] || '';

    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: product.stripe_price_id,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl || `${requestOrigin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${requestOrigin}/checkout/cancel`,
      metadata: {
        product_id: product.id,
        product_title: product.title,
        product_type: product.product_type,
        ...product.custom_attributes,
      },
    });

    return Response.json({ 
      success: true,
      sessionUrl: session.url 
    });
  } catch (error) {
    console.error('Error creating Stripe checkout session:', error);
    
    // More specific error messages based on Stripe error types
    let userMessage = 'An unexpected error occurred during checkout. Please try again.';
    
    if (error.type === 'StripeInvalidRequestError') {
      userMessage = 'Invalid payment configuration. Please contact support.';
    } else if (error.type === 'StripeAPIError') {
      userMessage = 'Payment service temporarily unavailable. Please try again in a moment.';
    } else if (error.type === 'StripeConnectionError') {
      userMessage = 'Unable to connect to payment service. Please check your internet connection.';
    }
    
    return Response.json({ 
      success: false,
      error: userMessage,
      details: error.message 
    }, { status: 500 });
  }
});