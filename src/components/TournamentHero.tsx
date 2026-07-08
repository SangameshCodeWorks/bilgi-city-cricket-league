/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import CricketLogo from './CricketLogo';
import { PRIZES } from '../data';
import { Award, Trophy, Calendar, MapPin, Tv } from 'lucide-react';
import templeBg from '../assets/images/siddheshwara_temple_bg_1781930666472.jpg';

interface TournamentHeroProps {
  onRegisterClick: () => void;
}

export default function TournamentHero({ onRegisterClick }: TournamentHeroProps) {
  const [timeLeft, setTimeLeft] = useState({ days: 8, hours: 14, minutes: 22, seconds: 45 });

  // Premium Live inauguration countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        } else {
          return { days: 0, hours: 0, minutes: 0, seconds: 0 };
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative pt-12 pb-24 md:py-32 overflow-hidden flex flex-col items-center bg-radial from-slate-900 via-neutral-950 to-black text-white px-4 md:px-8">
      {/* Background Temple Image with medium opacity */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          src={templeBg}
          alt="Shri Siddheshwara Temple Entrance Gateway of Bilgi"
          className="w-full h-full object-cover opacity-50 select-none filter contrast-[1.05] brightness-[0.75]"
          referrerPolicy="no-referrer"
        />
        {/* Soft dark masks to preserve accessibility and text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/65 to-neutral-950/80" />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/50 via-transparent to-neutral-950/50" />
      </div>

      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.06)_0%,transparent_65%)] z-0" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/20 to-transparent z-0" />

      {/* Abstract lines */}
      <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE259" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#12100e" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M-100,50 Q200,300 800,20 Q1200,600 1600,100" fill="none" stroke="url(#lineGrad)" strokeWidth="1.5" />
        <path d="M200,600 Q600,100 1100,800 Q1500,200 1800,900" fill="none" stroke="url(#lineGrad)" strokeWidth="1" />
      </svg>

      {/* Hero Content Grid */}
      <div className="max-w-7xl mx-auto w-full relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

        {/* Left Column: Visual Emblem and Branding */}
        <div className="lg:col-span-5 flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, cubicBezier: [0.16, 1, 0.3, 1] }}
          >
            <CricketLogo size={220} className="md:w-[260px] md:h-[260px] cursor-pointer" />
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-6 inline-flex items-center gap-2 bg-gold-500/10 border border-gold-500/30 px-3.5 py-1.5 rounded-full shadow-lg"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-saffron-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-saffron-500"></span>
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-300">
              ಶ್ರೀ ಸಿದ್ದೇಶ್ವರ ಜಾತ್ರಮೋಹೋತ್ಸವ ಬೀಳಗಿ
            </span>
          </motion.div>
        </div>

        {/* Right Column: Title, Prizes, Countdowns */}
        <div className="lg:col-span-7 flex flex-col text-center lg:text-left items-center lg:items-start">
          <motion.h2
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-500 to-saffron-500 uppercase tracking-[0.3em]"
          >
            Sahara Cricket Committee Presents
          </motion.h2>

          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="mt-2 text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white mb-4 leading-none font-display"
          >
            BILGI CITY <br />
            <span className="gold-gradient-text text-5xl sm:text-7xl md:text-8xl">CRICKET LEAGUE</span>
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-base sm:text-lg text-neutral-400 font-light max-w-xl mb-8 leading-relaxed"
          >
            Experience the ultimate athletic spectacle at the historic Siddheshwar Ground in Bilgi. Assemble your squad, register your players, and claim the ultimate crown.
          </motion.p>

          {/* Countdown Clock */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md mb-8 max-w-xl"
          >
            <div className="text-xs font-semibold text-gold-400 uppercase tracking-widest text-center lg:text-left mb-3">
              📅 Registration Deadline Countdown
            </div>
            <div className="grid grid-cols-4 gap-3 text-center">
              {[
                { val: timeLeft.days, unit: 'Days' },
                { val: timeLeft.hours, unit: 'Hours' },
                { val: timeLeft.minutes, unit: 'Mins' },
                { val: timeLeft.seconds, unit: 'Secs' },
              ].map((item, idx) => (
                <div key={idx} className="bg-black/40 px-3 py-2 rounded-xl border border-white/5">
                  <div className="text-2xl sm:text-3xl font-bold font-mono text-white tracking-widest">
                    {String(item.val).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-xs text-neutral-400 uppercase tracking-wider mt-1">
                    {item.unit}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Call to Actions */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 w-full max-w-xl"
          >
            <button
              id="cta-register-now"
              onClick={onRegisterClick}
              className="flex-1 bg-gradient-to-r from-gold-500 via-gold-400 to-saffron-500 text-black font-extrabold text-sm sm:text-base py-4 px-8 rounded-xl shadow-[0_10px_35px_rgba(212,175,55,0.4)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_15px_45px_rgba(212,175,55,0.5)] cursor-pointer tracking-wider uppercase text-center"
            >
              ⚡ Secure Your Slot (₹200)
            </button>
            <a
              id="cta-read-rules"
              href="#rules-section"
              className="flex-1 bg-neutral-900 border border-white/15 hover:bg-neutral-800 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 tracking-wider uppercase text-sm"
            >
              Rules & Schedule
            </a>
          </motion.div>
        </div>

      </div>

      {/* Prize Cards Row (Gilded Premium Bento Cards Layout) */}
      <div className="max-w-7xl mx-auto w-full relative z-10 mt-20">
        <h3 className="text-center font-display text-2xl lg:text-3xl text-white mb-10 tracking-widest">
          ♛ TOURNAMENT <span className="text-gold-500">PRIZE POOL</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRIZES.map((prize, idx) => (
            <motion.div
              key={idx}
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              whileHover={{ y: -5, scale: 1.02 }}
              className="relative overflow-hidden bg-neutral-950 rounded-2xl border border-white/10 p-6 flex flex-col justify-between shadow-2xl group cursor-pointer"
            >
              {/* Highlight Background on Hover */}
              <div className="absolute inset-0 bg-gradient-to-tr from-gold-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold tracking-widest text-neutral-400 group-hover:text-gold-300 uppercase transition-colors">
                  {prize.rank}
                </span>
                {idx === 0 && <Trophy className="w-5 h-5 text-gold-400" />}
                {idx > 0 && <Award className="w-5 h-5 text-neutral-400" />}
              </div>

              <div>
                <h4 className="text-4xl font-extrabold text-white group-hover:gold-gradient-text transition-all tracking-tight font-sans">
                  {prize.amount}
                </h4>
                <p className="text-xs text-neutral-400 font-light mt-1.5 leading-relaxed group-hover:text-neutral-300">
                  {prize.subtitle}
                </p>
              </div>

              {/* Decorative accent bar */}
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-gold-500/20 via-gold-500 to-saffron-500/20 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center" />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Info strip with icons */}
      <div className="max-w-7xl mx-auto w-full relative z-10 mt-16 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-neutral-300">
          <MapPin className="w-6 h-6 text-gold-500 shrink-0" />
          <div className="text-sm">
            <span className="font-semibold text-white block">Siddheshwar Ground, Bilgi</span>
            <span className="text-xs text-neutral-400">Bagalkot District, Karnataka</span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-neutral-300">
          <Calendar className="w-6 h-6 text-gold-500 shrink-0" />
          <div className="text-sm">
            <span className="font-semibold text-white block">Summer Season 2026</span>
            <span className="text-xs text-neutral-400">Matches daily under elite lights</span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-neutral-300">
          <Tv className="w-6 h-6 text-gold-500 shrink-0" />
          <div className="text-sm">
            <span className="font-semibold text-white block">YouTube Broadcast</span>
            <span className="text-xs text-neutral-400">All matches broadcast fully LIVE</span>
          </div>
        </div>
      </div>

    </div>
  );
}
