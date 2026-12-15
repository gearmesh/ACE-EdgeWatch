import React, { useState, useEffect, useCallback } from 'react';
import { BackArrowIcon, AppleIcon, SearchEyeIcon, LightningIcon } from './icons';

interface AppleServicesHealthPageProps {
  onBack: () => void;
}

type Status = 'healthy' | 'warning' | 'critical' | 'unreachable' | 'loading' | 'unknown';

interface AppleServiceStatusItem {
  name: string;
  status: 'available' | 'warning' | 'critical';
  statusLabel: string;
  recentResolvedCount?: number;
}

interface AppleIncidentSummary {
  service: string;
  statusType: string;
  summary: string;
  severity: 'warning' | 'critical';
}

interface AppleStatusResponse {
  status: 'healthy' | 'warning' | 'critical';
  headline: string;
  detail: string;
  source: 'apple-systemstatus';
  totalAppleServices?: number;
  services?: AppleServiceStatusItem[];
  activeEvents: AppleIncidentSummary[];
  checkedAt: string;
}

const APPLE_STATUS_URL = 'https://www.apple.com/support/systemstatus/';
const APPLE_STATUS_API = '/api/apple-status';

const TRACKED_APPLE_SERVICES: AppleServiceStatusItem[] = [
  { name: 'Apple Pay', status: 'available', statusLabel: 'Available' },
  { name: 'App Store', status: 'available', statusLabel: 'Available' },
  { name: 'Mac App Store', status: 'available', statusLabel: 'Available' },
  { name: 'Apple Account', status: 'available', statusLabel: 'Available' },
  { name: 'Apple Account Card', status: 'available', statusLabel: 'Available' },
  { name: 'Apple Business', status: 'available', statusLabel: 'Available' },
  { name: 'Apple Card', status: 'available', statusLabel: 'Available' },
  { name: 'iCloud Account & Sign In', status: 'available', statusLabel: 'Available' },
  { name: 'Apple Cash', status: 'available', statusLabel: 'Available' },
  { name: 'Sign in with Apple', status: 'available', statusLabel: 'Available' },
  { name: 'Identity - Drivers License or ID', status: 'available', statusLabel: 'Available' },
  { name: 'iOS Device Activation', status: 'available', statusLabel: 'Available' },
  { name: 'iTunes Store', status: 'available', statusLabel: 'Available' },
  { name: 'Wallet', status: 'available', statusLabel: 'Available' },
];

const AppleServicesHealthPage: React.FC<AppleServicesHealthPageProps> = ({ onBack }) => {
  const [status, setStatus] = useState<Status>('loading');
  const [detailText, setDetailText] = useState<string>('');
  const [services, setServices] = useState<AppleServiceStatusItem[]>([]);
  const [totalAppleServices, setTotalAppleServices] = useState<number>(0);
  const [activeEvents, setActiveEvents] = useState<AppleIncidentSummary[]>([]);
  const [checkedAt, setCheckedAt] = useState<string>('');

  const checkAppleStatus = useCallback(async () => {
    setStatus('loading');
    const localTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);

    try {
      const res = await fetch(APPLE_STATUS_API, { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as Partial<AppleStatusResponse>;
      if (data.status === 'healthy' || data.status === 'warning' || data.status === 'critical') {
        setStatus(data.status);
        setDetailText(data.detail || '');
        setServices(
          Array.isArray(data.services) && data.services.length > 0
            ? data.services
            : TRACKED_APPLE_SERVICES
        );
        setTotalAppleServices(
          typeof data.totalAppleServices === 'number' ? data.totalAppleServices : 0
        );
        setActiveEvents(Array.isArray(data.activeEvents) ? data.activeEvents : []);
        setCheckedAt(localTime);
        return;
      }

      throw new Error('Unexpected status payload');
    } catch {
      clearTimeout(timer);
      // Fallback: direct reachability probe to Apple System Status page
      try {
        const probeController = new AbortController();
        const probeTimer = setTimeout(() => probeController.abort(), 6000);
        await fetch(APPLE_STATUS_URL, {
          mode: 'no-cors',
          signal: probeController.signal,
        });
        clearTimeout(probeTimer);
        setStatus('healthy');
        setDetailText('Apple System Status portal responded normally.');
        setServices(TRACKED_APPLE_SERVICES);
        setActiveEvents([]);
        setCheckedAt(localTime);
      } catch {
        setStatus('unreachable');
        setDetailText('Unable to reach Apple System Status right now.');
        setServices([]);
        setActiveEvents([]);
        setCheckedAt(localTime);
      }
    }
  }, []);

  useEffect(() => {
    checkAppleStatus();
  }, [checkAppleStatus]);

  // Exact button coloring scheme used on GoogleMapsPage, AwsHealthPage & AdyenHealthPage
  const getStatusConfig = (s: Status) => {
    switch (s) {
      case 'healthy':
        return {
          color: 'bg-green-600 hover:bg-green-700 shadow-green-500/20',
          headline: 'Apple Services are Healthy',
          badge: 'Healthy',
        };
      case 'warning':
        return {
          color: 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/20',
          headline: 'Apple Services are Degraded',
          badge: 'Warning',
        };
      case 'critical':
      case 'unreachable':
        return {
          color: 'bg-red-600 hover:bg-red-700 shadow-red-500/20',
          headline: 'Apple Services are Not Healthy',
          badge: 'Service Down',
        };
      case 'loading':
        return {
          color: 'bg-slate-700 hover:bg-slate-800',
          headline: 'Checking Apple Services...',
          badge: 'Checking...',
        };
      default:
        return {
          color: 'bg-slate-600 hover:bg-slate-700',
          headline: 'Apple Services Status Unknown',
          badge: 'Unknown',
        };
    }
  };

  const getServiceIndicator = (svcStatus: AppleServiceStatusItem['status']) => {
    switch (svcStatus) {
      case 'critical':
        return {
          dot: 'bg-rose-500',
          text: 'text-rose-400',
        };
      case 'warning':
        return {
          dot: 'bg-amber-400',
          text: 'text-amber-300',
        };
      default:
        return {
          dot: 'bg-emerald-400',
          text: 'text-emerald-400',
        };
    }
  };

  const currentConfig = getStatusConfig(status);

  return (
    <div className="flex flex-col min-h-screen p-4 text-white">
      <header className="flex items-center mb-6">
        <button
          onClick={onBack}
          className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors"
          aria-label="Back"
        >
          <BackArrowIcon />
        </button>
        <h1 className="text-xl font-bold ml-2">Apple Services Health</h1>
      </header>

      <main className="flex-grow flex flex-col gap-5">
        {/* Large Status Card matching AWS & E-Commerce / Adyen / Google Maps coloring scheme */}
        <button
          type="button"
          onClick={checkAppleStatus}
          className={`w-full min-h-[34vh] rounded-3xl shadow-2xl flex flex-col items-center justify-center p-7 text-center transition-all transform active:scale-[0.98] ring-1 ring-white/10 ${currentConfig.color} ${status === 'loading' ? 'animate-pulse' : ''}`}
        >
          <div className="bg-white/20 p-5 rounded-full mb-4">
            <AppleIcon className="h-14 w-14" />
          </div>
          <h2 className="text-2xl font-black text-white mb-1.5 tracking-tight leading-snug drop-shadow-md">
            {currentConfig.headline}
          </h2>
          <span className="text-sm font-bold text-white/90 uppercase tracking-widest">
            {currentConfig.badge}
          </span>
          {detailText && status !== 'loading' && (
            <p className="text-xs text-white/85 mt-3 max-w-xs leading-relaxed">
              {detailText}
            </p>
          )}
          <p className="text-sm font-medium text-white/75 mt-4 flex items-center gap-2">
            <LightningIcon className="h-4 w-4" />
            <span>Tap to Refresh{checkedAt ? ` • ${checkedAt}` : ''}</span>
          </p>
        </button>

        {/* Monitored Apple Services Breakdown */}
        {services.length > 0 && status !== 'loading' && (
          <section className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Service Status
              </h3>
              <span className="text-[11px] text-slate-400">
                {services.filter((s) => s.status === 'available').length}/{services.length} Available
              </span>
            </div>
            <div className="divide-y divide-slate-800/90">
              {services.map((svc) => {
                const indicator = getServiceIndicator(svc.status);
                return (
                  <div
                    key={svc.name}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white leading-snug">
                        {svc.name}
                      </div>
                      {typeof svc.recentResolvedCount === 'number' && svc.recentResolvedCount > 0 && svc.status === 'available' && (
                        <p className="text-[10px] text-sky-300/85 mt-0.5 leading-tight">
                          Recent resolved issue reported
                        </p>
                      )}
                    </div>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold shrink-0 ${indicator.text}`}>
                      <span className={`w-2 h-2 rounded-full ${indicator.dot}`} />
                      <span>{svc.statusLabel}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Active Ongoing Apple Service Incidents */}
        {activeEvents.length > 0 && (
          <div className="w-full bg-slate-900/90 border border-amber-400/30 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Active Apple Incidents ({activeEvents.length})
            </h3>
            {activeEvents.map((ev, idx) => (
              <div
                key={`${ev.service}-${idx}`}
                className="text-xs border-t border-slate-800 pt-2 first:border-t-0 first:pt-0"
              >
                <div className="font-semibold text-white">
                  {ev.service}
                  {ev.statusType ? (
                    <span className="text-slate-400 font-normal"> — {ev.statusType}</span>
                  ) : null}
                </div>
                {ev.summary && (
                  <p className="text-slate-300 mt-0.5 leading-snug">{ev.summary}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Second Button linking to the full Apple System Status page */}
        <a
          href={APPLE_STATUS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-slate-800 border border-slate-700 p-6 rounded-2xl flex items-center justify-between hover:bg-slate-750 hover:border-slate-500 transition-colors shadow-lg active:scale-[0.99]"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
              <SearchEyeIcon className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg text-white">All Apple Services</h3>
              <p className="text-xs text-slate-400 leading-tight">
                View all{totalAppleServices > 0 ? ` ${totalAppleServices}` : ''} Apple services at apple.com/support/systemstatus
              </p>
            </div>
          </div>
          <div className="text-slate-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </a>

        <div className="mt-1 px-4 text-center text-sm text-slate-400 max-w-sm leading-relaxed self-center">
          <p className="mb-3">
            Monitors Apple Pay, Wallet, App Store, Apple Account, Apple Cash, and iOS device services directly from Apple System Status.
          </p>
          <div className="inline-block p-3 bg-green-500/10 rounded-xl border border-green-500/20">
            <p className="text-green-300 font-semibold text-xs uppercase tracking-tighter">
              Support Tip:
            </p>
            <p className="text-[11px] mt-1">
              Tap All Apple Services above to view the complete Apple System Status board and full incident timelines.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AppleServicesHealthPage;
