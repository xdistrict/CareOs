/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useId } from 'react';

interface LogoProps {
  colorTheme?: 'dark' | 'light' | 'mono';
  className?: string;
}

export function CareOSSymbol({ colorTheme = 'dark', className = 'w-9 h-9' }: LogoProps) {
  const uniqueId = useId().replace(/:/g, '');
  const isDark = colorTheme === 'dark';
  const isMono = colorTheme === 'mono';
  const id = `sym-${colorTheme}-${uniqueId}`;

  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Background Squircle */}
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        rx="28"
        fill={isMono ? '#FFFFFF' : (isDark ? 'url(#bgGrad-' + id + ')' : '#F0FDF4')}
        stroke={isMono ? '#000000' : 'url(#borderGrad-' + id + ')'}
        strokeWidth="2.5"
      />

      {/* Intersecting Workflow Continuum Line */}
      <path
        d="M28 66 C 42 52, 44 52, 58 38"
        stroke={isMono ? '#000000' : 'url(#lineGrad-' + id + ')'}
        strokeWidth="5.5"
        strokeLinecap="round"
      />

      {/* Dynamic Patient Health Loop Path */}
      <path
        d="M38 74 C 52 60, 44 42, 70 30"
        stroke={isMono ? '#555555' : 'url(#accentGrad-' + id + ')'}
        strokeWidth="3.5"
        strokeDasharray="4 3"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* Central Precision Diagnostic Hub (Dot) */}
      <circle
        cx="49.5"
        cy="49.5"
        r="7.5"
        fill={isMono ? '#000000' : '#22D3EE'}
        filter={isMono ? undefined : 'url(#glow-' + id + ')'}
      />
      <circle cx="49.5" cy="49.5" r="4.5" fill="#FFFFFF" />

      <defs>
        {!isMono && (
          <>
            <filter id={`glow-${id}`} x="32" y="32" width="35" height="35" filterUnits="userSpaceOnUse">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <linearGradient id={`bgGrad-${id}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#022C22" /> {/* Deep Emerald Green */}
              <stop offset="100%" stopColor="#0B132B" /> {/* Modern Charcoal-Slate */}
            </linearGradient>
            <linearGradient id={`borderGrad-${id}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" /> {/* Bright Emerald */}
              <stop offset="100%" stopColor="#0D9488" /> {/* Medical Teal */}
            </linearGradient>
            <linearGradient id={`lineGrad-${id}`} x1="25" y1="65" x2="60" y2="35" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0D9488" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
            <linearGradient id={`accentGrad-${id}`} x1="35" y1="75" x2="70" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </>
        )}
      </defs>
    </svg>
  );
}

export function CareOSLogo({ colorTheme = 'dark', className = 'w-full h-auto' }: LogoProps) {
  const uniqueId = useId().replace(/:/g, '');
  const isDark = colorTheme === 'dark';
  const isMono = colorTheme === 'mono';
  const id = `prim-${colorTheme}-${uniqueId}`;

  const textColor = isMono ? '#000000' : (isDark ? '#FFFFFF' : '#0F172A');
  const subColor = isMono ? '#555555' : (isDark ? '#94A3B8' : '#475569');
  const accentColor = isMono ? '#000000' : '#06B6D4';

  return (
    <svg viewBox="0 0 280 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Symbol repositioned on left */}
      <g transform="translate(12, 10) scale(0.6)">
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="28"
          fill={isMono ? '#FFFFFF' : (isDark ? 'url(#bgGrad-' + id + ')' : '#F0FDF4')}
          stroke={isMono ? '#000000' : 'url(#borderGrad-' + id + ')'}
          strokeWidth="3.5"
        />
        <path
          d="M28 66 C 42 52, 44 52, 58 38"
          stroke={isMono ? '#000000' : 'url(#lineGrad-' + id + ')'}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M38 74 C 52 60, 44 42, 70 30"
          stroke={isMono ? '#555555' : 'url(#accentGrad-' + id + ')'}
          strokeWidth="4"
          strokeDasharray="4 3"
          strokeLinecap="round"
          opacity="0.9"
        />
        <circle
          cx="49.5"
          cy="49.5"
          r="7.5"
          fill={isMono ? '#000000' : '#22D3EE'}
          filter={isMono ? undefined : 'url(#glow-' + id + ')'}
        />
        <circle cx="49.5" cy="49.5" r="4.5" fill="#FFFFFF" />
      </g>

      {/* Wordmark */}
      <text x="86" y="40" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="800" fontSize="28" fill={textColor} letterSpacing="-0.03em">
        Care<tspan fill={accentColor}>OS</tspan>
      </text>
      <text x="86" y="54" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="600" fontSize="9.5" fill={subColor} letterSpacing="0.16em">
        PRACTICE MATRIX
      </text>

      <defs>
        {!isMono && (
          <>
            <filter id={`glow-${id}`} x="32" y="32" width="35" height="35" filterUnits="userSpaceOnUse">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <linearGradient id={`bgGrad-${id}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#022C22" />
              <stop offset="100%" stopColor="#0B132B" />
            </linearGradient>
            <linearGradient id={`borderGrad-${id}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
            <linearGradient id={`lineGrad-${id}`} x1="25" y1="65" x2="60" y2="35" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0D9488" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
            <linearGradient id={`accentGrad-${id}`} x1="35" y1="75" x2="70" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </>
        )}
      </defs>
    </svg>
  );
}

export function CareOSHorizontal({ colorTheme = 'dark', className = 'w-full h-auto' }: LogoProps) {
  const uniqueId = useId().replace(/:/g, '');
  const isDark = colorTheme === 'dark';
  const id = `horiz-${colorTheme}-${uniqueId}`;
  const textColor = isDark ? '#FFFFFF' : '#0F172A';
  const accentColor = '#0D9488'; // Teal

  return (
    <svg viewBox="0 0 200 48" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Small scale symbol on the left */}
      <g transform="translate(6, 6) scale(0.36)">
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="28"
          fill={isDark ? 'url(#bgGrad-' + id + ')' : '#ECFDF5'}
          stroke={`url(#borderGrad-${id})`}
          strokeWidth="4"
        />
        <path
          d="M28 66 C 42 52, 44 52, 58 38"
          stroke={`url(#lineGrad-${id})`}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M38 74 C 52 60, 44 42, 70 30"
          stroke={`url(#accentGrad-${id})`}
          strokeWidth="4.5"
          strokeDasharray="4 3"
          strokeLinecap="round"
        />
        <circle cx="49.5" cy="49.5" r="8" fill="#22D3EE" />
        <circle cx="49.5" cy="49.5" r="4.5" fill="#FFFFFF" />
      </g>
      {/* Minimal Wordmark */}
      <text x="52" y="29" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="800" fontSize="19" fill={textColor} letterSpacing="-0.03em">
        Care<tspan fill={accentColor}>OS</tspan>
      </text>
      <text x="52" y="38" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="600" fontSize="6.5" fill="#64748B" letterSpacing="0.1em">
        HEALTHCARE OPERATING SYSTEM
      </text>

      <defs>
        <linearGradient id={`bgGrad-${id}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#022C22" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>
        <linearGradient id={`borderGrad-${id}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id={`lineGrad-${id}`} x1="25" y1="65" x2="60" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#14B8A6" />
        </linearGradient>
        <linearGradient id={`accentGrad-${id}`} x1="35" y1="75" x2="70" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
    </svg>
  );
}
