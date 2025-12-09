import React from 'react';
import { motion } from 'framer-motion';

export default function SynopsisSection() {
  return (
    <section id="synopsis" className="relative py-32 bg-black">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-zinc-950 to-black" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          {/* Section Label */}
          <span className="text-xs tracking-[0.4em] uppercase text-red-500/80 mb-6 block">
            The Story
          </span>
          
          {/* Main Synopsis */}
          <p className="text-2xl md:text-3xl lg:text-4xl text-white/90 font-extralight leading-relaxed">
            Melissa and Scott's dream home turns into a{' '}
            <span className="text-red-400 font-light">nightmare</span>{' '}
            for the young couple when they take on new tenants to make ends meet.
          </p>
          
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-red-500/50 to-transparent mx-auto my-12" />
          
          <p className="text-lg md:text-xl text-zinc-400 font-light leading-relaxed max-w-2xl mx-auto">
            As Melissa descends into paranoia and delusion, they must fight to save their 
            unborn child from forces that may—or may not—exist.
          </p>

          {/* Visual Quote */}
          <motion.blockquote
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="mt-16 text-zinc-500 italic text-lg"
          >
            "Every shadow holds a secret. Every smile hides a threat."
          </motion.blockquote>
        </motion.div>
      </div>
    </section>
  );
}