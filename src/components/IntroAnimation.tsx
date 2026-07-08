import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import swamiImg from '../assets/images/siddheshwara_intro.jpg';

interface IntroAnimationProps {
  onEnter: () => void;
}

export default function IntroAnimation({ onEnter }: IntroAnimationProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onEnter();
    }, 2500); // 3.5 seconds auto-transition

    return () => clearTimeout(timer);
  }, [onEnter]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-radial from-neutral-900 via-neutral-950 to-black overflow-hidden select-none"
    >
      {/* ── Sun Rays Background (Rotating) ── */}
      <div className="absolute w-[800px] h-[800px] pointer-events-none flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-full opacity-60 animate-[spin_40s_linear_infinite]"
          style={{
            background: `repeating-conic-gradient(
              from 0deg,
              transparent 0deg 8deg,
              rgba(212, 175, 55, 0.15) 8deg 16deg,
              transparent 16deg 24deg
            )`
          }}
        />
        {/* Secondary counter-rotating ray for ambient depth */}
        <div
          className="absolute inset-10 rounded-full opacity-30 animate-[spin_60s_linear_infinite_reverse]"
          style={{
            background: `repeating-conic-gradient(
              from 30deg,
              transparent 0deg 6deg,
              rgba(249, 115, 22, 0.1) 6deg 12deg,
              transparent 12deg 18deg
            )`
          }}
        />
        {/* Soft radial glow */}
        <div className="absolute inset-0 bg-radial from-transparent via-neutral-950/40 to-neutral-950 rounded-full" />
      </div>

      {/* ── Sacred Visual Cluster ── */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-md">

        {/* Circular Swami Photo Frame */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="relative w-52 h-52 sm:w-60 sm:h-60 rounded-full p-2 bg-gradient-to-b from-gold-500 via-amber-500 to-saffron-600 shadow-[0_0_50px_rgba(212,175,55,0.4)] flex items-center justify-center mb-8"
        >
          {/* Inner image container */}
          <div className="w-full h-full rounded-full overflow-hidden border-4 border-neutral-950 bg-neutral-900 shadow-inner relative group">
            <img
              src={swamiImg}
              alt="Shree Siddheshwara Swamy"
              className="w-full h-full object-cover scale-102 hover:scale-105 transition-transform duration-700"
            />
            {/* Ambient inner soft shadow */}
            <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] pointer-events-none" />
          </div>

          {/* Premium animated rings */}
          <div className="absolute -inset-1 rounded-full border border-gold-500/30 animate-pulse" />
          <div className="absolute -inset-3 rounded-full border border-saffron-500/10 animate-[spin_20s_linear_infinite]" />
        </motion.div>

        {/* ── Sacred Title Group ── */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="space-y-3"
        >
          <span className="text-[10px] sm:text-xs font-bold text-saffron-500 tracking-[0.25em] uppercase block">
            || ಶ್ರೀ ಸಿದ್ಧೇಶ್ವರ ಪ್ರಸನ್ನ ||
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-wider drop-shadow-md">
            SHREE SIDDHESHWARA SWAMY
          </h1>
          <p className="text-xs text-neutral-400 font-medium tracking-wide uppercase leading-relaxed max-w-xs mx-auto">
            Sahara Cricket Committee, Bilgi<br />
            <span className="text-gold-500/85">Shri Siddheshwara Jatramahotsava 2026</span>
          </p>
        </motion.div>

        {/* ── Dynamic Progress Loader ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-12 flex flex-col items-center gap-3 w-full"
        >
          <div className="w-32 h-1 bg-neutral-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 3.2, ease: "linear" }}
              className="h-full bg-gradient-to-r from-gold-500 via-amber-500 to-saffron-500 rounded-full"
            />
          </div>
          <span className="text-[10px] uppercase font-bold text-neutral-500 dark:text-neutral-400 tracking-[0.2em] animate-pulse">
            Loading BCL Website...
          </span>
        </motion.div>

      </div>
    </motion.div>
  );
}
