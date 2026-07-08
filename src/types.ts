/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PlayingRole = 'Batsman' | 'Bowler' | 'All-Rounder' | 'Wicket Keeper';

export type PaymentAppType = 'GPay' | 'PhonePe' | 'Paytm' | 'BHIM' | 'Other';

export type RegistrationStatus = 'Pending' | 'Approved' | 'Rejected';
export type PaymentStatus = 'Pending' | 'Verified' | 'Rejected';

/**
 * PlayerRegistration — unified type used throughout the UI.
 *
 * Legacy field aliases (role, photoUrl, aadhaarUrl, utrNumber, screenshotUrl, status, timestamp)
 * are preserved so existing components continue to work without a full rewrite.
 *
 * The "new" Firestore-spec fields (registrationId, playingRole, photoURL, etc.) are also
 * present and populated by playerService.ts when reading from Firestore.
 */
export interface PlayerRegistration {
  // ── Core Identity ──────────────────────────────────────────────────────────
  id: string;                      // Same as registrationId (e.g. "BCL-2026-0001")
  registrationId: string;          // Firestore document ID / display ID
  playerName: string;
  dob: string;                     // "YYYY-MM-DD"
  age: number;
  mobile: string;
  village: string;

  // ── Playing Role ───────────────────────────────────────────────────────────
  role: PlayingRole | string;      // Legacy alias kept for UI components
  playingRole: PlayingRole | string; // Firestore field name

  // ── Uploaded File URLs (Firebase Storage HTTPS URLs) ──────────────────────
  photoUrl?: string;               // Legacy alias → photoURL
  photoURL?: string;               // Firestore field
  aadhaarUrl?: string;             // Legacy alias → identityProofURL
  identityProofURL?: string;       // Firestore field
  screenshotUrl?: string;          // Legacy alias → paymentScreenshotURL
  paymentScreenshotURL?: string;   // Firestore field

  // ── Payment ────────────────────────────────────────────────────────────────
  paymentApp: PaymentAppType | string;
  utrNumber: string;               // Legacy alias → transactionId
  transactionId: string;           // Firestore field

  // ── Status ─────────────────────────────────────────────────────────────────
  status: 'Pending' | 'Verified' | 'Rejected'; // Legacy alias mapped from registrationStatus
  registrationStatus: RegistrationStatus | string;
  paymentStatus: PaymentStatus | string;

  // ── Timestamps ─────────────────────────────────────────────────────────────
  timestamp: string;               // ISO string (legacy alias → createdAt.toISOString())
  createdAt?: any;                 // Firestore Timestamp (raw)
}

export interface TournamentStat {
  label: string;
  value: string | number;
  icon: string;
}
