// WHAT: Admin page for managing screening events (CRUD)
// WHY: Filmmakers need to add/edit/delete screening dates and attach ticket purchase links

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil, Trash2, Calendar, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ScreeningForm from '../components/screenings/ScreeningForm';
import ScreeningCard from '../components/screenings/ScreeningCard';

export default function AdminScreenings() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingScreening, setEditingScreening] = useState(null);
  const queryClient = useQueryClient();

  // WHAT: Auth check — admin only
  // WHY: Screening management is sensitive — only admins can create/edit events
  React.useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await base44.auth.me();
        if (!currentUser || currentUser.role !== 'admin') {
          await base44.auth.redirectToLogin(window.location.href);
          return;
        }
        setUser(currentUser);
      } catch {
        await base44.auth.redirectToLogin(window.location.href);
      }
    };
    checkAuth();
  }, []);

  // WHAT: Fetch all screenings sorted by date (newest first for admin)
  // WHY: Admin needs to see all screenings including past and cancelled ones
  const { data: screenings = [], isLoading } = useQuery({
    queryKey: ['screenings-admin'],
    queryFn: () => base44.entities.Screening.list('-screening_date'),
    enabled: !!user,
  });

  // WHAT: Create a new screening
  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Screening.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenings-admin'] });
      setShowForm(false);
    },
  });

  // WHAT: Update an existing screening
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Screening.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenings-admin'] });
      setShowForm(false);
      setEditingScreening(null);
    },
  });

  // WHAT: Delete a screening
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Screening.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenings-admin'] });
    },
  });

  const handleSubmit = (data) => {
    if (editingScreening) {
      updateMutation.mutate({ id: editingScreening.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (screening) => {
    setEditingScreening(screening);
    setShowForm(true);
  };

  const handleDelete = (screening) => {
    if (!confirm(`Delete "${screening.title}"? This cannot be undone.`)) return;
    deleteMutation.mutate(screening.id);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingScreening(null);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  // WHAT: Stats for the summary cards
  const upcoming = screenings.filter(s => s.status === 'upcoming' && new Date(s.screening_date) >= new Date()).length;
  const soldOut = screenings.filter(s => s.status === 'sold_out').length;
  const completed = screenings.filter(s => s.status === 'completed' || (s.status === 'upcoming' && new Date(s.screening_date) < new Date())).length;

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
                <h1 className="text-2xl font-light text-white flex items-center gap-3">
                  <Calendar className="w-6 h-6 text-red-400" />
                  Screening Calendar
                </h1>
                <p className="text-zinc-500 text-sm mt-1">Manage screening events and ticket links</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/Screenings" className="text-zinc-400 hover:text-white text-sm transition-colors">
                View Public Page →
              </Link>
              <Button
                onClick={() => { setEditingScreening(null); setShowForm(true); }}
                className="bg-red-600 hover:bg-red-700"
              >
                <Plus className="w-4 h-4 mr-2" /> Add Screening
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-zinc-400">Total Events</CardDescription>
              <CardTitle className="text-3xl text-white">{screenings.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-zinc-400">Upcoming</CardDescription>
              <CardTitle className="text-3xl text-green-400">{upcoming}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-zinc-400">Sold Out</CardDescription>
              <CardTitle className="text-3xl text-red-400">{soldOut}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-zinc-400">Completed</CardDescription>
              <CardTitle className="text-3xl text-zinc-400">{completed}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Form */}
        {showForm && (
          <div className="mb-8">
            <ScreeningForm
              screening={editingScreening}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isSubmitting={createMutation.isPending || updateMutation.isPending}
            />
          </div>
        )}

        {/* Screenings list */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-zinc-500 animate-spin" />
          </div>
        ) : screenings.length === 0 ? (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="py-16 text-center">
              <Calendar className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-500">No screenings yet. Add your first screening event above.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {screenings.map((screening) => (
              <div key={screening.id} className="relative group">
                <ScreeningCard screening={screening} variant="admin" />
                {/* Admin action overlay */}
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(screening)}
                    className="bg-zinc-900/90 border-zinc-700 text-blue-400 hover:text-blue-300"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(screening)}
                    className="bg-zinc-900/90 border-zinc-700 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}