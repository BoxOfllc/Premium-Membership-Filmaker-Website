import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import MerchandiseManager from '../components/admin/MerchandiseManager';

export default function AdminMerchandise() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const currentUser = await base44.auth.me();
      if (!currentUser || currentUser.role !== 'admin') {
        await base44.auth.redirectToLogin(window.location.href);
        return;
      }
      setUser(currentUser);
    } catch (error) {
      await base44.auth.redirectToLogin(window.location.href);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="border-b border-zinc-800 bg-black">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-light text-white">
                Merchandise Manager
              </h1>
              <p className="text-zinc-500 mt-1">Manage products and sync to Stripe or Shopify</p>
            </div>
            <Link 
              to="/AdminDashboard"
              className="text-zinc-400 hover:text-white transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <MerchandiseManager />
      </div>
    </div>
  );
}