// WHAT: Public-facing screening calendar page — shows upcoming events with ticket links
// WHY: Fans and press need to see where and when the film is screening and buy tickets

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin, Filter, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from 'framer-motion';
import Navigation from '../components/home/Navigation';
import Footer from '../components/home/Footer';
import SEOHead from '../components/SEOHead';
import ScreeningCard from '../components/screenings/ScreeningCard';

export default function Screenings() {
  const [typeFilter, setTypeFilter] = useState('all');
  const [settings, setSettings] = useState({});

  // WHAT: Load site settings for Navigation/Footer and film title
  // WHY: Template must pull all display text from SiteSettings, not hardcode
  React.useEffect(() => {
    const load = async () => {
      const all = await base44.entities.SiteSettings.list();
      const map = {};
      all.forEach(s => { map[s.setting_key] = s.value; });
      setSettings(map);
    };
    load();
  }, []);

  // WHAT: Fetch screenings — only upcoming/sold_out statuses for the public page
  // WHY: Fans shouldn't see cancelled or completed events cluttering the calendar
  const { data: screenings = [], isLoading } = useQuery({
    queryKey: ['screenings-public'],
    queryFn: async () => {
      const all = await base44.entities.Screening.list('screening_date');
      // WHAT: Filter to show upcoming and sold_out only — hide cancelled/completed
      // WHY: Public page should be clean — only actionable or interesting events
      return all.filter(s => s.status === 'upcoming' || s.status === 'sold_out');
    },
  });

  const filmTitle = settings.film_title || 'Film';

  // WHAT: Apply type filter from dropdown
  const filtered = typeFilter === 'all'
    ? screenings
    : screenings.filter(s => s.screening_type === typeFilter);

  // WHAT: Separate featured screenings from regular ones
  // WHY: Featured screenings get visual prominence at the top of the page
  const featured = filtered.filter(s => s.is_featured);
  const regular = filtered.filter(s => !s.is_featured);

  return (
    <div className="bg-black min-h-screen">
      <SEOHead
        title={`Screenings | ${filmTitle}`}
        description={`See where ${filmTitle} is screening near you. Buy tickets for upcoming screenings, premieres, and festivals.`}
        keywords={`screenings, ${filmTitle.toLowerCase()}, film events, premiere, festival, tickets`}
        pagePath="/Screenings"
      />
      <Navigation settings={settings} />

      {/* Hero */}
      <div className="pt-24 pb-12 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-light text-white mb-4">
            Screenings & Events
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Find where {filmTitle} is screening near you. Grab tickets before they sell out.
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="max-w-5xl mx-auto px-6 mb-8">
        <div className="flex items-center gap-3">
          <Filter className="w-4 h-4 text-zinc-500" />
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-48 bg-zinc-900 border-zinc-800 text-white">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-800 border-zinc-700">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="premiere">Premieres</SelectItem>
              <SelectItem value="festival">Festivals</SelectItem>
              <SelectItem value="theatrical">Theatrical</SelectItem>
              <SelectItem value="community">Community</SelectItem>
              <SelectItem value="virtual">Virtual</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-sm text-zinc-500">
            {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 pb-24">
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-zinc-500 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Calendar className="w-16 h-16 text-zinc-700 mx-auto mb-6" />
            <h2 className="text-2xl text-white font-light mb-3">No Upcoming Screenings</h2>
            <p className="text-zinc-500 max-w-md mx-auto">
              Stay tuned — new screening dates will be announced soon. 
              Sign up for the newsletter to be the first to know.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Featured screenings */}
            {featured.length > 0 && (
              <div>
                <h2 className="text-sm font-medium text-red-400 uppercase tracking-wider mb-4">
                  Featured Events
                </h2>
                <div className="space-y-4">
                  <AnimatePresence>
                    {featured.map((screening, i) => (
                      <motion.div
                        key={screening.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                      >
                        <ScreeningCard screening={screening} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Regular screenings */}
            {regular.length > 0 && (
              <div>
                {featured.length > 0 && (
                  <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wider mb-4">
                    All Screenings
                  </h2>
                )}
                <div className="space-y-4">
                  <AnimatePresence>
                    {regular.map((screening, i) => (
                      <motion.div
                        key={screening.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <ScreeningCard screening={screening} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Footer settings={settings} />
    </div>
  );
}