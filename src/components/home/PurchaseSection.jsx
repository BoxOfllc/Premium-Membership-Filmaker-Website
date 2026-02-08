import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { ExternalLink, Disc, Sparkles, Play, Film } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function PurchaseSection() {
  const [loading, setLoading] = useState(false);
  const [bloxofficeData, setBloxofficeData] = useState(null);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [email, setEmail] = useState('');

  const purchaseOptions = [
    {
      id: 'forevervision',
      type: 'ticket',
      ticketType: 'forevervision',
      title: 'ForeverVision™',
      subtitle: 'NFT Ticket',
      description: 'Own the film forever on blockchain. Stream unlimited times.',
      icon: Sparkles,
      color: 'from-purple-500 to-pink-500',
      borderColor: 'border-purple-500/30',
      hoverBg: 'hover:bg-purple-500/10',
      featured: true,
      badge: 'Recommended',
      stripeProductId: 'prod_TwB51mniE56ni7'
    },
    {
      id: 'collector',
      type: 'ticket',
      ticketType: 'one_time',
      title: 'Collector\'s Edition',
      subtitle: 'Watch Now + DVD + NFT',
      description: 'One-time viewing with collectible NFT and physical DVD.',
      icon: Film,
      color: 'from-amber-500 to-orange-500',
      borderColor: 'border-amber-500/30',
      hoverBg: 'hover:bg-amber-500/10',
      badge: 'Bundle',
      stripeProductId: 'prod_TwB5BrPVWnqXC4'
    },
    {
      id: 'dvd',
      type: 'merchandise',
      title: 'DVD',
      subtitle: 'Physical Edition',
      description: 'High-quality DVD with special features and commentary.',
      icon: Disc,
      color: 'from-zinc-500 to-zinc-600',
      borderColor: 'border-zinc-500/30',
      hoverBg: 'hover:bg-zinc-500/10',
      stripeProductId: 'prod_TwBnIuwPv4XnOR'
    },
    {
      id: 'bluray',
      type: 'merchandise',
      title: 'Blu-Ray',
      subtitle: 'HD Physical Edition',
      description: 'Experience the film in stunning high-definition with exclusive content.',
      icon: Disc,
      color: 'from-blue-500 to-blue-600',
      borderColor: 'border-blue-500/30',
      hoverBg: 'hover:bg-blue-500/10',
      stripeProductId: 'prod_TwC162SptVTqTC'
    }
  ];

  useEffect(() => {
    fetchBloxofficeData();
  }, []);

  const fetchBloxofficeData = async () => {
    try {
      const response = await base44.functions.invoke('getBloxofficeTicketData');
      if (response.data && response.data.movie) {
        setBloxofficeData(response.data.movie);
      }
    } catch (error) {
      console.error('Error fetching BLOXoffice data:', error);
    }
  };

  const handlePurchase = async (option) => {
    if (option.type === 'ticket') {
      setSelectedTicket(option);
      setShowEmailDialog(true);
    } else {
      // Stripe merchandise checkout
      setLoading(true);
      try {
        const merchandise = await base44.entities.Merchandise.filter({ 
          stripe_product_id: option.stripeProductId 
        });
        
        if (merchandise && merchandise.length > 0) {
          const response = await base44.functions.invoke('initiateStripeCheckout', { 
            productId: merchandise[0].id 
          });
          if (response.data && response.data.sessionUrl) {
            window.location.href = response.data.sessionUrl;
          }
        } else {
          alert('Product not found. Please contact support.');
        }
      } catch (error) {
        console.error('Error during checkout:', error);
        alert('Failed to initiate checkout. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleTicketCheckout = async () => {
    if (!email || !selectedTicket) return;

    setLoading(true);
    try {
      const response = await base44.functions.invoke('initiateBloxofficeTicketCheckout', {
        ticketType: selectedTicket.ticketType,
        buyerEmail: email
      });

      if (response.data && response.data.success && response.data.checkout?.checkout_url) {
        window.location.href = response.data.checkout.checkout_url;
      } else {
        alert('Checkout failed. Please try again.');
      }
    } catch (error) {
      console.error('Error during ticket checkout:', error);
      alert('Unable to process checkout. Please try again.');
    } finally {
      setLoading(false);
      setShowEmailDialog(false);
    }
  };

  const getPrice = (option) => {
    if (option.type === 'ticket' && bloxofficeData?.pricing) {
      const pricing = bloxofficeData.pricing[option.ticketType];
      return pricing ? `$${pricing.price}` : 'See Details';
    }
    return null;
  };

  return (
    <>
      <section className="relative py-32 bg-black overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-xs tracking-[0.4em] uppercase text-red-500/80 mb-4 block">
              Own The Film
            </span>
            <h2 className="text-4xl md:text-5xl font-extralight text-white tracking-tight">
              Choose Your Format
            </h2>
            <p className="text-zinc-500 mt-4 max-w-md mx-auto">
              Available through BLOXoffice — the future of independent film distribution
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {purchaseOptions.map((option, index) => (
              <motion.div
                key={option.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div
                  onClick={() => !loading && handlePurchase(option)}
                  className={`
                    relative h-full p-6 rounded-2xl border ${option.borderColor}
                    bg-zinc-900/50 backdrop-blur-sm
                    ${option.hoverBg} transition-all duration-300
                    hover:scale-[1.02] hover:shadow-2xl
                    ${option.featured ? 'ring-1 ring-purple-500/50' : ''}
                    group cursor-pointer
                  `}
                >
                  {option.badge && (
                    <span className={`
                      absolute -top-3 left-6 px-3 py-1 text-xs font-medium
                      bg-gradient-to-r ${option.color} text-white rounded-full
                    `}>
                      {option.badge}
                    </span>
                  )}

                  <div className={`
                    w-12 h-12 rounded-xl mb-4 flex items-center justify-center
                    bg-gradient-to-br ${option.color} bg-opacity-10
                  `}>
                    <option.icon className="w-6 h-6 text-white" />
                  </div>

                  <h3 className="text-xl font-light text-white mb-1">
                    {option.title}
                  </h3>
                  <p className="text-xs text-zinc-500 mb-3">
                    {option.subtitle}
                  </p>
                  <p className="text-zinc-400 text-xs leading-relaxed mb-4">
                    {option.description}
                  </p>

                  {getPrice(option) && (
                    <p className="text-lg font-bold text-green-400 mb-4">
                      {getPrice(option)}
                    </p>
                  )}

                  <div className="flex items-center text-xs font-medium text-white group-hover:text-red-400 transition-colors">
                    <span>Get Now</span>
                    <ExternalLink className="w-3 h-3 ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <a 
              href="https://bloxoffice.net"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-300 transition-colors text-sm"
            >
              <span>Powered by</span>
              <span className="font-semibold text-purple-400">BLOXoffice</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                Blockchain Distribution
              </span>
            </a>
          </motion.div>
        </div>
      </section>

      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-white">Enter Your Email</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <p className="text-zinc-400 text-sm">
              Enter your email to proceed with purchasing {selectedTicket?.title}
            </p>
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
            <Button
              onClick={handleTicketCheckout}
              disabled={loading || !email}
              className="w-full bg-red-600 hover:bg-red-700"
            >
              {loading ? 'Processing...' : 'Continue to Checkout'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}