import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, Plus, Trash2, Edit, ExternalLink, 
  TrendingDown, DollarSign, Loader2, FileText,
  CheckCircle2, AlertCircle, Download, Upload,
  FileSpreadsheet, Bell, Shield, Database, RefreshCw, Bot
} from 'lucide-react';
import WaterfallAgentChat from '../components/admin/WaterfallAgentChat';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

export default function AdminWaterfall() {
  const [tiers, setTiers] = useState([]);
  const [channels, setChannels] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [revenueData, setRevenueData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddTier, setShowAddTier] = useState(false);
  const [showAddChannel, setShowAddChannel] = useState(false);
  const [editingTier, setEditingTier] = useState(null);
  const [editingChannel, setEditingChannel] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('waterfall');
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentTier, setPaymentTier] = useState(null);
  const [showRevenueDialog, setShowRevenueDialog] = useState(false);
  const [revenueChannel, setRevenueChannel] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [revenueError, setRevenueError] = useState(null);

  useEffect(() => {
    checkAuth();
    loadData();

    // Subscribe to real-time changes from AI agent creating tiers/channels
    const unsubTiers = base44.entities.WaterfallTier.subscribe((event) => {
      loadData();
    });
    const unsubChannels = base44.entities.DistributionChannel.subscribe((event) => {
      loadData();
    });
    const unsubDocs = base44.entities.RightsDocument.subscribe((event) => {
      loadData();
    });

    return () => {
      unsubTiers();
      unsubChannels();
      unsubDocs();
    };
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

  const loadRevenueData = async () => {
    try {
      setRevenueError(null);
      const response = await base44.functions.invoke('getRevenueAnalytics');
      if (response.data && response.data.success !== false) {
        setRevenueData(response.data);
      } else {
        setRevenueError(response.data?.error || 'Failed to load revenue data');
      }
    } catch (error) {
      console.error('Error loading revenue:', error);
      setRevenueError(error.message || 'Failed to connect to BLOXoffice');
    }
  };

  const loadData = async () => {
    try {
      const [tiersData, channelsData, docsData] = await Promise.all([
        base44.entities.WaterfallTier.list('tier_order'),
        base44.entities.DistributionChannel.list('-created_date'),
        base44.entities.RightsDocument.list('-created_date')
      ]);
      
      setTiers(tiersData);
      setChannels(channelsData);
      setDocuments(docsData);

      // Load revenue data from BLOXoffice
      await loadRevenueData();
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshRevenue = async () => {
    setRefreshing(true);
    await loadRevenueData();
    setRefreshing(false);
  };

  const handleAddTier = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    
    try {
      await base44.entities.WaterfallTier.create({
        tier_name: formData.get('tier_name'),
        tier_order: parseInt(formData.get('tier_order')),
        tier_type: formData.get('tier_type'),
        total_amount: parseFloat(formData.get('total_amount')) || 0,
        percentage_share: parseFloat(formData.get('percentage_share')) || null,
        recipient_name: formData.get('recipient_name'),
        recipient_email: formData.get('recipient_email'),
        notes: formData.get('notes')
      });
      
      setShowAddTier(false);
      loadData();
      e.target.reset();
    } catch (error) {
      console.error('Error adding tier:', error);
      alert('Error adding tier: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateTier = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    
    try {
      await base44.entities.WaterfallTier.update(editingTier.id, {
        tier_name: formData.get('tier_name'),
        tier_order: parseInt(formData.get('tier_order')),
        tier_type: formData.get('tier_type'),
        total_amount: parseFloat(formData.get('total_amount')) || 0,
        percentage_share: parseFloat(formData.get('percentage_share')) || null,
        recipient_name: formData.get('recipient_name'),
        recipient_email: formData.get('recipient_email'),
        notes: formData.get('notes')
      });
      
      setEditingTier(null);
      loadData();
    } catch (error) {
      console.error('Error updating tier:', error);
      alert('Error updating tier: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddChannel = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    
    try {
      await base44.entities.DistributionChannel.create({
        channel_name: formData.get('channel_name'),
        channel_type: formData.get('channel_type'),
        platform: formData.get('platform'),
        status: formData.get('status'),
        managed_by_bloxoffice: formData.get('managed_by_bloxoffice') === 'on',
        contract_start_date: formData.get('contract_start_date') || null,
        contract_end_date: formData.get('contract_end_date') || null,
        revenue_share_percentage: parseFloat(formData.get('revenue_share_percentage')) || null,
        territory: formData.get('territory') || 'Worldwide',
        notes: formData.get('notes')
      });
      
      setShowAddChannel(false);
      loadData();
      e.target.reset();
    } catch (error) {
      console.error('Error adding channel:', error);
      alert('Error adding channel: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateChannel = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    
    try {
      await base44.entities.DistributionChannel.update(editingChannel.id, {
        channel_name: formData.get('channel_name'),
        channel_type: formData.get('channel_type'),
        platform: formData.get('platform'),
        status: formData.get('status'),
        managed_by_bloxoffice: formData.get('managed_by_bloxoffice') === 'on',
        contract_start_date: formData.get('contract_start_date') || null,
        contract_end_date: formData.get('contract_end_date') || null,
        revenue_share_percentage: parseFloat(formData.get('revenue_share_percentage')) || null,
        territory: formData.get('territory'),
        notes: formData.get('notes')
      });
      
      setEditingChannel(null);
      loadData();
    } catch (error) {
      console.error('Error updating channel:', error);
      alert('Error updating channel: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTier = async (id) => {
    if (!confirm('Delete this waterfall tier?')) return;
    try {
      await base44.entities.WaterfallTier.delete(id);
      loadData();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteChannel = async (id) => {
    if (!confirm('Delete this distribution channel?')) return;
    try {
      await base44.entities.DistributionChannel.delete(id);
      loadData();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    const paymentAmount = parseFloat(formData.get('payment_amount'));
    
    try {
      const newAmountPaid = (paymentTier.amount_paid || 0) + paymentAmount;
      const isFullyRecouped = newAmountPaid >= (paymentTier.total_amount || 0);

      await base44.entities.WaterfallTier.update(paymentTier.id, {
        amount_paid: newAmountPaid,
        is_recouped: isFullyRecouped
      });
      
      setShowPaymentDialog(false);
      setPaymentTier(null);
      loadData();
    } catch (error) {
      console.error('Error recording payment:', error);
      alert('Error recording payment: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecordChannelRevenue = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    const revenueAmount = parseFloat(formData.get('revenue_amount'));
    
    try {
      const newTotalRevenue = (revenueChannel.total_revenue || 0) + revenueAmount;

      await base44.entities.DistributionChannel.update(revenueChannel.id, {
        total_revenue: newTotalRevenue
      });
      
      setShowRevenueDialog(false);
      setRevenueChannel(null);
      loadData();
    } catch (error) {
      console.error('Error recording revenue:', error);
      alert('Error recording revenue: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendOptOutNotice = async () => {
    if (!confirm('Send opt-out notice to BLOXoffice? This will notify them that you wish to discontinue platform services.')) return;
    
    setIsSubmitting(true);
    try {
      const response = await base44.functions.invoke('sendBloxofficeOptOut');
      if (response.data?.fallback_email_sent) {
        alert('The BLOXoffice opt-out endpoint is not yet available. A fallback opt-out email has been sent to the BLOXoffice support team on your behalf. They will follow up within 5 business days.');
      } else {
        alert('Opt-out notice sent to BLOXoffice successfully');
      }
    } catch (error) {
      console.error('Error sending opt-out:', error);
      alert('Error sending opt-out notice. Please try again or contact BLOXoffice support directly at support@bloxoffice.net');
    } finally {
      setIsSubmitting(false);
    }
  };

  const exportToGoogleSheets = async () => {
    setIsSubmitting(true);
    try {
      await base44.functions.invoke('exportWaterfallToSheets');
      alert('Waterfall data exported to Google Sheets successfully');
    } catch (error) {
      console.error('Error exporting:', error);
      alert('Error exporting to Google Sheets: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateTotalRevenue = () => {
    return revenueData?.totalRevenue || 0;
  };

  const calculateTotalObligations = () => {
    return tiers.reduce((sum, tier) => sum + (tier.total_amount || 0), 0);
  };

  const calculateTotalPaid = () => {
    return tiers.reduce((sum, tier) => sum + (tier.amount_paid || 0), 0);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  const TierForm = ({ tier, onSubmit }) => {
    const [tierType, setTierType] = useState(tier?.tier_type || 'expense');

    return (
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-zinc-400">Tier Name *</Label>
            <Input
              name="tier_name"
              required
              defaultValue={tier?.tier_name}
              placeholder="e.g., Production Costs"
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
          <div>
            <Label className="text-zinc-400">Priority Order *</Label>
            <Input
              name="tier_order"
              type="number"
              required
              defaultValue={tier?.tier_order || 1}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
        </div>

        <div>
          <Label className="text-zinc-400">Tier Type *</Label>
          <select
            name="tier_type"
            value={tierType}
            onChange={(e) => setTierType(e.target.value)}
            required
            className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
          >
            <option value="expense">Production Expense</option>
            <option value="investor">Investor Payback</option>
            <option value="deferred">Deferred Compensation</option>
            <option value="backend">Backend Participation</option>
            <option value="profit_share">Profit Share</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-zinc-400">Total Amount</Label>
            <Input
              name="total_amount"
              type="number"
              step="0.01"
              defaultValue={tier?.total_amount}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
          <div>
            <Label className="text-zinc-400">Percentage Share (%)</Label>
            <Input
              name="percentage_share"
              type="number"
              step="0.01"
              defaultValue={tier?.percentage_share}
              placeholder="For profit share tiers"
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-zinc-400">Recipient Name</Label>
            <Input
              name="recipient_name"
              defaultValue={tier?.recipient_name}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
          <div>
            <Label className="text-zinc-400">Recipient Email</Label>
            <Input
              name="recipient_email"
              type="email"
              defaultValue={tier?.recipient_email}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
        </div>

        <div>
          <Label className="text-zinc-400">Notes</Label>
          <Textarea
            name="notes"
            defaultValue={tier?.notes}
            className="bg-zinc-800 border-zinc-700 text-white h-20"
          />
        </div>

        <div className="flex gap-2 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => tier ? setEditingTier(null) : setShowAddTier(false)}
            className="flex-1 border-zinc-700 text-zinc-300"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-red-600 hover:bg-red-700"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : tier ? 'Update Tier' : 'Add Tier'}
          </Button>
        </div>
      </form>
    );
  };

  const ChannelForm = ({ channel, onSubmit }) => {
    return (
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-zinc-400">Channel Name *</Label>
            <Input
              name="channel_name"
              required
              defaultValue={channel?.channel_name}
              placeholder="e.g., Roku Channel"
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
          <div>
            <Label className="text-zinc-400">Platform</Label>
            <Input
              name="platform"
              defaultValue={channel?.platform}
              placeholder="e.g., Roku, Amazon Prime"
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-zinc-400">Channel Type *</Label>
            <select
              name="channel_type"
              required
              defaultValue={channel?.channel_type || 'FAST'}
              className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
            >
              <option value="FAST">FAST (Free Ad-Supported TV)</option>
              <option value="TVOD">TVOD (Transactional VOD)</option>
              <option value="SVOD">SVOD (Subscription VOD)</option>
              <option value="AVOD">AVOD (Ad-Supported VOD)</option>
              <option value="THEATRICAL">Theatrical</option>
              <option value="AIRLINE">Airline</option>
              <option value="CRUISE">Cruise</option>
              <option value="HOTEL">Hotel</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <Label className="text-zinc-400">Status *</Label>
            <select
              name="status"
              required
              defaultValue={channel?.status || 'pending'}
              className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
            >
              <option value="pending">Pending Approval</option>
              <option value="approved">Approved</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 bg-zinc-800/50 rounded-lg">
          <Switch
            name="managed_by_bloxoffice"
            defaultChecked={channel?.managed_by_bloxoffice}
          />
          <Label className="text-zinc-400 cursor-pointer">
            Managed by BLOXoffice
          </Label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-zinc-400">Contract Start Date</Label>
            <Input
              name="contract_start_date"
              type="date"
              defaultValue={channel?.contract_start_date}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
          <div>
            <Label className="text-zinc-400">Contract End Date</Label>
            <Input
              name="contract_end_date"
              type="date"
              defaultValue={channel?.contract_end_date}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-zinc-400">Revenue Share (%)</Label>
            <Input
              name="revenue_share_percentage"
              type="number"
              step="0.01"
              defaultValue={channel?.revenue_share_percentage}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
          <div>
            <Label className="text-zinc-400">Territory</Label>
            <Input
              name="territory"
              defaultValue={channel?.territory || 'Worldwide'}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
        </div>

        <div>
          <Label className="text-zinc-400">Notes</Label>
          <Textarea
            name="notes"
            defaultValue={channel?.notes}
            className="bg-zinc-800 border-zinc-700 text-white h-20"
          />
        </div>

        <div className="flex gap-2 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => channel ? setEditingChannel(null) : setShowAddChannel(false)}
            className="flex-1 border-zinc-700 text-zinc-300"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-red-600 hover:bg-red-700"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : channel ? 'Update Channel' : 'Add Channel'}
          </Button>
        </div>
      </form>
    );
  };

  const statusColors = {
    pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    approved: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    active: 'bg-green-500/20 text-green-300 border-green-500/30',
    inactive: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30',
    rejected: 'bg-red-500/20 text-red-300 border-red-500/30'
  };

  const tierTypeColors = {
    expense: 'bg-red-500/20 text-red-300',
    investor: 'bg-blue-500/20 text-blue-300',
    deferred: 'bg-purple-500/20 text-purple-300',
    backend: 'bg-green-500/20 text-green-300',
    profit_share: 'bg-amber-500/20 text-amber-300'
  };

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
                <h1 className="text-2xl font-light text-white">Waterfall & Rights Management</h1>
                <p className="text-zinc-500 text-sm mt-1">Track investor obligations, distribution rights, and revenue flow</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={exportToGoogleSheets}
                disabled={isSubmitting}
                variant="outline"
                className="border-zinc-700 text-zinc-300"
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Export to Sheets
              </Button>
              <Button
                onClick={sendOptOutNotice}
                disabled={isSubmitting}
                variant="outline"
                className="border-red-700 text-red-300 hover:bg-red-900/20"
              >
                <Bell className="w-4 h-4 mr-2" />
                Send Opt-Out Notice
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Overview */}
      <div className="border-b border-zinc-800 bg-zinc-900/50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm text-zinc-400 font-medium">Revenue Overview</h3>
            <Button
              onClick={refreshRevenue}
              disabled={refreshing}
              variant="ghost"
              size="sm"
              className="text-zinc-400 hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh from BLOXoffice
            </Button>
          </div>
          
          {revenueError ? (
            <div className="bg-amber-900/20 border border-amber-500/30 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-2 text-amber-400">
                <AlertCircle className="w-4 h-4 mt-0.5" />
                <div>
                  <span className="text-sm">BLOXoffice analytics connection issue</span>
                  <p className="text-xs text-zinc-500 mt-1">Revenue data from BLOXoffice is temporarily unavailable. Local waterfall data is still functional. <Link to="/AdminBloxofficeTest" className="text-blue-400 underline">Run Diagnostics</Link></p>
                </div>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Total Revenue (BLOXoffice)</p>
              <p className="text-2xl text-green-400 font-light">{formatCurrency(calculateTotalRevenue())}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-1">Total Obligations</p>
              <p className="text-2xl text-red-400 font-light">{formatCurrency(calculateTotalObligations())}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-1">Amount Paid</p>
              <p className="text-2xl text-blue-400 font-light">{formatCurrency(calculateTotalPaid())}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-1">Available Balance</p>
              <p className="text-2xl text-white font-light">
                {formatCurrency(calculateTotalRevenue() - calculateTotalPaid())}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="waterfall" className="data-[state=active]:bg-zinc-800">
              Waterfall Tiers
            </TabsTrigger>
            <TabsTrigger value="channels" className="data-[state=active]:bg-zinc-800">
              Distribution Channels
            </TabsTrigger>
            <TabsTrigger value="documents" className="data-[state=active]:bg-zinc-800">
              Rights Documents
            </TabsTrigger>
            <TabsTrigger value="bloxoffice" className="data-[state=active]:bg-zinc-800">
              BLOXoffice Management
            </TabsTrigger>
            <TabsTrigger value="ai_assistant" className="data-[state=active]:bg-red-600">
              <Bot className="w-4 h-4 mr-1" />
              AI Assistant
            </TabsTrigger>
          </TabsList>

          {/* Waterfall Tab */}
          <TabsContent value="waterfall" className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg text-white font-light">Investor & Payment Obligations</h3>
              <Button onClick={() => setShowAddTier(true)} className="bg-red-600 hover:bg-red-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Tier
              </Button>
            </div>

            {tiers.length === 0 ? (
              <Card className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-12 text-center">
                  <TrendingDown className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                  <p className="text-zinc-500">No waterfall tiers defined yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {tiers.map((tier) => {
                  const remainingAmount = (tier.total_amount || 0) - (tier.amount_paid || 0);
                  const percentPaid = tier.total_amount ? (tier.amount_paid / tier.total_amount) * 100 : 0;

                  return (
                    <Card key={tier.id} className="bg-zinc-900 border-zinc-800">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <Badge variant="outline" className="border-zinc-700 text-zinc-400">
                                Priority {tier.tier_order}
                              </Badge>
                              <Badge className={tierTypeColors[tier.tier_type]}>
                                {tier.tier_type.replace(/_/g, ' ')}
                              </Badge>
                              {tier.is_recouped && (
                                <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Recouped
                                </Badge>
                              )}
                            </div>
                            <h4 className="text-xl text-white font-medium">{tier.tier_name}</h4>
                            {tier.recipient_name && (
                              <p className="text-sm text-zinc-400 mt-1">Recipient: {tier.recipient_name}</p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setPaymentTier(tier);
                                setShowPaymentDialog(true);
                              }}
                              className="border-green-700 text-green-300 hover:bg-green-900/20"
                            >
                              <DollarSign className="w-4 h-4 mr-1" />
                              Record Payment
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => setEditingTier(tier)}
                              className="text-zinc-400 hover:text-white"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDeleteTier(tier.id)}
                              className="text-zinc-400 hover:text-red-400"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-xs text-zinc-500 mb-1">Total Obligation</p>
                            <p className="text-lg text-white font-light">{formatCurrency(tier.total_amount)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-zinc-500 mb-1">Amount Paid</p>
                            <p className="text-lg text-green-400 font-light">{formatCurrency(tier.amount_paid)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-zinc-500 mb-1">Remaining</p>
                            <p className="text-lg text-red-400 font-light">{formatCurrency(remainingAmount)}</p>
                          </div>
                        </div>

                        {tier.total_amount > 0 && (
                          <div>
                            <div className="flex justify-between text-xs text-zinc-500 mb-1">
                              <span>Recoupment Progress</span>
                              <span>{percentPaid.toFixed(1)}%</span>
                            </div>
                            <Progress value={percentPaid} className="h-2" />
                          </div>
                        )}

                        {tier.percentage_share && (
                          <div className="mt-3 pt-3 border-t border-zinc-800">
                            <p className="text-sm text-zinc-400">
                              Profit Share: <span className="text-white">{tier.percentage_share}%</span>
                            </p>
                          </div>
                        )}

                        {tier.notes && (
                          <div className="mt-3 pt-3 border-t border-zinc-800">
                            <p className="text-xs text-zinc-500">{tier.notes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Distribution Channels Tab */}
          <TabsContent value="channels" className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg text-white font-light">Distribution Channels & Approvals</h3>
              <Button onClick={() => setShowAddChannel(true)} className="bg-red-600 hover:bg-red-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Channel
              </Button>
            </div>

            {channels.length === 0 ? (
              <Card className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-12 text-center">
                  <Database className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                  <p className="text-zinc-500">No distribution channels added yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {channels.map((channel) => (
                  <Card key={channel.id} className="bg-zinc-900 border-zinc-800">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h4 className="text-lg text-white font-medium mb-1">{channel.channel_name}</h4>
                          {channel.platform && (
                            <p className="text-sm text-zinc-400">{channel.platform}</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setEditingChannel(channel)}
                            className="text-zinc-400 hover:text-white"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDeleteChannel(channel.id)}
                            className="text-zinc-400 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        <Badge className={statusColors[channel.status]}>
                          {channel.status}
                        </Badge>
                        <Badge variant="outline" className="border-zinc-700 text-zinc-400">
                          {channel.channel_type}
                        </Badge>
                        {channel.managed_by_bloxoffice && (
                          <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                            <Shield className="w-3 h-3 mr-1" />
                            BLOXoffice Managed
                          </Badge>
                        )}
                      </div>

                      <div className="space-y-2 text-sm">
                        {channel.territory && (
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Territory:</span>
                            <span className="text-zinc-300">{channel.territory}</span>
                          </div>
                        )}
                        {channel.revenue_share_percentage && (
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Revenue Share:</span>
                            <span className="text-zinc-300">{channel.revenue_share_percentage}%</span>
                          </div>
                        )}
                        {channel.contract_end_date && (
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Contract Expires:</span>
                            <span className="text-zinc-300">
                              {new Date(channel.contract_end_date).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between pt-2 border-t border-zinc-800">
                          <span className="text-zinc-500">Revenue:</span>
                          <span className="text-green-400 font-medium">{formatCurrency(channel.total_revenue || 0)}</span>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRevenueChannel(channel);
                          setShowRevenueDialog(true);
                        }}
                        className="w-full mt-3 border-green-700 text-green-300 hover:bg-green-900/20"
                      >
                        <DollarSign className="w-4 h-4 mr-2" />
                        Log Revenue
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents" className="mt-6">
            <div className="mb-6">
              <h3 className="text-lg text-white font-light mb-2">Rights & Legal Documents</h3>
              <p className="text-sm text-zinc-500">
                Upload and track contracts, releases, and chain of title documents
              </p>
            </div>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardContent className="p-8 text-center text-zinc-500">
                <FileText className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <p>Document management coming soon</p>
                <p className="text-xs mt-2">Future integration with Titlepool Rights Management</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* BLOXoffice Management Tab */}
          <TabsContent value="bloxoffice" className="mt-6">
            <div className="space-y-6">
              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-white font-light flex items-center gap-2">
                    <Shield className="w-5 h-5 text-red-500" />
                    Services Managed by BLOXoffice
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {channels.filter(c => c.managed_by_bloxoffice).length === 0 ? (
                    <p className="text-zinc-500">No channels currently managed by BLOXoffice</p>
                  ) : (
                    channels.filter(c => c.managed_by_bloxoffice).map(channel => (
                      <div key={channel.id} className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg">
                        <div>
                          <p className="text-white font-medium">{channel.channel_name}</p>
                          <p className="text-xs text-zinc-500">{channel.channel_type} • {channel.status}</p>
                        </div>
                        <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                          Active Management
                        </Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-white font-light flex items-center gap-2">
                    <ExternalLink className="w-5 h-5 text-red-500" />
                    BLOXoffice Portal Access
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-zinc-400 text-sm">
                    Access your BLOXoffice filmmaker portal for advanced features:
                  </p>
                  <div className="space-y-2">
                    <a 
                      href="https://bloxoffice.net/filmmaker/artwork-portal" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg hover:bg-zinc-800 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <Upload className="w-5 h-5 text-red-400" />
                        <div>
                          <p className="text-white font-medium">Artwork Creation Portal</p>
                          <p className="text-xs text-zinc-500">Design posters, DVD/Blu-ray covers, and key art</p>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                    </a>

                    <a 
                      href="https://bloxoffice.net/filmmaker/physical-media" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg hover:bg-zinc-800 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <Database className="w-5 h-5 text-red-400" />
                        <div>
                          <p className="text-white font-medium">Physical Media Production</p>
                          <p className="text-xs text-zinc-500">Order DVDs, Blu-rays, VHS through BLOXoffice</p>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                    </a>

                    <a 
                      href="https://bloxoffice.net/filmmaker/dashboard" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg hover:bg-zinc-800 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <TrendingDown className="w-5 h-5 text-red-400" />
                        <div>
                          <p className="text-white font-medium">BLOXoffice Filmmaker Dashboard</p>
                          <p className="text-xs text-zinc-500">Full analytics and distribution management</p>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-red-900/10 border-red-500/30">
                <CardHeader>
                  <CardTitle className="text-red-400 font-light flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Opt-Out from BLOXoffice Platform
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-zinc-400 text-sm">
                    If you wish to discontinue BLOXoffice services and manage distribution independently, 
                    you can send an opt-out notice. This will notify BLOXoffice of your intent to leave the platform.
                  </p>
                  <p className="text-xs text-zinc-500">
                    Note: Existing contracts and obligations will need to be fulfilled before transition is complete.
                  </p>
                  <Button
                    onClick={sendOptOutNotice}
                    disabled={isSubmitting}
                    variant="outline"
                    className="border-red-700 text-red-300 hover:bg-red-900/20"
                  >
                    <Bell className="w-4 h-4 mr-2" />
                    {isSubmitting ? 'Sending...' : 'Send Opt-Out Notice'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* AI Assistant Tab */}
          <TabsContent value="ai_assistant" className="mt-6">
            <WaterfallAgentChat />
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Tier Dialog */}
      <Dialog open={showAddTier} onOpenChange={setShowAddTier}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">Add Waterfall Tier</DialogTitle>
          </DialogHeader>
          <TierForm onSubmit={handleAddTier} />
        </DialogContent>
      </Dialog>

      {/* Edit Tier Dialog */}
      <Dialog open={!!editingTier} onOpenChange={(open) => !open && setEditingTier(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Waterfall Tier</DialogTitle>
          </DialogHeader>
          {editingTier && <TierForm tier={editingTier} onSubmit={handleUpdateTier} />}
        </DialogContent>
      </Dialog>

      {/* Add Channel Dialog */}
      <Dialog open={showAddChannel} onOpenChange={setShowAddChannel}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">Add Distribution Channel</DialogTitle>
          </DialogHeader>
          <ChannelForm onSubmit={handleAddChannel} />
        </DialogContent>
      </Dialog>

      {/* Edit Channel Dialog */}
      <Dialog open={!!editingChannel} onOpenChange={(open) => !open && setEditingChannel(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Distribution Channel</DialogTitle>
          </DialogHeader>
          {editingChannel && <ChannelForm channel={editingChannel} onSubmit={handleUpdateChannel} />}
        </DialogContent>
      </Dialog>

      {/* Record Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Record Payment</DialogTitle>
          </DialogHeader>
          {paymentTier && (
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div className="bg-zinc-800/50 rounded-lg p-4 space-y-2">
                <p className="text-sm text-zinc-400">Tier:</p>
                <p className="text-white font-medium">{paymentTier.tier_name}</p>
                <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-zinc-700">
                  <div>
                    <p className="text-xs text-zinc-500">Already Paid</p>
                    <p className="text-white">{formatCurrency(paymentTier.amount_paid || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Remaining</p>
                    <p className="text-red-400">{formatCurrency((paymentTier.total_amount || 0) - (paymentTier.amount_paid || 0))}</p>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-zinc-400">Payment Amount *</Label>
                <Input
                  name="payment_amount"
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  className="bg-zinc-800 border-zinc-700 text-white"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowPaymentDialog(false)}
                  className="flex-1 border-zinc-700 text-zinc-300"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Record Payment'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Record Channel Revenue Dialog */}
      <Dialog open={showRevenueDialog} onOpenChange={setShowRevenueDialog}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Log Channel Revenue</DialogTitle>
          </DialogHeader>
          {revenueChannel && (
            <form onSubmit={handleRecordChannelRevenue} className="space-y-4">
              <div className="bg-zinc-800/50 rounded-lg p-4 space-y-2">
                <p className="text-sm text-zinc-400">Channel:</p>
                <p className="text-white font-medium">{revenueChannel.channel_name}</p>
                <div className="mt-3 pt-3 border-t border-zinc-700">
                  <p className="text-xs text-zinc-500">Current Total Revenue</p>
                  <p className="text-green-400 text-lg">{formatCurrency(revenueChannel.total_revenue || 0)}</p>
                </div>
              </div>

              <div>
                <Label className="text-zinc-400">Revenue Amount *</Label>
                <Input
                  name="revenue_amount"
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  className="bg-zinc-800 border-zinc-700 text-white"
                />
                <p className="text-xs text-zinc-500 mt-1">Enter the additional revenue to log for this channel</p>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowRevenueDialog(false)}
                  className="flex-1 border-zinc-700 text-zinc-300"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Log Revenue'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}