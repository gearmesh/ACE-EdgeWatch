/**
 * MobilePass (Thales / SafeNet Trusted Access) Health Check Page
 *
 * Performs live diagnostic tests against the official Thales SafeNet Trusted Access
 * Status API (https://status.safenetid.com/api/v2/summary.json) plus direct
 * reachability latency probes for MobilePASS+ / Push OTP / US Service Zone endpoints.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackArrowIcon, LightningIcon, MobilePassIcon, TableListIcon } from './icons';

interface MobilePassPageProps {
  onBack: () => void;
}

interface StatusPageComponent {
  id: string;
  name: string;
  status: 'operational' | 'degraded_performance' | 'partial_outage' | 'major_outage' | 'under_maintenance' | string;
  description?: string | null;
  group?: boolean;
  group_id?: string | null;
  position?: number;
}

interface StatusPageIncident {
  id: string;
  name: string;
  status: string;
  impact: string;
  updated_at: string;
  shortlink?: string;
}

interface StatusPageMaintenance {
  id: string;
  name: string;
  status: string;
  scheduled_for?: string;
  scheduled_until?: string;
  shortlink?: string;
}

interface SafeNetSummaryResponse {
  page: {
    name: string;
    url: string;
    updated_at: string;
  };
  status: {
    indicator: 'none' | 'minor' | 'major' | 'critical' | string;
    description: string;
  };
  components: StatusPageComponent[];
  incidents: StatusPageIncident[];
  scheduled_maintenances: StatusPageMaintenance[];
}

interface EndpointProbeResult {
  id: string;
  label: string;
  url: string;
  status: 'testing' | 'reachable' | 'degraded' | 'unreachable';
  latencyMs: number | null;
}

type ZoneFilter = 'us' | 'classic' | 'eu' | 'all';

const STATUS_API_URL = 'https://status.safenetid.com/api/v2/summary.json';
const STATUS_BOARD_URL = 'https://status.safenetid.com/';
const STATUS_HISTORY_URL = 'https://status.safenetid.com/history';
const STATUSGATOR_URL = 'https://statusgator.com/services/safenet-trusted-access';

const formatStatusLabel = (status: string): string => {
  switch (status) {
    case 'operational':
      return 'Operational';
    case 'degraded_performance':
      return 'Degraded';
    case 'partial_outage':
      return 'Partial Outage';
    case 'major_outage':
      return 'Major Outage';
    case 'under_maintenance':
      return 'Maintenance';
    default:
      return status.replace(/_/g, ' ');
  }
};

const getStatusBadgeClasses = (status: string): string => {
  switch (status) {
    case 'operational':
      return 'text-emerald-300 bg-emerald-500/15 border-emerald-400/35';
    case 'degraded_performance':
    case 'under_maintenance':
      return 'text-amber-300 bg-amber-500/15 border-amber-400/35';
    case 'partial_outage':
    case 'major_outage':
      return 'text-rose-300 bg-rose-500/15 border-rose-400/35';
    default:
      return 'text-slate-300 bg-slate-500/15 border-slate-400/35';
  }
};

const getStatusDotClasses = (status: string): string => {
  switch (status) {
    case 'operational':
      return 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]';
    case 'degraded_performance':
    case 'under_maintenance':
      return 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]';
    case 'partial_outage':
    case 'major_outage':
      return 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.85)]';
    default:
      return 'bg-slate-400';
  }
};

const MobilePassPage: React.FC<MobilePassPageProps> = ({ onBack }) => {
  const [summary, setSummary] = useState<SafeNetSummaryResponse | null>(null);
  const [isTesting, setIsTesting] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [apiLatencyMs, setApiLatencyMs] = useState<number | null>(null);
  const [lastChecked, setLastChecked] = useState<string | null>(null);
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('us');
  const [probes, setProbes] = useState<EndpointProbeResult[]>([
    { id: 'status-api', label: 'SafeNet Status Telemetry', url: 'https://status.safenetid.com/', status: 'testing', latencyMs: null },
    { id: 'us-auth', label: 'US Cloud Auth Gateway', url: 'https://sta.us.safenetid.com/', status: 'testing', latencyMs: null },
    { id: 'idp-us', label: 'US Identity & Push Service', url: 'https://idp.us.safenetid.com/', status: 'testing', latencyMs: null },
  ]);

  const probeEndpoint = async (url: string): Promise<{ ok: boolean; latencyMs: number }> => {
    const start = performance.now();
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    try {
      await fetch(`${url}${url.includes('?') ? '&' : '?'}_ew_ping=${Date.now()}`, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      });
      return { ok: true, latencyMs: Math.round(performance.now() - start) };
    } catch {
      return { ok: false, latencyMs: Math.round(performance.now() - start) };
    } finally {
      window.clearTimeout(timer);
    }
  };

  const runLiveTest = useCallback(async () => {
    setIsTesting(true);
    setErrorMessage(null);
    setProbes((prev) => prev.map((p) => ({ ...p, status: 'testing', latencyMs: null })));

    const apiStart = performance.now();
    const statusFetchPromise = fetch(STATUS_API_URL, { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as SafeNetSummaryResponse;
        const elapsed = Math.round(performance.now() - apiStart);
        return { data, elapsed };
      })
      .catch((err) => {
        throw err;
      });

    const usAuthProbe = probeEndpoint('https://sta.us.safenetid.com/');
    const usIdpProbe = probeEndpoint('https://idp.us.safenetid.com/');

    try {
      const { data, elapsed } = await statusFetchPromise;
      setSummary(data);
      setApiLatencyMs(elapsed);
      setProbes((prev) =>
        prev.map((p) =>
          p.id === 'status-api'
            ? { ...p, status: elapsed > 2000 ? 'degraded' : 'reachable', latencyMs: elapsed }
            : p
        )
      );
    } catch {
      setErrorMessage('Could not reach live SafeNet Status API directly. Use the official status board link below.');
      setProbes((prev) =>
        prev.map((p) => (p.id === 'status-api' ? { ...p, status: 'unreachable', latencyMs: null } : p))
      );
    }

    const [authRes, idpRes] = await Promise.all([usAuthProbe, usIdpProbe]);
    setProbes((prev) =>
      prev.map((p) => {
        if (p.id === 'us-auth') {
          return {
            ...p,
            status: !authRes.ok ? 'unreachable' : authRes.latencyMs > 2000 ? 'degraded' : 'reachable',
            latencyMs: authRes.ok ? authRes.latencyMs : null,
          };
        }
        if (p.id === 'idp-us') {
          return {
            ...p,
            status: !idpRes.ok ? 'unreachable' : idpRes.latencyMs > 2000 ? 'degraded' : 'reachable',
            latencyMs: idpRes.ok ? idpRes.latencyMs : null,
          };
        }
        return p;
      })
    );

    setLastChecked(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    setIsTesting(false);
  }, []);

  useEffect(() => {
    runLiveTest();
  }, [runLiveTest]);

  const groupedZones = useMemo(() => {
    if (!summary?.components) return [];
    const groups = summary.components.filter((c) => c.group);
    const children = summary.components.filter((c) => !c.group);

    return groups.map((group) => ({
      group,
      items: children.filter((child) => child.group_id === group.id),
    }));
  }, [summary]);

  const visibleZones = useMemo(() => {
    if (zoneFilter === 'all') return groupedZones;
    return groupedZones.filter(({ group }) => {
      const lower = group.name.toLowerCase();
      if (zoneFilter === 'us') return lower.includes('us service');
      if (zoneFilter === 'classic') return lower.includes('classic');
      if (zoneFilter === 'eu') return lower.includes('eu service');
      return true;
    });
  }, [groupedZones, zoneFilter]);

  const indicator = summary?.status?.indicator ?? 'unknown';
  const overallStyles =
    indicator === 'none'
      ? {
          border: 'border-emerald-400/40',
          bar: 'from-emerald-300 via-emerald-500 to-green-700',
          text: 'text-emerald-300',
          label: summary?.status?.description || 'All Systems Operational',
        }
      : indicator === 'minor'
        ? {
            border: 'border-amber-400/45',
            bar: 'from-amber-300 via-amber-500 to-orange-600',
            text: 'text-amber-300',
            label: summary?.status?.description || 'Partial Service Degradation',
          }
        : indicator === 'major' || indicator === 'critical'
          ? {
              border: 'border-rose-400/50',
              bar: 'from-rose-400 via-red-500 to-rose-700',
              text: 'text-rose-300',
              label: summary?.status?.description || 'Service Disruption Detected',
            }
          : {
              border: 'border-sky-300/25',
              bar: 'from-sky-300 via-blue-500 to-indigo-700',
              text: 'text-sky-300',
              label: isTesting ? 'Running Live SafeNet Diagnostic...' : 'Telemetry Unavailable',
            };

  const openExternal = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex flex-col min-h-screen px-5 pt-4 pb-10 edgewatch-bg text-white">
      {/* Header */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Back to ACE Apps & Cloud Status"
          >
            <BackArrowIcon />
          </button>
          <div className="ml-2">
            <h1 className="text-xl font-bold tracking-tight">MobilePass (Thales / SafeNet)</h1>
            <div className="h-[1.5px] w-16 bg-gradient-to-r from-amber-400/90 to-transparent my-1" />
            <p className="text-xs text-slate-300/80">SafeNet Trusted Access &amp; Push OTP Diagnostics</p>
          </div>
        </div>
      </header>

      <main className="flex-grow space-y-4">
        {/* Overall Health Banner */}
        <section
          className={`relative overflow-hidden rounded-2xl edgewatch-card border ${overallStyles.border} p-4 pl-5`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 top-0 bottom-0 w-[4.5px] bg-gradient-to-b ${overallStyles.bar}`}
          />

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#071630]/90 border-[1.5px] border-sky-400/55 shadow-[0_0_14px_rgba(56,189,248,0.25)] shrink-0">
                <MobilePassIcon className="h-8 w-8" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-[0.16em] text-slate-300/80 font-semibold">
                  Thales SafeNet Trusted Access
                </div>
                <h2 className={`text-base font-bold leading-snug mt-0.5 ${overallStyles.text}`}>
                  {overallStyles.label}
                </h2>
                <div className="text-[11px] text-slate-400 font-mono mt-1 flex flex-wrap items-center gap-x-2">
                  <span>{apiLatencyMs !== null ? `API ${apiLatencyMs}ms` : isTesting ? 'Probing...' : 'API —'}</span>
                  <span>·</span>
                  <span>{lastChecked ? `Checked ${lastChecked}` : 'Initializing'}</span>
                </div>
              </div>
            </div>

            <button
              onClick={runLiveTest}
              disabled={isTesting}
              className="shrink-0 px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-xs font-bold tracking-wide transition-all active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              <LightningIcon className={`h-4 w-4 ${isTesting ? 'animate-pulse text-cyan-300' : 'text-sky-300'}`} />
              {isTesting ? 'Testing' : 'Retest'}
            </button>
          </div>

          {errorMessage && (
            <p className="mt-3 text-xs text-amber-300/90 bg-amber-500/10 border border-amber-400/25 rounded-lg px-3 py-2">
              {errorMessage}
            </p>
          )}
        </section>

        {/* Live Reachability Probes */}
        <section className="rounded-2xl edgewatch-card border border-sky-300/20 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-200">
              Live Endpoint Reachability Test
            </h3>
            <span className="text-[10px] font-mono text-cyan-300/90">US CLOUD</span>
          </div>

          <div className="space-y-2">
            {probes.map((probe) => (
              <div
                key={probe.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#061329]/80 border border-sky-300/15 px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                      probe.status === 'testing'
                        ? 'bg-sky-400 animate-pulse'
                        : probe.status === 'reachable'
                          ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                          : probe.status === 'degraded'
                            ? 'bg-amber-400'
                            : 'bg-rose-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{probe.label}</div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">
                      {probe.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`text-[11px] font-mono font-bold ${
                      probe.status === 'reachable'
                        ? 'text-emerald-300'
                        : probe.status === 'degraded'
                          ? 'text-amber-300'
                          : probe.status === 'unreachable'
                            ? 'text-rose-300'
                            : 'text-sky-300'
                    }`}
                  >
                    {probe.status === 'testing'
                      ? 'Testing...'
                      : probe.status === 'unreachable'
                        ? 'Blocked / Down'
                        : `${probe.latencyMs} ms`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Active Incidents / Maintenance Alert Box (only when present) */}
        {summary && (summary.incidents.length > 0 || summary.scheduled_maintenances.length > 0) && (
          <section className="rounded-2xl edgewatch-card border border-amber-400/35 p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              Active Incidents &amp; Maintenance
            </h3>
            {summary.incidents.map((inc) => (
              <button
                key={inc.id}
                onClick={() => openExternal(inc.shortlink || STATUS_BOARD_URL)}
                className="w-full text-left rounded-xl bg-rose-500/10 border border-rose-400/30 p-3 hover:border-rose-300/60 transition-colors cursor-pointer"
              >
                <div className="text-xs font-bold text-rose-200">{inc.name}</div>
                <div className="text-[11px] text-slate-300 mt-0.5 capitalize">
                  Status: {inc.status} · Impact: {inc.impact}
                </div>
              </button>
            ))}
            {summary.scheduled_maintenances.map((maint) => (
              <button
                key={maint.id}
                onClick={() => openExternal(maint.shortlink || STATUS_BOARD_URL)}
                className="w-full text-left rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 hover:border-amber-300/60 transition-colors cursor-pointer"
              >
                <div className="text-xs font-bold text-amber-200">{maint.name}</div>
                <div className="text-[11px] text-slate-300 mt-0.5 capitalize">
                  Status: {maint.status}
                </div>
              </button>
            ))}
          </section>
        )}

        {/* Service Zone Components Breakdown */}
        {groupedZones.length > 0 && (
          <section className="rounded-2xl edgewatch-card border border-sky-300/20 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-200">
                Service Components
              </h3>
              <div className="flex items-center gap-1 bg-[#051024] p-1 rounded-lg border border-sky-300/15">
                {(
                  [
                    { id: 'us', label: 'US Zone' },
                    { id: 'classic', label: 'Classic' },
                    { id: 'eu', label: 'EU' },
                    { id: 'all', label: 'All' },
                  ] as { id: ZoneFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setZoneFilter(tab.id)}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                      zoneFilter === tab.id
                        ? 'bg-sky-500/30 text-white border border-sky-400/50'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {visibleZones.map(({ group, items }) => (
                <div key={group.id} className="space-y-1.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-sky-200">{group.name}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getStatusBadgeClasses(group.status)}`}
                    >
                      {formatStatusLabel(group.status)}
                    </span>
                  </div>

                  <div className="divide-y divide-sky-300/10 rounded-xl bg-[#061329]/75 border border-sky-300/15 overflow-hidden">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 px-3 py-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`h-2 w-2 rounded-full shrink-0 ${getStatusDotClasses(item.status)}`} />
                          <span className="text-xs text-slate-100 truncate">
                            {item.name}
                            {item.name === 'Push Delivery' && (
                              <span className="text-slate-400 ml-1">(MobilePASS+ Push)</span>
                            )}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium text-slate-300 shrink-0">
                          {formatStatusLabel(item.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Official Status Links */}
        <section className="grid grid-cols-2 gap-3 pt-1">
          <button
            onClick={() => openExternal(STATUS_BOARD_URL)}
            className="edgewatch-card border border-sky-300/25 hover:border-sky-300/60 rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <div className="p-2 rounded-xl bg-[#071630]/85 border border-sky-400/45 text-cyan-300">
              <LightningIcon className="h-6 w-6" />
            </div>
            <span className="text-xs font-bold text-white leading-tight">Official SafeNet Status</span>
            <span className="text-[10px] text-slate-400 font-mono">status.safenetid.com</span>
          </button>

          <button
            onClick={() => openExternal(STATUS_HISTORY_URL)}
            className="edgewatch-card border border-sky-300/25 hover:border-sky-300/60 rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <div className="p-2 rounded-xl bg-[#071630]/85 border border-sky-400/45 text-sky-300">
              <TableListIcon className="h-6 w-6" />
            </div>
            <span className="text-xs font-bold text-white leading-tight">Incident History</span>
            <span className="text-[10px] text-slate-400 font-mono">Past Outages &amp; RCA</span>
          </button>

          <button
            onClick={() => openExternal(STATUSGATOR_URL)}
            className="col-span-2 edgewatch-card border border-sky-300/25 hover:border-sky-300/60 rounded-2xl px-4 py-3 flex items-center justify-between transition-all active:scale-[0.985] cursor-pointer"
          >
            <div className="text-left">
              <div className="text-xs font-bold text-white">StatusGator — SafeNet Trusted Access</div>
              <div className="text-[11px] text-slate-400">Independent outage reports &amp; early warning signals</div>
            </div>
            <span className="text-xs font-bold text-cyan-300 shrink-0 ml-3">Open →</span>
          </button>
        </section>
      </main>
    </div>
  );
};

export default MobilePassPage;
