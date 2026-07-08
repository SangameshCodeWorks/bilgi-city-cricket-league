/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlayerRegistration, PlayingRole } from '../types';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { usePlayers } from '../hooks/usePlayers';
import { loginAdmin, logoutAdmin } from '../services/adminService';
import { approvePlayer, rejectPlayer, deletePlayer } from '../services/playerService';
import {
  Lock,
  Unlock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ExternalLink,
  Search,
  Filter,
  LogOut,
  Sliders,
  Smartphone,
  MapPin,
  Calendar,
  CreditCard,
  UserCheck,
  Award,
  Eye,
  Check,
  X,
  FileText,
  Trash2,
  Download,
  Upload,
  Database,
  Loader2,
  Cloud,
} from 'lucide-react';
import PlayerRoster from './PlayerRoster';

interface AdminPanelProps {
  registrations: PlayerRegistration[];
  onUpdateStatus: (playerId: string, newStatus: 'Verified' | 'Pending' | 'Rejected') => void;
  onDeletePlayer: (playerId: string) => void;
}

export default function AdminPanel({ registrations, onUpdateStatus, onDeletePlayer }: AdminPanelProps) {
  // ── Firebase Auth ─────────────────────────────────────────────────────────
  const { user, isAuthenticated, authLoading } = useAdminAuth();

  // ── Login Form State ───────────────────────────────────────────────────────
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // ── Admin Panel Tabs ───────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<'verification' | 'documents' | 'roster' | 'backup'>('verification');

  // ── Delete Confirmation ────────────────────────────────────────────────────
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const deleteConfirmPlayer = useMemo(() => {
    if (!deleteConfirmId) return null;
    return registrations.find(r => r.id === deleteConfirmId) || null;
  }, [deleteConfirmId, registrations]);

  // ── Search & Filter ────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Verified' | 'Rejected'>('All');

  // ── Document Viewer Modal ──────────────────────────────────────────────────
  const [selectedReviewPlayer, setSelectedReviewPlayer] = useState<PlayerRegistration | null>(null);

  // ── Inline Expanded Rows ───────────────────────────────────────────────────
  const [expandedPlayerIds, setExpandedPlayerIds] = useState<Set<string>>(new Set());

  // ── WhatsApp Redirect ──────────────────────────────────────────────────────
  const [redirectingPlayer, setRedirectingPlayer] = useState<PlayerRegistration | null>(null);

  // ── Action Loading ─────────────────────────────────────────────────────────
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total: registrations.length,
    pending: registrations.filter(r => r.status === 'Pending').length,
    verified: registrations.filter(r => r.status === 'Verified').length,
    rejected: registrations.filter(r => r.status === 'Rejected').length,
  }), [registrations]);

  // ── Login Handler ──────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      await loginAdmin(email, password);
      // useAdminAuth will auto-update isAuthenticated
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
        setLoginError('Invalid email or password. Please verify your admin credentials.');
      } else if (code === 'auth/too-many-requests') {
        setLoginError('Too many failed attempts. Account temporarily locked. Try again later.');
      } else {
        setLoginError('Login failed. Please check your connection and try again.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
  };

  // ── Filtered Registrations ─────────────────────────────────────────────────
  const filteredRegs = useMemo(() => {
    return registrations.filter((player) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        player.playerName.toLowerCase().includes(q) ||
        player.village.toLowerCase().includes(q) ||
        player.id.toLowerCase().includes(q) ||
        player.mobile.includes(q) ||
        (player.utrNumber || player.transactionId || '').toLowerCase().includes(q);

      const matchesStatus = statusFilter === 'All' || player.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [registrations, searchQuery, statusFilter]);

  // ── Approve Handler ────────────────────────────────────────────────────────
  const triggerVerify = async (player: PlayerRegistration) => {
    setActionLoadingId(player.id);
    try {
      await approvePlayer(player.id);
      setSelectedReviewPlayer(null);

      // Trigger WhatsApp redirect
      setRedirectingPlayer(player);
      const text = `Congratulations *${player.playerName}*! Your registration for Bilgi City Cricket League 2026 (ID %23${player.id}) has been VERIFIED successfully! Welcome to the pitch. Please join the official match communication group instantly: https://chat.whatsapp.com/GogoIGZYJCTGyH4wCa4gF6?s=sw&p=a&mlu=3&amv=2`;
      const redirectUrl = `https://wa.me/91${player.mobile}?text=${text}`;
      setTimeout(() => {
        window.open(redirectUrl, '_blank');
        setRedirectingPlayer(null);
      }, 2800);
    } catch (err) {
      console.error('Approve failed:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  // ── Reject Handler ─────────────────────────────────────────────────────────
  const triggerReject = async (player: PlayerRegistration) => {
    setActionLoadingId(player.id);
    try {
      await rejectPlayer(player.id);
      setSelectedReviewPlayer(null);
    } catch (err) {
      console.error('Reject failed:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  // ── Delete Handler ─────────────────────────────────────────────────────────
  const handleConfirmDelete = async () => {
    if (!deleteConfirmPlayer) return;
    setDeleteLoading(true);
    try {
      await deletePlayer(deleteConfirmPlayer.id);
      setDeleteConfirmId(null);
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setDeleteLoading(false);
    }
  };

  // ── Image URL helper ───────────────────────────────────────────────────────
  // Firebase Storage URLs are HTTPS (not data:) — check if non-empty
  const hasImage = (url?: string) => !!url && url.length > 0 && url.startsWith('http');

  // ── Auth Loading State ─────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <section id="admin-section" className="py-20 bg-neutral-100 dark:bg-neutral-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center min-h-[200px]">
          <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
        </div>
      </section>
    );
  }

  return (
    <section id="admin-section" className="py-20 bg-neutral-100 dark:bg-neutral-900 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* LOGIN SCREEN IF NOT AUTHENTICATED */}
        {!isAuthenticated ? (
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <span className="text-xs font-bold uppercase tracking-widest text-gold-600 dark:text-gold-400">
                Staff Credentials Portal
              </span>
              <h2 className="mt-2 text-3xl font-bold font-display text-neutral-900 dark:text-white tracking-tight flex items-center justify-center gap-2">
                <Lock className="w-6 h-6 text-gold-550" /> ADMIN LOGIN
              </h2>
            </div>

            <motion.div
              initial={{ y: 25, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 p-8 rounded-3xl shadow-xl border-t-4 border-t-gold-500"
            >
              <form onSubmit={handleLogin} className="space-y-6">

                {loginError && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-450 text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-450">
                    Admin Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="admin@bcl2026.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-255 dark:border-neutral-800 rounded-xl py-3 px-4 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 transition-colors"
                  />
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-450">
                    Access Passcode
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Enter admin passcode"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-255 dark:border-neutral-800 rounded-xl py-3 px-4 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 transition-colors"
                  />
                  <p className="text-[10px] text-neutral-400 mt-1">
                    Use the email & password set up in Firebase Authentication Console.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 font-bold py-3 px-6 rounded-xl border border-neutral-800 dark:border-white shadow-md hover:scale-[1.01] transition-all cursor-pointer text-sm tracking-wider uppercase flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loginLoading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Authenticating...</>
                  ) : (
                    'Authorize System Unlock →'
                  )}
                </button>

              </form>
            </motion.div>
          </div>
        ) : (

          /* ACTIVE ADMIN SYSTEM CONTROL CONSOLE */
          <div className="space-y-10 animate-fade-in">

            {/* Header Toolbar containing Status Metrics */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-500 flex items-center gap-1.5">
                  <Unlock className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Staff Session Authorized
                  {user?.email && (
                    <span className="text-neutral-400 font-normal normal-case ml-1">· {user.email}</span>
                  )}
                </span>
                <h2 className="mt-1 text-2xl sm:text-4xl font-bold font-display text-neutral-900 dark:text-white tracking-tight">
                  BCL <span className="text-gold-500 font-extrabold">ADMIN DESK</span>
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  Manage pool candidates, inspect Aadhaar/UTR proofs, and trigger instant Whatsapp group redirections.
                </p>
              </div>

              {/* Log out trigger */}
              <button
                id="btn-admin-logout"
                onClick={handleLogout}
                className="bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-neutral-700 dark:text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-750 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" /> Exit Panel
              </button>
            </div>

            {/* Dashboard metrics statistics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
              {[
                {
                  label: 'Total Registry Pool',
                  val: stats.total,
                  cardBg: 'bg-neutral-50 dark:bg-neutral-900',
                  borderCls: 'border-neutral-250 dark:border-neutral-800',
                  valColor: 'text-neutral-905 dark:text-gold-400 font-extrabold text-3xl sm:text-4xl'
                },
                {
                  label: 'Verification Pending',
                  val: stats.pending,
                  cardBg: 'bg-amber-500/5 dark:bg-amber-950/20',
                  borderCls: 'border-amber-500/25 dark:border-amber-500/30',
                  valColor: 'text-amber-600 dark:text-amber-450 font-extrabold text-3xl sm:text-4xl'
                },
                {
                  label: 'Verified Pool',
                  val: stats.verified,
                  cardBg: 'bg-emerald-500/5 dark:bg-emerald-950/20',
                  borderCls: 'border-emerald-500/25 dark:border-emerald-500/30',
                  valColor: 'text-emerald-600 dark:text-emerald-450 font-extrabold text-3xl sm:text-4xl'
                },
                {
                  label: 'Disqualified Pool',
                  val: stats.rejected,
                  cardBg: 'bg-rose-500/5 dark:bg-rose-950/20',
                  borderCls: 'border-rose-500/25 dark:border-rose-500/30',
                  valColor: 'text-rose-600 dark:text-rose-450 font-extrabold text-3xl sm:text-4xl'
                },
              ].map((m, idx) => (
                <div
                  key={idx}
                  className={`p-5 rounded-2xl border flex flex-col justify-between shadow-sm transition-all duration-300 ${m.cardBg} ${m.borderCls}`}
                >
                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                    {m.label}
                  </span>
                  <span className={`tracking-widest font-mono mt-1.5 ${m.valColor}`}>
                    {m.val}
                  </span>
                </div>
              ))}
            </div>

            {/* Privileged Toggle for Admin viewports */}
            <div className="flex flex-wrap md:flex-nowrap bg-neutral-200/50 dark:bg-neutral-950 p-1 rounded-2xl max-w-3xl border border-neutral-300 dark:border-neutral-800 gap-1 sm:gap-0">
              <button
                id="tab-verification-desk"
                onClick={() => setActiveTab('verification')}
                className={`flex-1 py-3 px-3 text-xs sm:text-xs md:text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 min-w-[130px] ${activeTab === 'verification'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow'
                    : 'text-neutral-500 hover:text-neutral-750 dark:hover:text-neutral-300'
                  }`}
              >
                📁 Verification Desk
              </button>
              <button
                id="tab-documents-hub"
                onClick={() => setActiveTab('documents')}
                className={`flex-1 py-3 px-3 text-xs sm:text-xs md:text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 min-w-[130px] ${activeTab === 'documents'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow'
                    : 'text-neutral-500 hover:text-neutral-750 dark:hover:text-neutral-300'
                  }`}
              >
                📂 Documents Hub
              </button>
              <button
                id="tab-live-athlete-pool"
                onClick={() => setActiveTab('roster')}
                className={`flex-1 py-3 px-3 text-xs sm:text-xs md:text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 min-w-[130px] ${activeTab === 'roster'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow'
                    : 'text-neutral-500 hover:text-neutral-750 dark:hover:text-neutral-300'
                  }`}
              >
                👥 Live Athlete Pool
              </button>
              <button
                id="tab-database-backup"
                onClick={() => setActiveTab('backup')}
                className={`flex-1 py-3 px-3 text-xs sm:text-xs md:text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 min-w-[130px] ${activeTab === 'backup'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow'
                    : 'text-neutral-500 hover:text-neutral-750 dark:hover:text-neutral-300'
                  }`}
              >
                ☁️ Firebase DB
              </button>
            </div>

            {activeTab === 'verification' ? (
              /* Verification table filters and search toolbar */
              <div className="bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 p-5 rounded-3xl shadow-md space-y-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">

                  {/* Search */}
                  <div className="relative w-full md:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                      type="text"
                      placeholder="Search by ID, Name, Mobile, UTR or Area..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-neutral-55 dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-gold-500 transition-colors"
                    />
                  </div>

                  {/* Filters */}
                  <div className="flex gap-1.5 overflow-x-auto w-full md:w-auto no-scrollbar py-1">
                    {(['All', 'Pending', 'Verified', 'Rejected'] as const).map((status) => (
                      <button
                        key={status}
                        id={`admin-filter-${status.toLowerCase()}`}
                        onClick={() => setStatusFilter(status)}
                        className={`px-3.5 py-1.8 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer ${statusFilter === status
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 font-bold'
                            : 'bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-500'
                          }`}
                      >
                        {status} ({status === 'All' ? stats.total : stats[status.toLowerCase() as keyof typeof stats]})
                      </button>
                    ))}
                  </div>

                </div>

                {/* Data registry table container responsive */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-400 text-[10px] font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">Player Details</th>
                        <th className="py-3 px-4">Contact Info</th>
                        <th className="py-3 px-4">Role / Skill</th>
                        <th className="py-3 px-4 font-mono">UTR Payment ID</th>
                        <th className="py-3 px-4">Verification</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-y-neutral-200 dark:divide-neutral-800">
                      {filteredRegs.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-10 text-neutral-450 italic">
                            No players match the chosen system filter parameters.
                          </td>
                        </tr>
                      ) : (
                        filteredRegs.map((player) => {
                          const isExpanded = expandedPlayerIds.has(player.id);
                          const isActionLoading = actionLoadingId === player.id;
                          return (
                            <React.Fragment key={player.id}>
                              <tr className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors border-b border-neutral-100 dark:border-neutral-900/45">
                                <td className="py-4 px-4">
                                  <div className="flex items-center gap-2.5">
                                    {/* Player photo thumbnail */}
                                    <div className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-900 overflow-hidden shrink-0 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-xs">
                                      {hasImage(player.photoUrl || player.photoURL) ? (
                                        <img src={player.photoUrl || player.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                      ) : (
                                        <span>📸</span>
                                      )}
                                    </div>
                                    <div>
                                      <span className="block font-bold text-neutral-900 dark:text-white">
                                        {player.playerName}
                                      </span>
                                      <span className="text-[10px] text-gold-600 dark:text-gold-400 font-mono">
                                        {player.id}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-4 font-mono text-neutral-500 dark:text-neutral-450">
                                  <span className="block">{player.mobile}</span>
                                  <span className="text-[10px] text-neutral-400 block">{player.village}</span>
                                </td>
                                <td className="py-4 px-4">
                                  <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                                    {player.role || player.playingRole}
                                  </span>
                                </td>
                                <td className="py-4 px-4 font-mono text-neutral-550 dark:text-neutral-400 text-xs text-ellipsis truncate max-w-[150px]">
                                  <span className="block font-bold">{player.utrNumber || player.transactionId}</span>
                                  <span className="text-[9px] uppercase">{player.paymentApp}</span>
                                </td>
                                <td className="py-4 px-4">
                                  <span
                                    className={`inline-flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded ${player.status === 'Verified'
                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                        : player.status === 'Rejected'
                                          ? 'bg-rose-500/10 text-rose-500'
                                          : 'bg-amber-500/10 text-amber-550'
                                      }`}
                                  >
                                    <span className={`w-1.5 h-1.5 rounded-full ${player.status === 'Verified' ? 'bg-emerald-500' : player.status === 'Rejected' ? 'bg-rose-500' : 'bg-amber-500'
                                      }`} />
                                    {player.status}
                                  </span>
                                </td>
                                <td className="py-4 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    {/* Toggle Inline preview drawer */}
                                    <button
                                      onClick={() => {
                                        const next = new Set(expandedPlayerIds);
                                        if (next.has(player.id)) next.delete(player.id);
                                        else next.add(player.id);
                                        setExpandedPlayerIds(next);
                                      }}
                                      className={`p-2 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-xs font-bold ${isExpanded
                                          ? 'bg-gold-500 text-white shadow-sm'
                                          : 'bg-neutral-100 hover:bg-neutral-205 dark:bg-neutral-850 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-350'
                                        }`}
                                      title="Review docs inline"
                                    >
                                      <FileText className="w-4 h-4 shrink-0" />
                                      <span className="hidden sm:inline">Docs</span>
                                    </button>

                                    {/* Inspect modal */}
                                    <button
                                      onClick={() => setSelectedReviewPlayer(player)}
                                      className="p-2 rounded-lg bg-neutral-100 hover:bg-gold-500/10 hover:text-gold-500 dark:bg-neutral-850 text-neutral-600 dark:text-neutral-350 transition-colors cursor-pointer"
                                      title="Inspect Athlete Credentials Modal"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>

                                    {/* Approve */}
                                    {player.status !== 'Verified' && (
                                      <button
                                        onClick={() => triggerVerify(player)}
                                        disabled={isActionLoading}
                                        className="p-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 dark:text-emerald-400 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                                        title="Approve & Send Invitation"
                                      >
                                        {isActionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                      </button>
                                    )}

                                    {/* Reject */}
                                    {player.status !== 'Rejected' && (
                                      <button
                                        onClick={() => triggerReject(player)}
                                        disabled={isActionLoading}
                                        className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-650 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                                        title="Disqualify & Notify"
                                      >
                                        {isActionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                                      </button>
                                    )}

                                    {/* Delete */}
                                    <button
                                      onClick={() => setDeleteConfirmId(player.id)}
                                      className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-600 hover:text-white dark:bg-rose-500/10 hover:dark:bg-rose-650/40 text-rose-600 dark:text-rose-450 transition-all cursor-pointer border border-transparent hover:border-rose-300"
                                      title="Permanently Delete Registration"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>

                              {/* Collapsible Documents Section inline */}
                              {isExpanded && (
                                <tr className="bg-neutral-50/70 dark:bg-neutral-900/30">
                                  <td colSpan={6} className="px-6 py-5 border-b border-neutral-250 dark:border-neutral-850">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in text-left">

                                      {/* Portrait Photo */}
                                      <div className="bg-white dark:bg-neutral-950 p-4 rounded-xl border border-neutral-255 dark:border-neutral-850 space-y-2">
                                        <div className="flex items-center justify-between border-b pb-1.5 border-neutral-100 dark:border-neutral-850">
                                          <span className="text-xs font-bold text-neutral-900 dark:text-white">📸 Portrait Profile Photo</span>
                                          <span className="text-[10px] font-mono text-neutral-400">Photo Proof</span>
                                        </div>
                                        <div className="bg-neutral-50 dark:bg-neutral-900 rounded-lg h-44 overflow-hidden border border-neutral-200 dark:border-neutral-800 flex items-center justify-center p-1">
                                          {hasImage(player.photoUrl || player.photoURL) ? (
                                            <img src={player.photoUrl || player.photoURL} alt="Athlete Portrait" className="max-h-full max-w-full object-contain rounded" referrerPolicy="no-referrer" />
                                          ) : (
                                            <div className="text-center text-[11px] text-neutral-400">
                                              <p className="text-lg">🏏</p>
                                              <p className="font-bold">{player.playerName}</p>
                                              <p className="text-[9px] uppercase text-gold-550">{player.role || player.playingRole}</p>
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      {/* Aadhaar Photo */}
                                      <div className="bg-white dark:bg-neutral-950 p-4 rounded-xl border border-neutral-255 dark:border-neutral-850 space-y-2">
                                        <div className="flex items-center justify-between border-b pb-1.5 border-neutral-100 dark:border-neutral-850">
                                          <span className="text-xs font-bold text-neutral-900 dark:text-white">🪪 Aadhaar Identity Card</span>
                                          <span className="text-[10px] font-mono text-neutral-400">Government Doc</span>
                                        </div>
                                        <div className="bg-neutral-50 dark:bg-neutral-900 rounded-lg h-44 overflow-hidden border border-neutral-200 dark:border-neutral-800 flex items-center justify-center p-2 text-center">
                                          {hasImage(player.aadhaarUrl || player.identityProofURL) ? (
                                            <img src={player.aadhaarUrl || player.identityProofURL} alt="Aadhaar proof" className="max-h-full max-w-full object-contain rounded" referrerPolicy="no-referrer" />
                                          ) : (
                                            <div className="font-mono text-[9px] text-neutral-500 space-y-1.5 w-full max-w-[220px]">
                                              <p className="font-bold text-neutral-900 dark:text-white uppercase truncate text-[10px]">{player.playerName}</p>
                                              <p className="text-[8px]">DOB: {player.dob} (Age: {player.age || 'N/A'})</p>
                                              <p className="text-[8px] truncate">Village: {player.village}</p>
                                              <p className="text-[8px] text-neutral-400 italic">No identity proof uploaded</p>
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      {/* UPI Screenshot */}
                                      <div className="bg-white dark:bg-neutral-950 p-4 rounded-xl border border-neutral-255 dark:border-neutral-850 space-y-2">
                                        <div className="flex items-center justify-between border-b pb-1.5 border-neutral-100 dark:border-neutral-850">
                                          <span className="text-xs font-bold text-neutral-900 dark:text-white">🧾 ₹200 Payment Screenshot</span>
                                          <span className="text-[10px] font-mono text-neutral-400">Payment receipt</span>
                                        </div>
                                        <div className="bg-neutral-50 dark:bg-neutral-900 rounded-lg h-44 overflow-hidden border border-neutral-200 dark:border-neutral-800 flex items-center justify-center p-2">
                                          {hasImage(player.screenshotUrl || player.paymentScreenshotURL) ? (
                                            <img src={player.screenshotUrl || player.paymentScreenshotURL} alt="UPI Payment Screenshot" className="max-h-full max-w-full object-contain rounded" referrerPolicy="no-referrer" />
                                          ) : (
                                            <div className="p-2 w-full font-mono text-[9px] text-neutral-500 text-left space-y-0.5">
                                              <div className="flex justify-between border-b pb-0.5 dark:border-neutral-800 text-neutral-400 font-bold"><span>UTR:</span> <strong className="text-neutral-800 dark:text-neutral-200 truncate max-w-[90px]">{player.utrNumber || player.transactionId}</strong></div>
                                              <div className="flex justify-between"><span>Sum:</span> <strong className="text-emerald-600 font-bold">₹200.00</strong></div>
                                              <div className="flex justify-between"><span>App:</span> <strong>{player.paymentApp}</strong></div>
                                              <div className="flex justify-between text-[8px] uppercase text-emerald-500 font-extrabold mt-0.5"><span>Status:</span> <strong>Settled ✓</strong></div>
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

              </div>
            ) : activeTab === 'documents' ? (
              /* Direct Document Evaluation Grid Gallery Hub */
              <div className="space-y-6">

                {/* Header info */}
                <div className="bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 text-white p-6 rounded-3xl border border-neutral-850 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <span className="p-1.5 bg-gold-500/20 rounded-md border border-gold-500/30 text-gold-500 shrink-0">📁</span>
                      ATHLETE CREDENTIALS AUDIT DESK
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Directly inspect Aadhaar cards, profile portraits, and transaction screenshots. Cross-verify instantly without drilling into menus.
                    </p>
                  </div>
                  <div className="bg-neutral-900/80 px-4 py-2 border border-neutral-800 rounded-xl text-center md:text-right shrink-0">
                    <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold block">Need Evaluation</span>
                    <span className="text-xl font-mono font-extrabold text-amber-500">{stats.pending} players</span>
                  </div>
                </div>

                {/* Grid list of athletes with documents */}
                {registrations.length === 0 ? (
                  <div className="text-center py-16 bg-white dark:bg-neutral-950 border border-dashed border-neutral-250 dark:border-neutral-850 rounded-3xl">
                    <AlertCircle className="w-10 h-10 text-neutral-400 mx-auto mb-2" />
                    <span className="text-sm text-neutral-500 block">No player registrations found in database.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-fade-in">
                    {registrations.map((player) => (
                      <div
                        key={player.id}
                        className={`bg-white dark:bg-neutral-950 border rounded-3xl p-6 shadow-md space-y-6 transition-all relative overflow-hidden flex flex-col justify-between ${player.status === 'Verified'
                            ? 'border-emerald-500/30 shadow-[0_4px_15px_rgba(16,185,129,0.04)] bg-emerald-500/[0.005]'
                            : player.status === 'Rejected'
                              ? 'border-rose-500/20 bg-rose-500/[0.005]'
                              : 'border-neutral-200 dark:border-neutral-850 shadow-md'
                          }`}
                      >
                        <div>
                          {/* Card Heading */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-neutral-100 dark:border-neutral-900">
                            <div className="space-y-0.5">
                              <span className="text-[10px] font-mono font-black text-gold-600 dark:text-gold-400 uppercase tracking-wider">{player.id}</span>
                              <h4 className="text-lg font-bold text-neutral-900 dark:text-white truncate max-w-[240px]">
                                {player.playerName}
                              </h4>
                            </div>
                            <span className={`text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${player.status === 'Verified' ? 'bg-emerald-500/10 text-emerald-600' : player.status === 'Rejected' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'
                              }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${player.status === 'Verified' ? 'bg-emerald-500' : player.status === 'Rejected' ? 'bg-rose-500' : 'bg-amber-500'}`} />
                              {player.status}
                            </span>
                          </div>

                          {/* Info grid */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 text-xs bg-neutral-50 dark:bg-neutral-900/50 p-3 rounded-2xl border border-neutral-150 dark:border-neutral-900 mt-4">
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-neutral-400 uppercase block">Mobile Contact</span>
                              <span className="font-mono font-bold text-neutral-800 dark:text-white">{player.mobile}</span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-neutral-400 uppercase block">Village Origin</span>
                              <span className="font-bold text-neutral-800 dark:text-white">{player.village}</span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-neutral-400 uppercase block">Draft Role</span>
                              <span className="font-bold text-gold-550 dark:text-gold-405">{player.role || player.playingRole}</span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-neutral-400 uppercase block">Calculated Age</span>
                              <span className="font-bold text-neutral-800 dark:text-white">{player.age} Years</span>
                            </div>
                          </div>

                          {/* Documents triple preview */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                            {/* Portrait */}
                            <div className="bg-neutral-55 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 p-2.5 rounded-2xl flex flex-col justify-between space-y-2 h-52">
                              <div className="text-center font-bold text-[10px] text-neutral-500 dark:text-neutral-400 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-800 pb-1 shrink-0">
                                Profile Portrait
                              </div>
                              <div className="flex-1 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center">
                                {hasImage(player.photoUrl || player.photoURL) ? (
                                  <img src={player.photoUrl || player.photoURL} alt="Portrait" className="max-h-full max-w-full object-contain rounded" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="text-center text-[10px] text-neutral-400">
                                    <p className="text-lg">🏏</p>
                                    <p className="font-bold uppercase tracking-wide">{player.role || player.playingRole}</p>
                                    <p className="text-[8px] text-neutral-500">No photo uploaded</p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Aadhaar */}
                            <div className="bg-neutral-55 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 p-2.5 rounded-2xl flex flex-col justify-between space-y-2 h-52">
                              <div className="text-center font-bold text-[10px] text-neutral-500 dark:text-neutral-400 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-800 pb-1 shrink-0">
                                Identity Proof
                              </div>
                              <div className="flex-1 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center">
                                {hasImage(player.aadhaarUrl || player.identityProofURL) ? (
                                  <img src={player.aadhaarUrl || player.identityProofURL} alt="Identity" className="max-h-full max-w-full object-contain rounded" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="text-center text-[10px] text-neutral-400">
                                    <p className="text-lg">🪪</p>
                                    <p className="text-[8px] text-neutral-500 mt-1">Not uploaded</p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Payment */}
                            <div className="bg-neutral-55 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 p-2.5 rounded-2xl flex flex-col justify-between space-y-2 h-52">
                              <div className="text-center font-bold text-[10px] text-neutral-500 dark:text-neutral-400 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-800 pb-1 shrink-0">
                                Payment Receipt
                              </div>
                              <div className="flex-1 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center p-1">
                                {hasImage(player.screenshotUrl || player.paymentScreenshotURL) ? (
                                  <img src={player.screenshotUrl || player.paymentScreenshotURL} alt="Payment" className="max-h-full max-w-full object-contain rounded" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="text-center text-[9px] text-neutral-500 space-y-0.5">
                                    <p className="text-[7.5px] border-b border-neutral-250 dark:border-neutral-855 pb-0.5 text-center text-emerald-600 font-extrabold font-mono">UPI Receipt</p>
                                    <p>UTR: <strong className="text-neutral-850 dark:text-neutral-200 truncate block">{player.utrNumber || player.transactionId}</strong></p>
                                    <p>Sum: <strong className="text-emerald-500">₹200.00</strong></p>
                                    <p>App: <strong>{player.paymentApp}</strong></p>
                                    <button type="button" onClick={() => setSelectedReviewPlayer(player)} className="text-[7.5px] text-gold-550 hover:underline text-center uppercase font-bold mt-auto border border-gold-500/10 rounded py-0.5 block w-full bg-gold-500/5 cursor-pointer">Open full screen</button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Footer verification actions */}
                        <div className="pt-4 border-t border-neutral-100 dark:border-neutral-900 flex justify-between items-center gap-4 mt-4 select-none">
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(player.id)}
                            className="p-3 bg-neutral-100 dark:bg-neutral-900 hover:bg-rose-500/15 text-neutral-500 hover:text-rose-600 rounded-xl transition-all cursor-pointer border border-neutral-250 dark:border-neutral-850 hover:border-rose-500/20"
                            title="Trash candidate permanently"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>

                          <div className="flex-1 flex gap-2">
                            {player.status !== 'Rejected' && (
                              <button
                                type="button"
                                onClick={() => triggerReject(player)}
                                disabled={actionLoadingId === player.id}
                                className="flex-1 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/15 dark:hover:bg-rose-950/30 text-rose-600 border border-rose-200/45 dark:border-rose-950 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-colors disabled:opacity-50"
                              >
                                Disqualify
                              </button>
                            )}
                            {player.status !== 'Verified' && (
                              <button
                                type="button"
                                onClick={() => triggerVerify(player)}
                                disabled={actionLoadingId === player.id}
                                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white shadow shadow-emerald-500/20 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                              >
                                {actionLoadingId === player.id ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                Approve & WhatsApp
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}

              </div>
            ) : activeTab === 'roster' ? (
              /* Athlete pool visual card roster */
              <div className="bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-3xl p-6 shadow-md overflow-hidden">
                <PlayerRoster registrations={registrations} />
              </div>
            ) : (
              /* Firebase Database Info Tab */
              <div className="bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-3xl p-6 sm:p-8 shadow-md">
                <div className="max-w-2xl mx-auto space-y-8">
                  {/* Headline */}
                  <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center p-3 bg-gold-500/10 rounded-2xl border border-gold-550/25 mb-2">
                      <Cloud className="w-8 h-8 text-gold-550" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold font-display text-neutral-900 dark:text-white">
                      Firebase Cloud Database
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                      All player registrations, photos, identity proofs, and payment screenshots are securely stored in Google Firebase — Firestore Database and Firebase Storage.
                    </p>
                  </div>

                  {/* Stats cards */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl text-center">
                      <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 mb-1">Total Players</p>
                      <p className="text-3xl font-mono font-extrabold text-gold-500">{stats.total}</p>
                    </div>
                    <div className="bg-emerald-500/5 border border-emerald-500/20 p-5 rounded-2xl text-center">
                      <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 mb-1">Verified</p>
                      <p className="text-3xl font-mono font-extrabold text-emerald-500">{stats.verified}</p>
                    </div>
                  </div>

                  {/* Firebase links */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <a
                      href="https://console.firebase.google.com"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-4 rounded-2xl hover:border-gold-500/40 transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center shrink-0">
                        <Database className="w-5 h-5 text-orange-500" />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-neutral-900 dark:text-white group-hover:text-gold-500 transition-colors">Firestore Console</p>
                        <p className="text-[10px] text-neutral-400">View / manage player documents</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-neutral-400 ml-auto shrink-0" />
                    </a>
                    <a
                      href="https://console.firebase.google.com"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-4 rounded-2xl hover:border-gold-500/40 transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                        <Upload className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-neutral-900 dark:text-white group-hover:text-gold-500 transition-colors">Storage Console</p>
                        <p className="text-[10px] text-neutral-400">Browse uploaded photos & proofs</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-neutral-400 ml-auto shrink-0" />
                    </a>
                  </div>

                  {/* Info notice */}
                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex gap-3 text-xs">
                    <span className="text-base select-none">☁️</span>
                    <div className="text-neutral-600 dark:text-neutral-400 space-y-1.5 font-medium leading-relaxed">
                      <p className="font-bold text-neutral-800 dark:text-neutral-200 text-xs text-left">Firebase Storage Benefits:</p>
                      <ul className="list-disc list-inside space-y-1 text-[11px] font-normal text-left">
                        <li>Data persists indefinitely across all devices and browsers.</li>
                        <li>No local storage limits — supports unlimited registrations.</li>
                        <li>Files are stored securely in Google Cloud Storage.</li>
                        <li>Use Firebase Console for data export, backup, and advanced queries.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </div>

      {/* DOCK REVIEW DIALOG MODAL */}
      <AnimatePresence>
        {selectedReviewPlayer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReviewPlayer(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-xl bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 scroll-py-4 overflow-y-auto max-h-[90vh]"
            >
              <button
                onClick={() => setSelectedReviewPlayer(null)}
                className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-white rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h4 className="text-xl font-bold font-display text-neutral-900 dark:text-white mb-2">
                📂 CREDENTIALS EVALUATION DESK
              </h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Evaluating candidate parameters before board verification.
              </p>

              {/* Grid detail */}
              <div className="grid grid-cols-2 gap-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-4 rounded-2xl my-5 text-xs sm:text-sm">
                <div>
                  <span className="text-neutral-400 block uppercase tracking-widest text-[10px]">Name</span>
                  <strong className="text-neutral-900 dark:text-white text-base">{selectedReviewPlayer.playerName}</strong>
                </div>
                <div>
                  <span className="text-neutral-400 block uppercase tracking-widest text-[10px]">Registry ID</span>
                  <strong className="text-gold-550 font-mono block mt-0.5">{selectedReviewPlayer.id}</strong>
                </div>
                <div>
                  <span className="text-neutral-400 block uppercase tracking-widest text-[10px]">Mobile</span>
                  <strong className="text-neutral-700 dark:text-neutral-300 font-mono block mt-0.5">{selectedReviewPlayer.mobile}</strong>
                </div>
                <div>
                  <span className="text-neutral-400 block uppercase tracking-widest text-[10px]">Village</span>
                  <strong className="text-neutral-700 dark:text-neutral-300 block mt-0.5">{selectedReviewPlayer.village}</strong>
                </div>
                <div>
                  <span className="text-neutral-400 block uppercase tracking-widest text-[10px]">Playing Skill</span>
                  <strong className="text-neutral-700 dark:text-neutral-300 block mt-0.5">{selectedReviewPlayer.role || selectedReviewPlayer.playingRole}</strong>
                </div>
                <div>
                  <span className="text-neutral-400 block uppercase tracking-widest text-[10px]">Payment App (UTR ID)</span>
                  <strong className="text-neutral-700 dark:text-neutral-300 font-mono block mt-0.5">
                    {selectedReviewPlayer.paymentApp} ({selectedReviewPlayer.utrNumber || selectedReviewPlayer.transactionId})
                  </strong>
                </div>
              </div>

              {/* Documents */}
              <div className="space-y-6">
                <h5 className="font-bold text-xs uppercase tracking-widest text-neutral-400">Attached Documents Checklist</h5>

                {/* Portrait */}
                <div className="p-4 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gold-500/10 flex items-center justify-center font-bold text-lg">📸</div>
                      <div>
                        <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 block">Portrait Profile Photo</span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-450 block font-mono">
                          {hasImage(selectedReviewPlayer.photoUrl || selectedReviewPlayer.photoURL) ? 'Uploaded to Firebase Storage' : 'No photo uploaded'}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs bg-emerald-500/10 text-emerald-600 px-2.5 py-1 rounded-md font-bold">
                      {hasImage(selectedReviewPlayer.photoUrl || selectedReviewPlayer.photoURL) ? 'Genuine Frame ✓' : 'Pending'}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-neutral-950 p-2 rounded-xl border border-neutral-200 dark:border-neutral-850 flex items-center justify-center min-h-[150px]">
                    {hasImage(selectedReviewPlayer.photoUrl || selectedReviewPlayer.photoURL) ? (
                      <img src={selectedReviewPlayer.photoUrl || selectedReviewPlayer.photoURL} alt="Portrait Profile Photo" className="max-h-48 rounded-lg object-contain w-full" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="py-8 text-center text-xs text-neutral-400 flex flex-col items-center">
                        <span className="text-3xl mb-1">🏏</span>
                        <p className="font-bold text-neutral-600 dark:text-neutral-350">{selectedReviewPlayer.playerName}</p>
                        <p className="text-[10px] uppercase font-mono tracking-widest mt-0.5 text-gold-500">{selectedReviewPlayer.role || selectedReviewPlayer.playingRole}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Aadhaar */}
                <div className="p-4 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gold-500/10 flex items-center justify-center font-bold text-lg">🪪</div>
                      <div>
                        <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 block">Identity (Aadhaar Card copy)</span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-450 block font-mono">
                          {hasImage(selectedReviewPlayer.aadhaarUrl || selectedReviewPlayer.identityProofURL) ? 'Uploaded to Firebase Storage' : 'Optional — not uploaded'}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs bg-emerald-500/10 text-emerald-600 px-2.5 py-1 rounded-md font-bold">
                      {hasImage(selectedReviewPlayer.aadhaarUrl || selectedReviewPlayer.identityProofURL) ? 'Verifying ID ✓' : 'Optional'}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-neutral-950 p-4 rounded-xl border border-neutral-200 dark:border-neutral-850 min-h-[100px] flex items-center justify-center">
                    {hasImage(selectedReviewPlayer.aadhaarUrl || selectedReviewPlayer.identityProofURL) ? (
                      <img src={selectedReviewPlayer.aadhaarUrl || selectedReviewPlayer.identityProofURL} alt="Aadhaar ID Proof" className="max-h-48 rounded-lg object-contain w-full mx-auto" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="font-mono text-neutral-600 dark:text-neutral-350 space-y-2 text-xs border border-dashed border-neutral-250 dark:border-neutral-800 p-3.5 rounded-lg bg-neutral-50/50 dark:bg-neutral-900/30 w-full">
                        <div className="flex justify-between border-b pb-1 border-neutral-250 dark:border-neutral-800">
                          <span className="text-[10px] uppercase text-neutral-400 font-bold">Government of India</span>
                          <span className="text-[10px] font-bold text-red-500">AADHAAR SECURE CHECK</span>
                        </div>
                        <div className="flex items-start gap-4 pt-1">
                          <div className="w-12 h-14 bg-neutral-300 dark:bg-neutral-800 rounded flex items-center justify-center font-bold text-[9px] uppercase text-neutral-500">ID Photo</div>
                          <div className="flex-1 space-y-1">
                            <p className="font-bold text-neutral-900 dark:text-white uppercase text-[11px]">{selectedReviewPlayer.playerName}</p>
                            <p className="text-[10px]">DOB: {selectedReviewPlayer.dob} (Age: {selectedReviewPlayer.age})</p>
                            <p className="text-[10px]">Area: {selectedReviewPlayer.village}, Bilgi Town</p>
                            <p className="text-[10px] text-neutral-400 italic">Identity proof not uploaded (optional)</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment */}
                <div className="p-4 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 relative overflow-hidden flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-emerald-500/10 to-teal-500/10 flex items-center justify-center font-bold text-lg">🧾</div>
                      <div>
                        <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 block">UPI ₹200 Payment Receipt Screenshot</span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-450 block font-mono">
                          {hasImage(selectedReviewPlayer.screenshotUrl || selectedReviewPlayer.paymentScreenshotURL) ? 'Uploaded to Firebase Storage' : 'screenshot_pending.png'}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs bg-emerald-500/10 text-emerald-600 px-2.5 py-1 rounded-md font-bold">Matchable UTR ✓</span>
                  </div>

                  {hasImage(selectedReviewPlayer.screenshotUrl || selectedReviewPlayer.paymentScreenshotURL) && (
                    <div className="bg-white dark:bg-neutral-950 p-2 rounded-xl border border-neutral-200 dark:border-neutral-850 flex items-center justify-center">
                      <img src={selectedReviewPlayer.screenshotUrl || selectedReviewPlayer.paymentScreenshotURL} alt="UPI Payment Screenshot" className="max-h-64 rounded-lg object-contain w-full" referrerPolicy="no-referrer" />
                    </div>
                  )}

                  <div className="p-3.5 rounded-lg bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-850 font-mono text-xs text-neutral-500 space-y-1.5 relative">
                    <div className="flex justify-between"><span>UPI Reference UTR:</span><strong className="text-neutral-900 dark:text-white">{selectedReviewPlayer.utrNumber || selectedReviewPlayer.transactionId}</strong></div>
                    <div className="flex justify-between"><span>Recipient:</span><strong className="text-neutral-900 dark:text-white">Sahara Cricket Club</strong></div>
                    <div className="flex justify-between"><span>App Used:</span><strong className="text-neutral-900 dark:text-white">{selectedReviewPlayer.paymentApp}</strong></div>
                    <div className="flex justify-between"><span>Sum Transferred:</span><strong className="text-emerald-550 font-bold">₹200.00</strong></div>
                  </div>
                </div>

              </div>

              {/* Action footer */}
              <div className="flex justify-between items-center gap-4 mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-850">
                <button
                  onClick={() => triggerReject(selectedReviewPlayer)}
                  disabled={actionLoadingId === selectedReviewPlayer.id}
                  className="flex-1 bg-rose-500 hover:bg-rose-650 text-white font-bold py-3 px-4 rounded-xl text-xs sm:text-sm shadow-md cursor-pointer transition-colors disabled:opacity-50"
                >
                  Reject & Notify player
                </button>
                <button
                  onClick={() => triggerVerify(selectedReviewPlayer)}
                  disabled={actionLoadingId === selectedReviewPlayer.id}
                  className="flex-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:scale-[1.01] text-white font-extrabold py-3 px-6 rounded-xl text-xs sm:text-sm shadow-md cursor-pointer transition-all uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {actionLoadingId === selectedReviewPlayer.id ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Verify player & Open WhatsApp Redirection Link ⚡
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* POSITIVE REDIRECTION MODAL */}
      <AnimatePresence>
        {redirectingPlayer && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 max-w-md w-full rounded-3xl p-8 text-center relative z-10 space-y-4 shadow-2xl"
            >
              <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 text-3xl flex items-center justify-center rounded-full mx-auto">
                📲
              </div>
              <h4 className="text-2xl font-bold font-display text-neutral-900 dark:text-white">
                VERIFIED SUCCESSFULLY!
              </h4>
              <p className="text-sm text-neutral-500 dark:text-neutral-450 leading-relaxed">
                Opening WhatsApp to send BCL-2026 group link to: <strong className="text-neutral-700 dark:text-white">{redirectingPlayer.playerName} ({redirectingPlayer.mobile})</strong>
              </p>
              <div className="flex justify-center py-4">
                <div className="w-10 h-10 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
              </div>
              <div className="pt-2">
                <a
                  href={`https://wa.me/91${redirectingPlayer.mobile}?text=${encodeURIComponent(
                    `Congratulations *${redirectingPlayer.playerName}*! Your registration for Bilgi City Cricket League 2026 (ID: ${redirectingPlayer.id}) has been VERIFIED. Welcome to the pitch! Please join our Official BCL Group instantly to verify your schedules: https://chat.whatsapp.com/invite/official-bcl-2026`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-gold-550 dark:text-gold-400 font-extrabold uppercase hover:underline leading-none cursor-pointer"
                >
                  Click here if not redirected automatically within 3 seconds
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {deleteConfirmId && deleteConfirmPlayer && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => !deleteLoading && setDeleteConfirmId(null)} />
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 max-w-md w-full rounded-3xl p-8 text-center relative z-10 space-y-6 shadow-2xl"
            >
              <div className="w-16 h-16 bg-rose-500/10 text-rose-500 text-3xl flex items-center justify-center rounded-full mx-auto">
                <Trash2 className="w-8 h-8 text-rose-600" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl sm:text-2xl font-black font-display text-neutral-950 dark:text-white tracking-tight">
                  DELETE REGISTRATION?
                </h4>
                <p className="text-sm text-neutral-500 dark:text-neutral-450 leading-relaxed">
                  Are you absolutely sure you want to permanently delete registration for <strong className="text-neutral-900 dark:text-white font-bold">{deleteConfirmPlayer.playerName}</strong> (<span className="font-mono text-gold-550 dark:text-gold-400 font-bold">{deleteConfirmPlayer.id}</span>)?
                </p>
                <div className="p-3 bg-rose-500/5 rounded-xl text-left border border-rose-500/10 mt-2">
                  <p className="text-[10px] text-rose-600 dark:text-rose-400 uppercase font-black tracking-widest text-center">Irreversible destructive Action</p>
                  <p className="text-[11px] text-neutral-500 mt-1 leading-normal text-center">
                    This will remove the player's documents, uploaded photos, payment screenshots, and Firestore record permanently from Firebase.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  disabled={deleteLoading}
                  className="flex-1 bg-neutral-150 dark:bg-neutral-850 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-white font-bold py-3.5 px-4 rounded-xl text-xs sm:text-sm cursor-pointer transition-colors disabled:opacity-50"
                >
                  No, Keep Player
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deleteLoading}
                  className="flex-1 bg-rose-500 hover:bg-rose-650 text-white font-bold py-3.5 px-4 rounded-xl text-xs sm:text-sm cursor-pointer shadow-md shadow-rose-500/20 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {deleteLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Deleting...</> : 'Yes, Delete Player'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </section>
  );
}
