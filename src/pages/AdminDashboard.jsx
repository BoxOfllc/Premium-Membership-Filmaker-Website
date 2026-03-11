import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { 
  Image, Users, Mail, Settings, 
  Upload, TrendingUp, UserPlus, FileText, BookOpen, Film, Calendar 
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    mediaCount: 0,
    fanCount: 0,
    subscribedCount: 0,
    newsletterCount: 0
  });
  const [dashboardModules, setDashboardModules] = useState([]);
  const [isLoadingModules, setIsLoadingModules] = useState(true);

  useEffect(() => {
    checkAuth();
    loadStats();
    loadDashboardModules();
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

  const loadStats = async () => {
    try {
      const [media, fans, newsletters] = await Promise.all([
        base44.entities.MediaAsset.list(),
        base44.entities.Fan.list(),
        base44.entities.Newsletter.list()
      ]);

      setStats({
        mediaCount: media.length,
        fanCount: fans.length,
        subscribedCount: fans.filter(f => f.is_subscribed).length,
        newsletterCount: newsletters.filter(n => n.status === 'sent').length
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadDashboardModules = async () => {
    try {
      const modules = await base44.entities.DashboardConfig.filter({ is_enabled: true }, 'display_order');
      setDashboardModules(modules);
    } catch (error) {
      console.error('Error loading dashboard modules:', error);
      // If no modules configured, show all by default
      setDashboardModules([]);
    } finally {
      setIsLoadingModules(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  const quickActions = [
    {
      title: 'Revenue Analytics',
      description: 'Track sales and revenue from BLOXoffice',
      icon: TrendingUp,
      href: '/AdminRevenueAnalytics',
      color: 'from-emerald-500 to-green-500'
    },
    {
      title: 'Trailer Manager',
      description: 'Manage OTT-hosted trailer cuts (HLS streams)',
      icon: Film,
      href: '/AdminTrailers',
      color: 'from-red-500 to-rose-500'
    },
    {
      title: 'Media Manager',
      description: 'Upload key art, stills, and trailers',
      icon: Image,
      href: '/AdminMedia',
      color: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Fan Manager',
      description: 'Manage your fan and patron list',
      icon: Users,
      href: '/AdminFans',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'Newsletters',
      description: 'Send updates to your community',
      icon: Mail,
      href: '/AdminNewsletters',
      color: 'from-red-500 to-orange-500'
    },
    {
      title: 'Drip Campaigns',
      description: 'Automated email sequences for fan nurturing',
      icon: Mail,
      href: '/AdminDripCampaigns',
      color: 'from-orange-500 to-red-500'
    },
    {
      title: 'Waterfall & Rights',
      description: 'Investor payback and distribution management',
      icon: TrendingUp,
      href: '/AdminWaterfall',
      color: 'from-emerald-500 to-teal-500'
    },
    {
      title: 'Screening Calendar',
      description: 'Manage screening events and ticket links',
      icon: Calendar,
      href: '/AdminScreenings',
      color: 'from-rose-500 to-red-500'
    },
    {
      title: 'AI Marketing Assistant',
      description: 'Campaign planning & strategy with AI',
      icon: TrendingUp,
      href: '/AdminMarketingAssistant',
      color: 'from-purple-500 to-violet-500'
    },
    {
      title: 'AI Publicist',
      description: 'Generate marketing materials with AI',
      icon: FileText,
      href: '/AdminPublicist',
      color: 'from-pink-500 to-rose-500'
    },
    {
      title: 'Merchandise Manager',
      description: 'Manage products and NFTs via BLOXoffice',
      icon: Upload,
      href: '/AdminMerchandise',
      color: 'from-amber-500 to-yellow-500'
    },
    {
      title: 'SEO Manager',
      description: 'Optimize search engine visibility',
      icon: TrendingUp,
      href: '/AdminSEO',
      color: 'from-indigo-500 to-purple-500'
    },
    {
      title: 'Site Settings',
      description: 'Configure trailer links and settings',
      icon: Settings,
      href: '/AdminSettings',
      color: 'from-green-500 to-emerald-500'
    },
    {
      title: 'Documentation',
      description: 'System architecture and technical reference',
      icon: BookOpen,
      href: '/AdminDocumentation',
      color: 'from-orange-500 to-amber-500'
    },
    {
      title: 'BLOXoffice Integration',
      description: 'API specs and integration guide for BLOXoffice',
      icon: FileText,
      href: '/AdminBloxofficeIntegration',
      color: 'from-blue-500 to-indigo-500'
    },
    {
      title: 'BLOXoffice Issue Report',
      description: 'API issues report for the BLOXoffice dev team',
      icon: FileText,
      href: '/AdminBloxofficeReport',
      color: 'from-red-500 to-pink-500'
    },
    {
      title: '2.0 Roadmap',
      description: 'View implemented and planned features',
      icon: TrendingUp,
      href: '/AdminRoadmap',
      color: 'from-cyan-500 to-blue-500'
    },
    {
      title: 'Marketing Plan',
      description: 'Interactive Marketing & Distribution Planning tool',
      icon: Film,
      href: '/MarketingPlan',
      color: 'from-red-500 to-orange-500'
    }
  ];

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-light text-white">
                Admin Dashboard
              </h1>
              <p className="text-zinc-500 mt-1">Admin Dashboard</p>
            </div>
            <div className="flex items-center gap-4">
              <Link 
                to="/AdminDashboardSettings"
                className="text-zinc-400 hover:text-white transition-colors text-sm"
              >
                Customize Dashboard
              </Link>
              <Link 
                to="/Home"
                className="text-zinc-400 hover:text-white transition-colors"
              >
                View Site →
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome */}
        <div className="mb-12">
          <h2 className="text-2xl text-white font-light mb-2">
            Welcome back, {user.full_name}
          </h2>
          <p className="text-zinc-500">
            Manage your film's digital presence and connect with your audience
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Media Assets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-white">{stats.mediaCount}</div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Fans
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-white">{stats.fanCount}</div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                <UserPlus className="w-4 h-4" />
                Subscribed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-white">{stats.subscribedCount}</div>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Newsletters Sent
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-light text-white">{stats.newsletterCount}</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-xl text-white font-light mb-6">Quick Actions</h3>
          {isLoadingModules ? (
            <div className="text-center text-zinc-500 py-12">Loading modules...</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(dashboardModules.length > 0 ? dashboardModules : quickActions).map((moduleConfig) => {
                // If we have custom config, use it; otherwise use default quickActions
                const action = moduleConfig.module_data 
                  ? {
                      title: moduleConfig.module_data.title,
                      description: moduleConfig.module_data.description,
                      icon: quickActions.find(a => a.href === moduleConfig.module_data.href)?.icon || TrendingUp,
                      href: moduleConfig.module_data.href,
                      color: moduleConfig.module_data.color
                    }
                  : moduleConfig;

                return (
                  <Link 
                    key={action.title}
                    to={action.href}
                    className="group"
                  >
                    <Card className="h-full bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-all hover:scale-[1.02]">
                      <CardContent className="p-6">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} bg-opacity-10 flex items-center justify-center mb-4`}>
                          <action.icon className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="text-lg text-white font-medium mb-2 group-hover:text-red-400 transition-colors">
                          {action.title}
                        </h4>
                        <p className="text-sm text-zinc-500">
                          {action.description}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Site Map */}
        <div className="mt-12">
          <h3 className="text-xl text-white font-light mb-6">Site Map</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light text-base">Public Pages</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link to="/Home" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Home Page
                </Link>
                <Link to="/Merchandise" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Merchandise Store
                </Link>
                <Link to="/BuyTicket" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Buy Ticket
                </Link>
                <Link to="/Screenings" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Screenings Calendar
                </Link>
                <Link to="/PressKit" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Press Kit
                </Link>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white font-light text-base">Admin Pages</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link to="/AdminDashboard" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Dashboard
                </Link>
                <Link to="/AdminRevenueAnalytics" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Revenue Analytics
                </Link>
                <Link to="/AdminWaterfall" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Waterfall & Rights Management
                </Link>
                <Link to="/AdminScreenings" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Screening Calendar Manager
                </Link>
                <Link to="/AdminMedia" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Media Manager
                </Link>
                <Link to="/AdminFans" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Fan Manager (Inner Circle)
                </Link>
                <Link to="/AdminNewsletters" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Newsletter Manager
                </Link>
                <Link to="/AdminDripCampaigns" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Drip Campaigns
                </Link>
                <Link to="/AdminSEO" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → SEO Manager
                </Link>
                <Link to="/AdminSettings" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Site Settings
                </Link>
                <Link to="/AdminMarketingAssistant" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → AI Marketing Assistant
                </Link>
                <Link to="/AdminPublicist" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → AI Publicist Toolkit
                </Link>
                <Link to="/AdminMerchandise" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Merchandise Manager
                </Link>
                <Link to="/AdminDocumentation" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → System Documentation
                </Link>
                <Link to="/AdminBloxofficeIntegration" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → BLOXoffice Integration Specs
                </Link>
                <Link to="/AdminRoadmap" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → 2.0 Feature Roadmap
                </Link>
                <Link to="/MarketingPlan" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Marketing & Distribution Planner
                </Link>
                <Link to="/AdminBloxofficeReport" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → BLOXoffice Issue Report
                </Link>
                <Link to="/AdminTrailers" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Trailer Manager
                </Link>
                <Link to="/AdminDashboardSettings" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → Dashboard Settings
                </Link>
                <Link to="/AdminBloxofficeTest" className="block text-zinc-400 hover:text-red-400 transition-colors text-sm">
                  → BLOXoffice Diagnostics
                </Link>
                </CardContent>
                </Card>
                </div>
                </div>
        </div>
        </div>
        );
        }