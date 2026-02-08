import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { ShoppingBag, ArrowLeft, Package, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import Footer from '../components/home/Footer';

export default function Merchandise() {
  const [merchandise, setMerchandise] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchaseLoading, setPurchaseLoading] = useState(null);

  useEffect(() => {
    loadMerchandise();
  }, []);

  const loadMerchandise = async () => {
    try {
      const items = await base44.entities.Merchandise.filter({ is_active: true });
      setMerchandise(items.sort((a, b) => (a.display_order || 0) - (b.display_order || 0)));
    } catch (error) {
      console.error('Error loading merchandise:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (item) => {
    setPurchaseLoading(item.id);
    try {
      const response = await base44.functions.invoke('initiateStripeCheckout', {
        productId: item.id
      });
      if (response.data && response.data.sessionUrl) {
        window.location.href = response.data.sessionUrl;
      }
    } catch (error) {
      console.error('Error initiating checkout:', error);
      alert('Failed to initiate checkout. Please try again.');
    } finally {
      setPurchaseLoading(null);
    }
  };

  const getCategoryLabel = (type) => {
    const labels = {
      'digital_forevervision': 'Digital',
      'digital_collector_watch_now': 'Digital Bundle',
      'digital_watch_now': 'Digital',
      'physical_bluray': 'Physical',
      'physical_dvd': 'Physical',
      'physical_vhs': 'Physical',
      'merchandise': 'Merchandise'
    };
    return labels[type] || 'Product';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to={createPageUrl('Home')}>
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-light text-white">Merchandise</h1>
                <p className="text-zinc-500 text-sm mt-1">Official Seed of Doubt Collection</p>
              </div>
            </div>
            <ShoppingBag className="w-6 h-6 text-red-500" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        {merchandise.length === 0 ? (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-12 text-center">
              <Package className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-500 mb-2">No merchandise available</p>
              <p className="text-zinc-600 text-sm">Check back soon for exclusive items</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {merchandise.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 transition-all overflow-hidden group">
                  {item.image_url && (
                    <div className="relative overflow-hidden bg-zinc-800">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3">
                        <span className="px-3 py-1 text-xs font-medium bg-zinc-900/90 text-zinc-300 rounded-full">
                          {getCategoryLabel(item.product_type)}
                        </span>
                      </div>
                    </div>
                  )}
                  <CardContent className="p-6">
                    <h3 className="text-xl font-light text-white mb-2">{item.title}</h3>
                    {item.description && (
                      <p className="text-zinc-400 text-sm mb-4 line-clamp-3">{item.description}</p>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-light text-green-400">
                        ${item.price.toFixed(2)}
                      </span>
                      <Button
                        onClick={() => handlePurchase(item)}
                        disabled={purchaseLoading === item.id}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {purchaseLoading === item.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          'Buy Now'
                        )}
                      </Button>
                    </div>
                    {item.stock_quantity !== null && item.stock_quantity !== undefined && (
                      <p className="text-xs text-zinc-500 mt-3">
                        {item.stock_quantity > 0 ? `${item.stock_quantity} in stock` : 'Out of stock'}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}