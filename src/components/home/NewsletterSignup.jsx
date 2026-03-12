import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Check, Loader2 } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { base44 } from '@/api/base44Client';

export default function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setStatus('loading');
    
    try {
      // WHAT: Route fan creation through the registerFan backend function
      // WHY: Fan entity now requires admin RLS on create. The backend function
      //      enforces a strict field allowlist so callers cannot spoof patron_level,
      //      engagement_score, donation_amount, or any other system-controlled field.
      //      Deduplication is also handled server-side.
      const response = await base44.functions.invoke('registerFan', {
        email: email.toLowerCase(),
        name: name || null
      });

      if (!response.data?.success) {
        throw new Error(response.data?.error || 'Registration failed');
      }
      
      setStatus('success');
      setEmail('');
      setName('');
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="relative py-32 bg-gradient-to-b from-zinc-950 to-black">
      <div className="max-w-2xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="text-xs tracking-[0.4em] uppercase text-red-500/80 mb-4 block">
            Stay Updated
          </span>
          <h2 className="text-3xl md:text-4xl font-extralight text-white tracking-tight mb-4">
            Join the Inner Circle
          </h2>
          <p className="text-zinc-400 mb-10 max-w-md mx-auto">
            Get exclusive updates on screenings, behind-the-scenes content, and release news.
          </p>

          {status === 'success' ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-center gap-3 text-green-400"
            >
              <Check className="w-6 h-6" />
              <span className="text-lg">You're on the list!</span>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  type="text"
                  placeholder="Your name (optional)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="flex-1 bg-zinc-900/50 border-zinc-800 text-white placeholder:text-zinc-600 h-12 px-5 rounded-xl focus:ring-red-500 focus:border-red-500"
                />
                <Input
                  type="email"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="flex-1 bg-zinc-900/50 border-zinc-800 text-white placeholder:text-zinc-600 h-12 px-5 rounded-xl focus:ring-red-500 focus:border-red-500"
                />
                <Button 
                  type="submit"
                  disabled={status === 'loading'}
                  className="h-12 px-8 bg-red-600 hover:bg-red-700 text-white rounded-xl"
                >
                  {status === 'loading' ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Subscribe
                    </>
                  )}
                </Button>
              </div>
              
              {status === 'error' && (
                <p className="text-red-400 text-sm">Something went wrong. Please try again.</p>
              )}
              
              <p className="text-xs text-zinc-600">
                We respect your privacy. Unsubscribe anytime.
              </p>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}