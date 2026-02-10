import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@14.10.0';

Deno.serve(async (req) => {
  const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');

  if (!stripeSecretKey) {
    return Response.json({ error: 'Stripe API key not configured' }, { status: 500 });
  }

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2023-10-16',
  });

  try {
    const base44 = createClientFromRequest(req);

    // Validate origin to prevent abuse
    const origin = req.headers.get('origin');
    const allowedOrigins = ['https://seedofdoubtmovie.com', 'http://localhost:5173'];
    if (origin && !allowedOrigins.some(allowed => origin.startsWith(allowed))) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    const { productId, successUrl, cancelUrl } = await req.json();

    if (!productId) {
      return Response.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const merchandiseItem = await base44.entities.Merchandise.filter({ id: productId });

    if (!merchandiseItem || merchandiseItem.length === 0) {
      return Response.json({ error: 'Merchandise item not found' }, { status: 404 });
    }

    const product = merchandiseItem[0];

    if (!product.stripe_price_id) {
      return Response.json({ error: 'Product does not have a Stripe Price ID' }, { status: 400 });
    }

    const origin = req.headers.get('origin') || 'https://seedofdoubtmovie.com';

    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: product.stripe_price_id,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl || `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${origin}/checkout/cancel`,
      metadata: {
        product_id: product.id,
        product_title: product.title,
        product_type: product.product_type,
        ...product.custom_attributes,
      },
    });

    return Response.json({ sessionUrl: session.url });
  } catch (error) {
    console.error('Error creating Stripe checkout session:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});