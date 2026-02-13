import React, { useState } from 'react';

export default function BuyTicket() {
  const [selectedTicket, setSelectedTicket] = useState('forevervision');

  const config = {
    forevervision_iframe: `<iframe src="https://tvstartupcms.com/clients/f4429ed9-1978-4c8d-84c5-f9420451774f/purchase-video.html?categoryId=f5f9ca2f-e955-49e3-98e7-6111e17cc234&isOrderProcessing=true" frameBorder="0" width="100%" height="600" />`,
    sevenday_iframe: `<iframe src="https://tvstartupcms.com/clients/f4429ed9-1978-4c8d-84c5-f9420451774f/purchase-video.html?categoryId=6ee064b3-8aa2-4666-bcb5-11dd883d2f2e&isOrderProcessing=true" frameBorder="0" width="100%" height="600" />`,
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

      {/* TVstartup Checkout Iframe */}
      <div className="purchase-iframe-container bg-white rounded-lg shadow-xl overflow-hidden">
        {selectedTicket === 'forevervision' && (
          <div
            dangerouslySetInnerHTML={{ __html: config.forevervision_iframe }}
          />
        )}

        {selectedTicket === 'sevenday' && (
          <div
            dangerouslySetInnerHTML={{ __html: config.sevenday_iframe }}
          />
        )}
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

      <style>{`
        .purchase-iframe-container iframe {
          width: 100%;
          min-height: 600px;
          border: none;
        }
      `}</style>
    </div>
  );
}