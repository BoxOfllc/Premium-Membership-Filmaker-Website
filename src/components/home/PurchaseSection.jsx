import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Disc, Film, Sparkles, Play } from 'lucide-react';
import { Button } from "@/components/ui/button";

const purchaseOptions = [
  {
    id: 'forevervision',
    title: 'ForeverVision™',
    subtitle: 'NFT Ticket',
    description: 'Own the film forever on blockchain. Stream unlimited times.',
    icon: Sparkles,
    color: 'from-purple-500 to-pink-500',
    borderColor: 'border-purple-500/30',
    hoverBg: 'hover:bg-purple-500/10',
    featured: true,
    link: 'https://bloxoffice.net/MovieDetails?movie=69116c639c61c6c65ecae6b6',
    badge: 'Recommended'
  },
  {
    id: 'dvd',
    title: 'DVD',
    subtitle: 'Physical Edition',
    description: 'High-quality DVD with special features and commentary.',
    icon: Disc,
    color: 'from-amber-500 to-orange-500',
    borderColor: 'border-amber-500/30',
    hoverBg: 'hover:bg-amber-500/10',
    link: 'https://bloxoffice.net/MovieDetails?movie=69116c639c61c6c65ecae6b6'
  },
  {
    id: 'vhs',
    title: 'VHS',
    subtitle: 'Collector\'s Edition',
    description: 'Limited retro VHS release for true film collectors.',
    icon: Film,
    color: 'from-red-500 to-rose-500',
    borderColor: 'border-red-500/30',
    hoverBg: 'hover:bg-red-500/10',
    badge: 'Limited'
  }
];

export default function PurchaseSection({ bloxofficeUrl }) {
  return (
    <section className="relative py-32 bg-black overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs tracking-[0.4em] uppercase text-red-500/80 mb-4 block">
            Own The Film
          </span>
          <h2 className="text-4xl md:text-5xl font-extralight text-white tracking-tight">
            Choose Your Format
          </h2>
          <p className="text-zinc-500 mt-4 max-w-md mx-auto">
            Available through BLOXoffice — the future of independent film distribution
          </p>
        </motion.div>

        {/* Purchase Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {purchaseOptions.map((option, index) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <a 
                href={option.link || bloxofficeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full"
              >
                <div className={`
                  relative h-full p-8 rounded-2xl border ${option.borderColor}
                  bg-zinc-900/50 backdrop-blur-sm
                  ${option.hoverBg} transition-all duration-300
                  hover:scale-[1.02] hover:shadow-2xl
                  ${option.featured ? 'ring-1 ring-purple-500/50' : ''}
                  group cursor-pointer
                `}>
                  {/* Badge */}
                  {option.badge && (
                    <span className={`
                      absolute -top-3 left-6 px-3 py-1 text-xs font-medium
                      bg-gradient-to-r ${option.color} text-white rounded-full
                    `}>
                      {option.badge}
                    </span>
                  )}

                  {/* Icon */}
                  <div className={`
                    w-14 h-14 rounded-xl mb-6 flex items-center justify-center
                    bg-gradient-to-br ${option.color} bg-opacity-10
                  `}>
                    <option.icon className="w-7 h-7 text-white" />
                  </div>

                  {/* Content */}
                  <h3 className="text-2xl font-light text-white mb-1">
                    {option.title}
                  </h3>
                  <p className="text-sm text-zinc-500 mb-4">
                    {option.subtitle}
                  </p>
                  <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                    {option.description}
                  </p>

                  {/* CTA */}
                  <div className="flex items-center text-sm font-medium text-white group-hover:text-red-400 transition-colors">
                    <span>Get Now</span>
                    <ExternalLink className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </a>
            </motion.div>
          ))}
        </div>

        {/* BLOXoffice Attribution */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <a 
            href="https://bloxoffice.net"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-300 transition-colors text-sm"
          >
            <span>Powered by</span>
            <span className="font-semibold text-purple-400">BLOXoffice</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
              Blockchain Distribution
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}