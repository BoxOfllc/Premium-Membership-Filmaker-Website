// WHAT: Admin page to manage automated email drip campaigns
// WHY: Priority #6 — filmmakers need automated email sequences to nurture fans over time
//      without manually sending each email. Supports welcome series, re-engagement, etc.

import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Loader2, Mail, Play } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import DripCampaignCard from '../components/drip/DripCampaignCard';
import DripCampaignForm from '../components/drip/DripCampaignForm';
import DripEnrollmentList from '../components/drip/DripEnrollmentList';

export default function AdminDripCampaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [viewingCampaign, setViewingCampaign] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    checkAuth();
    loadCampaigns();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      if (!user || user.role !== 'admin') {
        await base44.auth.redirectToLogin(window.location.href);
      }
    } catch {
      await base44.auth.redirectToLogin(window.location.href);
    }
  };

  const loadCampaigns = async () => {
    try {
      const data = await base44.entities.DripCampaign.list('-created_date');
      setCampaigns(data);
    } catch (error) {
      console.error('Error loading campaigns:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (formData) => {
    if (editingCampaign) {
      await base44.entities.DripCampaign.update(editingCampaign.id, formData);
    } else {
      await base44.entities.DripCampaign.create(formData);
    }
    setShowForm(false);
    setEditingCampaign(null);
    loadCampaigns();
  };

  const handleEdit = (campaign) => {
    setEditingCampaign(campaign);
    setShowForm(true);
  };

  const handleToggle = async (campaign) => {
    const newStatus = campaign.status === 'active' ? 'paused' : 'active';
    await base44.entities.DripCampaign.update(campaign.id, { status: newStatus });
    loadCampaigns();
  };

  const handleDelete = async (campaign) => {
    if (!confirm(`Delete "${campaign.name}"? This will stop all active enrollments.`)) return;
    await base44.entities.DripCampaign.delete(campaign.id);
    loadCampaigns();
  };

  const handleProcess = async () => {
    setIsProcessing(true);
    try {
      const res = await base44.functions.invoke('processDripCampaigns', {});
      alert(`Processed: ${res.data.emails_sent} emails sent, ${res.data.completed} completed, ${res.data.errors} errors`);
      loadCampaigns();
    } catch (err) {
      alert('Error processing: ' + (err.message || 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  // WHAT: If viewing enrollments for a specific campaign, show that view instead
  if (viewingCampaign) {
    return (
      <div className="min-h-screen bg-zinc-950">
        <div className="border-b border-zinc-800 bg-black">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex items-center gap-4">
              <Link to="/AdminDashboard">
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <h1 className="text-2xl font-light text-white">Drip Campaigns</h1>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 py-8">
          <DripEnrollmentList
            campaign={viewingCampaign}
            onBack={() => setViewingCampaign(null)}
          />
        </div>
      </div>
    );
  }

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
                <h1 className="text-2xl font-light text-white">Drip Campaigns</h1>
                <p className="text-zinc-500 text-sm mt-1">
                  {campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''} •{' '}
                  {campaigns.filter(c => c.status === 'active').length} active
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={isProcessing}
                onClick={handleProcess}
                className="border-zinc-700 text-zinc-300"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
                {isProcessing ? 'Processing...' : 'Process Now'}
              </Button>
              <Button
                onClick={() => { setEditingCampaign(null); setShowForm(true); }}
                className="bg-red-600 hover:bg-red-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Campaign
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {isLoading ? (
          <div className="text-center text-zinc-500 py-12">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            Loading campaigns...
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-16">
            <Mail className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-lg text-white mb-2">No drip campaigns yet</h3>
            <p className="text-zinc-500 text-sm mb-6 max-w-md mx-auto">
              Create automated email sequences to nurture fans — welcome new subscribers,
              re-engage dormant fans, or promote upcoming screenings.
            </p>
            <Button
              onClick={() => { setEditingCampaign(null); setShowForm(true); }}
              className="bg-red-600 hover:bg-red-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Campaign
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {campaigns.map(campaign => (
              <DripCampaignCard
                key={campaign.id}
                campaign={campaign}
                onEdit={handleEdit}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onViewEnrollments={setViewingCampaign}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => { if (!open) { setShowForm(false); setEditingCampaign(null); } }}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingCampaign ? 'Edit Campaign' : 'New Drip Campaign'}
            </DialogTitle>
          </DialogHeader>
          <DripCampaignForm
            campaign={editingCampaign}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditingCampaign(null); }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}