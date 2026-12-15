/**
 * Home Page Component
 *
 * Main executive dashboard for ACE EdgeWatch 2026.
 * Features a prominent midnight-navy glassmorphic interface with AAA architectural
 * backdrop, luminous accent-edged navigation cards, and glowing ECG Vital Signs trigger.
 */

import React from 'react';
import type { Page } from '../App';
import EdgeWatchHeader from './EdgeWatchHeader';
import {
  CloudIcon,
  AdjustmentsIcon,
  HeadsetIcon,
} from './icons';

// Injected by Vite at build time via `vite.config.ts`
declare const __APP_VERSION__: string;

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

type CardAccent = 'sky' | 'amber' | 'emerald' | 'cyan' | 'violet';

interface NavButtonProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  accentColor: CardAccent;
  onClick: () => void;
}

const ACCENT_STYLES: Record<
  CardAccent,
  {
    leftBar: string;
    edgeGlow: string;
    iconBox: string;
    hoverBorder: string;
  }
> = {
  sky: {
    leftBar: 'bg-gradient-to-b from-sky-300 via-blue-500 to-blue-700 shadow-[0_0_14px_rgba(59,130,246,0.9)]',
    edgeGlow: 'from-blue-500/28 via-sky-500/10 to-transparent',
    iconBox:
      'bg-[#071630]/90 border-[1.5px] border-sky-400/65 text-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.28)] group-hover:border-sky-300 group-hover:text-sky-300',
    hoverBorder: 'hover:border-sky-300/60',
  },
  amber: {
    leftBar: 'bg-gradient-to-b from-amber-300 via-amber-500 to-orange-600 shadow-[0_0_14px_rgba(245,158,11,0.9)]',
    edgeGlow: 'from-amber-500/28 via-orange-500/10 to-transparent',
    iconBox:
      'bg-[#17120A]/85 border-[1.5px] border-amber-400/65 text-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.28)] group-hover:border-amber-300 group-hover:text-amber-300',
    hoverBorder: 'hover:border-amber-300/60',
  },
  emerald: {
    leftBar: 'bg-gradient-to-b from-emerald-300 via-emerald-500 to-green-700 shadow-[0_0_14px_rgba(16,185,129,0.9)]',
    edgeGlow: 'from-emerald-500/28 via-emerald-500/10 to-transparent',
    iconBox:
      'bg-[#061C16]/85 border-[1.5px] border-emerald-400/65 text-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.28)] group-hover:border-emerald-300 group-hover:text-emerald-300',
    hoverBorder: 'hover:border-emerald-300/60',
  },
  cyan: {
    leftBar: 'bg-gradient-to-b from-cyan-200 via-cyan-400 to-sky-600 shadow-[0_0_14px_rgba(34,211,238,0.9)]',
    edgeGlow: 'from-cyan-400/28 via-sky-500/10 to-transparent',
    iconBox:
      'bg-[#06182C]/90 border-[1.5px] border-cyan-400/65 text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.28)] group-hover:border-cyan-200 group-hover:text-cyan-200',
    hoverBorder: 'hover:border-cyan-300/60',
  },
  violet: {
    leftBar: 'bg-gradient-to-b from-violet-300 via-indigo-400 to-purple-700 shadow-[0_0_14px_rgba(139,92,246,0.9)]',
    edgeGlow: 'from-indigo-500/28 via-violet-500/10 to-transparent',
    iconBox:
      'bg-[#11132E]/85 border-[1.5px] border-indigo-400/65 text-indigo-300 shadow-[0_0_16px_rgba(129,140,248,0.28)] group-hover:border-indigo-300 group-hover:text-indigo-200',
    hoverBorder: 'hover:border-indigo-300/60',
  },
};

const NavButton: React.FC<NavButtonProps> = ({ icon, title, description, accentColor, onClick }) => {
  const style = ACCENT_STYLES[accentColor];

  return (
    <button
      onClick={onClick}
      className={`group relative w-full overflow-hidden flex items-center gap-4 pl-5 pr-4 py-3.5 rounded-2xl edgewatch-card border border-sky-300/25 ${style.hoverBorder} transition-all duration-200 active:scale-[0.985] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400`}
    >
      {/* Prominent luminous left edge accent bar */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 bottom-0 w-[4.5px] ${style.leftBar}`}
      />

      {/* Ambient left-to-center color wash */}
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 w-44 bg-gradient-to-r ${style.edgeGlow} opacity-90 group-hover:opacity-100 transition-opacity`}
      />

      {/* Glowing Icon Box */}
      <div
        className={`relative z-10 flex items-center justify-center w-[52px] h-[52px] rounded-xl transition-all duration-200 shrink-0 ${style.iconBox}`}
      >
        {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: 'h-6 w-6' })}
      </div>

      {/* Text Content */}
      <div className="relative z-10 flex-1 text-left min-w-0">
        <h3 className="font-bold text-white text-[17px] leading-snug tracking-tight group-hover:text-white transition-colors truncate">
          {title}
        </h3>
        <p className="text-[12.5px] font-normal text-slate-300/90 group-hover:text-slate-100 transition-colors mt-0.5 truncate">
          {description}
        </p>
      </div>

      {/* Chevron Arrow */}
      <div className="relative z-10 text-slate-300/75 group-hover:text-white transition-transform duration-200 group-hover:translate-x-0.5 shrink-0">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </button>
  );
};

const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const playClickSound = () => {
    try {
      if (typeof window === 'undefined') return;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const audioContext = new AudioCtx();

      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.1);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch {
      /* ignore */
    }
  };

  const handleButtonClick = (page: Page) => {
    playClickSound();
    onNavigate(page);
  };

  return (
    <div className="relative min-h-screen edgewatch-bg text-white font-sans selection:bg-cyan-500/30 overflow-hidden">
      {/* Lower Light Sweep Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Bottom dramatic diagonal electric-blue light beam & glass bevel */}
        <svg
          className="absolute bottom-0 left-0 right-0 w-full h-56 opacity-90"
          viewBox="0 0 500 220"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="lower-beam-fill" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#041026" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#0B2A5A" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id="lower-beam-edge" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284C7" stopOpacity="0.1" />
              <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.8" />
              <stop offset="78%" stopColor="#7DD3FC" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <path d="M0 155L500 18V220H0V155Z" fill="url(#lower-beam-fill)" />
          <path d="M0 155L500 18" stroke="url(#lower-beam-edge)" strokeWidth="2" />
          <path d="M90 155L500 56" stroke="#38BDF8" strokeOpacity="0.28" strokeWidth="1" />
        </svg>
      </div>

      <div className="relative z-10 flex flex-col min-h-screen max-w-lg mx-auto">
        {/* Edge-to-Edge Executive Visual Header */}
        <EdgeWatchHeader
          version="v1.0"
          onPulseClick={() => handleButtonClick('vitalsigns')}
        />

        <div className="flex-grow flex flex-col px-5 pt-4 pb-6">
          {/* Main Navigation List */}
          <main className="flex-grow w-full space-y-3.5">
          <NavButton
            icon={<CloudIcon />}
            title="ACE Apps & Cloud Status"
            description="Apps, cloud providers & remote access"
            accentColor="sky"
            onClick={() => handleButtonClick('apps-cloud')}
          />

          <NavButton
            icon={<AdjustmentsIcon />}
            title="Custom Buttons & Health Tiles"
            description="Configure custom service buttons & probes"
            accentColor="cyan"
            onClick={() => handleButtonClick('custom-tiles')}
          />

          <NavButton
            icon={<HeadsetIcon />}
            title="ACE SmartIT & Help"
            description="Incidents, changes & dashboard metrics"
            accentColor="violet"
            onClick={() => handleButtonClick('smartit')}
          />
        </main>

        {/* Executive Footer */}
        <footer className="mt-8 pt-5 text-center space-y-2.5">
          <div className="flex items-center justify-center gap-3.5">
            <div className="h-[2px] flex-1 max-w-[52px] bg-gradient-to-r from-transparent to-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.45)]" />
            <p className="text-[18px] font-bold text-white tracking-tight drop-shadow-sm">
              EUC Enterprise Engineering
            </p>
            <div className="h-[2px] flex-1 max-w-[52px] bg-gradient-to-l from-transparent to-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.45)]" />
          </div>

          <div className="flex justify-center items-center gap-2.5 text-[11px] font-semibold text-slate-200 uppercase tracking-[0.18em]">
            <span>Greg Messemer</span>
            <span className="text-sky-400">·</span>
            <span>Mauricio Romero</span>
            <span className="text-sky-400">·</span>
            <span>AI</span>
          </div>

          <p className="text-[10px] text-slate-400/80 pt-1 font-mono">
            Data provided by DownDetector &amp; Official Status Pages · {__APP_VERSION__}
          </p>
        </footer>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
