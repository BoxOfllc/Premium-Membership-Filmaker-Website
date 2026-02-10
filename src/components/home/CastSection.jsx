import React from 'react';
import { motion } from 'framer-motion';

const castMembers = [
  {
    name: 'Sarah Utterback',
    role: 'Melissa Henderson',
    image: 'https://m.media-amazon.com/images/M/MV5BYzQ2ZDMzYWEtNGRkMy00MjNjLWI5ZWUtYTM4Mzc5NzU0ZmUzXkEyXkFqcGc@._V1_QL75_UX140_CR0,12,140,140_.jpg'
  },
  {
    name: 'Paul James',
    role: 'Scott Henderson',
    image: 'https://m.media-amazon.com/images/M/MV5BYWRmMWQzYWItNjU5NC00ZjZlLTg0MWItN2JjYzE4ZGU1ZmRlXkEyXkFqcGc@._V1_QL75_UX140_CR0,12,140,140_.jpg'
  },
  {
    name: 'Naiyah D. Scaife',
    role: 'Alex',
    image: null
  },
  {
    name: 'Brandon Van Vliet',
    role: 'Tyler',
    image: 'https://m.media-amazon.com/images/M/MV5BOTI1MmY3MmItOGZjOS00MjhjLTlmMmYtYWY2ZmNmZTFjNmU4XkEyXkFqcGc@._V1_QL75_UX140_CR0,12,140,140_.jpg'
  },
  {
    name: 'Raye Birk',
    role: 'Dr. Bill Larson',
    image: 'https://m.media-amazon.com/images/M/MV5BODkwNzQ4OTU2M15BMl5BanBnXkFtZTgwMzI5NzMwNjM@._V1_QL75_UX140_CR0,1,140,140_.jpg'
  },
  {
    name: 'Billy Aaron Brown',
    role: 'Kevin',
    image: 'https://m.media-amazon.com/images/M/MV5BOGRhMDljMzQtNjg1Yi00MzcxLThkNzMtZDA4OGYxZGE0YjRmXkEyXkFqcGc@._V1_QL75_UX140_CR0,12,140,140_.jpg'
  }
];

const crew = [
  { role: 'Director', name: 'William J. Cox' },
  { role: 'Writers', name: 'Elyse Forbes, Jon Leif Julsrud, William J. Cox' },
  { role: 'Producers', name: 'Jon L. Julsrud and Sara Hamilton' }
];

export default function CastSection() {
  return (
    <section id="cast" className="relative py-32 bg-black">
      <div className="max-w-6xl mx-auto px-6">
        {/* Cast */}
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mb-20">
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

        {/* Crew */}
        <div className="border-t border-zinc-800 pt-16">
          <div className="grid md:grid-cols-3 gap-8">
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
      </div>
    </section>
  );
}