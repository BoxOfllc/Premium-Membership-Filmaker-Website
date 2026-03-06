import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MerchandiseCarousel() {
  const [merchandise, setMerchandise] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMerchandise = async () => {
      try {
        setLoading(true);
        const response = await base44.entities.Merchandise.filter({ 
          is_active: true,
          category: 'merchandise'
        }, '-display_order', 10);
        setMerchandise(response || []);
      } catch (error) {
        console.error('Error fetching merchandise:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMerchandise();
  }, []);

  const handlePurchase = async (productId) => {
    try {
      const response = await base44.functions.invoke('initiateStripeCheckout', { productId });
      if (response.data && response.data.sessionUrl) {
        window.location.href = response.data.sessionUrl;
      }
    } catch (error) {
      console.error('Error during checkout:', error);
      alert('Failed to initiate checkout. Please try again.');
    }
  };

  if (loading || merchandise.length === 0) {
    return null;
  }

  return (
    <section className="relative py-24 bg-black overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-xs tracking-[0.4em] uppercase text-red-500/80 mb-4 block">
            Official Merchandise
          </span>
          <h2 className="text-4xl md:text-5xl font-extralight text-white tracking-tight mb-4">
            Exclusive Collectibles
          </h2>
          <a href="https://www.seedofdoubtmovie.com/Merchandise" className="inline-block text-zinc-400 hover:text-white transition-colors text-sm">
            View Full Collection →
          </a>
        </motion.div>

        <Carousel
          opts={{
            align: 'start',
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {merchandise.map((item, index) => (
              <CarouselItem key={index} className="pl-4 md:basis-1/2 lg:basis-1/3">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-1"
                >
                  <Card className="bg-zinc-900/50 border-zinc-800 text-white overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
                    {item.image_url && (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <CardContent className="pt-6 pb-4">
                      <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                      <p className="text-zinc-400 text-sm mb-3 line-clamp-2">
                        {item.description || 'Limited edition collectible'}
                      </p>
                      <div className="flex items-center justify-between mt-4">
                        <span className="text-2xl font-bold text-green-400">${item.price.toFixed(2)}</span>
                        <Button 
                          onClick={() => handlePurchase(item.id)}
                          size="sm" 
                          className="bg-red-600 hover:bg-red-700 text-white"
                        >
                          <ShoppingCart className="mr-2 h-4 w-4" /> Buy Now
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4" />
          <CarouselNext className="right-4" />
        </Carousel>
      </div>
    </section>
  );
}