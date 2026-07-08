/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * data.ts — Static tournament data only.
 *
 * NOTE: INITIAL_REGISTRATIONS mock data has been removed.
 * All player data is now stored in and read from Firebase Firestore.
 *
 * This file retains static UI data: prizes, organizers, and tournament rules.
 */

export const PRIZES = [
  { rank: '🏆 1st Prize', amount: '₹11,111', subtitle: 'Grand Champions Ring & Trophy', color: 'from-amber-450 to-yellow-600' },
  { rank: '🥈 2nd Prize', amount: '₹7,777', subtitle: 'Runners-up Plate & Medals', color: 'from-slate-300 to-slate-500' },
  { rank: '🥉 3rd Prize', amount: '₹5,555', subtitle: 'Bronze Finalists Trophy', color: 'from-orange-400 to-orange-700' },
  { rank: '🏅 4th Prize', amount: '₹4,444', subtitle: 'Fair Play Award & Cash', color: 'from-teal-400 to-teal-700' }
];

export const ORGANIZERS = [
  { name: 'Member 01', phone: '8277104088', role: 'Sahara Cricket Committee Helpline' },
  { name: 'Member 02', phone: '6362342789', role: 'Sahara Cricket Committee Helpline' }
];

export const TOURNAMENT_RULES = [
  { icon: '🏏', title: 'Standard T10 overs', desc: 'All group matches are 10 overs per side, keeping the play fast, power-packed and aggressive.' },
  { icon: '🎾', title: 'Vicky Tennis Tennis Ball', desc: 'Tournament is played with high-grade VickY tennis balls. Balls will be brand-new for each team inning.' },
  { icon: '⏱️', title: 'Match Timelines', desc: 'Strict timing: Teams must be on ground 30 mins before scheduled time. Late arrival causes match forfeit.' },
  { icon: '👟', title: 'Rigid Dress Code', desc: 'Custom jerseys provided to the selected team members. All team members must wear dynamic sports shoes.' },
  { icon: '🚫', title: 'Anti-Dispute Protocol', desc: 'Umpire decisions are final. Sahara Cricket Club holds absolute rights over disciplinary interventions.' }
];
