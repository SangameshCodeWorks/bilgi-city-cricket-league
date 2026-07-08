/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import ThemeToggle from './components/ThemeToggle';
import CricketLogo from './components/CricketLogo';
import TournamentHero from './components/TournamentHero';
import RulesAndDetails from './components/RulesAndDetails';
import RegistrationForm from './components/RegistrationForm';
import ContactSection from './components/ContactSection';
import LiveStream from './components/LiveStream';
import AdminPanel from './components/AdminPanel';
import { useAdminAuth } from './hooks/useAdminAuth';
import { usePlayers } from './hooks/usePlayers';
import { approvePlayer, rejectPlayer, deletePlayer } from './services/playerService';
import IntroAnimation from './components/IntroAnimation';
import { AnimatePresence } from 'motion/react';

export default function App() {
  // ── Intro Animation ───────────────────────────────────────────────────────
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    const shown = sessionStorage.getItem('bcl_intro_shown');
    return shown !== 'true';
  });
  // ── Theme ─────────────────────────────────────────────────────────────────
  // Theme preference is a UI setting — using localStorage is intentional here.
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const stored = localStorage.getItem('theme');
    if (stored) return stored === 'dark';
    return true; // default premium dark theme
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // ── Firebase Auth ─────────────────────────────────────────────────────────
  const { isAuthenticated } = useAdminAuth();

  // ── Real-time Firestore Data ──────────────────────────────────────────────
  // Only subscribes when admin is authenticated (enforced by Firestore rules)
  const { players: registrations } = usePlayers(isAuthenticated);

  // ── Admin Action Handlers ─────────────────────────────────────────────────

  const handleUpdatePlayerStatus = async (
    playerId: string,
    newStatus: 'Verified' | 'Pending' | 'Rejected'
  ) => {
    try {
      if (newStatus === 'Verified') {
        await approvePlayer(playerId);
      } else if (newStatus === 'Rejected') {
        await rejectPlayer(playerId);
      }
      // Real-time listener will update UI automatically
    } catch (err) {
      console.error('Failed to update player status:', err);
    }
  };

  const handleDeletePlayer = async (playerId: string) => {
    try {
      await deletePlayer(playerId);
      // Real-time listener will remove the player from UI automatically
    } catch (err) {
      console.error('Failed to delete player:', err);
    }
  };

  // ── Scroll Helper ─────────────────────────────────────────────────────────
  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition-colors duration-300 font-sans selection:bg-gold-500 selection:text-neutral-950">

      {/* ── Intro Entrance Animation Overlay ── */}
      <AnimatePresence mode="wait">
        {showIntro && (
          <IntroAnimation
            onEnter={() => {
              setShowIntro(false);
              sessionStorage.setItem('bcl_intro_shown', 'true');
            }}
          />
        )}
      </AnimatePresence>

      {/* Header Glassmorphic Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-neutral-950/80 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-850 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-20">

          {/* Logo & Branding Brand info */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 focus:outline-none cursor-pointer group text-left"
          >
            <CricketLogo size={52} animated={false} className="group-hover:scale-105 transition-transform" />
            <div>
              <span className="font-display font-black text-sm sm:text-base tracking-widest text-neutral-900 dark:text-white uppercase flex items-center gap-1">
                BILGI CITY <span className="text-gold-500 text-xs font-mono px-1.5 py-0.5 rounded border border-gold-550/20 bg-gold-500/10">BCL</span>
              </span>
              <p className="text-[10px] text-neutral-400 font-medium tracking-wide leading-none uppercase mt-0.5">
                Sahara Cricket Committee • 2026
              </p>
            </div>
          </button>

          {/* Desktop Navigation links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs xl:text-sm font-semibold tracking-wide text-neutral-500 dark:text-neutral-450 uppercase">
            <a
              href="#rules-section"
              className="hover:text-gold-500 dark:hover:text-gold-400 transition-colors"
            >
              Eligibility & Rules
            </a>
            <a
              href="#register-section"
              className="hover:text-gold-500 dark:hover:text-gold-400 transition-colors"
            >
              Secure Slot
            </a>
            <a
              href="#broadcast-section"
              className="hover:text-gold-500 dark:hover:text-gold-400 transition-colors text-gold-600 dark:text-gold-400"
            >
              📺 Live Match
            </a>
            <a
              href="#admin-section"
              className="hover:text-gold-500 dark:hover:text-gold-400 transition-colors"
            >
              🔒 Admin Panel
            </a>
            <a
              href="#contact-section"
              className="hover:text-gold-500 dark:hover:text-gold-400 transition-colors"
            >
              Helplines
            </a>
          </nav>

          {/* Action buttons toolbar */}
          <div className="flex items-center gap-3">
            {/* Theme selector dark/mode */}
            <ThemeToggle darkMode={darkMode} onToggle={() => setDarkMode(!darkMode)} />

            {/* Premium CTA Button */}
            <button
              onClick={() => scrollTo('register-section')}
              className="bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs sm:text-sm font-extrabold px-5 py-2.5 rounded-xl border border-neutral-850 dark:border-white shadow-sm hover:scale-[1.03] transition-all duration-300 uppercase tracking-wider cursor-pointer"
            >
              Register ₹200
            </button>
          </div>

        </div>
      </header>

      {/* Hero Visual Showcase */}
      <TournamentHero onRegisterClick={() => scrollTo('register-section')} />

      {/* Rules and Eligibility protocols */}
      <RulesAndDetails />

      {/* Dynamic wizard registration portal form */}
      <RegistrationForm />

      {/* YouTube Live Broadcast Arena */}
      <LiveStream />

      {/* Admin Panel (Firebase Auth Protected Section) */}
      <AdminPanel
        registrations={registrations}
        onUpdateStatus={handleUpdatePlayerStatus}
        onDeletePlayer={handleDeletePlayer}
      />

      {/* Hotlines contact listing */}
      <ContactSection />

      {/* Footer Gilded Brand Identity */}
      <footer className="bg-neutral-950 text-neutral-400 py-16 px-4 border-t border-white/5 relative overflow-hidden">
        {/* Abstract back glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-gold-500/5 blur-3xl rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto w-full relative z-10 flex flex-col items-center">

          {/* Logo vector shield */}
          <div className="mb-6">
            <CricketLogo size={70} animated={false} />
          </div>

          <h3 className="text-xl sm:text-2xl font-bold font-display text-white tracking-widest text-center uppercase">
            BILGI CITY <span className="text-gold-500">CRICKET LEAGUE</span>
          </h3>
          <p className="text-xs text-neutral-500 tracking-wider text-center max-w-md uppercase mt-1 leading-relaxed">
            Organized by Sahara Cricket Club, Bilgi • ಶ್ರೀ ಸಿದ್ದೇಶ್ವರ ಜಾತ್ರಮೋಹೋತ್ಸವ ಬೀಳಗಿ
          </p>

          {/* Navigation Links inside footer */}
          <div className="flex flex-wrap justify-center gap-10 mt-10 text-sm tracking-wide uppercase font-semibold text-neutral-400">
            <a href="#rules-section" className="hover:text-gold-400 transition-colors">
              Rules & parameters
            </a>
            <a href="#register-section" className="hover:text-gold-400 transition-colors">
              Secure Slot
            </a>
            <a href="#broadcast-section" className="hover:text-gold-400 transition-colors">
              Live Match
            </a>
            <a href="#contact-section" className="hover:text-gold-400 transition-colors">
              Contacts
            </a>
          </div>

          {/* Copyrights and credits line */}
          <div className="w-full text-center text-xs text-neutral-500 border-t border-white/5 pt-10 mt-10">
            <p className="leading-relaxed">
              📍 Siddheshwar Ground, Bilgi, Bagalkot District, Karnataka — 587201
            </p>
            <p className="mt-2 text-[10px] text-neutral-600 uppercase tracking-widest leading-relaxed">
              © 2026 Sahara Cricket Club, Bilgi. All rights reserved. • Designed with premium materials for 1B athletic experience.
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}
