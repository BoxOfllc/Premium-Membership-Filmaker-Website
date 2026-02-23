import React, { useState } from 'react';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X, Sparkles, Film, Check } from 'lucide-react';

export default function TicketPurchaseModal({ open, onOpenChange, initialTicketType }) {
  const [selectedTicket, setSelectedTicket] = useState(initialTicketType || 'forevervision');

  // Update selection when modal opens with a different initial type
  React.useEffect(() => {
    if (open && initialTicketType) {
      setSelectedTicket(initialTicketType);
    }
  }, [open, initialTicketType]);

  const config = {
    forevervision: {
      stripeLink: 'https://buy.stripe.com/14A5kD25Wdkaf9egvB24001',
      icon: Sparkles,
      name: 'ForeverVision',
      subtitle: 'Lifetime Access',
      color: 'purple',
      benefits: [
        'Unlimited lifetime viewing',
        'Instant access code via email',
        'QR code for easy redemption',
        'Watch on web or Roku'
      ]
    },
    sevenday: {
      stripeLink: 'https://buy.stripe.com/aFa28rbGw5RI9OU4MT24000',
      icon: Film,
      name: '7-Day Pass',
      subtitle: 'One Week Access',
      color: 'red',
      benefits: [
        '7 days of unlimited viewing',
        'Instant access code via email',
        'QR code for easy redemption',
        'Watch on web or Roku'
      ]
    }
  };

  const currentTicket = config[selectedTicket];
  const Icon = currentTicket.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl bg-zinc-950 border-zinc-800 p-0 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
        </div>

        {/* Close Button */}
        <button
          onClick={() => onOpenChange(false)}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-zinc-900/50 hover:bg-zinc-800 transition-colors"
        >
          <X className="w-5 h-5 text-zinc-400" />
        </button>

        <div className="relative z-10 p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-light text-white mb-2">Get Your Ticket</h2>
            <p className="text-zinc-400">Choose your viewing experience for Seed of Doubt</p>
          </div>

          {/* Ticket Selection */}
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            <button
              onClick={() => setSelectedTicket('forevervision')}
              className={`
                relative p-6 rounded-xl transition-all
                ${selectedTicket === 'forevervision'
                  ? 'bg-purple-600/20 border-2 border-purple-500 scale-[1.02]'
                  : 'bg-zinc-900/50 border-2 border-zinc-800 hover:border-zinc-700'
                }
              `}
            >
              <div className="flex items-start gap-4">
                <div className={`
                  w-12 h-12 rounded-xl flex items-center justify-center
                  ${selectedTicket === 'forevervision'
                    ? 'bg-purple-500/20'
                    : 'bg-zinc-800'
                  }
                `}>
                  <Sparkles className={`w-6 h-6 ${selectedTicket === 'forevervision' ? 'text-purple-400' : 'text-zinc-500'}`} />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-lg font-semibold text-white mb-1">ForeverVision</h3>
                  <p className="text-sm text-zinc-400">Lifetime Access</p>
                </div>
                {selectedTicket === 'forevervision' && (
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            </button>

            <button
              onClick={() => setSelectedTicket('sevenday')}
              className={`
                relative p-6 rounded-xl transition-all
                ${selectedTicket === 'sevenday'
                  ? 'bg-red-600/20 border-2 border-red-500 scale-[1.02]'
                  : 'bg-zinc-900/50 border-2 border-zinc-800 hover:border-zinc-700'
                }
              `}
            >
              <div className="flex items-start gap-4">
                <div className={`
                  w-12 h-12 rounded-xl flex items-center justify-center
                  ${selectedTicket === 'sevenday'
                    ? 'bg-red-500/20'
                    : 'bg-zinc-800'
                  }
                `}>
                  <Film className={`w-6 h-6 ${selectedTicket === 'sevenday' ? 'text-red-400' : 'text-zinc-500'}`} />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-lg font-semibold text-white mb-1">7-Day Pass</h3>
                  <p className="text-sm text-zinc-400">One Week Access</p>
                </div>
                {selectedTicket === 'sevenday' && (
                  <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            </button>
          </div>

          {/* Benefits */}
          <div className="bg-zinc-900/50 rounded-xl p-6 border border-zinc-800 mb-8">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Icon className={`w-5 h-5 text-${currentTicket.color}-400`} />
              {currentTicket.name} Benefits:
            </h3>
            <ul className="space-y-3">
              {currentTicket.benefits.map((benefit, index) => (
                <li key={index} className="flex items-start gap-3 text-zinc-300">
                  <Check className={`w-5 h-5 text-${currentTicket.color}-400 flex-shrink-0 mt-0.5`} />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Purchase Button */}
          <a
            href={currentTicket.stripeLink}
            target="_blank"
            rel="noopener noreferrer"
            className={`
              block w-full py-5 text-center text-lg font-bold rounded-xl
              bg-gradient-to-r transition-all hover:scale-[1.02]
              ${selectedTicket === 'forevervision'
                ? 'from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800'
                : 'from-red-600 to-red-700 hover:from-red-700 hover:to-red-800'
              }
              text-white shadow-xl
            `}
          >
            Purchase {currentTicket.name}
          </a>

          {/* Help Text */}
          <div className="mt-6 text-center">
            <p className="text-sm text-zinc-500">
              After purchase, you'll receive an email with your ticket code and QR code.
            </p>
            <p className="text-xs text-zinc-600 mt-2">
              Questions? Email{' '}
              <a href="mailto:support@seedofdoubtmovie.com" className="text-purple-400 hover:underline">
                support@seedofdoubtmovie.com
              </a>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}