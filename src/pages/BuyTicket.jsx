import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';

export default function BuyTicket() {
  const [selectedTicket, setSelectedTicket] = useState('forevervision');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [useDirectStripe, setUseDirectStripe] = useState(false);

  const config = {
    forevervision: {
      stripeLink: 'https://buy.stripe.com/14A5kD25Wdkaf9egvB24001',
      productId: 'prod_TwB51mniE56ni7',
      priceId: 'price_1SyIisIhzzBVSp0XpMrVVqId',
    },
    sevenday: {
      stripeLink: 'https://buy.stripe.com/aFa28rbGw5RI9OU4MT24000',
      productId: 'prod_TwB5BrPVWnqXC4',
      priceId: 'price_1SyIiuIhzzBVSp0X9QFdgJRO',
    },
  };

  const handleBLOXofficePurchase = async () => {
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await base44.functions.invoke('initiateBloxofficeTicketCheckout', {
        ticketType: selectedTicket,
        buyerEmail: email
      });

      if (response.data.success && response.data.checkout_url) {
        // Redirect to BLOXoffice checkout
        window.location.href = response.data.checkout_url;
      } else {
        setError(response.data.error || 'Failed to initiate checkout');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError('An error occurred. Please try again or use direct Stripe checkout.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Get Your Ticket</h1>
        <p className="text-gray-600 text-lg">
          Choose your viewing experience for Seed of Doubt
        </p>
      </div>

      {/* Ticket Type Selector */}
      <div className="flex gap-4 mb-8 justify-center">
        <button
          onClick={() => setSelectedTicket('forevervision')}
          className={`px-8 py-4 rounded-lg font-semibold transition-all ${
            selectedTicket === 'forevervision'
              ? 'bg-purple-600 text-white shadow-lg scale-105'
              : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
          }`}
        >
          <div className="text-xl mb-1">ForeverVision</div>
          <div className="text-sm opacity-90">Lifetime Access</div>
        </button>

        <button
          onClick={() => setSelectedTicket('sevenday')}
          className={`px-8 py-4 rounded-lg font-semibold transition-all ${
            selectedTicket === 'sevenday'
              ? 'bg-purple-600 text-white shadow-lg scale-105'
              : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
          }`}
        >
          <div className="text-xl mb-1">7-Day Pass</div>
          <div className="text-sm opacity-90">One Week Access</div>
        </button>
      </div>

      {/* Ticket Benefits */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-lg mb-8">
        <h3 className="text-xl font-bold mb-4">
          {selectedTicket === 'forevervision' ? 'ForeverVision Benefits:' : '7-Day Pass Benefits:'}
        </h3>
        <ul className="space-y-2">
          <li className="flex items-start">
            <span className="text-purple-600 mr-2">✓</span>
            <span>Instant access code via email</span>
          </li>
          <li className="flex items-start">
            <span className="text-purple-600 mr-2">✓</span>
            <span>QR code for easy redemption</span>
          </li>
          <li className="flex items-start">
            <span className="text-purple-600 mr-2">✓</span>
            <span>Watch on web or Roku</span>
          </li>
          {selectedTicket === 'forevervision' ? (
            <li className="flex items-start">
              <span className="text-purple-600 mr-2">✓</span>
              <span className="font-semibold">Unlimited lifetime viewing</span>
            </li>
          ) : (
            <li className="flex items-start">
              <span className="text-purple-600 mr-2">✓</span>
              <span className="font-semibold">7 days of unlimited viewing</span>
            </li>
          )}
        </ul>
      </div>

      {/* Email Input - Required for BLOXoffice Integration */}
      {!useDirectStripe && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address *
          </label>
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="max-w-md mx-auto"
            required
          />
          {error && (
            <p className="text-red-600 text-sm mt-2 text-center">{error}</p>
          )}
        </div>
      )}

      {/* Purchase Button - BLOXoffice Integration (Recommended) */}
      <div className="text-center space-y-4">
        {!useDirectStripe ? (
          <div>
            <Button
              onClick={handleBLOXofficePurchase}
              disabled={loading || !email}
              className="bg-red-600 hover:bg-red-700 text-white px-12 py-6 text-xl font-bold rounded-lg shadow-xl transition-all hover:scale-105 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>Purchase {selectedTicket === 'forevervision' ? 'ForeverVision Ticket' : '7-Day Rental'}</>
              )}
            </Button>
            <p className="text-xs text-gray-500 mt-3">
              Powered by BLOXoffice • Instant access code via email
            </p>
          </div>
        ) : (
          <a
            href={selectedTicket === 'forevervision' 
              ? config.forevervision.stripeLink 
              : config.sevenday.stripeLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-red-600 hover:bg-red-700 text-white px-12 py-6 text-xl font-bold rounded-lg shadow-xl transition-all hover:scale-105"
          >
            Purchase {selectedTicket === 'forevervision' ? 'ForeverVision Ticket' : '7-Day Rental'}
          </a>
        )}

        {/* Toggle between BLOXoffice and Direct Stripe */}
        <button
          onClick={() => setUseDirectStripe(!useDirectStripe)}
          className="text-sm text-purple-600 hover:underline"
        >
          {useDirectStripe ? '← Use BLOXoffice Checkout (Recommended)' : 'Use Direct Stripe Link →'}
        </button>
      </div>

      {/* Help Text */}
      <div className="mt-8 text-center text-sm text-gray-600">
        <p>
          After purchase, you'll receive an email with your ticket code and QR code.
        </p>
        <p className="mt-2">
          Questions? Email <a href="mailto:support@seedofdoubtmovie.com" className="text-purple-600 hover:underline">
            support@seedofdoubtmovie.com
          </a>
        </p>
      </div>


    </div>
  );
}