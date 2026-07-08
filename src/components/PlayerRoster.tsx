/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlayerRegistration, PlayingRole } from '../types';
import { Search, Filter, Users, UserX, CheckCircle, ShieldAlert, Award, Grid, List } from 'lucide-react';

interface PlayerRosterProps {
  registrations: PlayerRegistration[];
}

export default function PlayerRoster({ registrations }: PlayerRosterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<PlayingRole | 'All'>('All');
  const [visibleCount, setVisibleCount] = useState(6);

  // Statistics
  const stats = useMemo(() => {
    const counts = {
      total: registrations.length,
      batsman: registrations.filter((r) => r.role === 'Batsman').length,
      bowler: registrations.filter((r) => r.role === 'Bowler').length,
      allRounder: registrations.filter((r) => r.role === 'All-Rounder').length,
      wicketKeeper: registrations.filter((r) => r.role === 'Wicket Keeper').length,
      verified: registrations.filter((r) => r.status === 'Verified').length,
    };
    return counts;
  }, [registrations]);

  // Filtered Players
  const filteredPlayers = useMemo(() => {
    return registrations.filter((player) => {
      const matchesSearch =
        player.playerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        player.village.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRole = selectedRole === 'All' || player.role === selectedRole;
      
      return matchesSearch && matchesRole;
    });
  }, [registrations, searchQuery, selectedRole]);

  const displayedPlayers = useMemo(() => {
    return filteredPlayers.slice(0, visibleCount);
  }, [filteredPlayers, visibleCount]);

  // Role icon helper
  const getRoleIcon = (role: PlayingRole) => {
    switch (role) {
      case 'Batsman':
        return '🦇';
      case 'Bowler':
        return '🎯';
      case 'All-Rounder':
        return '⭐';
      case 'Wicket Keeper':
        return '🧤';
    }
  };

  return (
    <section id="roster-section" className="py-20 bg-white dark:bg-neutral-900 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            Real-time Registration Pool
          </span>
          <h2 className="mt-2 text-3xl sm:text-5xl font-bold font-display text-neutral-900 dark:text-white tracking-tight">
            REGISTERED <span className="text-gold-500 font-extrabold">ATHLETES</span>
          </h2>
          <div className="w-16 h-1 bg-gold-500 mx-auto mt-4 rounded" />
          <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 max-w-xl mx-auto mt-4 font-light">
            Monitor verified registrations as players submit proof of entry. Search for teammates and village representatives.
          </p>
        </div>

        {/* Dynamic Board Stats Widgets */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-10">
          {[
            { label: 'Total Signups', value: stats.total, icon: <Users className="w-4 h-4 text-gold-500" /> },
            { label: 'Verified Pool', value: stats.verified, icon: <CheckCircle className="w-4 h-4 text-emerald-500" /> },
            { label: 'Batsmen 🦇', value: stats.batsman },
            { label: 'Bowlers 🎯', value: stats.bowler },
            { label: 'All-Rounders ⭐', value: stats.allRounder },
            { label: 'Keepers 🧤', value: stats.wicketKeeper },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-4 rounded-xl flex flex-col justify-between"
            >
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-550 flex items-center gap-1.5 justify-between">
                {stat.label}
                {stat.icon}
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white mt-1 font-mono">
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {/* Filters and Searching Toolbar */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8 pb-6 border-b border-neutral-200 dark:border-neutral-800">
          
          {/* Searching */}
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search by player name or village..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(6); // Reset pagination on search
              }}
              className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 rounded-xl py-3 pl-11 pr-4 text-sm text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-gold-500 dark:focus:border-gold-500 transition-all duration-300"
            />
          </div>

          {/* Role filter pills */}
          <div className="flex gap-2 overflow-x-auto w-full md:w-auto no-scrollbar py-2">
            {(['All', 'Batsman', 'Bowler', 'All-Rounder', 'Wicket Keeper'] as const).map((role) => (
              <button
                key={role}
                id={`roster-filter-${role.toLowerCase().replace(' ', '-')}`}
                onClick={() => {
                  setSelectedRole(role);
                  setVisibleCount(6); // Reset pagination on filter
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-300 border cursor-pointer ${
                  selectedRole === role
                    ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-white dark:border-white dark:text-neutral-900 shadow-md'
                    : 'bg-transparent border-neutral-250 text-neutral-600 dark:border-neutral-800 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {role === 'All' ? 'All Roles 🏏' : `${role} ${getRoleIcon(role as PlayingRole)}`}
              </button>
            ))}
          </div>

        </div>

        {/* Players Cards Grid Layout */}
        <AnimatePresence mode="popLayout">
          {filteredPlayers.length === 0 ? (
            <motion.div
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16 border border-dashed border-neutral-250 dark:border-neutral-850 rounded-2xl bg-neutral-50 dark:bg-neutral-950"
            >
              <UserX className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
              <h4 className="text-lg font-bold text-neutral-900 dark:text-white font-display">No registered pool found</h4>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-sm mx-auto">
                No matching players registered under "{searchQuery}" or selected role filters. Refine criteria.
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedPlayers.map((player, idx) => (
                <motion.div
                  layout
                  key={player.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: (idx % 6) * 0.05, duration: 0.35 }}
                  className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow group"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-mono font-bold tracking-widest text-gold-600 dark:text-gold-400 bg-gold-500/10 dark:bg-gold-500/10 px-2.5 py-1 rounded-md">
                        {player.id}
                      </span>
                      
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-md flex items-center gap-1 ${
                          player.status === 'Verified'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : player.status === 'Rejected'
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          player.status === 'Verified'
                            ? 'bg-emerald-500'
                            : player.status === 'Rejected'
                            ? 'bg-rose-500'
                            : 'bg-amber-500'
                        }`} />
                        {player.status}
                      </span>
                    </div>

                    {/* Name and origin */}
                    <h4 className="text-lg font-bold text-neutral-900 dark:text-white truncate group-hover:text-gold-500 transition-colors">
                      {player.playerName}
                    </h4>

                    {/* Details list */}
                    <div className="space-y-2 mt-4 text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                      <div className="flex items-center justify-between">
                        <span>Origin</span>
                        <span className="font-semibold text-neutral-700 dark:text-neutral-300">{player.village}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Role</span>
                        <span className="font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
                          {getRoleIcon(player.role)} {player.role}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Age Category</span>
                        <span className="font-semibold text-neutral-700 dark:text-neutral-300">{player.age ? `${player.age} Years` : 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Date Badge footer */}
                  <div className="mt-5 pt-3.5 border-t border-neutral-200 dark:border-neutral-850 flex items-center justify-between text-[11px] text-neutral-400">
                    <span>Registered on</span>
                    <span className="font-mono">
                      {new Date(player.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Load More Button */}
        {filteredPlayers.length > visibleCount && (
          <div className="text-center mt-12">
            <button
              id="roster-load-more-btn"
              onClick={() => setVisibleCount((prev) => prev + 6)}
              className="bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-850 dark:hover:bg-neutral-800 text-neutral-800 dark:text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition-all duration-300 shadow-sm cursor-pointer border border-neutral-250 dark:border-neutral-750"
            >
              Load More Players
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
