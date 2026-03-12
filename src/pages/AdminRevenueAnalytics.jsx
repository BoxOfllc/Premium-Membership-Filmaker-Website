// WHAT: Consolidated revenue analytics dashboard — ticket sales, merch, and distribution
// WHY: Single source of truth for all financial data. Template-ready — all film-specific
//      strings come from SiteSettings, never hardcoded.

import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, DollarSign, TrendingUp, Users, 
  Calendar, Loader2, ExternalLink, Download,
  AlertCircle, Info, ChevronDown, ChevronUp, HelpCircle, BookOpen,
  ShoppingBag, ArrowDownToLine
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MerchandiseSalesPanel from '../components/admin/MerchandiseSalesPanel';
import RevenueDistributionPanel from '../components/admin/RevenueDistributionPanel';
import GoogleSheetsExportPanel from '../components/admin/GoogleSheetsExportPanel';

function RevenueGuideSection() {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    { q: "Why am I seeing $0.00 everywhere?", a: "Revenue data is pulled from BLOXoffice in real-time. If your film hasn't generated sales yet, or the BLOXoffice analytics API hasn't been fully configured for your account, all values will show $0.00. This is normal for new accounts." },
    { q: "What does '403 Forbidden' mean?", a: "A 403 error means your BLOXoffice API key doesn't have permission to access the analytics endpoint. This typically means: (1) Your API key is for test mode but you're in live mode (or vice versa), (2) The BLOXoffice analytics endpoint hasn't been enabled for your account yet, or (3) Your API key has expired. Contact the BLOXoffice team to resolve." },
    { q: "How often does revenue data update?", a: "Revenue data refreshes each time you load this page. BLOXoffice processes transactions in near real-time, but payout calculations may have a 24-48 hour delay." },
    { q: "Why don't I see charts or graphs?", a: "Charts only appear when there is data to display. Once your film starts generating revenue through BLOXoffice distribution channels (FAST, TVOD, physical media, etc.), the Revenue Trend, Revenue by Format, and Sales by Format charts will automatically populate." },
    { q: "What is the difference between Total Revenue and Net Revenue?", a: "Total Revenue is the gross amount from all sales. Net Revenue subtracts platform fees, payment processing costs, and any revenue share agreements. Your Current Balance shows what is available for payout." },
    { q: "How do I request a payout?", a: "Payouts are managed through the BLOXoffice Filmmaker Dashboard. Visit bloxoffice.net/filmmaker/dashboard to view your balance and initiate payout requests." },
  ];

  return (
    <div className="space-y-6">
      {/* Overview */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white font-light flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-400" />
            Module Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-zinc-300 text-sm leading-relaxed">
          <p>
            The <strong className="text-white">Revenue Analytics</strong> module provides a real-time dashboard 
            of your film's financial performance across all BLOXoffice distribution channels. It pulls data 
            directly from the BLOXoffice API to display:
          </p>
          <ul className="space-y-2 ml-4">
            <li className="flex items-start gap-2"><span className="text-red-400 mt-0.5">•</span> <strong className="text-white">Total & Net Revenue</strong> — Gross earnings and earnings after platform fees</li>
            <li className="flex items-start gap-2"><span className="text-red-400 mt-0.5">•</span> <strong className="text-white">Sales & Rental Counts</strong> — Total transactions across all formats</li>
            <li className="flex items-start gap-2"><span className="text-red-400 mt-0.5">•</span> <strong className="text-white">Revenue Trends</strong> — Time-series chart showing earnings over time</li>
            <li className="flex items-start gap-2"><span className="text-red-400 mt-0.5">•</span> <strong className="text-white">Revenue by Format</strong> — Breakdown by TVOD, FAST, physical media, etc.</li>
            <li className="flex items-start gap-2"><span className="text-red-400 mt-0.5">•</span> <strong className="text-white">Payout History</strong> — Record of completed payouts</li>
          </ul>
          <p className="text-zinc-500">
            This data powers the Revenue Overview on the Waterfall & Rights Management page as well.
          </p>
        </CardContent>
      </Card>

      {/* Setup Guide */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white font-light flex items-center gap-2">
            <Info className="w-5 h-5 text-green-400" />
            Initial Setup Guide
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="space-y-4">
            {[
              { step: 1, title: "Get Your BLOXoffice API Key", desc: "Log in to the BLOXoffice Filmmaker Dashboard and generate an API key. You'll need both a live key and a test key." },
              { step: 2, title: "Configure Environment Secrets", desc: "In the Base44 dashboard, go to Settings → Environment Variables and set: BLOXOFFICE_API_KEY (live key), BLOXOFFICE_TEST_API_KEY (test key), and BLOXOFFICE_MOVIE_ID (your film's ID from BLOXoffice)." },
              { step: 3, title: "Set Your Environment Mode", desc: "In Site Settings (/AdminSettings), set the BLOXoffice Environment to 'Test Mode' for initial testing. Switch to 'Live Mode' once confirmed working." },
              { step: 4, title: "Verify Connection", desc: "Visit the BLOXoffice Diagnostics page (/AdminBloxofficeTest) to run a connectivity test. This will confirm your API key and movie ID are working correctly." },
              { step: 5, title: "View Analytics", desc: "Once connected, return to this Revenue Analytics page. Data will populate automatically as your film generates transactions through BLOXoffice channels." },
            ].map(item => (
              <div key={item.step} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white text-sm font-medium">
                  {item.step}
                </div>
                <div>
                  <p className="text-white font-medium">{item.title}</p>
                  <p className="text-zinc-400 mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white font-light flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-400" />
            FAQ & Troubleshooting
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {faqs.map((faq, i) => (
            <div key={i} className="border-b border-zinc-800 last:border-0">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between py-3 text-left group"
              >
                <span className="text-sm text-zinc-300 group-hover:text-white transition-colors">{faq.q}</span>
                {openFaq === i ? <ChevronUp className="w-4 h-4 text-zinc-500" /> : <ChevronDown className="w-4 h-4 text-zinc-500" />}
              </button>
              {openFaq === i && (
                <p className="text-sm text-zinc-500 pb-3 pl-2 leading-relaxed">{faq.a}</p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminRevenueAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  // WHAT: Fetch site configuration so this page works for any filmmaker
  // WHY: All film-specific content comes from SiteSettings, never hardcoded
  const { data: siteSettings } = useQuery({
    queryKey: ['siteSettings'],
    queryFn: () => base44.entities.SiteSettings.list(),
    initialData: []
  });

  const getSetting = (key, fallback = '') =>
    siteSettings?.find(s => s.setting_key === key)?.value ?? fallback;

  const filmTitle = getSetting('film_title', 'Your Film');

  useEffect(() => {
    checkAuth();
    loadAnalytics();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      if (!user || user.role !== 'admin') {
        await base44.auth.redirectToLogin(window.location.href);
      }
    } catch (error) {
      await base44.auth.redirectToLogin(window.location.href);
    }
  };

  const loadAnalytics = async () => {
    try {
      const response = await base44.functions.invoke('getRevenueAnalytics');
      if (response.data?.error) {
        console.warn('BLOXoffice API returned error, showing placeholder data:', response.data);
        setError(response.data.error);
        setAnalytics({
          totalRevenue: 0, netRevenue: 0, totalSales: 0, totalRentals: 0,
          averagePrice: 0, currentBalance: 0, pendingPayout: 0,
          revenueOverTime: [], revenueByType: [], salesByType: [], payoutHistory: []
        });
      } else {
        // Transform BLOXoffice response to chart-friendly format
        const raw = response.data;
        const summary = raw.summary || raw;
        
        // Convert revenueByType object → array for pie chart
        const revenueByType = raw.revenueByType 
          ? (Array.isArray(raw.revenueByType) 
              ? raw.revenueByType 
              : Object.entries(raw.revenueByType)
                  .filter(([_, v]) => v.revenue > 0)
                  .map(([name, v]) => ({ name, value: v.revenue })))
          : [];

        // Convert salesByType object → array for bar chart
        const salesByType = raw.salesByType
          ? (Array.isArray(raw.salesByType)
              ? raw.salesByType
              : Object.entries(raw.salesByType)
                  .filter(([_, v]) => v.count > 0)
                  .map(([name, v]) => ({ name, count: v.count })))
          : [];

        setAnalytics({
          totalRevenue: summary.totalRevenue || summary.total_gross_revenue || 0,
          netRevenue: summary.netRevenue || summary.filmmaker_net_revenue || 0,
          totalSales: summary.totalSales || summary.total_tickets_sold || 0,
          totalRentals: raw.sales_by_ticket_type?.platform_rental?.count || 0,
          averagePrice: summary.totalSales ? (summary.totalRevenue || 0) / summary.totalSales : 0,
          currentBalance: summary.pending_payout_amount || 0,
          pendingPayout: summary.pending_payout_count || 0,
          revenueOverTime: raw.revenueOverTime || raw.time_series || [],
          revenueByType,
          salesByType,
          payoutHistory: raw.payoutHistory || raw.payout_history || []
        });
      }
    } catch (error) {
      console.warn('Error loading analytics, showing placeholders:', error);
      setError(error.message || 'Unable to connect to BLOXoffice');
      setAnalytics({
        totalRevenue: 0, netRevenue: 0, totalSales: 0, totalRentals: 0,
        averagePrice: 0, currentBalance: 0, pendingPayout: 0,
        revenueOverTime: [], revenueByType: [], salesByType: [], payoutHistory: []
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/AdminDashboard">
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-light text-white">Revenue Analytics</h1>
                <p className="text-zinc-500 text-sm mt-1">Powered by BLOXoffice</p>
              </div>
            </div>
            <a 
              href="https://bloxoffice.net" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
            >
              <span className="text-sm">View on BLOXoffice</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="bg-zinc-900 border border-zinc-800 flex-wrap h-auto gap-1 p-1">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-zinc-800">
              <DollarSign className="w-4 h-4 mr-2" />
              Ticket Revenue
            </TabsTrigger>
            <TabsTrigger value="merchandise" className="data-[state=active]:bg-zinc-800">
              <ShoppingBag className="w-4 h-4 mr-2" />
              Merchandise
            </TabsTrigger>
            <TabsTrigger value="distribution" className="data-[state=active]:bg-zinc-800">
              <ArrowDownToLine className="w-4 h-4 mr-2" />
              Revenue Distribution
            </TabsTrigger>
            <TabsTrigger value="sheets" className="data-[state=active]:bg-zinc-800">
              <Download className="w-4 h-4 mr-2" />
              Google Sheets
            </TabsTrigger>
            <TabsTrigger value="guide" className="data-[state=active]:bg-zinc-800">
              <BookOpen className="w-4 h-4 mr-2" />
              Setup & FAQ
            </TabsTrigger>
          </TabsList>

          <TabsContent value="merchandise" className="mt-6">
            <MerchandiseSalesPanel />
          </TabsContent>

          <TabsContent value="distribution" className="mt-6">
            <RevenueDistributionPanel />
          </TabsContent>

          <TabsContent value="sheets" className="mt-6">
            <GoogleSheetsExportPanel />
          </TabsContent>

          <TabsContent value="guide" className="mt-6">
            <RevenueGuideSection />
          </TabsContent>

          <TabsContent value="dashboard" className="mt-6">

        {/* Connection Warning */}
        {error && (
          <div className="bg-amber-900/20 border border-amber-500/30 rounded-lg p-4 mb-8 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-amber-300 text-sm font-medium">BLOXoffice Connection Issue</p>
              <p className="text-zinc-400 text-xs mt-1">{error}</p>
              <p className="text-zinc-500 text-xs mt-1">Showing placeholder values below. Check the <button onClick={() => setActiveTab('guide')} className="text-blue-400 underline">Setup Guide</button> or run <Link to="/AdminBloxofficeTest" className="text-blue-400 underline">Diagnostics</Link>.</p>
            </div>
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-white">
                {formatCurrency(analytics?.totalRevenue)}
              </div>
              {analytics?.netRevenue && (
                <p className="text-xs text-zinc-500 mt-1">
                  Net: {formatCurrency(analytics.netRevenue)}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Sales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-white">
                {analytics?.totalSales || 0}
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                {analytics?.totalRentals || 0} rentals
              </p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Avg. Price
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-white">
                {formatCurrency(analytics?.averagePrice)}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Current Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-white">
                {formatCurrency(analytics?.currentBalance)}
              </div>
              {analytics?.pendingPayout > 0 && (
                <p className="text-xs text-zinc-500 mt-1">
                  Pending: {formatCurrency(analytics.pendingPayout)}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Revenue Over Time */}
        {analytics?.revenueOverTime && analytics.revenueOverTime.length > 0 && (
          <Card className="bg-zinc-900 border-zinc-800 mb-8">
            <CardHeader>
              <CardTitle className="text-white font-light">Revenue Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analytics.revenueOverTime}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="date" stroke="#71717a" />
                  <YAxis stroke="#71717a" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a' }}
                    labelStyle={{ color: '#a1a1aa' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#ef4444" 
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Revenue by Type */}
          {analytics?.revenueByType && analytics.revenueByType.length > 0 && (
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light">Revenue by Format</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics.revenueByType}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${formatCurrency(entry.value)}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analytics.revenueByType.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a' }}
                      formatter={(value) => formatCurrency(value)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Sales by Format */}
          {analytics?.salesByType && analytics.salesByType.length > 0 && (
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light">Sales by Format</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.salesByType}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="name" stroke="#71717a" />
                    <YAxis stroke="#71717a" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a' }}
                      labelStyle={{ color: '#a1a1aa' }}
                    />
                    <Bar dataKey="count" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Payout History */}
        {analytics?.payoutHistory && analytics.payoutHistory.length > 0 && (
          <Card className="bg-zinc-900 border-zinc-800 mt-8">
            <CardHeader>
              <CardTitle className="text-white font-light">Recent Payouts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.payoutHistory.slice(0, 5).map((payout, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-zinc-800 last:border-0">
                    <div>
                      <p className="text-white">{formatCurrency(payout.amount)}</p>
                      <p className="text-xs text-zinc-500">
                        {new Date(payout.date).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-xs text-zinc-500">{payout.transactionId}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* No data placeholder */}
        {!error && analytics && !analytics.revenueOverTime?.length && !analytics.revenueByType?.length && analytics.totalRevenue === 0 && (
          <Card className="bg-zinc-900 border-zinc-800 mt-8">
            <CardContent className="p-8 text-center">
              <DollarSign className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-400 mb-2">No revenue data yet</p>
              <p className="text-zinc-600 text-sm">Revenue will appear here once your film starts generating sales through BLOXoffice.</p>
            </CardContent>
          </Card>
        )}

          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}