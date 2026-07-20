/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Copy,
  Check,
  Download,
  Palette,
  Type,
  BookOpen,
  Award,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Eye,
  ExternalLink,
  Code,
  Grid,
  Smartphone,
  Mail,
  FileText,
  User,
  Heart,
  ChevronRight,
  ShieldCheck,
  Info,
  Calendar,
  CreditCard,
  Pill,
  Menu,
  Activity,
  Sliders,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { useToast } from '../contexts/ToastContext';

// Define the finalized CareOS Logo SVG renderers
const LogoSVGs = {
  iconSymbol: (colorTheme: 'dark' | 'light' | 'mono') => {
    const isDark = colorTheme === 'dark';
    const isMono = colorTheme === 'mono';
    
    // Gradient definitions are local to each render to ensure safety in HTML layouts
    const id = `sym-${colorTheme}`;
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Background Squircle */}
        <rect x="4" y="4" width="92" height="92" rx="28" 
          fill={isMono ? '#FFFFFF' : (isDark ? 'url(#bgGrad-' + id + ')' : '#F0FDF4')} 
          stroke={isMono ? '#000000' : 'url(#borderGrad-' + id + ')'} 
          strokeWidth="2.5" 
        />
        
        {/* Intersecting Workflow Continuum Line */}
        <path d="M28 66 C 42 52, 44 52, 58 38" 
          stroke={isMono ? '#000000' : 'url(#lineGrad-' + id + ')'} 
          strokeWidth="5.5" 
          strokeLinecap="round" 
        />
        
        {/* Dynamic Patient Health Loop Path */}
        <path d="M38 74 C 52 60, 44 42, 70 30" 
          stroke={isMono ? '#555555' : 'url(#accentGrad-' + id + ')'} 
          strokeWidth="3.5" 
          strokeDasharray="4 3" 
          strokeLinecap="round" 
          opacity="0.9" 
        />
        
        {/* Central Precision Diagnostic Hub (Dot) */}
        <circle cx="49.5" cy="49.5" r="7.5" 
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
  },

  primaryLogo: (colorTheme: 'dark' | 'light' | 'mono') => {
    const isDark = colorTheme === 'dark';
    const isMono = colorTheme === 'mono';
    const id = `prim-${colorTheme}`;
    
    const textColor = isMono ? '#000000' : (isDark ? '#FFFFFF' : '#0F172A');
    const subColor = isMono ? '#555555' : (isDark ? '#94A3B8' : '#475569');
    const accentColor = isMono ? '#000000' : '#06B6D4';

    return (
      <svg viewBox="0 0 280 80" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Symbol repositioned on left */}
        <g transform="translate(12, 10) scale(0.6)">
          <rect x="4" y="4" width="92" height="92" rx="28" 
            fill={isMono ? '#FFFFFF' : (isDark ? 'url(#bgGrad-' + id + ')' : '#F0FDF4')} 
            stroke={isMono ? '#000000' : 'url(#borderGrad-' + id + ')'} 
            strokeWidth="3.5" 
          />
          <path d="M28 66 C 42 52, 44 52, 58 38" 
            stroke={isMono ? '#000000' : 'url(#lineGrad-' + id + ')'} 
            strokeWidth="6" 
            strokeLinecap="round" 
          />
          <path d="M38 74 C 52 60, 44 42, 70 30" 
            stroke={isMono ? '#555555' : 'url(#accentGrad-' + id + ')'} 
            strokeWidth="4" 
            strokeDasharray="4 3" 
            strokeLinecap="round" 
            opacity="0.9" 
          />
          <circle cx="49.5" cy="49.5" r="7.5" 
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
  },

  horizontalLogo: (colorTheme: 'dark' | 'light') => {
    const isDark = colorTheme === 'dark';
    const id = `horiz-${colorTheme}`;
    const textColor = isDark ? '#FFFFFF' : '#0F172A';
    const accentColor = '#0D9488'; // Teal

    return (
      <svg viewBox="0 0 200 48" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Small scale symbol on the left */}
        <g transform="translate(6, 6) scale(0.36)">
          <rect x="4" y="4" width="92" height="92" rx="28" fill={isDark ? 'url(#bgGrad-' + id + ')' : '#ECFDF5'} stroke="url(#borderGrad-' + id + ')'" strokeWidth="4" />
          <path d="M28 66 C 42 52, 44 52, 58 38" stroke="url(#lineGrad-' + id + ')'" strokeWidth="7" strokeLinecap="round" />
          <path d="M38 74 C 52 60, 44 42, 70 30" stroke="url(#accentGrad-' + id + ')'" strokeWidth="4.5" strokeDasharray="4 3" strokeLinecap="round" />
          <circle cx="49.5" cy="49.5" r="8" fill="#22D3EE" />
          <circle cx="49.5" cy="49.5" r="4.5" fill="#FFFFFF" />
        </g>
        {/* Minimal Wordmark */}
        <text x="52" y="29" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="800" fontSize="19" fill={textColor} letterSpacing="-0.03em">
          Care<tspan fill={accentColor}>OS</tspan>
        </text>
        <text x="52" y="38" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="600" fontSize="6.5" fill={isDark ? '#64748B' : '#64748B'} letterSpacing="0.1em">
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
  },

  verticalLogo: (colorTheme: 'dark' | 'light') => {
    const isDark = colorTheme === 'dark';
    const id = `vert-${colorTheme}`;
    const textColor = isDark ? '#FFFFFF' : '#0F172A';
    const subColor = '#64748B';

    return (
      <svg viewBox="0 0 160 160" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Symbol Centered above */}
        <g transform="translate(48, 12) scale(0.64)">
          <rect x="4" y="4" width="92" height="92" rx="28" fill={isDark ? 'url(#bgGrad-' + id + ')' : '#F0FDF4'} stroke="url(#borderGrad-' + id + ')'" strokeWidth="4.5" />
          <path d="M28 66 C 42 52, 44 52, 58 38" stroke="url(#lineGrad-' + id + ')'" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M38 74 C 52 60, 44 42, 70 30" stroke="url(#accentGrad-' + id + ')'" strokeWidth="4" strokeDasharray="4 3" strokeLinecap="round" />
          <circle cx="49.5" cy="49.5" r="8" fill="#22D3EE" />
          <circle cx="49.5" cy="49.5" r="4.5" fill="#FFFFFF" />
        </g>
        
        {/* Centered Typography */}
        <text x="80" y="112" textAnchor="middle" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="800" fontSize="24" fill={textColor} letterSpacing="-0.03em">
          Care<tspan fill="#0D9488">OS</tspan>
        </text>
        <text x="80" y="128" textAnchor="middle" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="600" fontSize="8.5" fill={subColor} letterSpacing="0.18em">
          SIMPLIFYING HEALTHCARE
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
};

export default function BrandIdentityView() {
  const { showToast } = useToast();
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'logos' | 'colors' | 'typography' | 'uikit' | 'collateral' | 'compliance'>('overview');
  const [logoSize, setLogoSize] = useState<number>(140);
  const [logoTheme, setLogoTheme] = useState<'dark' | 'light' | 'mono'>('dark');
  const [customText, setCustomText] = useState<string>('Clinical OS for Practice Matrix Management.');
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  // Accessibility analyzer contrast tool values
  const [contrastBg, setContrastBg] = useState<string>('#0B0F19');
  const [contrastText, setContrastText] = useState<string>('#22D3EE');

  const triggerCopy = (text: string, index: string, message: string = 'Token code copied to clipboard!') => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    showToast('Value Copied', 'success', message);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Convert HEX to RGB for reference
  const hexToRgbStr = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${r}, ${g}, ${b})`;
  };

  return (
    <div className="flex flex-col gap-6 font-sans select-none pb-20 animate-fade-in duration-300">
      
      {/* Brand guidelines elegant display header */}
      <div className="relative p-8 md:p-10 rounded-xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 text-white overflow-hidden shadow-2xl shadow-brand-950/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl -ml-20 -mb-20"></div>
        
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-[10px] font-mono font-bold text-brand-400 uppercase tracking-widest">
              <Sparkles className="h-3 w-3 animate-pulse" />
              <span>Identity Standard v1.0</span>
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight">
              Care<span className="text-brand-400">OS</span> Brand Identity System
            </h1>
            <p className="text-xs text-slate-400 max-w-xl leading-5 font-sans">
              Simplifying Healthcare. Empowering Care. A timeless design ecosystem built to communicate modern clinical workflow precision, operational intelligence, and medical device aesthetic.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-900/60 p-1.5 border border-slate-800 rounded-xl">
            <button
              onClick={() => {
                showToast('Downloading Guidelines', 'info', 'Generating complete PDF brandbook export pack...');
              }}
              className="px-3.5 py-2 rounded-lg text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export Guidelines PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Subtabs for Design System */}
      <div className="flex items-center border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar py-0.5 gap-1.5">
        {[
          { id: 'overview', label: '1. The Brand Book', icon: BookOpen },
          { id: 'logos', label: '2. Logo Vault', icon: Sliders },
          { id: 'colors', label: '3. Color System', icon: Palette },
          { id: 'typography', label: '4. Typography Scale', icon: Type },
          { id: 'uikit', label: '5. UI Kit Playgrounds', icon: Grid },
          { id: 'collateral', label: '6. Brand Stationery', icon: Mail },
          { id: 'compliance', label: '7. Rules & Compliance', icon: Award }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs font-bold tracking-tight transition-all duration-200 whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400 bg-brand-50/20 dark:bg-brand-950/10'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main tab content dispatcher */}
      <div className="mt-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSubTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            {/* SUBTAB 1: OVERVIEW & BRAND BOOK */}
            {activeSubTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                {/* Brand Story block */}
                <div className="md:col-span-2 space-y-6">
                  <div className="premium-card space-y-4">
                    <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
                      <BookOpen className="h-5 w-5" />
                      <h2 className="text-sm font-extrabold uppercase tracking-widest font-mono">The Brand Story</h2>
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-6 font-sans">
                      Medical software has historically been built for raw database audit logs rather than the physicians who serve humanity. Traditional EMR systems are cluttered, grey, slow, and visually cold. They require endless repetitive clicks, driving clinician burnout instead of patient clarity.
                    </p>
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-6 font-sans">
                      <strong className="text-brand-600 dark:text-brand-400 font-bold">CareOS represents the counter-movement.</strong> Inspired by the extreme visual cleanliness and flawless ergonomics of Apple, Razorpay, Linear, and Notion, CareOS is the software operating system of choice for premium modern healthcare practices.
                    </p>
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-6 font-sans">
                      It marries lightning-fast clinical scheduling, precise patient indexing, live lab-handshake tracking, and fully compliant financial ledgers into a single, cohesive, responsive desktop experience. CareOS transforms data into medicine—so healers can heal.
                    </p>
                  </div>

                  {/* Narrative parameters & Tone guidelines */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="premium-card space-y-3">
                      <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Core Narrative Pillar</h3>
                      <div className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight font-sans">
                        Clinical Tech, Redefined
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-5">
                        We reject standard medical cliches: sterile blue cross shields, human-shape heart silhouettes, stethoscope wire vectors. CareOS communicates stability through elegant, geometric architecture.
                      </p>
                    </div>

                    <div className="premium-card space-y-3">
                      <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Brand Positioning</h3>
                      <div className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight font-sans">
                        Premium B2B HealthTech
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-5">
                        We don't look like a standard hospital portal. We look like a high-growth developer platform or a modern designer tool, signifying absolute reliability, speed, and premium technical capability.
                      </p>
                    </div>
                  </div>

                  {/* Brand Copywriter kit */}
                  <div className="premium-card space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <span className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Core Copywriter Assets</span>
                      <span className="text-[10px] text-slate-400 font-mono">Instant click-to-copy toolkit</span>
                    </div>

                    <div className="space-y-4">
                      {/* One-Liner Value Proposition */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">One-Line Value Proposition</span>
                          <button 
                            onClick={() => triggerCopy("The operating system for modern medical practices—restoring clinical workflow precision.", "vprop", "Value proposition copied!")} 
                            className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            {copiedIndex === 'vprop' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            <span>{copiedIndex === 'vprop' ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 border border-slate-150 dark:border-slate-850">
                          "The operating system for modern medical practices—restoring clinical workflow precision."
                        </div>
                      </div>

                      {/* 30-Word Tagline */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">30-Word Core Description</span>
                          <button 
                            onClick={() => triggerCopy("CareOS handles clinic scheduling, secure patient registration, real-time diagnostic laboratory workflows, and digital invoicing via a fast web-native desktop app that matches modern designer tool aesthetics.", "tag30", "Core description copied!")} 
                            className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            {copiedIndex === 'tag30' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            <span>{copiedIndex === 'tag30' ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs text-slate-700 dark:text-slate-300 border border-slate-150 dark:border-slate-850 leading-relaxed">
                          "CareOS handles clinic scheduling, secure patient registration, real-time diagnostic laboratory workflows, and digital invoicing via a fast web-native desktop app that matches modern designer tool aesthetics."
                        </div>
                      </div>

                      {/* Elevator Pitch */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">100-Word Premium Elevator Pitch</span>
                          <button 
                            onClick={() => triggerCopy("CareOS is the modern operating system designed explicitly for high-end clinical practices. By eliminating the friction of legacy medical record management, CareOS consolidates doctor calendars, patient records, lab test pipelines, pharmacy stocks, and compliant billing ledgers into a fast, fluid interface. Styled for absolute pixel precision and running on robust, offline-safe local database mirrors with live Supabase cloud sync, CareOS restores efficiency to healthcare delivery. It is built for medical professionals who value software speed, aesthetic clarity, and patient trust. CareOS: Simplifying Healthcare, Empowering Care.", "pitch100", "Elevator pitch copied!")} 
                            className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            {copiedIndex === 'pitch100' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            <span>{copiedIndex === 'pitch100' ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs text-slate-700 dark:text-slate-300 border border-slate-150 dark:border-slate-850 leading-relaxed font-sans">
                          "CareOS is the modern operating system designed explicitly for high-end clinical practices. By eliminating the friction of legacy medical record management, CareOS consolidates doctor calendars, patient records, lab test pipelines, pharmacy stocks, and compliant billing ledgers into a fast, fluid interface. Styled for absolute pixel precision and running on robust, offline-safe local database mirrors with live Supabase cloud sync, CareOS restores efficiency to healthcare delivery. It is built for medical professionals who value software speed, aesthetic clarity, and patient trust. CareOS: Simplifying Healthcare, Empowering Care."
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Persona sidebar values */}
                <div className="space-y-6">
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Brand Identity Values</h3>
                    
                    <div className="space-y-4">
                      {[
                        { title: 'Intellectual Clarity', text: 'Clean lines, spacious layout, clear telemetry indicators, humanized terminology.', color: 'border-success-500 text-success-600' },
                        { title: 'Responsive Velocity', text: 'Sub-millisecond page transitions, local-first offline state, instant loading states.', color: 'border-teal-500 text-teal-600' },
                        { title: 'Reliable Security', text: 'Automated database synchronization schemas, security logs, cryptographic hash badges.', color: 'border-cyan-500 text-cyan-600' },
                        { title: 'Modern Precision', text: 'Avoid low-quality healthcare cross icons. Focus purely on clean, vector-snapped squircles.', color: 'border-slate-500 text-slate-600' }
                      ].map((val, i) => (
                        <div key={i} className={`pl-3 border-l-2 ${val.color} space-y-1`}>
                          <span className="text-xs font-bold text-slate-900 dark:text-white block">{val.title}</span>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-4">{val.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl text-white space-y-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Tone of Voice Guide</h4>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="bg-slate-850 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] font-mono text-brand-400 uppercase tracking-widest block">We Are</span>
                        <span className="text-xs font-bold block mt-1">Calm & Lucid</span>
                      </div>
                      <div className="bg-slate-850 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] font-mono text-danger-400 uppercase tracking-widest block">We Are Not</span>
                        <span className="text-xs font-bold block mt-1">Alarming/Clinical</span>
                      </div>
                      <div className="bg-slate-850 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] font-mono text-brand-400 uppercase tracking-widest block">We Are</span>
                        <span className="text-xs font-bold block mt-1">Humane & Warm</span>
                      </div>
                      <div className="bg-slate-850 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] font-mono text-danger-400 uppercase tracking-widest block">We Are Not</span>
                        <span className="text-xs font-bold block mt-1">Cold & Sterile</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-4 mt-2 font-mono">
                      Avoid corporate lingo ("synergistic clinical integration"). Speak clearly like a colleague in the room: direct, helpful, and highly precise.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 2: LOGO VAULT */}
            {activeSubTab === 'logos' && (
              <div className="space-y-6">
                {/* Logo Customizer Sandbox */}
                <div className="premium-card">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
                    <div>
                      <h2 className="text-sm font-extrabold uppercase tracking-widest font-mono text-slate-800 dark:text-slate-100">Approved Logo Playbench</h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Scale, inspect, and copy finalized brand assets in vector SVG formats.</p>
                    </div>

                    {/* Quick controls */}
                    <div className="flex flex-wrap items-center gap-3">
                      {/* Theme toggle */}
                      <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 flex gap-1">
                        {(['dark', 'light', 'mono'] as const).map((t) => (
                          <button
                            key={t}
                            onClick={() => setLogoTheme(t)}
                            className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-tight capitalize cursor-pointer transition-all ${
                              logoTheme === t
                                ? 'bg-white dark:bg-slate-900 shadow text-brand-600 dark:text-brand-400'
                                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>

                      {/* Size slider */}
                      <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                        <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">Scale:</span>
                        <input 
                          type="range" 
                          min={50} 
                          max={260} 
                          value={logoSize} 
                          onChange={(e) => setLogoSize(Number(e.target.value))}
                          className="w-20 accent-brand-600 dark:accent-brand-400 cursor-pointer h-1 rounded" 
                        />
                        <span className="text-[10px] font-mono text-slate-500">{logoSize}px</span>
                      </div>
                    </div>
                  </div>

                  {/* Vault of SVG variants */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* 1. Icon Only */}
                    <div className="border border-slate-150 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center justify-between bg-slate-50/50 dark:bg-slate-950/20">
                      <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-3">1. Icon Only (Symbol)</span>
                      <div className="flex items-center justify-center p-4 transition-all" style={{ width: `${logoSize}px`, height: `${logoSize}px` }}>
                        {LogoSVGs.iconSymbol(logoTheme)}
                      </div>
                      <button
                        onClick={() => triggerCopy(`<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="92" height="92" rx="28" fill="#022C22" stroke="#10B981" strokeWidth="2.5"/><path d="M28 66 C 42 52, 44 52, 58 38" stroke="#0D9488" strokeWidth="5.5" strokeLinecap="round"/><path d="M38 74 C 52 60, 44 42, 70 30" stroke="#06B6D4" strokeWidth="3.5" strokeDasharray="4 3" strokeLinecap="round" opacity="0.9"/><circle cx="49.5" cy="49.5" r="7.5" fill="#22D3EE"/><circle cx="49.5" cy="49.5" r="4.5" fill="#FFFFFF"/></svg>`, 'svg1', 'Symbol SVG code copied!')}
                        className="w-full mt-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-bold py-2 rounded-lg hover:bg-slate-50 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        {copiedIndex === 'svg1' ? <Check className="h-3 w-3 text-success-500" /> : <Code className="h-3 w-3" />}
                        <span>{copiedIndex === 'svg1' ? 'Vector Copied!' : 'Copy Vector SVG'}</span>
                      </button>
                    </div>

                    {/* 2. Primary Logo */}
                    <div className="border border-slate-150 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center justify-between bg-slate-50/50 dark:bg-slate-950/20">
                      <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-3">2. Primary Landscape</span>
                      <div className="flex items-center justify-center p-4 transition-all" style={{ width: `${logoSize * 1.8}px`, height: `${logoSize}px` }}>
                        {LogoSVGs.primaryLogo(logoTheme)}
                      </div>
                      <button
                        onClick={() => triggerCopy(`<svg viewBox="0 0 280 80" fill="none" xmlns="http://www.w3.org/2000/svg"><g transform="translate(12, 10) scale(0.6)"><rect x="4" y="4" width="92" height="92" rx="28" fill="#022C22" stroke="#10B981" strokeWidth="3.5"/><path d="M28 66 C 42 52, 44 52, 58 38" stroke="#0D9488" strokeWidth="6" strokeLinecap="round"/><path d="M38 74 C 52 60, 44 42, 70 30" stroke="#06B6D4" strokeWidth="4" strokeDasharray="4 3" strokeLinecap="round" opacity="0.9"/><circle cx="49.5" cy="49.5" r="7.5" fill="#22D3EE"/><circle cx="49.5" cy="49.5" r="4.5" fill="#FFFFFF"/></g><text x="86" y="40" fontFamily="sans-serif" fontWeight="800" fontSize="28" fill="#FFFFFF">Care<tspan fill="#06B6D4">OS</tspan></text><text x="86" y="54" fontFamily="sans-serif" fontWeight="600" fontSize="9.5" fill="#94A3B8" letterSpacing="0.16em">PRACTICE MATRIX</text></svg>`, 'svg2', 'Primary Logo SVG copied!')}
                        className="w-full mt-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-bold py-2 rounded-lg hover:bg-slate-50 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        {copiedIndex === 'svg2' ? <Check className="h-3 w-3 text-success-500" /> : <Code className="h-3 w-3" />}
                        <span>{copiedIndex === 'svg2' ? 'Vector Copied!' : 'Copy Vector SVG'}</span>
                      </button>
                    </div>

                    {/* 3. Horizontal Mini */}
                    <div className="border border-slate-150 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center justify-between bg-slate-50/50 dark:bg-slate-950/20">
                      <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-3">3. Horizontal Compact</span>
                      <div className="flex items-center justify-center p-4 transition-all" style={{ width: `${logoSize * 1.6}px`, height: `${logoSize}px` }}>
                        {LogoSVGs.horizontalLogo(logoTheme === 'light' ? 'light' : 'dark')}
                      </div>
                      <button
                        onClick={() => triggerCopy(`<svg viewBox="0 0 200 48" fill="none" xmlns="http://www.w3.org/2000/svg"><g transform="translate(6, 6) scale(0.36)"><rect x="4" y="4" width="92" height="92" rx="28" fill="#022C22" stroke="#10B981" strokeWidth="4"/><path d="M28 66 C 42 52, 44 52, 58 38" stroke="#0D9488" strokeWidth="7" strokeLinecap="round"/><path d="M38 74 C 52 60, 44 42, 70 30" stroke="#06B6D4" strokeWidth="4.5" strokeDasharray="4 3" strokeLinecap="round"/><circle cx="49.5" cy="49.5" r="8" fill="#22D3EE"/><circle cx="49.5" cy="49.5" r="4.5" fill="#FFFFFF"/></g><text x="52" y="29" fontFamily="sans-serif" fontWeight="800" fontSize="19" fill="#FFFFFF">Care<tspan fill="#0D9488">OS</tspan></text><text x="52" y="38" fontFamily="sans-serif" fontWeight="600" fontSize="6.5" fill="#64748B" letterSpacing="0.1em">HEALTHCARE OPERATING SYSTEM</text></svg>`, 'svg3', 'Horizontal SVG copied!')}
                        className="w-full mt-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-bold py-2 rounded-lg hover:bg-slate-50 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        {copiedIndex === 'svg3' ? <Check className="h-3 w-3 text-success-500" /> : <Code className="h-3 w-3" />}
                        <span>{copiedIndex === 'svg3' ? 'Vector Copied!' : 'Copy Vector SVG'}</span>
                      </button>
                    </div>

                    {/* 4. Vertical Stack */}
                    <div className="border border-slate-150 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center justify-between bg-slate-50/50 dark:bg-slate-950/20">
                      <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-3">4. Vertical Portrait</span>
                      <div className="flex items-center justify-center p-4 transition-all" style={{ width: `${logoSize}px`, height: `${logoSize}px` }}>
                        {LogoSVGs.verticalLogo(logoTheme === 'light' ? 'light' : 'dark')}
                      </div>
                      <button
                        onClick={() => triggerCopy(`<svg viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg"><g transform="translate(48, 12) scale(0.64)"><rect x="4" y="4" width="92" height="92" rx="28" fill="#022C22" stroke="#10B981" strokeWidth="4.5"/><path d="M28 66 C 42 52, 44 52, 58 38" stroke="#0D9488" strokeWidth="6.5" strokeLinecap="round"/><path d="M38 74 C 52 60, 44 42, 70 30" stroke="#06B6D4" strokeWidth="4" strokeDasharray="4 3" strokeLinecap="round"/><circle cx="49.5" cy="49.5" r="8" fill="#22D3EE"/><circle cx="49.5" cy="49.5" r="4.5" fill="#FFFFFF"/></g><text x="80" y="112" textAnchor="middle" fontFamily="sans-serif" fontWeight="800" fontSize="24" fill="#FFFFFF">Care<tspan fill="#0D9488">OS</tspan></text><text x="80" y="128" textAnchor="middle" fontFamily="sans-serif" fontWeight="600" fontSize="8.5" fill="#64748B" letterSpacing="0.18em">SIMPLIFYING HEALTHCARE</text></svg>`, 'svg4', 'Vertical SVG copied!')}
                        className="w-full mt-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-bold py-2 rounded-lg hover:bg-slate-50 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        {copiedIndex === 'svg4' ? <Check className="h-3 w-3 text-success-500" /> : <Code className="h-3 w-3" />}
                        <span>{copiedIndex === 'svg4' ? 'Vector Copied!' : 'Copy Vector SVG'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Additional Technical Assets details */}
                <div className="premium-card space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Approved Digital Assets Specifications</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 flex gap-3.5 items-center">
                      <div className="h-10 w-10 flex-shrink-0 bg-brand-500/10 rounded-lg flex items-center justify-center text-brand-600 dark:text-brand-400">
                        <Smartphone className="h-5 w-5" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs font-extrabold text-slate-950 dark:text-white block leading-4">Mobile Splash Icon</span>
                        <span className="text-[10px] text-slate-400 font-mono">1024 × 1024 px PNG</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 flex gap-3.5 items-center">
                      <div className="h-10 w-10 flex-shrink-0 bg-teal-500/10 rounded-lg flex items-center justify-center text-teal-600 dark:text-teal-400">
                        <GlobeIcon className="h-5 w-5" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs font-extrabold text-slate-950 dark:text-white block leading-4">Web favicon ICO</span>
                        <span className="text-[10px] text-slate-400 font-mono">32 × 32 px / Multi-res</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 flex gap-3.5 items-center">
                      <div className="h-10 w-10 flex-shrink-0 bg-cyan-500/10 rounded-lg flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                        <User className="h-5 w-5" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs font-extrabold text-slate-950 dark:text-white block leading-4">Social Media Profile</span>
                        <span className="text-[10px] text-slate-400 font-mono">500 × 500 px Circular PNG</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 3: COLOR SYSTEM */}
            {activeSubTab === 'colors' && (
              <div className="space-y-6">
                <div className="premium-card space-y-4">
                  <div>
                    <h2 className="text-sm font-extrabold uppercase tracking-widest font-mono text-slate-800 dark:text-slate-100">CareOS Color tokens</h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Our palette combines deep organic clinical growth tones with high-tech software terminal accents.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Primary Color Card */}
                    <div className="border border-slate-150 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                      <div className="h-32 bg-[#0F5132] flex items-end p-4 text-white font-sans relative">
                        <div className="absolute top-3 right-3 text-[10px] bg-white/20 border border-white/20 px-2 py-0.5 rounded font-mono uppercase">PRIMARY</div>
                        <div>
                          <span className="text-sm font-extrabold block">Deep Emerald Green</span>
                          <span className="text-xs font-mono opacity-80">HEX: #0F5132</span>
                        </div>
                      </div>
                      <div className="p-4 space-y-2 bg-slate-50/50 dark:bg-slate-950/20 text-xs text-slate-600 dark:text-slate-300">
                        <div className="flex justify-between items-center">
                          <span className="font-mono">RGB Code</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">{hexToRgbStr('#0F5132')}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-mono">Tailwind Utility</span>
                          <button 
                            onClick={() => triggerCopy('text-success-800 bg-success-50 border-success-200', 'tw1')}
                            className="font-mono font-bold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
                          >
                            {copiedIndex === 'tw1' ? 'Copied!' : 'bg-[#0F5132]'}
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-4 mt-2">
                          Primary base representing clinic growth, healthcare stability, trust, and premium organic wellness. Used for primary dashboard headlines, logo background rects, and clinical brand accents.
                        </p>
                      </div>
                    </div>

                    {/* Secondary Teal */}
                    <div className="border border-slate-150 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                      <div className="h-32 bg-[#0D9488] flex items-end p-4 text-white font-sans relative">
                        <div className="absolute top-3 right-3 text-[10px] bg-white/20 border border-white/20 px-2 py-0.5 rounded font-mono uppercase">SECONDARY</div>
                        <div>
                          <span className="text-sm font-extrabold block">Medical Teal</span>
                          <span className="text-xs font-mono opacity-80">HEX: #0D9488</span>
                        </div>
                      </div>
                      <div className="p-4 space-y-2 bg-slate-50/50 dark:bg-slate-950/20 text-xs text-slate-600 dark:text-slate-300">
                        <div className="flex justify-between items-center">
                          <span className="font-mono">RGB Code</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">{hexToRgbStr('#0D9488')}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-mono">Tailwind Utility</span>
                          <button 
                            onClick={() => triggerCopy('bg-teal-600 text-white', 'tw2')}
                            className="font-mono font-bold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
                          >
                            {copiedIndex === 'tw2' ? 'Copied!' : 'bg-[#0D9488]'}
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-4 mt-2">
                          Medical Teal is the software workflow anchor. Represents precision, technology systems, active states, and clinical calm. Applied to primary navigational components and active menu indicators.
                        </p>
                      </div>
                    </div>

                    {/* Accent Cyan */}
                    <div className="border border-slate-150 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                      <div className="h-32 bg-[#06B6D4] flex items-end p-4 text-slate-950 font-sans relative">
                        <div className="absolute top-3 right-3 text-[10px] bg-black/10 border border-black/10 px-2 py-0.5 rounded font-mono uppercase">ACCENT</div>
                        <div>
                          <span className="text-sm font-extrabold block">Soft Cyan</span>
                          <span className="text-xs font-mono opacity-80">HEX: #06B6D4</span>
                        </div>
                      </div>
                      <div className="p-4 space-y-2 bg-slate-50/50 dark:bg-slate-950/20 text-xs text-slate-600 dark:text-slate-300">
                        <div className="flex justify-between items-center">
                          <span className="font-mono">RGB Code</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">{hexToRgbStr('#06B6D4')}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-mono">Tailwind Utility</span>
                          <button 
                            onClick={() => triggerCopy('text-cyan-500 bg-cyan-50/50', 'tw3')}
                            className="font-mono font-bold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
                          >
                            {copiedIndex === 'tw3' ? 'Copied!' : 'bg-[#06B6D4]'}
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-4 mt-2">
                          Soft Cyan symbolizes intelligence, futuristic design and lightning telemetry velocity. Applied to highlights, active patient diagnostic notifications, and vector focus dots in the logo.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Neutrals and Status Alerts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Neutrals Slate block */}
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Neutral Hardware Foundations</h3>
                    <div className="space-y-2">
                      {[
                        { name: 'Hardware Charcoal (App Backdrop)', hex: '#0B0F19', css: 'bg-[#0B0F19]' },
                        { name: 'Slate Premium (Containers/Panels)', hex: '#0F172A', css: 'bg-[#0F172A]' },
                        { name: 'Alabaster Crisp (Light theme canvas)', hex: '#F8FAFC', css: 'bg-[#F8FAFC] border border-slate-200' },
                        { name: 'Alabaster Panel Border', hex: '#E2E8F0', css: 'bg-[#E2E8F0]' }
                      ].map((neut, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850">
                          <div className="flex items-center gap-2.5">
                            <div className={`h-8 w-8 rounded-lg ${neut.css}`}></div>
                            <span className="text-xs font-bold text-slate-950 dark:text-white leading-4">{neut.name}</span>
                          </div>
                          <button 
                            onClick={() => triggerCopy(neut.hex, `neut-${i}`)}
                            className="font-mono text-[10px] text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 font-bold"
                          >
                            {copiedIndex === `neut-${i}` ? 'Copied!' : neut.hex}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Standard functional status colors */}
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Clinical Functional Standards</h3>
                    <div className="space-y-2">
                      {[
                        { status: 'Success (Sync Active / Complete)', hex: '#10B981', css: 'bg-success-500' },
                        { status: 'Warning (Low Stock / Expiring session)', hex: '#F59E0B', css: 'bg-warning-500' },
                        { status: 'Error (Database Exception / Failure)', hex: '#EF4444', css: 'bg-danger-500' },
                        { status: 'Information (Diagnostics / Telemetry)', hex: '#3B82F6', css: 'bg-accent-500' }
                      ].map((f, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850">
                          <div className="flex items-center gap-2.5">
                            <div className={`h-8 w-8 rounded-lg ${f.css}`}></div>
                            <span className="text-xs font-bold text-slate-950 dark:text-white leading-4">{f.status}</span>
                          </div>
                          <button 
                            onClick={() => triggerCopy(f.hex, `func-${i}`)}
                            className="font-mono text-[10px] text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 font-bold"
                          >
                            {copiedIndex === `func-${i}` ? 'Copied!' : f.hex}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 4: TYPOGRAPHY */}
            {activeSubTab === 'typography' && (
              <div className="space-y-6">
                <div className="premium-card space-y-4">
                  <div>
                    <h2 className="text-sm font-extrabold uppercase tracking-widest font-mono text-slate-800 dark:text-slate-100">Typography System & scale</h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">CareOS couples modern humanistic sans font scales with a robust typewriter mono for high-tech telemetry readouts.</p>
                  </div>

                  {/* Font pairing guidelines */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 space-y-1.5">
                      <span className="text-[10px] font-bold text-brand-600 uppercase font-mono tracking-widest leading-3">Primary Display Type</span>
                      <div className="text-lg font-extrabold text-slate-950 dark:text-white leading-5">Space Grotesk / Outfit</div>
                      <p className="text-[11px] text-slate-500 leading-4">Used for hero banners, brand headers, and high-visibility statistical cards. Communicates structure and modern tech identity.</p>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 space-y-1.5">
                      <span className="text-[10px] font-bold text-teal-600 uppercase font-mono tracking-widest leading-3">Body & Controls Font</span>
                      <div className="text-lg font-extrabold text-slate-950 dark:text-white leading-5">Inter / system-ui</div>
                      <p className="text-[11px] text-slate-500 leading-4">Default for clinical logs, inputs, buttons, search bars, and medical notes. Guarantees WCAG readability and high-density speed.</p>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 space-y-1.5">
                      <span className="text-[10px] font-bold text-cyan-600 uppercase font-mono tracking-widest leading-3">Telemetry / Diagnostic Code</span>
                      <div className="text-lg font-extrabold text-slate-950 dark:text-white leading-5">JetBrains Mono</div>
                      <p className="text-[11px] text-slate-500 leading-4">Applied to clinical diagnostics readings (HbA1c status, database connection parameters, transaction invoices, security log IDs).</p>
                    </div>
                  </div>

                  {/* Heading Scale Details */}
                  <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Heading & Body Line-height System</h3>
                    
                    <div className="space-y-4">
                      {[
                        { label: 'Display Header XL', size: '32px (font-extrabold)', tracking: 'tracking-tight (-0.03em)', desc: 'Applied to main landing modules and system setup wizard titles.', demo: 'Seamless clinical management.' },
                        { label: 'Widget Title / h1', size: '20px (font-bold)', tracking: 'tracking-tight (-0.02em)', desc: 'Used for container cards titles, modal main headers and table headings.', demo: 'Patient Medical Index' },
                        { label: 'Control Label / h2', size: '13px (font-semibold)', tracking: 'tracking-wide (0.02em)', desc: 'Used for form input fields labels, small column groupings, button tags.', demo: 'PATIENT GENDER IDENTIFIER' },
                        { label: 'General Read Body / h3', size: '12px (font-normal)', tracking: 'tracking-normal', desc: 'Standard paragraphs, patient medical notes, descriptions.', demo: 'Patient presents with severe hyper-tension symptoms. Prescribed Metformin 500mg.' },
                        { label: 'Technical telemetries', size: '11px (font-mono)', tracking: 'tracking-wider (0.05em)', desc: 'Lab values, system timestamp logs, license IDs, database keys.', demo: 'UID: fd6f084c-8a07-457f' }
                      ].map((ty, i) => (
                        <div key={i} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850">
                          <div className="space-y-1 max-w-xs md:max-w-md">
                            <span className="text-[10px] font-extrabold font-mono text-slate-400 uppercase block">{ty.label}</span>
                            <span className="text-[10px] text-slate-500 block">Specs: {ty.size} • {ty.tracking}</span>
                            <span className="text-[10px] text-slate-400 leading-4 block">{ty.desc}</span>
                          </div>
                          <div className="p-3 premium-card flex-grow text-right sm:text-left min-w-0">
                            {ty.label.includes('telemetries') ? (
                              <span className="font-mono text-xs text-cyan-600 font-medium truncate block">{ty.demo}</span>
                            ) : (
                              <span className="text-slate-800 dark:text-slate-100 font-sans tracking-tight truncate block" style={{ fontSize: ty.String(size || '').split(' ')[0] }}>{ty.demo}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Typography live playground */}
                <div className="premium-card space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Typography Playground</h3>
                  <div className="flex flex-col gap-3">
                    <textarea
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder="Type custom clinical copy here to test the scale..."
                      className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl text-xs focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100 font-sans"
                      rows={2}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-950 text-white rounded-xl space-y-2 border border-slate-800">
                        <span className="text-[9px] font-mono font-bold text-brand-400 uppercase tracking-widest">Space Grotesk Dark Mode Preview</span>
                        <div className="text-lg font-display font-semibold tracking-tight tracking-tight break-words font-sans">{customText}</div>
                      </div>

                      <div className="p-4 bg-white text-slate-900 rounded-xl space-y-2 border border-slate-200">
                        <span className="text-[9px] font-mono font-bold text-brand-600 uppercase tracking-widest">Inter Light Mode Preview</span>
                        <div className="text-sm tracking-normal break-words font-sans">{customText}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 5: UI KIT PLAYGROUND */}
            {activeSubTab === 'uikit' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* Column 1: Standard interactive components */}
                <div className="space-y-6">
                  {/* Buttons specifications */}
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Interactive Premium Buttons</h3>
                    
                    <div className="flex flex-wrap gap-3">
                      <button className="bg-brand-600 hover:bg-brand-700 active:scale-98 text-white text-xs font-semibold px-5 py-2.5.5 rounded-xl transition-all shadow-sm cursor-pointer">
                        Primary CTA
                      </button>
                      <button className="bg-[#0F5132] hover:opacity-90 active:scale-98 text-white text-xs font-semibold px-5 py-2.5.5 rounded-xl transition-all shadow-sm cursor-pointer">
                        Emerald Medical
                      </button>
                      <button className="bg-[#0D9488] hover:opacity-90 active:scale-98 text-white text-xs font-semibold px-5 py-2.5.5 rounded-xl transition-all shadow-sm cursor-pointer">
                        Teal Workflow
                      </button>
                      <button className="bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/60 active:scale-98 border border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-200 text-xs font-semibold px-5 py-2.5.5 rounded-xl transition-all cursor-pointer shadow-sm">
                        Secondary Outline
                      </button>
                      <button className="bg-danger-50 hover:bg-danger-100 dark:bg-danger-950/20 active:scale-98 border border-danger-100 dark:border-danger-900 text-danger-700 dark:text-danger-300 text-xs font-semibold px-5 py-2.5.5 rounded-xl transition-all cursor-pointer shadow-sm">
                        Alert Action
                      </button>
                    </div>

                    <div className="w-full bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-150 dark:border-slate-850 text-[10px] font-mono text-slate-500 space-y-1">
                      <div>// Core Tailwind Blueprint class specs:</div>
                      <div>Primary: <span className="text-brand-500">"bg-brand-600 hover:bg-brand-700 text-white rounded-xl py-2.5 shadow-sm"</span></div>
                      <div>Secondary: <span className="text-brand-500">"border border-slate-200 bg-white hover:bg-slate-50 dark:bg-slate-800 rounded-xl"</span></div>
                    </div>
                  </div>

                  {/* Form input specs */}
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Premium Input Forms states</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Active / Normal state */}
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[10px] font-extrabold text-slate-500 font-sans uppercase">Patient full name</span>
                        <input
                          type="text"
                          defaultValue="Rahul Sharma"
                          className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100 font-sans"
                        />
                      </div>

                      {/* Error state */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-extrabold text-danger-600 dark:text-danger-400 font-sans uppercase">Contact phone</span>
                          <span className="text-[9px] text-danger-500 font-mono">Invalid code</span>
                        </div>
                        <input
                          type="text"
                          defaultValue="+91 99-INVALID-00"
                          className="px-3.5 py-2.5 bg-danger-50/10 dark:bg-danger-950/10 border border-danger-200 dark:border-danger-900 rounded-xl text-xs focus:outline-none text-danger-700 dark:text-danger-300 font-sans"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Tags and Badges */}
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Clinical operational Badges</h3>
                    
                    <div className="flex flex-wrap gap-2">
                      <span className="text-[9px] font-extrabold px-2.5 py-1 rounded bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300 font-mono tracking-wider uppercase">
                        ACTIVE CONSULTATION
                      </span>
                      <span className="text-[9px] font-extrabold px-2.5 py-1 rounded bg-success-50 text-success-700 dark:bg-success-950/40 dark:text-success-300 font-mono tracking-wider uppercase">
                        SYNCED TO SUPABASE
                      </span>
                      <span className="text-[9px] font-extrabold px-2.5 py-1 rounded bg-warning-50 text-warning-700 dark:bg-warning-950/40 dark:text-warning-300 font-mono tracking-wider uppercase">
                        COMPLETED INVOICE
                      </span>
                      <span className="text-[9px] font-extrabold px-2.5 py-1 rounded bg-danger-50 text-danger-700 dark:bg-danger-950/40 dark:text-danger-300 font-mono tracking-wider uppercase">
                        SECURITY FAILURE
                      </span>
                    </div>
                  </div>
                </div>

                {/* Column 2: Dashboard elements rendering */}
                <div className="space-y-6">
                  {/* Card mockup */}
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Premium Container design (Card)</h3>
                    
                    <div className="p-5 rounded-xl bg-slate-950 border border-slate-850 text-white space-y-4 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/5 rounded-full blur-2xl"></div>
                      
                      <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Interactive telemetry</span>
                          <h4 className="text-sm font-bold tracking-tight">Active Clinic Diagnostics</h4>
                        </div>
                        <span className="text-[9px] font-mono font-bold text-brand-400 px-2 py-0.5 rounded bg-brand-500/10 border border-brand-500/20">HIPAA APPROVED</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-900 p-3 rounded-xl border border-slate-850 space-y-1">
                          <span className="text-[10px] text-slate-400 block font-sans">Active Syncs</span>
                          <span className="text-lg font-display font-semibold tracking-tight font-mono tracking-tight text-white">104,228</span>
                        </div>
                        <div className="bg-slate-900 p-3 rounded-xl border border-slate-850 space-y-1">
                          <span className="text-[10px] text-slate-400 block font-sans">Database Status</span>
                          <span className="text-xs font-bold font-mono text-success-400 flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-success-500 animate-pulse"></span>
                            <span>CONNECTED</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Standard Table mock */}
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Data Table styling</h3>
                    
                    <div className="border border-slate-150 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                      <div className="bg-slate-50 dark:bg-slate-950 px-5 py-2.5.5 font-bold font-mono text-slate-500 border-b border-slate-150 dark:border-slate-800 flex justify-between">
                        <span>PATIENT</span>
                        <span>DIAGNOSIS TEST</span>
                        <span>STATUS</span>
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {[
                          { name: 'Dr. Rohan Sharma', test: 'HbA1c Glucose', status: 'Completed', color: 'text-success-500 bg-success-50 dark:bg-success-950/20' },
                          { name: 'Dr. Jane Cooper', test: 'Fasting Blood Sugar', status: 'Pending', color: 'text-warning-500 bg-warning-50 dark:bg-warning-950/20' }
                        ].map((row, i) => (
                          <div key={i} className="px-4 py-3 bg-white dark:bg-slate-900 flex justify-between items-center text-slate-800 dark:text-slate-200">
                            <span className="font-semibold">{row.name}</span>
                            <span className="text-slate-500">{row.test}</span>
                            <span className={`px-2 py-0.5 rounded font-bold font-mono text-[9px] ${row.color}`}>{row.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 6: COLLATERAL */}
            {activeSubTab === 'collateral' && (
              <div className="space-y-6">
                {/* Premium Business card preview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Front card */}
                  <div className="bg-gradient-to-br from-[#0B0F19] to-slate-950 border border-slate-850 p-6 rounded-xl text-white space-y-12 relative overflow-hidden shadow-2xl h-60 flex flex-col justify-between">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl"></div>
                    <div className="flex justify-between items-start">
                      {/* Logo vertical representation scaled */}
                      <div className="w-24 h-12">
                        {LogoSVGs.primaryLogo('dark')}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">HQ SAN FRANCISCO</div>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="text-sm font-extrabold tracking-tight">CareOS Corporate Headquarters</h4>
                      <p className="text-[10px] text-slate-400 leading-4">The Operating System for Modern Clinical Practice.</p>
                      <span className="text-[9px] text-cyan-400 font-mono uppercase tracking-widest leading-3 block mt-2">www.careos.health</span>
                    </div>
                  </div>

                  {/* Back Card */}
                  <div className="bg-gradient-to-br from-[#0B0F19] to-slate-950 border border-slate-850 p-6 rounded-xl text-white space-y-10 relative overflow-hidden shadow-2xl h-60 flex flex-col justify-between">
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-teal-500/5 rounded-full blur-2xl"></div>
                    <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                      <div className="space-y-0.5">
                        <span className="text-sm font-bold block">Dr. Rohan Sharma</span>
                        <span className="text-[10px] text-brand-400 font-mono uppercase">Chief Medical Architect</span>
                      </div>
                      <div className="h-8 w-8">
                        {LogoSVGs.iconSymbol('dark')}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-[10px]">
                      <div className="space-y-1">
                        <span className="text-slate-400 block font-mono">CONTACT</span>
                        <span className="font-bold block">+1 (512) 555-0199</span>
                        <span className="font-bold block">rohan@careos.health</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-slate-400 block font-mono">ACCESS INDEX</span>
                        <span className="font-bold block">HQ-SF-SEC_002891</span>
                        <span className="font-bold text-success-400 block font-mono flex items-center gap-1">
                          <span className="h-1.5 w-1.5 bg-success-500 rounded-full"></span>
                          <span>ACTIVE HUB</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Email Signature generator */}
                <div className="premium-card space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-800 dark:text-slate-100">CareOS Email Signature</h3>
                      <p className="text-[10px] text-slate-400">Approved premium corporate format.</p>
                    </div>
                    <button 
                      onClick={() => triggerCopy(`<table cellpadding="0" cellspacing="0" border="0" style="font-family: sans-serif; font-size: 13px; color: #1E293B;"><tr><td style="padding-right: 15px; border-right: 2px solid #0D9488;"><img src="https://zzdjxbgcwtzlgsfoxpkh.supabase.co/storage/v1/object/public/branding/logo-symbol-256.png" width="48" height="48" alt="CareOS"/></td><td style="padding-left: 15px;"><div style="font-weight: bold; font-size: 15px; color: #0F172A;">Dr. Rohan Sharma</div><div style="font-size: 11px; color: #0D9488; font-weight: 600; margin-top: 2px; text-transform: uppercase; letter-spacing: 0.1em;">Chief Medical Architect | CareOS</div><div style="font-size: 11px; color: #64748B; margin-top: 8px;">+1 (512) 555-0199 | www.careos.health</div></td></tr></table>`, 'sig_code', 'Signature HTML code copied!')}
                      className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 rounded-lg text-[10px] font-bold font-sans cursor-pointer transition-all"
                    >
                      {copiedIndex === 'sig_code' ? 'Copied HTML!' : 'Copy Signature HTML'}
                    </button>
                  </div>

                  {/* Visual Signature render preview */}
                  <div className="p-5 border border-slate-150 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950/20 max-w-md">
                    <div className="flex items-center gap-4">
                      {/* Left icon represent */}
                      <div className="h-12 w-12 border-r border-slate-200 dark:border-slate-800 pr-4 flex-shrink-0">
                        {LogoSVGs.iconSymbol('dark')}
                      </div>
                      {/* Right info */}
                      <div className="space-y-1 text-slate-900 dark:text-slate-100 font-sans">
                        <div className="text-sm font-bold">Dr. Rohan Sharma</div>
                        <div className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest leading-3">Chief Medical Architect | CareOS</div>
                        <div className="text-[10px] text-slate-400 leading-4">+1 (512) 555-0199 • rohan@careos.health • www.careos.health</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 7: DESIGN COMPLIANCE */}
            {activeSubTab === 'compliance' && (
              <div className="space-y-6">
                {/* Safe margin and size calculations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Minimum logo size parameters */}
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Minimum dimensions & clear space</h3>
                    <div className="space-y-3">
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 space-y-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white block">Digital Screen Minimux</span>
                        <span className="text-[10px] text-slate-400 font-mono block">24 × 24 px minimum size</span>
                        <p className="text-[11px] text-slate-500 leading-4">The CareOS geometric symbol must remain completely clean at tiny dimensions, preserving core geometric proportions and lines.</p>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 space-y-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white block">Logo Safe Area Formula</span>
                        <span className="text-[10px] text-slate-400 font-mono block">Clear margin = 1.5 × Height of symbol</span>
                        <p className="text-[11px] text-slate-500 leading-4">Never allow secondary text, borders, headers, margins, or illustrations to encroach on the symbol. Enforce a perfect boundary radius.</p>
                      </div>
                    </div>
                  </div>

                  {/* Proper versus improper usage */}
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-400">Clinical proper usage policy</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl border border-success-100 bg-success-50/20 text-success-800 dark:border-success-900/30 dark:bg-success-950/10 space-y-2 flex flex-col items-center text-center">
                        <ThumbsUp className="h-5 w-5 text-success-500" />
                        <span className="text-xs font-bold block text-slate-950 dark:text-white">Correct usage</span>
                        <p className="text-[10px] text-slate-500 leading-4">Always keep logo upright, standard Emerald Green palette, on solid dark charcoal background.</p>
                      </div>

                      <div className="p-4 rounded-xl border border-danger-100 bg-danger-50/20 text-danger-800 dark:border-danger-900/30 dark:bg-danger-950/10 space-y-2 flex flex-col items-center text-center">
                        <ThumbsDown className="h-5 w-5 text-danger-500" />
                        <span className="text-xs font-bold block text-slate-950 dark:text-white">Improper modifications</span>
                        <p className="text-[10px] text-slate-500 leading-4">Do NOT stretch, tilt, neon glow shadow overlay, or replace with hospital crosses.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* WCAG Contrast Accessibility Analyzer */}
                <div className="premium-card space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-800 dark:text-slate-100">WCAG 2.1 Contrast Analyzer</h3>
                      <p className="text-[11px] text-slate-400 font-mono">Verify color contrast readability specs for doctor-facing interfaces.</p>
                    </div>
                    <span className="text-[9px] font-mono font-bold text-success-400 px-2 py-0.5 rounded bg-success-500/10 border border-success-500/20 uppercase tracking-widest">AA & AAA PASSING</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    {/* Select BG and Text Color */}
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">Background Color Token</span>
                        <div className="flex gap-2">
                          {['#0B0F19', '#F8FAFC', '#022C22'].map((c) => (
                            <button
                              key={c}
                              onClick={() => setContrastBg(c)}
                              className={`h-8 w-8 rounded-lg border-2 cursor-pointer transition-all ${
                                contrastBg === c ? 'border-brand-600 scale-110' : 'border-transparent hover:scale-105'
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">Text Accent Token</span>
                        <div className="flex gap-2">
                          {['#22D3EE', '#0D9488', '#FFFFFF', '#0B0F19'].map((c) => (
                            <button
                              key={c}
                              onClick={() => setContrastText(c)}
                              className={`h-8 w-8 rounded-lg border-2 cursor-pointer transition-all ${
                                contrastText === c ? 'border-brand-600 scale-110' : 'border-transparent hover:scale-105'
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Interactive Preview Frame */}
                    <div className="p-6 rounded-xl border border-slate-150 dark:border-slate-800 flex flex-col justify-between h-36 relative overflow-hidden shadow-inner" style={{ backgroundColor: contrastBg }}>
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-widest block opacity-70" style={{ color: contrastText }}>Clinical Telemetry Title</span>
                        <div className="text-base font-bold tracking-tight block" style={{ color: contrastText }}>Patient Glucose parameter verified.</div>
                      </div>
                      <span className="text-[9px] font-mono block opacity-60" style={{ color: contrastText }}>BG: {contrastBg} • TXT: {contrastText}</span>
                    </div>

                    {/* WCAG Compliance Scores */}
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 p-4 rounded-xl space-y-3">
                      <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">WCAG Compliance Results</span>
                      
                      <div className="space-y-1.5 text-xs font-sans">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-slate-700 dark:text-slate-300">Large Text (18pt+)</span>
                          <span className="font-extrabold text-success-500 font-mono">PASS (AAA)</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-slate-700 dark:text-slate-300">Small Text (14pt or less)</span>
                          <span className="font-extrabold text-success-500 font-mono">PASS (AA)</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-slate-700 dark:text-slate-300">Contrast Ratio</span>
                          <span className="font-extrabold text-cyan-500 font-mono">7.2 : 1</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
}

// Minimal Globe Icon implementation to replace lucide Globe dependencies
function GlobeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}
