// WHAT: Form component for creating/editing screening events
// WHY: Separated from the admin page for maintainability — keeps page file small

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save, X } from 'lucide-react';

const emptyForm = {
  title: '',
  screening_date: '',
  venue_name: '',
  venue_address: '',
  city: '',
  state_province: '',
  country: 'US',
  description: '',
  ticket_url: '',
  ticket_price: '',
  screening_type: 'theatrical',
  status: 'upcoming',
  image_url: '',
  is_featured: false,
  capacity: '',
  notes: ''
};

export default function ScreeningForm({ screening, onSubmit, onCancel, isSubmitting }) {
  // WHAT: Populate form with existing screening data or empty defaults
  // WHY: Same form handles both create and edit flows
  const [form, setForm] = useState(() => {
    if (!screening) return { ...emptyForm };
    return {
      title: screening.title || '',
      screening_date: screening.screening_date ? screening.screening_date.substring(0, 16) : '',
      venue_name: screening.venue_name || '',
      venue_address: screening.venue_address || '',
      city: screening.city || '',
      state_province: screening.state_province || '',
      country: screening.country || 'US',
      description: screening.description || '',
      ticket_url: screening.ticket_url || '',
      ticket_price: screening.ticket_price !== undefined && screening.ticket_price !== null ? String(screening.ticket_price) : '',
      screening_type: screening.screening_type || 'theatrical',
      status: screening.status || 'upcoming',
      image_url: screening.image_url || '',
      is_featured: screening.is_featured || false,
      capacity: screening.capacity ? String(screening.capacity) : '',
      notes: screening.notes || ''
    };
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.screening_date || !form.venue_name || !form.city) {
      alert('Please fill in Title, Date/Time, Venue, and City');
      return;
    }

    // WHAT: Build clean data object — convert strings to proper types
    // WHY: Entity expects numbers for price/capacity, ISO string for date
    const data = {
      ...form,
      screening_date: new Date(form.screening_date).toISOString(),
      ticket_price: form.ticket_price ? parseFloat(form.ticket_price) : 0,
      capacity: form.capacity ? parseInt(form.capacity) : undefined
    };

    onSubmit(data);
  };

  const updateField = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-white font-light">
          {screening ? 'Edit Screening' : 'Add Screening'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Row 1: Title + Type */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-2">
              <Label className="text-zinc-400">Event Title *</Label>
              <Input
                placeholder="e.g., Premiere Night at Sundance"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">Screening Type</Label>
              <Select value={form.screening_type} onValueChange={(v) => updateField('screening_type', v)}>
                <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-800 border-zinc-700">
                  <SelectItem value="premiere">Premiere</SelectItem>
                  <SelectItem value="festival">Festival</SelectItem>
                  <SelectItem value="theatrical">Theatrical</SelectItem>
                  <SelectItem value="community">Community</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="virtual">Virtual</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 2: Date + Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-400">Date & Time *</Label>
              <Input
                type="datetime-local"
                value={form.screening_date}
                onChange={(e) => updateField('screening_date', e.target.value)}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">Status</Label>
              <Select value={form.status} onValueChange={(v) => updateField('status', v)}>
                <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-800 border-zinc-700">
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="sold_out">Sold Out</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">Featured</Label>
              <div className="flex items-center gap-3 pt-2">
                <Switch
                  checked={form.is_featured}
                  onCheckedChange={(v) => updateField('is_featured', v)}
                />
                <span className="text-sm text-zinc-400">
                  {form.is_featured ? 'Highlighted on public page' : 'Standard listing'}
                </span>
              </div>
            </div>
          </div>

          {/* Row 3: Venue */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-400">Venue Name *</Label>
              <Input
                placeholder="e.g., Egyptian Theatre"
                value={form.venue_name}
                onChange={(e) => updateField('venue_name', e.target.value)}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">Venue Address</Label>
              <Input
                placeholder="e.g., 6712 Hollywood Blvd"
                value={form.venue_address}
                onChange={(e) => updateField('venue_address', e.target.value)}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
          </div>

          {/* Row 4: City, State, Country */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-400">City *</Label>
              <Input
                placeholder="e.g., Los Angeles"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">State / Province</Label>
              <Input
                placeholder="e.g., CA"
                value={form.state_province}
                onChange={(e) => updateField('state_province', e.target.value)}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">Country</Label>
              <Input
                placeholder="US"
                value={form.country}
                onChange={(e) => updateField('country', e.target.value)}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
          </div>

          {/* Row 5: Ticket URL, Price, Capacity */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-400">Ticket URL</Label>
              <Input
                placeholder="https://eventbrite.com/..."
                value={form.ticket_url}
                onChange={(e) => updateField('ticket_url', e.target.value)}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">Ticket Price (USD)</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0 for free"
                value={form.ticket_price}
                onChange={(e) => updateField('ticket_price', e.target.value)}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">Capacity</Label>
              <Input
                type="number"
                placeholder="Optional"
                value={form.capacity}
                onChange={(e) => updateField('capacity', e.target.value)}
                className="bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
          </div>

          {/* Row 6: Description */}
          <div className="space-y-2">
            <Label className="text-zinc-400">Public Description</Label>
            <Textarea
              placeholder="Details about the event — Q&A, special guests, reception, etc."
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-white min-h-20"
            />
          </div>

          {/* Row 7: Admin Notes */}
          <div className="space-y-2">
            <Label className="text-zinc-400">Internal Notes (admin only)</Label>
            <Textarea
              placeholder="Private notes — not shown to the public"
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-white min-h-16"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={isSubmitting} className="bg-red-600 hover:bg-red-700">
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
              ) : (
                <><Save className="w-4 h-4 mr-2" /> {screening ? 'Update Screening' : 'Add Screening'}</>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} className="border-zinc-700 text-zinc-300">
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}