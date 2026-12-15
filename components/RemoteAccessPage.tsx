
/**
 * Remote Access Menu Component
 *
 * Provides navigation to the various remote access gateway status pages:
 * PulseSecure, Citrix, and BIG-IP F5.
 */

import React from 'react';
import type { Page } from '../App';
import { BackArrowIcon, PulseSecureIcon, CitrixIcon, BigIPIcon } from './icons';

interface RemoteAccessPageProps {
  onNavigate: (page: Page) => void;
  onBack?: () => void;
}

interface TileProps {
  icon: React.ReactNode;
  title: string;
  onClick?: () => void;
  disabled?: boolean;
}

const ServiceTile: React.FC<TileProps> = ({ icon, title, onClick, disabled = false }) => {
  const baseClasses = "edgewatch-card border border-sky-300/25 rounded-2xl p-4 flex flex-col items-center justify-center aspect-square text-center space-y-2.5 transition-all duration-200 shadow-[0_8px_24px_rgba(2,8,23,0.6)]";
  const interactiveClasses = "hover:border-sky-300/60 hover:scale-[1.02] transform cursor-pointer active:scale-95";
  const disabledClasses = "opacity-50 cursor-not-allowed";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${disabled ? disabledClasses : interactiveClasses}`}
    >
      {icon}
      <span className="font-bold text-sm text-white">{title}</span>
    </button>
  );
};

const RemoteAccessPage: React.FC<RemoteAccessPageProps> = ({ onNavigate, onBack }) => {
  return (
    <div className="flex flex-col min-h-screen px-5 pt-4 pb-10 edgewatch-bg text-white">
      <header className="flex items-center mb-6">
        <button onClick={() => (onBack ? onBack() : onNavigate('apps-cloud'))} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors">
          <BackArrowIcon />
        </button>
        <div className="ml-2">
          <h1 className="text-xl font-bold tracking-tight">Remote Access Portals</h1>
          <div className="h-[1.5px] w-14 bg-gradient-to-r from-amber-400/90 to-transparent my-1" />
          <p className="text-xs text-slate-300/80">VPN, Citrix &amp; F5 gateway status</p>
        </div>
      </header>
      <main className="grid grid-cols-2 gap-4">
        <ServiceTile icon={<PulseSecureIcon className="h-16 w-16 rounded-xl" />} title="PulseSecure" onClick={() => onNavigate('pulsesecure')} />
        <ServiceTile icon={<CitrixIcon className="h-16 w-16" />} title="Citrix" onClick={() => onNavigate('citrix')} />
        <ServiceTile icon={<BigIPIcon className="h-16 w-16" />} title="BIG-IP F5" onClick={() => onNavigate('bigip')} />
      </main>
    </div>
  );
};

export default RemoteAccessPage;
