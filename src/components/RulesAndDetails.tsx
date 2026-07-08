/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { TOURNAMENT_RULES } from '../data';
import { ShieldCheck, Info, UserCheck, HelpCircle } from 'lucide-react';

export default function RulesAndDetails() {
  return (
    <section id="rules-section" className="py-20 bg-neutral-50 dark:bg-neutral-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Editorial Title */}
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            Tournament Parameters
          </span>
          <h2 className="mt-2 text-3xl sm:text-5xl font-bold font-display text-neutral-900 dark:text-white tracking-tight">
            RULES & <span className="text-gold-500 font-extrabold">ELIGIBILITY</span>
          </h2>
          <div className="w-16 h-1 bg-gold-500 mx-auto mt-4 rounded" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* Eligibility Cards Column */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white flex items-center gap-2 font-display mb-6">
              <UserCheck className="w-5 h-5 text-gold-500" />
              PLAYER ELIGIBILITY
            </h3>

            {/* Card 1 */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true }}
              className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 shadow-sm"
            >
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-gold-500/10 dark:bg-gold-500/10 text-gold-500 shrink-0 flex items-center justify-center font-bold text-lg">
                  🏡
                </div>
                <div>
                  <h4 className="font-bold text-neutral-900 dark:text-white text-base">Bilgi City Locals</h4>
                  <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                    Open to all cricket athletes residing or regularly participating within the municipality boundary of Bilgi City.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Card 2 */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 shadow-sm"
            >
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-gold-500/10 dark:bg-gold-500/10 text-gold-500 shrink-0 flex items-center justify-center font-bold text-lg">
                  🌾
                </div>
                <div>
                  <h4 className="font-bold text-neutral-900 dark:text-white text-base">Active Village Players</h4>
                  <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                    Sustained village residents can qualify if they have played with any local Bilgi club for at least 2 consecutive months.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Card 3 */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 shadow-sm"
            >
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-gold-500/10 dark:bg-gold-500/10 text-gold-500 shrink-0 flex items-center justify-center font-bold text-lg">
                  🪪
                </div>
                <div>
                  <h4 className="font-bold text-neutral-900 dark:text-white text-base">Verification Submissions</h4>
                  <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                    Valid Aadhaar identification and clear face portrait are strictly enforced to secure registration slots.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Tournament Parameters Column */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white flex items-center gap-2 font-display mb-6">
              <ShieldCheck className="w-5 h-5 text-gold-500" />
              TOURNAMENT PROTOCOLS
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {TOURNAMENT_RULES.map((rule, idx) => (
                <motion.div
                  key={idx}
                  initial={{ y: 25, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <span className="text-2xl mb-3 block">{rule.icon}</span>
                    <h4 className="font-bold text-neutral-900 dark:text-white text-base mb-1.5 font-display">
                      {rule.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                      {rule.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Disclaimer box */}
            <div className="p-4 rounded-xl bg-gold-500/5 dark:bg-gold-500/5 border border-gold-500/20 text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm flex gap-3.5 items-start mt-6">
              <Info className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Attention Athletes:</strong> Sahara Cricket Committee reserves absolute discretion over rules interpretation, player verification, schedule adjustments, and match play rulings.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
