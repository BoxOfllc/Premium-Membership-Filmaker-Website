// WHAT: Displays merchandise sales data from MerchandisePurchase entity
// WHY: Consolidates all revenue views into AdminRevenueAnalytics —
//      keeps ticket revenue and merch revenue clearly separated

import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, DollarSign, Package, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function MerchandiseSalesPanel() {
  // WHAT: Fetch all merchandise purchases
  // WHY: Local entity is the source of truth for merch sales data
  const { data: purchases = [], isLoading } = useQuery({
    queryKey: ['merchandisePurchases'],
    queryFn: () => base44.entities.MerchandisePurchase.list('-created_date')
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500" />
      </div>
    );
  }

  // WHAT: Calculate summary metrics
  const totalRevenue = purchases.reduce((sum, p) => sum + (p.total_price || 0), 0);
  const totalOrders = purchases.length;
  const fulfilledOrders = purchases.filter(p => p.fulfillment_status === 'fulfilled').length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // WHAT: Group sales by product for the bar chart
  const salesByProduct = {};
  purchases.forEach(p => {
    const key = p.product_title || 'Unknown';
    if (!salesByProduct[key]) salesByProduct[key] = { name: key, revenue: 0, count: 0 };
    salesByProduct[key].revenue += p.total_price || 0;
    salesByProduct[key].count += p.quantity || 1;
  });
  const chartData = Object.values(salesByProduct).sort((a, b) => b.revenue - a.revenue);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

  const statusColors = {
    pending: 'bg-yellow-500/20 text-yellow-300',
    paid: 'bg-green-500/20 text-green-300',
    fulfilled: 'bg-blue-500/20 text-blue-300',
    refunded: 'bg-red-500/20 text-red-300',
    cancelled: 'bg-zinc-500/20 text-zinc-300'
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
              <DollarSign className="w-4 h-4" /> Merch Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-white">{formatCurrency(totalRevenue)}</div>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" /> Total Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-white">{totalOrders}</div>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
              <Package className="w-4 h-4" /> Fulfilled
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-white">{fulfilledOrders}</div>
            <p className="text-xs text-zinc-500 mt-1">of {totalOrders} orders</p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Avg Order Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-light text-white">{formatCurrency(avgOrderValue)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Sales by Product Chart */}
      {chartData.length > 0 && (
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white font-light">Revenue by Product</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="name" stroke="#71717a" tick={{ fontSize: 12 }} />
                <YAxis stroke="#71717a" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a' }}
                  labelStyle={{ color: '#a1a1aa' }}
                  formatter={(value) => formatCurrency(value)}
                />
                <Bar dataKey="revenue" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Recent Orders Table */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white font-light">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {purchases.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingBag className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-500">No merchandise sales yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {purchases.slice(0, 10).map((purchase) => (
                <div key={purchase.id} className="flex items-center justify-between py-3 border-b border-zinc-800 last:border-0">
                  <div className="flex-1">
                    <p className="text-white text-sm">{purchase.product_title}</p>
                    <p className="text-xs text-zinc-500">
                      {purchase.customer_email} · {new Date(purchase.created_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={statusColors[purchase.status] || statusColors.pending}>
                      {purchase.status}
                    </Badge>
                    <span className="text-white font-medium">{formatCurrency(purchase.total_price)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}