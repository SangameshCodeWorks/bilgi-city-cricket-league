/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';

interface CricketLogoProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

export default function CricketLogo({ className = '', size = 100, animated = true }: CricketLogoProps) {
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      {/* Back glow */}
      {animated && (
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-tr from-gold-500/20 via-saffron-500/10 to-transparent blur-xl"
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.6, 0.9, 0.6],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Main SVG Crest */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 drop-shadow-2xl"
      >
        <defs>
          {/* Gradients */}
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE259" />
            <stop offset="100%" stopColor="#FFA751" />
          </linearGradient>
          <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e1b15" />
            <stop offset="50%" stopColor="#2e2a20" />
            <stop offset="100%" stopColor="#12100e" />
          </linearGradient>
          <linearGradient id="saffronGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF6B00" />
            <stop offset="100%" stopColor="#D45000" />
          </linearGradient>
          <radialGradient id="ballGlow" cx="50%" cy="50%" r="50%" fx="30%" fy="30%">
            <stop offset="0%" stopColor="#ff4d4d" />
            <stop offset="60%" stopColor="#cc0000" />
            <stop offset="100%" stopColor="#7a0000" />
          </radialGradient>
          <filter id="royalFilter" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Outer Rotating Gear Ring / Star Ring */}
        {animated ? (
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          >
            {/* Outer dotted circular border */}
            <circle
              cx="60"
              cy="60"
              r="54"
              stroke="url(#goldGrad)"
              strokeWidth="1.5"
              strokeDasharray="4 6"
              className="opacity-75"
            />
            {/* Tiny stars around */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => {
              const rad = (angle * Math.PI) / 180;
              const x = 60 + 54 * Math.cos(rad);
              const y = 60 + 54 * Math.sin(rad);
              return (
                <polygon
                  key={idx}
                  points={`${x},${y-2.5} ${x+0.8},${y-0.8} ${x+2.5},${y} ${x+0.8},${y+0.8} ${x},${y+2.5} ${x-0.8},${y+0.8} ${x-2.5},${y} ${x-0.8},${y-0.8}`}
                  fill="url(#goldGrad)"
                />
              );
            })}
          </motion.g>
        ) : (
          <circle
            cx="60"
            cy="60"
            r="54"
            stroke="url(#goldGrad)"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            className="opacity-60"
          />
        )}

        {/* Thick elegant inner edge ring */}
        <circle cx="60" cy="60" r="48" fill="url(#shieldGrad)" stroke="url(#goldGrad)" strokeWidth="2.5" />

        {/* Shield outline */}
        <path
          d="M60 22 L28 32 C28 54 44 72 60 78 C76 72 92 54 92 32 Z"
          fill="#1c1913"
          stroke="url(#goldGrad)"
          strokeWidth="1.5"
          filter="url(#royalFilter)"
        />

        {/* Inner shield saffron sash */}
        <path
          d="M60 25 L32 34 C32 52 46 67 60 73 C74 67 88 52 88 34 Z"
          fill="url(#saffronGrad)"
          className="opacity-20"
        />

        {/* Cross Bats */}
        <g stroke="url(#goldGrad)" strokeWidth="2.5" strokeLinecap="round">
          {/* Bat Left */}
          <line x1="38" y1="62" x2="82" y2="28" />
          <line x1="34" y1="65" x2="38" y2="62" /> {/* Grip end */}
          {/* Bat Right */}
          <line x1="82" y1="62" x2="38" y2="28" />
          <line x1="86" y1="65" x2="82" y2="62" /> {/* Grip end */}
        </g>

        {/* Center Premium Glowing Cricket Ball */}
        <circle cx="60" cy="46" r="12" fill="url(#ballGlow)" stroke="url(#goldGrad)" strokeWidth="1.5" />
        {/* Curved Seams */}
        <path
          d="M51 40 C55 42 55 50 51 52"
          stroke="#FFE259"
          strokeWidth="1"
          strokeDasharray="2 1"
          strokeLinecap="round"
          className="opacity-80"
        />
        <path
          d="M69 40 C65 42 65 50 69 52"
          stroke="#FFE259"
          strokeWidth="1"
          strokeDasharray="2 1"
          strokeLinecap="round"
          className="opacity-80"
        />

        {/* Wreath branches of victory */}
        <path
          d="M24 64 C20 74 30 84 44 86"
          stroke="url(#goldGrad)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="1 3"
        />
        <path
          d="M96 64 C100 74 90 84 76 86"
          stroke="url(#goldGrad)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="1 3"
        />

        {/* BCL Banner */}
        <g filter="url(#royalFilter)">
          <path
            d="M20 84 L100 84 L96 98 L60 95 L24 98 Z"
            fill="#12100e"
            stroke="url(#goldGrad)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Ribbon gold edge accents */}
          <path d="M22 84 L24 98" stroke="url(#goldGrad)" strokeWidth="1" />
          <path d="M98 84 L96 98" stroke="url(#goldGrad)" strokeWidth="1" />
          
          {/* BCL Banner Typography */}
          <text
            x="60"
            y="94"
            textAnchor="middle"
            fill="url(#goldGrad)"
            fontSize="8"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
            letterSpacing="2"
          >
            BCL 2026
          </text>
        </g>

        {/* Inner Championship Shield Text (Sahara SCC) */}
        <text
          x="60"
          y="68"
          textAnchor="middle"
          fill="#FFE259"
          fontSize="4.5"
          fontWeight="bold"
          fontFamily="system-ui, sans-serif"
          letterSpacing="1"
          className="opacity-90"
        >
          SAHARA CC
        </text>
      </svg>
    </div>
  );
}
