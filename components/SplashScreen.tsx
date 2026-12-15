/**
 * Splash Screen Component
 *
 * Displayed during the initial application load.
 * Features the midnight-navy executive aesthetic, AAA brand lockup,
 * glowing cyan pulse wave, and author credits.
 */

import React from 'react';
import { EyeIcon } from './icons';

// Injected by Vite at build time
declare const __APP_VERSION__: string;

const SplashScreen: React.FC = () => {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen edgewatch-bg text-white overflow-hidden font-sans px-6">
      {/* Subtle architectural glass & beam backdrop */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute bottom-24 -left-24 -right-24 h-44 opacity-35"
          style={{
            background:
              'linear-gradient(168deg, transparent 35%, rgba(14, 165, 233, 0.2) 49%, rgba(56, 189, 248, 0.35) 50%, rgba(14, 116, 204, 0.08) 54%, transparent 72%)',
          }}
        />
      </div>

      <style>{`
        @keyframes blink {
          0%, 45%, 55%, 100% { transform: scaleY(1); opacity: 1; }
          50% { transform: scaleY(0.1); opacity: 0.7; }
        }
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(1.05); }
        }
        @keyframes fade-in-up {
            0% { opacity: 0; transform: translateY(10px); }
            100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
        }
        .animate-blink {
          animation: blink 4s infinite ease-in-out;
          transform-origin: center;
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.8s ease-out forwards;
        }
      `}</style>

      <div className="z-10 flex flex-col items-center">
        {/* Glassmorphic Eye Container */}
        <div className="relative mb-10">
          <div className="absolute inset-0 rounded-full bg-sky-500/20 blur-3xl animate-[pulse-glow_3s_infinite]" />
          <div className="relative flex items-center justify-center w-52 h-52 rounded-full edgewatch-card border border-sky-300/20 shadow-2xl shadow-black/60">
            <EyeIcon className="h-32 w-32 text-cyan-400 animate-blink drop-shadow-[0_0_20px_rgba(34,211,238,0.45)]" />
          </div>
        </div>

        {/* Brand Typography */}
        <div className="text-center animate-fade-in-up space-y-3">
          <h1 className="text-4xl sm:text-5xl tracking-tight flex items-baseline justify-center">
            <span className="font-extrabold text-white">ACE</span>
            <span className="text-slate-100 font-light ml-2.5">EdgeWatch 2026</span>
            <span className="text-lg text-[#00C8FA] font-bold ml-2">v1.0</span>
          </h1>

          <div className="flex flex-col items-center">
            <div className="h-[2px] w-24 bg-gradient-to-r from-transparent via-[#F8BF30]/90 to-transparent mb-2.5" />
            <p className="text-xs text-slate-200 font-semibold tracking-[0.28em] uppercase">
              CHECK THE CLOUD&apos;S PULSE
            </p>
            <img
              src="/assets/aistudio/pulse_line_3035f312.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-9 w-44 mt-2 object-contain"
              style={{ filter: 'drop-shadow(0 0 8px rgba(0, 200, 250, 0.8))' }}
            />
            <p className="text-[11px] text-cyan-300/90 mt-1 font-mono tracking-widest font-semibold">{__APP_VERSION__}</p>
          </div>

          {/* Credits Section */}
          <div className="pt-6 space-y-2">
            <div className="flex items-center justify-center gap-3">
              <div className="h-[1.5px] w-10 bg-gradient-to-r from-transparent to-amber-400/80" />
              <p className="text-lg font-bold text-white tracking-tight">
                EUC Enterprise Engineering
              </p>
              <div className="h-[1.5px] w-10 bg-gradient-to-l from-transparent to-amber-400/80" />
            </div>
            <div className="flex justify-center items-center gap-2.5 text-xs font-semibold text-slate-200 uppercase tracking-[0.16em]">
              <span>Greg Messemer</span>
              <span className="text-sky-400">·</span>
              <span>Mauricio Romero</span>
              <span className="text-sky-400">·</span>
              <span>AI</span>
            </div>
          </div>
        </div>
      </div>

      {/* Loading Bar */}
      <div className="absolute bottom-12 z-10 flex flex-col items-center gap-2.5 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="h-0.5 w-36 bg-slate-800/90 rounded-full overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-[shimmer_1.5s_infinite]" />
        </div>
        <p className="text-[10px] text-slate-400 font-mono tracking-widest">INITIALIZING SECURE CONNECTION</p>
      </div>
    </div>
  );
};

export default SplashScreen;
