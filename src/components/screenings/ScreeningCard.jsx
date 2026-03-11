// WHAT: Reusable card component for displaying a single screening event
// WHY: Used on both the public Screenings page and admin management — keeps UI consistent

import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Clock, Ticket, Star, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

// WHAT: Maps screening type to a human-readable label
const typeLabels = {
  premiere: 'Premiere',
  festival: 'Festival',
  theatrical: 'Theatrical',
  community: 'Community',
  private: 'Private',
  virtual: 'Virtual',
  other: 'Event'
};

// WHAT: Maps screening status to badge color
const statusStyles = {
  upcoming: 'bg-green-500/20 text-green-300 border-green-500/30',
  sold_out: 'bg-red-500/20 text-red-300 border-red-500/30',
  cancelled: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
  completed: 'bg-zinc-500/20 text-zinc-500 border-zinc-500/30'
};

export default function ScreeningCard({ screening, variant = 'public' }) {
  const screeningDate = new Date(screening.screening_date);
  const isPast = screeningDate < new Date();
  const canBuyTickets = screening.status === 'upcoming' && screening.ticket_url && !isPast;

  return (
    <Card className={`bg-zinc-900 border-zinc-800 overflow-hidden transition-all hover:border-zinc-700 ${
      screening.is_featured ? 'ring-1 ring-red-500/30' : ''
    }`}>
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          {/* Date block — visually prominent */}
          <div className="bg-zinc-800/50 p-6 flex flex-col items-center justify-center min-w-[120px] border-b md:border-b-0 md:border-r border-zinc-700">
            <span className="text-red-400 text-sm font-medium uppercase">
              {format(screeningDate, 'MMM')}
            </span>
            <span className="text-white text-3xl font-light">
              {format(screeningDate, 'd')}
            </span>
            <span className="text-zinc-500 text-xs">
              {format(screeningDate, 'yyyy')}
            </span>
          </div>

          {/* Event details */}
          <div className="flex-1 p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {screening.is_featured && (
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  )}
                  <h3 className="text-lg font-medium text-white">{screening.title}</h3>
                  <Badge className={statusStyles[screening.status] || statusStyles.upcoming}>
                    {screening.status === 'upcoming' ? (isPast ? 'Completed' : 'Upcoming') : screening.status.replace('_', ' ')}
                  </Badge>
                  <Badge variant="outline" className="text-zinc-400 border-zinc-700 text-xs">
                    {typeLabels[screening.screening_type] || 'Event'}
                  </Badge>
                </div>

                {/* Venue and time info */}
                <div className="space-y-1.5 mt-3">
                  <div className="flex items-center gap-2 text-sm text-zinc-400">
                    <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{format(screeningDate, 'EEEE, MMMM d, yyyy · h:mm a')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-zinc-400">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>
                      {screening.venue_name}
                      {screening.city && ` · ${screening.city}`}
                      {screening.state_province && `, ${screening.state_province}`}
                    </span>
                  </div>
                  {screening.ticket_price !== undefined && screening.ticket_price !== null && (
                    <div className="flex items-center gap-2 text-sm text-zinc-400">
                      <Ticket className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{screening.ticket_price === 0 ? 'Free Event' : `$${screening.ticket_price.toFixed(2)}`}</span>
                    </div>
                  )}
                </div>

                {screening.description && (
                  <p className="text-sm text-zinc-500 mt-3 line-clamp-2">{screening.description}</p>
                )}
              </div>

              {/* Ticket CTA */}
              {canBuyTickets && variant === 'public' && (
                <a href={screening.ticket_url} target="_blank" rel="noopener noreferrer">
                  <Button className="bg-red-600 hover:bg-red-700 whitespace-nowrap">
                    <Ticket className="w-4 h-4 mr-2" />
                    Get Tickets
                    <ExternalLink className="w-3 h-3 ml-1.5" />
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}