/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Tv, Play, ExternalLink, Calendar, Youtube, Users, Radio } from 'lucide-react';

export default function LiveStream() {
  const YOUTUBE_LIVE_URL = "https://www.youtube.com/results?search_query=Bilgi+City+Cricket+League+LIVE";

  const handleWatchLive = () => {
    window.open(YOUTUBE_LIVE_URL, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="broadcast-section" className="py-20 bg-neutral-900 border-t border-b border-white/5 relative overflow-hidden text-white">
      {/* Visual Ambient backdrop glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(212,175,55,0.05)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">

        {/* Editorial Heading */}
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-xs font-bold uppercase tracking-widest text-red-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            Sahara Sports Network
          </span>

          <h2 className="mt-4 text-3xl sm:text-5xl font-bold font-display text-white tracking-tight">
            YOUTUBE <span className="text-gold-500 font-extrabold">LIVE COMMING SOON</span>
          </h2>
          <div className="w-16 h-1 bg-gold-500 mx-auto mt-4 rounded" />

          <p className="text-sm sm:text-base text-neutral-300 max-w-xl mx-auto mt-6 font-light leading-relaxed">
            Stay plugged into Bilgi’s premier tournament from anywhere. Every boundary, classic yorker, and crucial catch delivered live to your screen.
          </p>
        </div>

        {/* Stadium Card Placeholder */}
        <motion.div
          onClick={handleWatchLive}
          whileHover={{ y: -4, borderColor: "rgba(212, 175, 55, 0.3)" }}
          className="mt-10 bg-neutral-950 border border-white/10 rounded-3xl p-8 sm:p-12 relative overflow-hidden group cursor-pointer shadow-2xl transition-all duration-300"
        >
          {/* Decorative background visual resembling pitch neon lights */}
          <div className="absolute inset-0 bg-gradient-to-t from-gold-500/5 via-transparent to-transparent pointer-events-none" />
          <div className="absolute -right-32 -bottom-32 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl group-hover:bg-gold-500/10 transition-all duration-300 pointer-events-none" />

          <div className="flex flex-col items-center relative z-10">
            {/* Play/TV Button Pulsing Accent */}
            <div className="w-20 h-20 bg-gradient-to-br from-gold-500 to-saffron-550 rounded-full flex items-center justify-center text-neutral-950 hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] shadow-xl transition-all duration-300 mb-6 group-hover:scale-110">
              <Play className="w-8 h-8 fill-neutral-950 translate-x-0.5" />
            </div>

            <span className="text-[10px] sm:text-xs font-mono tracking-widest text-gold-450 uppercase font-bold">
              📺 OFFICIAL YOUTUBE STREAMING LINK
            </span>

            <h3 className="mt-2 text-xl sm:text-2xl font-bold font-display text-white">
              Watch BCL 2026 Live matches
            </h3>

            <p className="text-xs text-neutral-400 max-w-md mt-2 leading-relaxed">
              Live match broadcasting will commence soon. Click to open our official sports transmission channel directly on YouTube.
            </p>

            {/* Quick stats / Schedule badge board */}
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-8 pt-6 border-t border-white/5 w-full max-w-md text-xs text-neutral-400">
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-gold-550" />
                <span>4,000+ Fans Expected</span>
              </div>
              <div className="h-4 w-px bg-white/10 hidden sm:block" />
              <div className="flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-gold-550" />
                <span>Live Commentary & Multi-Cam</span>
              </div>
            </div>

            {/* CTA action button */}
            <div className="mt-8">
              <span className="inline-flex items-center gap-2 bg-gold-500 text-neutral-950 font-extrabold text-xs uppercase tracking-wider px-6 py-3 rounded-xl hover:bg-gold-400 transition-all shadow-lg group-hover:translate-y-[-2px]">
                <Youtube className="w-4 h-4 fill-current" /> Open YouTube Live Stream <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </motion.div>

        {/* Live Broadcast Tip info card */}
        <p className="text-[11px] text-neutral-500 mt-4 leading-relaxed max-w-md mx-auto">
          Tip: Subscribe to our channel and click the notification bell 🔔 to get notified instantly when the players enter the cricket pitch.
        </p>

      </div>
    </section>
  );
}
