// WHAT: Creates a coupon and promotion code on the filmmaker's Stripe account
// WHY: Allows filmmaker to create discount codes for marketing campaigns
// AUTH: Admin only

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';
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
    const user = await base44.auth.me();
    
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const couponData = await req.json();

    if (!couponData.code) {
      return Response.json({ error: 'Coupon code is required' }, { status: 400 });
    }

    if (!couponData.percentOff && !couponData.amountOff) {
      return Response.json({ error: 'Either percentOff or amountOff is required' }, { status: 400 });
    }

    const coupon = await stripe.coupons.create({
      ...(couponData.percentOff && { percent_off: couponData.percentOff }),
      ...(couponData.amountOff && { amount_off: couponData.amountOff }),
      ...(couponData.amountOff && { currency: 'usd' }),
      duration: couponData.duration,
      ...(couponData.durationInMonths && { duration_in_months: couponData.durationInMonths }),
      ...(couponData.maxRedemptions && { max_redemptions: couponData.maxRedemptions }),
      ...(couponData.expiresAt && { redeem_by: couponData.expiresAt }),
      metadata: {
        ...couponData.metadata,
        film: couponData.metadata?.film || 'Seed of Doubt',
      },
    });

    const promotionCode = await stripe.promotionCodes.create({
      coupon: coupon.id,
      code: couponData.code.toUpperCase(),
      active: true,
      metadata: couponData.metadata,
    });

    console.log('✓ Created coupon:', coupon.id);
    console.log('✓ Created promotion code:', promotionCode.code);

    return Response.json({
      success: true,
      coupon: {
        id: coupon.id,
        percentOff: coupon.percent_off,
        amountOff: coupon.amount_off,
        duration: coupon.duration,
      },
      promotionCode: {
        id: promotionCode.id,
        code: promotionCode.code,
        active: promotionCode.active,
      },
    });
  } catch (error) {
    console.error('Coupon creation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});