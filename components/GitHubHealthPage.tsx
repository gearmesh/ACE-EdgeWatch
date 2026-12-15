import React, { useState, useEffect, useCallback } from 'react';
import { BackArrowIcon, GitHubIcon, SearchEyeIcon, LightningIcon } from './icons';

interface GitHubHealthPageProps {
  onBack: () => void;
}

type Status = 'healthy' | 'warning' | 'critical' | 'unreachable' | 'loading' | 'unknown';

interface GitHubComponentStatusItem {
  name: string;
  status: 'operational' | 'warning' | 'critical';
  statusLabel: string;
}

interface GitHubIncidentSummary {
  title: string;
  impact: string;
  summary: string;
  severity: 'warning' | 'critical';
}

interface GitHubStatusResponse {
  status: 'healthy' | 'warning' | 'critical';
  headline: string;
  detail: string;
  source: 'github-status';
  components?: GitHubComponentStatusItem[];
  activeEvents: GitHubIncidentSummary[];
  checkedAt: string;
}

const GITHUB_STATUS_URL = 'https://www.githubstatus.com/';
const GITHUB_STATUS_API = '/api/github-status';

const GitHubHealthPage: React.FC<GitHubHealthPageProps> = ({ onBack }) => {
  const [status, setStatus] = useState<Status>('loading');
  const [detailText, setDetailText] = useState<string>('');
  const [components, setComponents] = useState<GitHubComponentStatusItem[]>([]);
  const [activeEvents, setActiveEvents] = useState<GitHubIncidentSummary[]>([]);
  const [checkedAt, setCheckedAt] = useState<string>('');

  const checkGitHubStatus = useCallback(async () => {
    setStatus('loading');
    const localTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);

    try {
      const res = await fetch(GITHUB_STATUS_API, { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as Partial<GitHubStatusResponse>;
      if (data.status === 'healthy' || data.status === 'warning' || data.status === 'critical') {
        setStatus(data.status);
        setDetailText(data.detail || '');
        setComponents(Array.isArray(data.components) ? data.components : []);
        setActiveEvents(Array.isArray(data.activeEvents) ? data.activeEvents : []);
        setCheckedAt(localTime);
        return;
      }

      throw new Error('Unexpected status payload');
    } catch {
      clearTimeout(timer);
      // Fallback: direct preflight-free Statuspage summary fetch from browser
      try {
        const directController = new AbortController();
        const directTimer = setTimeout(() => directController.abort(), 7000);
        const directRes = await fetch('https://www.githubstatus.com/api/v2/summary.json', {
          signal: directController.signal,
        });
        clearTimeout(directTimer);

        if (directRes.ok) {
          const payload = (await directRes.json()) as {
            status?: { indicator?: string; description?: string };
            components?: Array<{ name?: string; status?: string }>;
          };
          const indicator = (payload.status?.indicator || 'none').toLowerCase();
          const parsedComponents: GitHubComponentStatusItem[] = (payload.components || [])
            .filter(
              (c) =>
                c &&
                typeof c.name === 'string' &&
                !c.name.toLowerCase().includes('visit www.githubstatus.com')
            )
            .map((c) => {
              const raw = (c.status || 'operational').toLowerCase();
              if (raw === 'major_outage') {
                return { name: c.name || 'GitHub Component', status: 'critical', statusLabel: 'Major Outage' };
              }
              if (raw === 'partial_outage') {
                return { name: c.name || 'GitHub Component', status: 'warning', statusLabel: 'Partial Outage' };
              }
              if (raw === 'degraded_performance') {
                return { name: c.name || 'GitHub Component', status: 'warning', statusLabel: 'Degraded Performance' };
              }
              if (raw === 'under_maintenance') {
                return { name: c.name || 'GitHub Component', status: 'warning', statusLabel: 'Under Maintenance' };
              }
              return { name: c.name || 'GitHub Component', status: 'operational', statusLabel: 'Operational' };
            });

          const mappedStatus: Status =
            indicator === 'major' || indicator === 'critical'
              ? 'critical'
              : indicator === 'minor' || indicator === 'maintenance'
              ? 'warning'
              : 'healthy';

          setStatus(mappedStatus);
          setDetailText(payload.status?.description || 'All Systems Operational');
          setComponents(parsedComponents);
          setActiveEvents([]);
          setCheckedAt(localTime);
          return;
        }
      } catch {
        // Fall through to unreachable
      }

      setStatus('unreachable');
      setDetailText('Unable to reach githubstatus.com right now.');
      setComponents([]);
      setActiveEvents([]);
      setCheckedAt(localTime);
    }
  }, []);

  useEffect(() => {
    checkGitHubStatus();
  }, [checkGitHubStatus]);

  // Exact button coloring scheme used on GoogleMapsPage, AwsHealthPage, AdyenHealthPage & AppleServicesHealthPage
  const getStatusConfig = (s: Status) => {
    switch (s) {
      case 'healthy':
        return {
          color: 'bg-green-600 hover:bg-green-700 shadow-green-500/20',
          headline: 'GitHub is Healthy',
          badge: 'Healthy',
        };
      case 'warning':
        return {
          color: 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/20',
          headline: 'GitHub is Degraded',
          badge: 'Warning',
        };
      case 'critical':
      case 'unreachable':
        return {
          color: 'bg-red-600 hover:bg-red-700 shadow-red-500/20',
          headline: 'GitHub is Not Healthy',
          badge: 'Service Down',
        };
      case 'loading':
        return {
          color: 'bg-slate-700 hover:bg-slate-800',
          headline: 'Checking GitHub...',
          badge: 'Checking...',
        };
      default:
        return {
          color: 'bg-slate-600 hover:bg-slate-700',
          headline: 'GitHub Status Unknown',
          badge: 'Unknown',
        };
    }
  };

  const getComponentIndicator = (compStatus: GitHubComponentStatusItem['status']) => {
    switch (compStatus) {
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
        <h1 className="text-xl font-bold ml-2">GitHub Health</h1>
      </header>

      <main className="flex-grow flex flex-col gap-5">
        {/* Large Status Card matching AWS & E-Commerce / Adyen / Apple Services coloring scheme */}
        <button
          type="button"
          onClick={checkGitHubStatus}
          className={`w-full min-h-[34vh] rounded-3xl shadow-2xl flex flex-col items-center justify-center p-7 text-center transition-all transform active:scale-[0.98] ring-1 ring-white/10 ${currentConfig.color} ${status === 'loading' ? 'animate-pulse' : ''}`}
        >
          <div className="bg-white/20 p-5 rounded-full mb-4">
            <GitHubIcon className="h-14 w-14 text-white" />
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

        {/* GitHub Component Status Summary */}
        {components.length > 0 && status !== 'loading' && (
          <section className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Service Status
              </h3>
              <span className="text-[11px] text-slate-400">
                {components.filter((c) => c.status === 'operational').length}/{components.length} Operational
              </span>
            </div>
            <div className="divide-y divide-slate-800/90">
              {components.map((comp) => {
                const indicator = getComponentIndicator(comp.status);
                return (
                  <div
                    key={comp.name}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <span className="text-sm font-semibold text-white leading-snug">
                      {comp.name}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold shrink-0 ${indicator.text}`}>
                      <span className={`w-2 h-2 rounded-full ${indicator.dot}`} />
                      <span>{comp.statusLabel}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Active GitHub Incidents Summary */}
        {activeEvents.length > 0 && (
          <div className="w-full bg-slate-900/90 border border-amber-400/30 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Active GitHub Incidents ({activeEvents.length})
            </h3>
            {activeEvents.map((ev, idx) => (
              <div
                key={`${ev.title}-${idx}`}
                className="text-xs border-t border-slate-800 pt-2 first:border-t-0 first:pt-0"
              >
                <div className="font-semibold text-white">
                  {ev.title}
                  {ev.impact ? (
                    <span className="text-slate-400 font-normal"> — {ev.impact}</span>
                  ) : null}
                </div>
                {ev.summary && (
                  <p className="text-slate-300 mt-0.5 leading-snug">{ev.summary}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Details Button pointing directly to GitHub Status page */}
        <a
          href={GITHUB_STATUS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-slate-800 border border-slate-700 p-6 rounded-2xl flex items-center justify-between hover:bg-slate-750 hover:border-slate-500 transition-colors shadow-lg active:scale-[0.99]"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
              <SearchEyeIcon className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg text-white">GitHub Status Details</h3>
              <p className="text-xs text-slate-400 leading-tight">
                View full GitHub status &amp; incident history at githubstatus.com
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
            Summarizes live GitHub platform health including Git Operations, Actions CI/CD, API Requests, Pull Requests, Packages, and Copilot.
          </p>
          <div className="inline-block p-3 bg-green-500/10 rounded-xl border border-green-500/20">
            <p className="text-green-300 font-semibold text-xs uppercase tracking-tighter">
              Support Tip:
            </p>
            <p className="text-[11px] mt-1">
              Tap GitHub Status Details above to view full incident updates, postmortems, and past outages.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GitHubHealthPage;
