// WHAT: Creates a Stripe checkout session for direct merchandise purchases
// WHY: Uses the filmmaker's own Stripe account for merch — 90% filmmaker minus Stripe fees
// AUTH: Public function with origin whitelisting — no user auth required

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';
import Stripe from 'npm:stripe@14.10.0';

Deno.serve(async (req) => {
  const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');

  if (!stripeSecretKey) {
    return Response.json({ 
      success: false,
      error: 'Stripe is not configured. Please contact support.' 
    }, { status: 500 });
  }

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2023-10-16',
  });

  try {
    const base44 = createClientFromRequest(req);

    // Validate origin to prevent abuse
    const origin = req.headers.get('origin');
    // WHAT: Origin allowlist — production domains + Base44 preview
    // WHY: Prevents unauthorized sites from initiating Stripe checkouts
    const allowedOrigins = ['https://www.seedofdoubtmovie.com', 'https://seedofdoubtmovie.com', 'https://preview--seed-of-doubt.base44.app'];
    if (origin && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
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

    const requestOrigin = req.headers.get('origin') || 'https://www.seedofdoubtmovie.com';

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