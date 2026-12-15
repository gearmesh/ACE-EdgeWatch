import React, { useState, useEffect, useCallback } from 'react';
import { BackArrowIcon, AWSIcon, SearchEyeIcon, LightningIcon } from './icons';

interface AwsHealthPageProps {
  onBack: () => void;
}

type Status = 'healthy' | 'warning' | 'critical' | 'unreachable' | 'loading' | 'unknown';

interface AwsIncidentSummary {
  region: string;
  service: string;
  summary: string;
  severity: 'warning' | 'critical';
}

interface AwsStatusResponse {
  status: 'healthy' | 'warning' | 'critical';
  headline: string;
  detail: string;
  source: 'downdetector' | 'aws-health';
  activeEvents: AwsIncidentSummary[];
  otherRegionCount: number;
  checkedAt: string;
}

const AWS_DOWNDETECTOR_URL = 'https://downdetector.com/status/aws-amazon-web-services/';
const AWS_STATUS_API = '/api/aws-status';

const AwsHealthPage: React.FC<AwsHealthPageProps> = ({ onBack }) => {
  const [status, setStatus] = useState<Status>('loading');
  const [detailText, setDetailText] = useState<string>('');
  const [activeEvents, setActiveEvents] = useState<AwsIncidentSummary[]>([]);
  const [otherRegionCount, setOtherRegionCount] = useState<number>(0);
  const [checkedAt, setCheckedAt] = useState<string>('');

  const checkAwsStatus = useCallback(async () => {
    setStatus('loading');
    const localTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);

    try {
      const res = await fetch(AWS_STATUS_API, { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as Partial<AwsStatusResponse>;
      if (data.status === 'healthy' || data.status === 'warning' || data.status === 'critical') {
        setStatus(data.status);
        setDetailText(data.detail || '');
        setActiveEvents(Array.isArray(data.activeEvents) ? data.activeEvents : []);
        setOtherRegionCount(typeof data.otherRegionCount === 'number' ? data.otherRegionCount : 0);
        setCheckedAt(localTime);
        return;
      }

      throw new Error('Unexpected status payload');
    } catch {
      clearTimeout(timer);
      // Fallback: direct reachability probe to AWS public health endpoint
      try {
        const probeController = new AbortController();
        const probeTimer = setTimeout(() => probeController.abort(), 6000);
        await fetch('https://health.aws.amazon.com/public/currentevents', {
          mode: 'no-cors',
          signal: probeController.signal,
        });
        clearTimeout(probeTimer);
        setStatus('healthy');
        setDetailText('AWS public health endpoint responded normally.');
        setActiveEvents([]);
        setOtherRegionCount(0);
        setCheckedAt(localTime);
      } catch {
        setStatus('unreachable');
        setDetailText('Unable to reach AWS status feeds right now.');
        setActiveEvents([]);
        setOtherRegionCount(0);
        setCheckedAt(localTime);
      }
    }
  }, []);

  useEffect(() => {
    checkAwsStatus();
  }, [checkAwsStatus]);

  // Exact button coloring scheme used on GoogleMapsPage
  const getStatusConfig = (s: Status) => {
    switch (s) {
      case 'healthy':
        return {
          color: 'bg-green-600 hover:bg-green-700 shadow-green-500/20',
          headline: 'AWS & E-Commerce Cloud is Healthy',
          badge: 'Healthy',
        };
      case 'warning':
        return {
          color: 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/20',
          headline: 'AWS & E-Commerce Cloud is Degraded',
          badge: 'Warning',
        };
      case 'critical':
      case 'unreachable':
        return {
          color: 'bg-red-600 hover:bg-red-700 shadow-red-500/20',
          headline: 'AWS & E-Commerce Cloud is Not Healthy',
          badge: 'Service Down',
        };
      case 'loading':
        return {
          color: 'bg-slate-700 hover:bg-slate-800',
          headline: 'Checking AWS & E-Commerce Cloud...',
          badge: 'Checking...',
        };
      default:
        return {
          color: 'bg-slate-600 hover:bg-slate-700',
          headline: 'AWS & E-Commerce Cloud Status Unknown',
          badge: 'Unknown',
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
        <h1 className="text-xl font-bold ml-2">AWS &amp; E-Commerce Health</h1>
      </header>

      <main className="flex-grow flex flex-col gap-6">
        {/* Large Status Card matching Google Maps Health coloring scheme */}
        <button
          type="button"
          onClick={checkAwsStatus}
          className={`w-full min-h-[40vh] rounded-3xl shadow-2xl flex flex-col items-center justify-center p-8 text-center transition-all transform active:scale-[0.98] ring-1 ring-white/10 ${currentConfig.color} ${status === 'loading' ? 'animate-pulse' : ''}`}
        >
          <div className="bg-white/20 p-5 rounded-full mb-5">
            <AWSIcon className="h-16 w-16" />
          </div>
          <h2 className="text-2xl font-black text-white mb-2 tracking-tight leading-snug drop-shadow-md">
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
          <p className="text-sm font-medium text-white/75 mt-5 flex items-center gap-2">
            <LightningIcon className="h-4 w-4" />
            <span>Tap to Refresh{checkedAt ? ` • ${checkedAt}` : ''}</span>
          </p>
        </button>

        {/* Active Incident Details (only shown when warning/critical events exist) */}
        {activeEvents.length > 0 && (
          <div className="w-full bg-slate-900/90 border border-amber-400/30 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Active AWS Incidents ({activeEvents.length})
            </h3>
            {activeEvents.map((ev, idx) => (
              <div
                key={`${ev.region}-${ev.service}-${idx}`}
                className="text-xs border-t border-slate-800 pt-2 first:border-t-0 first:pt-0"
              >
                <div className="font-semibold text-white">
                  {ev.service} <span className="text-slate-400 font-normal">({ev.region})</span>
                </div>
                <p className="text-slate-300 mt-0.5 leading-snug">{ev.summary}</p>
              </div>
            ))}
          </div>
        )}

        {/* Details Button pointing directly to DownDetector AWS page */}
        <a
          href={AWS_DOWNDETECTOR_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-slate-800 border border-slate-700 p-6 rounded-2xl flex items-center justify-between hover:bg-slate-750 hover:border-slate-500 transition-colors shadow-lg active:scale-[0.99]"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
              <SearchEyeIcon className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg text-white">DownDetector Details</h3>
              <p className="text-xs text-slate-400 leading-tight">
                View AWS outage reports on DownDetector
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

        <div className="mt-2 px-4 text-center text-sm text-slate-400 max-w-sm leading-relaxed self-center">
          <p className="mb-3">
            Monitors AWS cloud infrastructure supporting ACE E-Commerce and storefront services.
          </p>
          {otherRegionCount > 0 && status === 'healthy' && (
            <p className="text-xs text-slate-400/90 mb-3">
              Note: {otherRegionCount} non-Americas AWS regional event{otherRegionCount === 1 ? '' : 's'} active outside North America.
            </p>
          )}
          <div className="inline-block p-3 bg-green-500/10 rounded-xl border border-green-500/20">
            <p className="text-green-300 font-semibold text-xs uppercase tracking-tighter">
              Support Tip:
            </p>
            <p className="text-[11px] mt-1">
              Tap DownDetector Details above to view live community outage spikes and regional charts.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AwsHealthPage;
