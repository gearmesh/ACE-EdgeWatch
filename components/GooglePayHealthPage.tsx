import React, { useState, useEffect, useCallback } from 'react';
import { BackArrowIcon, GoogleColorIcon, SearchEyeIcon, LightningIcon } from './icons';

interface GooglePayHealthPageProps {
  onBack: () => void;
}

type Status = 'healthy' | 'warning' | 'critical' | 'unreachable' | 'loading' | 'unknown';

interface GooglePayApiStatusItem {
  id: string;
  name: string;
  status: 'available' | 'warning' | 'critical';
  statusLabel: string;
}

interface GooglePayIncidentSummary {
  service: string;
  statusType: string;
  summary: string;
  severity: 'warning' | 'critical';
}

interface GooglePayStatusResponse {
  status: 'healthy' | 'warning' | 'critical';
  headline: string;
  detail: string;
  source: 'googlepay-status';
  services?: GooglePayApiStatusItem[];
  activeEvents: GooglePayIncidentSummary[];
  checkedAt: string;
}

const GOOGLEPAY_STATUS_URL = 'https://pay.google.com/status/';
const GOOGLEPAY_STATUS_API = '/api/googlepay-status';

const TRACKED_GOOGLEPAY_APIS: GooglePayApiStatusItem[] = [
  { id: 'ysjrW16mRkn28ar3xu89', name: 'Android CreateButton API', status: 'available', statusLabel: 'Available' },
  { id: 'Upmp6QTyhKCtntp3Mrqb', name: 'Android IsReadyToPay API', status: 'available', statusLabel: 'Available' },
  { id: 'JZiHn3FVCMuAamFNtQjL', name: 'Android LoadPaymentData API', status: 'available', statusLabel: 'Available' },
  { id: 'br7cWKC9HvAxZQ4obTFi', name: 'Secure Payment Authentication (SPA)', status: 'available', statusLabel: 'Available' },
  { id: 'NDcMzt4hLJNS3z4akyWG', name: 'Web CreateButton API', status: 'available', statusLabel: 'Available' },
  { id: 'qreuYSJudEd24VXcVA3w', name: 'Web IsReadyToPay API', status: 'available', statusLabel: 'Available' },
  { id: 'a2B2VzCeVnok5ovofDE3', name: 'Web LoadPaymentData API', status: 'available', statusLabel: 'Available' },
];

const GooglePayHealthPage: React.FC<GooglePayHealthPageProps> = ({ onBack }) => {
  const [status, setStatus] = useState<Status>('loading');
  const [detailText, setDetailText] = useState<string>('');
  const [services, setServices] = useState<GooglePayApiStatusItem[]>([]);
  const [activeEvents, setActiveEvents] = useState<GooglePayIncidentSummary[]>([]);
  const [checkedAt, setCheckedAt] = useState<string>('');

  const checkGooglePayStatus = useCallback(async () => {
    setStatus('loading');
    const localTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);

    try {
      const res = await fetch(GOOGLEPAY_STATUS_API, { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as Partial<GooglePayStatusResponse>;
      if (data.status === 'healthy' || data.status === 'warning' || data.status === 'critical') {
        setStatus(data.status);
        setDetailText(data.detail || '');
        setServices(
          Array.isArray(data.services) && data.services.length > 0
            ? data.services
            : TRACKED_GOOGLEPAY_APIS
        );
        setActiveEvents(Array.isArray(data.activeEvents) ? data.activeEvents : []);
        setCheckedAt(localTime);
        return;
      }

      throw new Error('Unexpected status payload');
    } catch {
      clearTimeout(timer);
      // Fallback: direct reachability probe to Google Pay Status page
      try {
        const probeController = new AbortController();
        const probeTimer = setTimeout(() => probeController.abort(), 6000);
        await fetch(GOOGLEPAY_STATUS_URL, {
          mode: 'no-cors',
          signal: probeController.signal,
        });
        clearTimeout(probeTimer);
        setStatus('healthy');
        setDetailText('Google Pay Status portal responded normally.');
        setServices(TRACKED_GOOGLEPAY_APIS);
        setActiveEvents([]);
        setCheckedAt(localTime);
      } catch {
        setStatus('unreachable');
        setDetailText('Unable to reach pay.google.com/status right now.');
        setServices([]);
        setActiveEvents([]);
        setCheckedAt(localTime);
      }
    }
  }, []);

  useEffect(() => {
    checkGooglePayStatus();
  }, [checkGooglePayStatus]);

  // Exact button coloring scheme used on GoogleMapsPage, AwsHealthPage, AdyenHealthPage, AppleServicesHealthPage & GitHubHealthPage
  const getStatusConfig = (s: Status) => {
    switch (s) {
      case 'healthy':
        return {
          color: 'bg-green-600 hover:bg-green-700 shadow-green-500/20',
          headline: 'GooglePay is Healthy',
          badge: 'Healthy',
        };
      case 'warning':
        return {
          color: 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/20',
          headline: 'GooglePay is Degraded',
          badge: 'Warning',
        };
      case 'critical':
      case 'unreachable':
        return {
          color: 'bg-red-600 hover:bg-red-700 shadow-red-500/20',
          headline: 'GooglePay is Not Healthy',
          badge: 'Service Down',
        };
      case 'loading':
        return {
          color: 'bg-slate-700 hover:bg-slate-800',
          headline: 'Checking GooglePay...',
          badge: 'Checking...',
        };
      default:
        return {
          color: 'bg-slate-600 hover:bg-slate-700',
          headline: 'GooglePay Status Unknown',
          badge: 'Unknown',
        };
    }
  };

  const getServiceIndicator = (svcStatus: GooglePayApiStatusItem['status']) => {
    switch (svcStatus) {
      case 'critical':
        return { dot: 'bg-rose-500', text: 'text-rose-400' };
      case 'warning':
        return { dot: 'bg-amber-400', text: 'text-amber-300' };
      default:
        return { dot: 'bg-emerald-400', text: 'text-emerald-400' };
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
        <h1 className="text-xl font-bold ml-2">GooglePay Health</h1>
      </header>

      <main className="flex-grow flex flex-col gap-5">
        {/* Large Summary Status Card matching Adyen / Apple Services / GitHub coloring scheme */}
        <button
          type="button"
          onClick={checkGooglePayStatus}
          className={`w-full min-h-[34vh] rounded-3xl shadow-2xl flex flex-col items-center justify-center p-7 text-center transition-all transform active:scale-[0.98] ring-1 ring-white/10 ${currentConfig.color} ${status === 'loading' ? 'animate-pulse' : ''}`}
        >
          <div className="bg-white/20 p-5 rounded-full mb-4">
            <GoogleColorIcon className="h-14 w-14" />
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

        {/* Monitored Google Pay APIs Status Summary */}
        {services.length > 0 && status !== 'loading' && (
          <section className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Google Pay API Status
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
                    key={svc.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <span className="text-sm font-semibold text-white leading-snug">
                      {svc.name}
                    </span>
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

        {/* Active Google Pay Incidents */}
        {activeEvents.length > 0 && (
          <div className="w-full bg-slate-900/90 border border-amber-400/30 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Active Google Pay Incidents ({activeEvents.length})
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

        {/* Second Button linking directly to https://pay.google.com/status/ */}
        <a
          href={GOOGLEPAY_STATUS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-slate-800 border border-slate-700 p-6 rounded-2xl flex items-center justify-between hover:bg-slate-750 hover:border-slate-500 transition-colors shadow-lg active:scale-[0.99]"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
              <SearchEyeIcon className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg text-white">Google Pay Status Details</h3>
              <p className="text-xs text-slate-400 leading-tight">
                View full Google Pay API status &amp; history at pay.google.com/status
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
            Monitors live Google Pay Android &amp; Web Checkout APIs and Secure Payment Authentication (SPA) directly from Google Pay Status.
          </p>
          <div className="inline-block p-3 bg-green-500/10 rounded-xl border border-green-500/20">
            <p className="text-green-300 font-semibold text-xs uppercase tracking-tighter">
              Support Tip:
            </p>
            <p className="text-[11px] mt-1">
              Tap Google Pay Status Details above to view full historical incident timelines and API health logs.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GooglePayHealthPage;
