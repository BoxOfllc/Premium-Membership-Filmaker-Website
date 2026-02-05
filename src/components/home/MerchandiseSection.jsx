import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { ShoppingCart, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function MerchandiseSection() {
  const [merchandise, setMerchandise] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [purchasingId, setPurchasingId] = useState(null);

  useEffect(() => {
    loadMerchandise();
  }, []);

  const loadMerchandise = async () => {
    try {
      const { data } = await base44.functions.invoke('getBloxofficeMerchandise', {});
      setMerchandise(data.merchandise || []);
    } catch (error) {
      console.error('Error loading merchandise:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePurchase = async (productId) => {
    try {
      setPurchasingId(productId);
      const { data } = await base44.functions.invoke('initiateBloxofficeMerchandisePurchase', {
        product_id: productId,
        quantity: 1
      });

      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (error) {
      console.error('Error initiating purchase:', error);
      alert('Failed to initiate purchase. Please try again.');
    } finally {
      setPurchasingId(null);
    }
  };

  if (isLoading) {
    return (
      <section className="py-20 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center text-zinc-500">
            <Loader2 className="w-8 h-8 animate-spin mx-auto" />
            <p className="mt-2">Loading merchandise...</p>
          </div>
        </div>
      </section>
    );
  }

  if (!merchandise || merchandise.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-zinc-950">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-light text-white mb-4">
            Official <span className="text-red-500">Merchandise</span>
          </h2>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Own a piece of Seed of Doubt. Limited edition collectibles and exclusive formats.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {merchandise.map((item) => (
            <Card key={item.id} className="bg-zinc-900 border-zinc-800 overflow-hidden group hover:border-red-500/50 transition-all">
              {item.image_url && (
                <div className="aspect-square overflow-hidden bg-zinc-800">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-white text-xl">{item.title}</CardTitle>
                {item.format && (
                  <p className="text-zinc-500 text-sm uppercase">{item.format}</p>
                )}
              </CardHeader>
              <CardContent>
                {item.description && (
                  <p className="text-zinc-400 text-sm mb-4">{item.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-white">
                    ${(item.price / 100).toFixed(2)}
                  </span>
                  <Button
                    onClick={() => handlePurchase(item.id)}
                    disabled={purchasingId === item.id || !item.is_active}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    {purchasingId === item.id ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Buy Now
                      </>
                    )}
                  </Button>
                </div>
                {item.stock_quantity !== undefined && item.stock_quantity < 10 && item.stock_quantity > 0 && (
                  <p className="text-yellow-500 text-xs mt-2">
                    Only {item.stock_quantity} left in stock
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}