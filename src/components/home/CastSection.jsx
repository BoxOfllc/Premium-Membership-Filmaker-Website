// WHAT: Displays cast member photos/roles and crew credits on the homepage
// WHY: Cast and crew data comes from SiteSettings JSON fields (film_cast_json, film_crew_json)
//      so each filmmaker can configure their own cast without touching any code

import React from 'react';
import { motion } from 'framer-motion';

export default function CastSection({ settings = {} }) {
  // WHAT: Parse cast and crew from JSON strings stored in SiteSettings
  // WHY: Structured data stored as JSON in a text field — simple approach that
  //      avoids creating a separate entity for data that rarely changes
  let castMembers = [];
  let crew = [];

  try {
    castMembers = settings.film_cast_json ? JSON.parse(settings.film_cast_json) : [];
  } catch { castMembers = []; }

  try {
    crew = settings.film_crew_json ? JSON.parse(settings.film_crew_json) : [];
  } catch { crew = []; }

  // WHAT: Hide section entirely if no cast or crew data is configured
  // WHY: New deployments shouldn't show an empty Cast & Crew section
  if (castMembers.length === 0 && crew.length === 0) return null;

  return (
    <section id="cast" className="relative py-32 bg-black">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs tracking-[0.4em] uppercase text-red-500/80 mb-4 block">
            Cast & Crew
          </span>
          <h2 className="text-4xl md:text-5xl font-extralight text-white tracking-tight">
            The Ensemble
          </h2>
        </motion.div>

        {/* Cast Grid */}
        {castMembers.length > 0 && (
          <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-${Math.min(castMembers.length, 6)} gap-8 mb-20`}>
            {castMembers.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center group"
              >
                <div className="relative w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden ring-2 ring-zinc-800 group-hover:ring-red-500/50 transition-all">
                  {member.image ? (
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                      <span className="text-2xl text-zinc-600 font-light">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                  )}
                </div>
                <h3 className="text-white font-medium text-sm">{member.name}</h3>
                <p className="text-zinc-500 text-xs mt-1">{member.role}</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* Crew */}
        {crew.length > 0 && (
          <div className="border-t border-zinc-800 pt-16">
            <div className={`grid md:grid-cols-${Math.min(crew.length, 3)} gap-8`}>
              {crew.map((person, index) => (
                <motion.div
                  key={person.role}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center"
                >
                  <span className="text-xs tracking-[0.3em] uppercase text-zinc-600 block mb-2">
                    {person.role}
                  </span>
                  <span className="text-lg text-white font-light">
                    {person.name}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}