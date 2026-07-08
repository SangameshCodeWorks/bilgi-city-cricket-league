/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ORGANIZERS } from '../data';
import { Phone, MessageSquare, MapPin, ChevronDown, ChevronUp, UserCheck, Heart } from 'lucide-react';
import googleMapsView from '../assets/images/google_maps_view.png';

export default function ContactSection() {
  const [showAllContacts, setShowAllContacts] = useState(false);

  // Split organizers for clean default layout (first 4 visible, rest toggleable)
  const displayedContacts = showAllContacts ? ORGANIZERS : ORGANIZERS.slice(0, 4);

  return (
    <section id="contact-section" className="py-20 bg-neutral-50 dark:bg-neutral-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Title */}
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            Helpline Desk
          </span>
          <h2 className="mt-2 text-3xl sm:text-5xl font-bold font-display text-neutral-900 dark:text-white tracking-tight">
            CONTACT <span className="text-gold-500 font-extrabold">ORGANIZERS</span>
          </h2>
          <div className="w-16 h-1 bg-gold-500 mx-auto mt-4 rounded" />
          <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-xl mx-auto mt-4 font-light">
            Need details about schedules, equipment, or payment checks? Get in touch with our Sahara Cricket Club management panel anytime.(ಯಾವದೇ ಮಾಹಿತಿಗಾಗಿ ಸಂಪರ್ಕಿಸಿ)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* Left Column: Direct Call Grid */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-bold text-neutral-900 dark:text-white font-display flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-gold-500" />
                MANAGEMENT HELPINES (ಯಾವದೇ ಮಾಹಿತಿಗಾಗಿ ಸಂಪರ್ಕಿಸಿ)
              </h3>

              <span className="text-xs text-neutral-400 font-mono">
                {ORGANIZERS.length} members active
              </span>
            </div>

            {/* Grid of contact cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {displayedContacts.map((contact, idx) => (
                  <motion.div
                    layout
                    key={contact.phone}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-center justify-between group hover:border-gold-500/40 transition-colors"
                  >
                    <div className="truncate pr-2">
                      <h4 className="font-bold text-neutral-900 dark:text-white truncate text-base">
                        {contact.name}
                      </h4>
                      <p className="text-xs text-neutral-400 mt-0.5 truncate">
                        {contact.role}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Call Dialing */}
                      <a
                        id={`contact-call-${contact.phone}`}
                        href={`tel:${contact.phone}`}
                        className="p-2 rounded-lg bg-neutral-100 hover:bg-gold-500/10 hover:text-gold-500 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-all cursor-pointer"
                        title={`Call ${contact.name}`}
                      >
                        <Phone className="w-4.5 h-4.5" />
                      </a>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Toggle contacts button */}
            {ORGANIZERS.length > 4 && (
              <div className="text-center md:text-left mt-6">
                <button
                  id="toggle-organizers-list"
                  onClick={() => setShowAllContacts(!showAllContacts)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gold-600 dark:text-gold-400 hover:text-gold-500 dark:hover:text-gold-300 transition-colors focus:outline-none cursor-pointer"
                >
                  {showAllContacts ? (
                    <>
                      Show Less Panel Contacts <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Show More Panel Contacts ({ORGANIZERS.length - 4} more) <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Key Locations & Quick CTA actions */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white font-display flex items-center gap-2">
              <MapPin className="w-5 h-5 text-gold-500" />
              TOURNAMENT VENUE
            </h3>

            {/* Card map address details */}
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 shadow-sm">
              {/* Google Maps Style Card Image */}
              <div 
                className="w-full h-40 rounded-xl mb-4 relative overflow-hidden shadow-inner border border-neutral-250/60 dark:border-neutral-800/40 bg-neutral-100 flex items-center justify-center group"
                style={{
                  backgroundImage: `url(${googleMapsView})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              >
                {/* Visual Glassmorphic Map Card Indicator Overlay */}
                <div className="absolute bottom-3 left-3 right-3 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-neutral-200/50 dark:border-neutral-850/55 flex items-center gap-3 shadow-md">
                  <div className="w-8 h-8 rounded-full bg-gold-500/10 text-gold-500 flex items-center justify-center shrink-0">
                    <MapPin className="w-4.5 h-4.5" />
                  </div>
                  <div className="truncate text-left">
                    <h4 className="font-bold text-xs text-neutral-900 dark:text-white truncate">Siddheshwar Ground, Bilgi</h4>
                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate">Siddheshwar Temple Campus, Bilgi-Karnataka</p>
                  </div>
                </div>

                {/* Google logo watermark style placeholder */}
                <div className="absolute top-2 right-3 px-2 py-0.5 bg-black/45 backdrop-blur-xs rounded text-[9px] font-bold text-white tracking-wider select-none font-mono uppercase">
                  Map View
                </div>
              </div>

              <h4 className="font-bold text-neutral-900 dark:text-white text-base">Ground Information</h4>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1 lines leading-relaxed">
                Matches will run daily under spectacular high-projection stadium lights with professional turf and certified tennis cricket pitches.
              </p>

              <a
                id="open-maps-btn"
                href="https://maps.google.com/?q=Siddheshwar+Ground+Bilgi+Karnataka"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-gold-600 dark:text-gold-400 hover:underline mt-4 cursor-pointer"
              >
                Get Directions in Google Maps →
              </a>
            </div>

            {/* Quick Actions buttons */}
            <div className="grid grid-cols-2 gap-4">
              <a
                id="quick-action-whatsapp"
                href={`https://wa.me/91${ORGANIZERS[0] ? ORGANIZERS[0].phone : '8277104088'}?text=Hello%2C%20I%20have%20questions%20regarding%20Bilgi%20City%20Cricket%20League%202026.`}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-xl bg-[#25D366] hover:bg-[#1fba57] text-white flex flex-col items-center justify-center text-center shadow-md transition-all duration-300 hover:scale-[1.02] cursor-pointer"
              >
                <MessageSquare className="w-6 h-6 mb-2 text-white" />
                <span className="text-xs font-extrabold uppercase tracking-widest text-white/90">WhatsApp Chat</span>
                <span className="text-[10px] text-white/70 mt-0.5">Quick Assistance</span>
              </a>

              <a
                id="quick-action-call"
                href={`tel:${ORGANIZERS[1] ? ORGANIZERS[1].phone : '6362342789'}`}
                className="p-4 rounded-xl bg-gradient-to-r from-gold-500 to-saffron-500 text-neutral-950 flex flex-col items-center justify-center text-center shadow-md transition-all duration-300 hover:scale-[1.02] cursor-pointer"
              >
                <Phone className="w-6 h-6 mb-2" />
                <span className="text-xs font-extrabold uppercase tracking-widest">Dial Helpline</span>
                <span className="text-[10px] text-neutral-950/70 mt-0.5">+91 {ORGANIZERS[1] ? ORGANIZERS[1].phone : '6362342789'}</span>
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
