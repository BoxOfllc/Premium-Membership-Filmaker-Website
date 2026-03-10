// WHAT: Displays the film's synopsis and a featured quote on the homepage
// WHY: All text comes from SiteSettings (film_synopsis_short, film_synopsis_long, film_quote)
//      so each filmmaker deployment shows their own story without code changes

import React from 'react';
import { motion } from 'framer-motion';

export default function SynopsisSection({ settings = {} }) {
  const synopsisShort = settings.film_synopsis_short || '';
  const synopsisLong = settings.film_synopsis_long || '';
  const filmQuote = settings.film_quote || '';

  // WHAT: If no synopsis content is configured yet, hide the section entirely
  // WHY: New deployments shouldn't show empty placeholder text to public visitors
  if (!synopsisShort && !synopsisLong) return null;

  return (
    <section id="about" className="relative py-32 bg-black">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-zinc-950 to-black" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <span className="text-xs tracking-[0.4em] uppercase text-red-500/80 mb-6 block">
            The Story
          </span>
          
          {synopsisShort && (
            <p className="text-2xl md:text-3xl lg:text-4xl text-white/90 font-extralight leading-relaxed">
              {synopsisShort}
            </p>
          )}
          
          {synopsisLong && (
            <>
              <div className="w-24 h-px bg-gradient-to-r from-transparent via-red-500/50 to-transparent mx-auto my-12" />
              <p className="text-lg md:text-xl text-zinc-400 font-light leading-relaxed max-w-2xl mx-auto">
                {synopsisLong}
              </p>
            </>
          )}

          {filmQuote && (
            <motion.blockquote
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="mt-16 text-zinc-500 italic text-lg"
            >
              "{filmQuote}"
            </motion.blockquote>
          )}
        </motion.div>
      </div>
    </section>
  );
}