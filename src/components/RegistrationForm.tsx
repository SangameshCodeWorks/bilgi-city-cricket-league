/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlayingRole, PaymentAppType } from '../types';
import { validateImageFile } from '../utils';
import { createPlayer } from '../services/playerService';
import {
  User,
  Calendar,
  Phone,
  MapPin,
  TrendingUp,
  Image,
  Upload,
  CreditCard,
  CheckCircle,
  Users,
  ChevronRight,
  ChevronLeft,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import phonePeQR from '../assets/images/phonepe_qr.jpg';

// RegistrationForm no longer needs onNewRegistration — Firestore listener
// in App.tsx automatically picks up new documents.
export default function RegistrationForm() {
  // Wizard steps state
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  // Form Fields
  const [playerName, setPlayerName] = useState('');
  const [dob, setDob] = useState('');
  const [age, setAge] = useState('');
  const [mobile, setMobile] = useState('');
  const [village, setVillage] = useState('');
  const [role, setRole] = useState<PlayingRole | ''>('');

  // File objects (not base64 — files go to Firebase Storage)
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoName, setPhotoName] = useState('');
  const [identityProofFile, setIdentityProofFile] = useState<File | null>(null);
  const [identityProofName, setIdentityProofName] = useState('');
  const [paymentApp, setPaymentApp] = useState<PaymentAppType>('GPay');
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotName, setScreenshotName] = useState('');
  const [declaration, setDeclaration] = useState(false);

  // File validation errors
  const [photoError, setPhotoError] = useState('');
  const [screenshotError, setScreenshotError] = useState('');

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadStage, setUploadStage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitError, setSubmitError] = useState('');

  // Success Modal
  const [showSuccess, setShowSuccess] = useState(false);
  const [generatedId, setGeneratedId] = useState('');

  // File Inputs references
  const photoInputRef = useRef<HTMLInputElement>(null);
  const identityProofInputRef = useRef<HTMLInputElement>(null);
  const screenshotInputRef = useRef<HTMLInputElement>(null);

  // Auto calculate age from DOB
  const handleDobChange = (value: string) => {
    setDob(value);
    if (value) {
      const birthYear = new Date(value).getFullYear();
      const currentYear = new Date().getFullYear();
      const calculatedAge = currentYear - birthYear;
      if (calculatedAge > 10 && calculatedAge < 70) {
        setAge(calculatedAge.toString());
      }
    }
  };

  // Step validation
  const canGoNext = () => {
    if (step === 1) {
      return playerName.trim() && dob && mobile.length === 10 && village.trim();
    }
    if (step === 2) {
      return role !== '';
    }
    if (step === 3) {
      return photoFile !== null; // Photo required, identity proof optional
    }
    return false; // Last step requires full submit validation
  };

  const handleNext = () => {
    if (canGoNext()) {
      setStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setStep((prev) => prev - 1);
  };

  // File change handlers with validation
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError('');
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const validation = validateImageFile(file, 2);
      if (!validation.valid) {
        setPhotoError(validation.error || 'Invalid file');
        return;
      }
      setPhotoFile(file);
      setPhotoName(file.name);
    }
  };

  const handleIdentityProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Allow PDF for identity proof
      if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
        return;
      }
      if (file.size > 2 * 1024 * 1024) return;
      setIdentityProofFile(file);
      setIdentityProofName(file.name);
    }
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setScreenshotError('');
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const validation = validateImageFile(file, 2);
      if (!validation.valid) {
        setScreenshotError(validation.error || 'Invalid file');
        return;
      }
      setScreenshotFile(file);
      setScreenshotName(file.name);
    }
  };

  // Submit Handler — uploads files to Firebase Storage, creates Firestore document
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!declaration || !utrNumber.trim() || !screenshotFile || !photoFile || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    setUploadProgress(0);

    try {
      const result = await createPlayer(
        {
          playerName,
          dob,
          age: parseInt(age) || 21,
          mobile,
          village,
          playingRole: role as PlayingRole,
          paymentApp,
          transactionId: utrNumber.trim(),
          photoFile,
          identityProofFile: identityProofFile || null,
          paymentScreenshotFile: screenshotFile,
        },
        (stage, pct) => {
          setUploadStage(stage);
          setUploadProgress(pct);
        }
      );

      setGeneratedId(result.registrationId);
      setShowSuccess(true);
    } catch (err: any) {
      console.error('Registration failed:', err);
      setSubmitError(err?.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setStep(1);
    setPlayerName('');
    setDob('');
    setAge('');
    setMobile('');
    setVillage('');
    setRole('');
    setPhotoFile(null);
    setPhotoName('');
    setIdentityProofFile(null);
    setIdentityProofName('');
    setPaymentApp('GPay');
    setUtrNumber('');
    setScreenshotFile(null);
    setScreenshotName('');
    setDeclaration(false);
    setShowSuccess(false);
    setSubmitError('');
    setUploadProgress(0);
    setUploadStage('');
    setPhotoError('');
    setScreenshotError('');
  };

  return (
    <section id="register-section" className="py-20 bg-neutral-100 dark:bg-neutral-950 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Header Title */}
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            Secure Your Slot
          </span>
          <h2 className="mt-2 text-3xl sm:text-5xl font-bold font-display text-neutral-900 dark:text-white tracking-tight">
            ATHLETE <span className="text-gold-500 font-extrabold">REGISTRATION</span>
          </h2>
          <div className="w-16 h-1 bg-gold-500 mx-auto mt-4 rounded" />
          <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-lg mx-auto mt-4 font-light">
            Fill your details, pay the fixed slot fee of ₹200, upload screenshot and complete registration instantly.
          </p>
        </div>

        {/* Wizard Step Breadcrumbs */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 p-5 rounded-2xl shadow-sm mb-8 flex justify-between items-center overflow-x-auto gap-4 no-scrollbar">
          {[
            { id: 1, label: 'Profile' },
            { id: 2, label: 'Role' },
            { id: 3, label: 'Upload' },
            { id: 4, label: 'Payment' },
          ].map((s) => (
            <div key={s.id} className="flex items-center gap-2 shrink-0">
              <div
                className={`w-8 h-8 rounded-full font-mono text-xs font-bold flex items-center justify-center transition-all duration-300 ${step === s.id
                  ? 'bg-gold-500 text-neutral-950 scale-110 shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                  : step > s.id
                    ? 'bg-emerald-500 text-white'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400'
                  }`}
              >
                {step > s.id ? '✓' : s.id}
              </div>
              <span
                className={`text-xs uppercase tracking-wider font-semibold ${step === s.id
                  ? 'text-gold-600 dark:text-gold-400'
                  : 'text-neutral-400'
                  }`}
              >
                {s.label}
              </span>
              {s.id < totalSteps && <div className="w-8 h-px bg-neutral-250 dark:bg-neutral-800" />}
            </div>
          ))}
        </div>

        {/* Core Form Card */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 p-6 sm:p-10 rounded-3xl shadow-xl">
          <form onSubmit={handleSubmit}>

            <AnimatePresence mode="wait">

              {/* STEP 1: Personal Profile */}
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <div className="pb-4 border-b border-neutral-200 dark:border-neutral-800">
                    <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-display flex items-center gap-2">
                      <User className="w-5 h-5 text-gold-500" />
                      PERSONAL PROFILE (ಆಟಗಾರ ಮಾಹಿತಿ)
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">Please enter your true identification details.</p>
                  </div>

                  {/* Player Name */}
                  <div className="space-y-1.5 animate-fade-in">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                      Player Full Name <span className="text-saffron-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="ನಿಮ್ಮ ಹೆಸರನ್ನು ಹಾಕಿರಿ"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 rounded-xl py-3.5 px-4 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 transition-all duration-300"
                    />
                  </div>

                  {/* DOB and Age Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> Date of Birth <span className="text-saffron-500">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={dob}
                        onChange={(e) => handleDobChange(e.target.value)}
                        className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 rounded-xl py-3.5 px-4 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 transition-all duration-300"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" /> Calculated Age
                      </label>
                      <input
                        type="number"
                        placeholder="Automatic based on DOB"
                        value={age}
                        disabled
                        className="w-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 rounded-xl py-3.5 px-4 text-sm text-neutral-500 dark:text-neutral-400 cursor-not-allowed font-medium font-mono"
                      />
                    </div>
                  </div>

                  {/* Mobile Phone Number */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" /> WhatsApp Phone Number <span className="text-saffron-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="10 ಸಂಖ್ಯೆಯ ಮೊಬೈಲ್ ನಂಬರ್ ಹಾಕಿ"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 rounded-xl py-3.5 px-4 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 transition-all duration-300 font-mono"
                    />
                    {mobile && mobile.length !== 10 && (
                      <p className="text-[10px] text-rose-500 font-semibold uppercase tracking-wider mt-1">Must be exactly 10 digits</p>
                    )}
                  </div>

                  {/* Village Area origin */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> Village / Area origin <span className="text-saffron-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ಸ್ಥಳ"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 rounded-xl py-3.5 px-4 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 transition-all duration-300"
                    />
                  </div>

                </motion.div>
              )}

              {/* STEP 2: Playing Roles */}
              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <div className="pb-4 border-b border-neutral-200 dark:border-neutral-800">
                    <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-display flex items-center gap-2">
                      🏏 SELECT PLAYING SKILL ROLE
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">Specify your core competency on the pitch. This is critical for draft balance.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { type: 'Batsman', icon: '🦇', desc: 'Core batting lineup specialist, high-scoring focused.' },
                      { type: 'Bowler', icon: '🎯', desc: 'Pace or spin bowler specialized in taking crucial wickets.' },
                      { type: 'All-Rounder', icon: '⭐', desc: 'Performs proficiently at both bowling and batting domains.' },
                      { type: 'Wicket Keeper', icon: '🧤', desc: 'Specialized behind the stumps, alert reflexes.' },
                    ].map((item) => (
                      <div
                        key={item.type}
                        onClick={() => setRole(item.type as PlayingRole)}
                        className={`p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer flex flex-col justify-between h-40 group relative ${role === item.type
                          ? 'bg-gold-500/10 border-gold-500 shadow-md scale-102'
                          : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-250 dark:border-neutral-850 hover:border-gold-500/50'
                          }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-3xl">{item.icon}</span>
                          {role === item.type && (
                            <span className="w-5 h-5 rounded-full bg-gold-500 text-neutral-950 flex items-center justify-center font-bold text-[10px]">
                              ✓
                            </span>
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-neutral-900 dark:text-white text-base font-display">
                            {item.type}
                          </h4>
                          <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                </motion.div>
              )}

              {/* STEP 3: Document Verification Upload */}
              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <div className="pb-4 border-b border-neutral-200 dark:border-neutral-800">
                    <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-display flex items-center gap-2">
                      <Image className="w-5 h-5 text-gold-500" />
                      CREDENTIALS VERIFICATION
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">Please attach verification files for our registry team.</p>
                  </div>

                  {/* Photo input */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                      Player Portrait Photo <span className="text-saffron-500">*</span>
                    </span>
                    <input
                      type="file"
                      ref={photoInputRef}
                      onChange={handlePhotoChange}
                      accept="image/jpeg,image/jpg,image/png"
                      className="hidden"
                    />
                    <div
                      onClick={() => photoInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-[140px] ${photoName
                        ? 'border-emerald-500 bg-emerald-500/5'
                        : 'border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 hover:border-gold-500'
                        }`}
                    >
                      <Upload className={`w-8 h-8 mb-2 ${photoName ? 'text-emerald-500' : 'text-neutral-400'}`} />
                      <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                        {photoName ? `Photo Selected: ${photoName}` : 'Upload Portrait Photo'}
                      </span>
                      <span className="text-xs text-neutral-400 mt-1.5">Click to browse • JPG or PNG up to 2MB</span>
                    </div>
                    {photoError && (
                      <p className="text-[11px] text-rose-500 font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {photoError}
                      </p>
                    )}
                  </div>

                  {/* Identity Proof input */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      Aadhaar Card copy (ಕಡ್ಡಾಯವಾಗಿ ಹಾಕಿ)
                    </span>
                    <input
                      type="file"
                      ref={identityProofInputRef}
                      onChange={handleIdentityProofChange}
                      accept="image/*,.pdf"
                      className="hidden"
                    />
                    <div
                      onClick={() => identityProofInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-[140px] ${identityProofName
                        ? 'border-emerald-500 bg-emerald-500/5'
                        : 'border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 hover:border-gold-500'
                        }`}
                    >
                      <Upload className={`w-8 h-8 mb-2 ${identityProofName ? 'text-emerald-500' : 'text-neutral-400'}`} />
                      <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                        {identityProofName ? `Aadhaar Selected: ${identityProofName}` : 'Upload Aadhaar Card'}
                      </span>
                      <span className="text-xs text-neutral-400 mt-1.5">Click to browse • PDF, JPG, PNG up to 2MB</span>
                    </div>
                  </div>

                </motion.div>
              )}

              {/* STEP 4: Fee Payment and Checkout */}
              {step === 4 && (
                <motion.div
                  key="step-4"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <div className="pb-4 border-b border-neutral-200 dark:border-neutral-800">
                    <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-display flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-gold-500" />
                      ENTRY FEE DISPATCH
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">Submit fixed non-refundable ₹200 fee to reserve board slot.</p>
                  </div>

                  {/* Gilded Fee Summary */}
                  <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 p-5 rounded-2xl flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Fixed Entry Fee</h4>
                      <p className="text-xs text-neutral-500 mt-0.5">Shri Siddheshwar Jatramahotsava Pool</p>
                    </div>
                    <span className="text-3xl font-extrabold text-gold-500 font-mono">₹200</span>
                  </div>

                  {/* QR Box Design */}
                  <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 p-6 rounded-2xl text-center flex flex-col items-center">
                    <div className="w-40 h-40 bg-white border-2 border-gold-500/20 p-2 rounded-2xl flex items-center justify-center shadow-lg relative group overflow-hidden animate-fade-in">
                      <img src={phonePeQR} alt="UPI Payment QR Code" className="w-full h-full object-contain rounded-xl" />
                      {/* Premium border layout */}
                      <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-gold-500 rounded-tl" />
                      <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-gold-500 rounded-tr" />
                      <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-gold-500 rounded-bl" />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-gold-500 rounded-br" />
                    </div>

                    <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mt-4">OFFICIAL MERCHANDISE UPI QR</p>
                  </div>

                  {/* Payment App chips */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      Payment Application Utilized
                    </span>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {(['GPay', 'PhonePe', 'Paytm', 'BHIM'] as const).map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setPaymentApp(app)}
                          className={`py-2.5 px-4 rounded-xl border text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${paymentApp === app
                            ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-900 dark:border-white shadow-md'
                            : 'bg-neutral-50 text-neutral-500 border-neutral-200 dark:bg-neutral-950 dark:border-neutral-850 dark:text-neutral-400 hover:border-gold-500/50'
                            }`}
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* UTR / Transaction ID */}
                  <div className="space-y-1.5 animate-fade-in">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                      UTR / Transaction Reference Number <span className="text-saffron-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter 12-digit UPI Transaction ID"
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value.trim())}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 rounded-xl py-3.5 px-4 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 transition-all duration-300 font-mono"
                    />
                  </div>

                  {/* Receipt Screenshot */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                      Payment Receipt Screenshot(🚨🚨ತಪ್ಪು ❌ ಮಾಹಿತಿ ಹಾಕಿದಲ್ಲಿ application reject ಅಥವಾ cancle ಮಾಡಲಾಗುವುದು) <span className="text-saffron-500">*</span>
                    </span>
                    <input
                      type="file"
                      ref={screenshotInputRef}
                      onChange={handleScreenshotChange}
                      accept="image/jpeg,image/jpg,image/png"
                      className="hidden"
                      required
                    />
                    <div
                      onClick={() => screenshotInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-[140px] ${screenshotName
                        ? 'border-emerald-500 bg-emerald-500/5'
                        : 'border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 hover:border-gold-500'
                        }`}
                    >
                      <Upload className={`w-8 h-8 mb-2 ${screenshotName ? 'text-emerald-500' : 'text-neutral-400'}`} />
                      <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                        {screenshotName ? `Selected: ${screenshotName}` : 'Upload Transaction Snapshot'}
                      </span>
                      <span className="text-xs text-neutral-400 mt-1.5">Click to browse • JPG or PNG up to 2MB</span>
                    </div>
                    {screenshotError && (
                      <p className="text-[11px] text-rose-500 font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {screenshotError}
                      </p>
                    )}
                  </div>

                  {/* Agreement checkbox */}
                  <div className="p-4 rounded-xl bg-gold-500/5 border border-gold-500/20 flex gap-3 items-start">
                    <input
                      type="checkbox"
                      id="declCheck"
                      checked={declaration}
                      onChange={(e) => setDeclaration(e.target.checked)}
                      className="w-4.5 h-4.5 accent-gold-500 mt-0.5 text-neutral-950 rounded cursor-pointer shrink-0"
                      required
                    />
                    <label htmlFor="declCheck" className="text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer leading-relaxed">
                      I declare that all entered information is true. I confirm eligible residency parameters of Bilgi, and agree to follow all safety policies laid by Sahara Club.
                    </label>
                  </div>

                  {/* Submit Error */}
                  {submitError && (
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Upload Progress Bar */}
                  {isSubmitting && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-neutral-500">
                        <span className="flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-gold-500" />
                          {uploadStage || 'Processing...'}
                        </span>
                        <span className="font-mono font-bold text-gold-500">{uploadProgress}%</span>
                      </div>
                      <div className="h-2 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-gold-500 to-saffron-500 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                </motion.div>
              )}

            </AnimatePresence>

            {/* Navigation Buttons bottom bar */}
            <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex justify-between gap-4">
              {step > 1 && !isSubmitting && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-neutral-700 dark:text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center gap-1.5 cursor-pointer text-sm"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
              )}

              {step < totalSteps ? (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!canGoNext()}
                  className={`ml-auto font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center gap-1.5 cursor-pointer text-sm ${canGoNext()
                    ? 'bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:text-neutral-900 shadow-md'
                    : 'bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-600 cursor-not-allowed'
                    }`}
                >
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!declaration || !utrNumber.trim() || !screenshotFile || isSubmitting}
                  className={`ml-auto font-extrabold py-3.5 px-8 rounded-xl transition-all duration-300 flex items-center gap-2 cursor-pointer text-sm uppercase tracking-wider shadow-lg ${declaration && utrNumber.trim() && screenshotFile && !isSubmitting
                    ? 'bg-gradient-to-r from-gold-500 to-saffron-500 text-neutral-950 hover:scale-[1.02] shadow-[0_5px_15px_rgba(212,175,55,0.3)]'
                    : 'bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-600 cursor-not-allowed'
                    }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                    </>
                  ) : (
                    <>Submit Registration <CheckCircle className="w-4 h-4" /></>
                  )}
                </button>
              )}
            </div>

          </form>
        </div>

      </div>

      {/* SUCCESS MODAL PORTAL */}
      <AnimatePresence>
        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Modal backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={resetForm}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              transition={{ cubicBezier: [0.16, 1, 0.3, 1], duration: 0.4 }}
              className="relative w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 rounded-3xl p-8 text-center shadow-2xl z-10"
            >
              {/* Close Button */}
              <button
                onClick={resetForm}
                className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-white rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 text-3xl flex items-center justify-center rounded-full mx-auto mb-4">
                🏆
              </div>

              <h4 className="text-2xl font-bold font-display text-neutral-900 dark:text-white">
                Registration is Successful!
              </h4>

              {/* ID Display Badge */}
              <div className="inline-block bg-neutral-100 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 rounded-lg px-4 py-2 my-4 font-mono text-base font-extrabold text-gold-600 dark:text-gold-400 tracking-wider">
                {generatedId}
              </div>

              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed font-medium mb-6">
                We will verify it and we will add you in our WhatsApp group soon.
              </p>

              {/* Action Buttons inside modal */}
              <div className="space-y-4">
                {/* Thank You with Namaskara Symbol */}
                <div className="flex flex-col items-center justify-center pt-2">
                  <div className="text-4xl mb-1 select-none animate-pulse">🙏</div>
                  <div className="text-lg font-extrabold font-display text-neutral-900 dark:text-white tracking-wide">
                    Thank You!
                  </div>
                  <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mt-0.5">
                    ಧನ್ಯವಾದಗಳು
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-bold text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 uppercase tracking-widest hover:underline cursor-pointer"
                  >
                    Close & Go Back
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </section>
  );
}
