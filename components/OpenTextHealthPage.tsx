import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { BackArrowIcon, OpenTextIcon, SearchEyeIcon, LightningIcon } from './icons';

interface OpenTextHealthPageProps {
  onBack: () => void;
}

type Status = 'healthy' | 'warning' | 'critical' | 'unreachable' | 'loading' | 'unknown';

interface OpenTextComponentItem {
  id: string;
  name: string;
  status: string;
}

interface OpenTextIncidentItem {
  id: string;
  name: string;
  status: string;
  impact: string;
  summary?: string;
}

interface OpenTextMaintenanceItem {
  id: string;
  name: string;
  status: string;
  scheduled_for?: string;
  scheduled_until?: string;
}

interface OpenTextStatusResponse {
  status: 'healthy' | 'warning' | 'critical';
  headline: string;
  detail: string;
  source: 'opentext-status-api';
  indicator: string;
  description: string;
  components: OpenTextComponentItem[];
  incidents: OpenTextIncidentItem[];
  scheduled_maintenances: OpenTextMaintenanceItem[];
  checkedAt: string;
}

const OPENTEXT_STATUS_API = '/api/opentext-status';
const OPENTEXT_DIRECT_SUMMARY_URL = 'https://status.opentext.com/api/v2/summary.json';
const OPENTEXT_STATUS_PAGE_URL = 'https://status.opentext.com/';

const isUsOpenTextName = (name: string): boolean =>
  /\bUS(?:A|\d+)?\b/i.test(name) || /\.us\./i.test(name) || /-US\d*\b/i.test(name);

const formatComponentStatus = (rawStatus: string): { label: string; dot: string; text: string } => {
  const s = (rawStatus || 'operational').trim().toLowerCase();
  if (s === 'major_outage') {
    return { label: 'major_outage', dot: 'bg-rose-500', text: 'text-rose-400' };
  }
  if (s === 'partial_outage') {
    return { label: 'partial_outage', dot: 'bg-amber-400', text: 'text-amber-300' };
  }
  if (s === 'degraded_performance') {
    return { label: 'degraded_performance', dot: 'bg-amber-400', text: 'text-amber-300' };
  }
  if (s === 'under_maintenance') {
    return { label: 'under_maintenance', dot: 'bg-purple-400', text: 'text-purple-300' };
  }
  return { label: s || 'operational', dot: 'bg-emerald-400', text: 'text-emerald-400' };
};

const formatScheduleDate = (iso: string | undefined): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const OpenTextHealthPage: React.FC<OpenTextHealthPageProps> = ({ onBack }) => {
  const [status, setStatus] = useState<Status>('loading');
  const [detailText, setDetailText] = useState<string>('');
  const [indicator, setIndicator] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [components, setComponents] = useState<OpenTextComponentItem[]>([]);
  const [incidents, setIncidents] = useState<OpenTextIncidentItem[]>([]);
  const [maintenances, setMaintenances] = useState<OpenTextMaintenanceItem[]>([]);
  const [filterText, setFilterText] = useState<string>('');
  const [checkedAt, setCheckedAt] = useState<string>('');

  const checkOpenTextStatus = useCallback(async () => {
    setStatus('loading');
    const localTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);

    try {
      // 1) Primary: Same-origin server endpoint querying https://status.opentext.com/api/v2/summary.json
      const res = await fetch(OPENTEXT_STATUS_API, { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as Partial<OpenTextStatusResponse>;
      if (data.status === 'healthy' || data.status === 'warning' || data.status === 'critical') {
        setStatus(data.status);
        setDetailText(data.detail || '');
        setIndicator(data.indicator || 'none');
        setDescription(data.description || '');
        setComponents(Array.isArray(data.components) ? data.components : []);
        setIncidents(Array.isArray(data.incidents) ? data.incidents : []);
        setMaintenances(
          Array.isArray(data.scheduled_maintenances) ? data.scheduled_maintenances : []
        );
        setCheckedAt(localTime);
        return;
      }

      throw new Error('Unexpected status payload');
    } catch {
      clearTimeout(timer);
      // 2) Fallback: Direct preflight-free fetch of https://status.opentext.com/api/v2/summary.json
      try {
        const directController = new AbortController();
        const directTimer = setTimeout(() => directController.abort(), 9000);
        const directRes = await fetch(OPENTEXT_DIRECT_SUMMARY_URL, {
          signal: directController.signal,
        });
        clearTimeout(directTimer);

        if (!directRes.ok) {
          throw new Error(`HTTP ${directRes.status}`);
        }

        const payload = (await directRes.json()) as {
          status?: { indicator?: string; description?: string };
          components?: Array<{ id?: string; name?: string; status?: string }>;
          incidents?: Array<{
            id?: string;
            name?: string;
            status?: string;
            impact?: string;
            components?: Array<{ id?: string; name?: string }>;
            incident_updates?: Array<{ body?: string }>;
          }>;
          scheduled_maintenances?: Array<{
            id?: string;
            name?: string;
            status?: string;
            scheduled_for?: string;
            scheduled_until?: string;
            components?: Array<{ id?: string; name?: string }>;
          }>;
        };

        const usComponents: OpenTextComponentItem[] = (payload.components || [])
          .filter((c) => c && typeof c.name === 'string' && isUsOpenTextName(c.name))
          .map((c) => ({
            id: c.id || '',
            name: c.name || '',
            status: (c.status || 'operational').toLowerCase(),
          }));

        const usIds = new Set(usComponents.map((c) => c.id).filter(Boolean));

        const usIncidents: OpenTextIncidentItem[] = (payload.incidents || [])
          .filter((inc) => {
            if (!inc) return false;
            const st = (inc.status || '').toLowerCase();
            if (st === 'resolved' || st === 'postmortem') return false;
            if (typeof inc.name === 'string' && isUsOpenTextName(inc.name)) return true;
            return (inc.components || []).some(
              (c) => (c?.id && usIds.has(c.id)) || (c?.name && isUsOpenTextName(c.name))
            );
          })
          .map((inc) => ({
            id: inc.id || '',
            name: inc.name || 'OpenText US Incident',
            status: inc.status || 'investigating',
            impact: inc.impact || 'minor',
            summary: inc.incident_updates?.[0]?.body || '',
          }));

        const usMaint: OpenTextMaintenanceItem[] = (payload.scheduled_maintenances || [])
          .filter((m) => {
            if (!m || (m.status || '').toLowerCase() === 'completed') return false;
            if (typeof m.name === 'string' && isUsOpenTextName(m.name)) return true;
            return (m.components || []).some(
              (c) => (c?.id && usIds.has(c.id)) || (c?.name && isUsOpenTextName(c.name))
            );
          })
          .map((m) => ({
            id: m.id || '',
            name: m.name || 'Scheduled Maintenance',
            status: m.status || 'scheduled',
            scheduled_for: m.scheduled_for || '',
            scheduled_until: m.scheduled_until || '',
          }));

        const hasMajor =
          usComponents.some((c) => c.status === 'major_outage') ||
          usIncidents.some((i) => ['critical', 'major'].includes(i.impact.toLowerCase()));
        const hasWarning =
          usComponents.some((c) => c.status !== 'operational') || usIncidents.length > 0;
        const computed: Status = hasMajor ? 'critical' : hasWarning ? 'warning' : 'healthy';

        const operationalCount = usComponents.filter((c) => c.status === 'operational').length;
        setStatus(computed);
        setDetailText(
          computed === 'healthy'
            ? `All ${operationalCount} US OpenText services are operational.`
            : `${usComponents.length - operationalCount} of ${usComponents.length} US OpenText services affected.`
        );
        setIndicator(payload.status?.indicator || 'none');
        setDescription(payload.status?.description || '');
        setComponents(usComponents);
        setIncidents(usIncidents);
        setMaintenances(usMaint);
        setCheckedAt(localTime);
      } catch {
        setStatus('unreachable');
        setDetailText('Unable to reach status.opentext.com/api/v2/summary.json right now.');
        setIndicator('');
        setDescription('');
        setComponents([]);
        setIncidents([]);
        setMaintenances([]);
        setCheckedAt(localTime);
      }
    }
  }, []);

  useEffect(() => {
    checkOpenTextStatus();
  }, [checkOpenTextStatus]);

  const filteredComponents = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return components;
    return components.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q)
    );
  }, [components, filterText]);

  // Exact button coloring scheme used on Adyen, Apple Services, GitHub, GooglePay & AWS
  const getStatusConfig = (s: Status) => {
    switch (s) {
      case 'healthy':
        return {
          color: 'bg-green-600 hover:bg-green-700 shadow-green-500/20',
          headline: 'OpenText US is Healthy',
          badge: 'Healthy',
        };
      case 'warning':
        return {
          color: 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/20',
          headline: 'OpenText US is Degraded',
          badge: 'Warning',
        };
      case 'critical':
      case 'unreachable':
        return {
          color: 'bg-red-600 hover:bg-red-700 shadow-red-500/20',
          headline: 'OpenText US is Not Healthy',
          badge: 'Service Down',
        };
      case 'loading':
        return {
          color: 'bg-slate-700 hover:bg-slate-800',
          headline: 'Checking OpenText US...',
          badge: 'Checking...',
        };
      default:
        return {
          color: 'bg-slate-600 hover:bg-slate-700',
          headline: 'OpenText US Status Unknown',
          badge: 'Unknown',
        };
    }
  };

  const currentConfig = getStatusConfig(status);
  const operationalCount = components.filter((c) => c.status === 'operational').length;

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
        <h1 className="text-xl font-bold ml-2">OpenText US Health</h1>
      </header>

      <main className="flex-grow flex flex-col gap-5">
        {/* General Health Icon & Status Card */}
        <button
          type="button"
          onClick={checkOpenTextStatus}
          className={`w-full min-h-[32vh] rounded-3xl shadow-2xl flex flex-col items-center justify-center p-7 text-center transition-all transform active:scale-[0.98] ring-1 ring-white/10 ${currentConfig.color} ${status === 'loading' ? 'animate-pulse' : ''}`}
        >
          <div className="bg-white/20 p-5 rounded-full mb-4">
            <OpenTextIcon className="h-14 w-14" />
          </div>
          <h2 className="text-2xl font-black text-white mb-1.5 tracking-tight leading-snug drop-shadow-md">
            {currentConfig.headline}
          </h2>
          <span className="text-sm font-bold text-white/90 uppercase tracking-widest">
            {currentConfig.badge}
          </span>
          {detailText && status !== 'loading' && (
            <p className="text-xs text-white/90 mt-2.5 max-w-xs leading-relaxed">
              {detailText}
            </p>
          )}
          <p className="text-sm font-medium text-white/75 mt-4 flex items-center gap-2">
            <LightningIcon className="h-4 w-4" />
            <span>Tap to Refresh{checkedAt ? ` • ${checkedAt}` : ''}</span>
          </p>
        </button>

        {/* Global API Status Summary (indicator & description from summary.json) */}
        {status !== 'loading' && (indicator || description) && (
          <section className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 shadow-lg">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              Global API Status Summary
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
                <div className="text-[10px] font-mono uppercase text-slate-400">indicator</div>
                <div className="font-mono font-bold text-white mt-0.5">{indicator || 'none'}</div>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
                <div className="text-[10px] font-mono uppercase text-slate-400">description</div>
                <div className="font-semibold text-white mt-0.5 leading-snug">
                  {description || 'All Systems Operational'}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Filtered US OpenText Components (id, name, status) */}
        {components.length > 0 && status !== 'loading' && (
          <section className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                US Services ({components.length})
              </h3>
              <span className="text-[11px] text-emerald-400 font-semibold">
                {operationalCount}/{components.length} operational
              </span>
            </div>

            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter US services by name, id, or status..."
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-sky-400 mb-3"
            />

            <div className="divide-y divide-slate-800/90 max-h-[42vh] overflow-y-auto pr-1">
              {filteredComponents.map((comp) => {
                const st = formatComponentStatus(comp.status);
                return (
                  <div
                    key={comp.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white leading-snug break-words">
                        {comp.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        id: {comp.id}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-bold shrink-0 mt-0.5 ${st.text}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                      <span>{st.label}</span>
                    </span>
                  </div>
                );
              })}
              {filteredComponents.length === 0 && (
                <p className="text-xs text-slate-400 py-3 text-center">
                  No US services match "{filterText}".
                </p>
              )}
            </div>
          </section>
        )}

        {/* US Incidents */}
        {status !== 'loading' && (
          <section className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                US Incidents ({incidents.length})
              </h3>
              <span className="text-[10px] font-mono text-slate-400">incidents</span>
            </div>
            {incidents.length === 0 ? (
              <p className="text-xs text-slate-400">No active incidents affecting US services.</p>
            ) : (
              <div className="space-y-2.5">
                {incidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="text-xs border-t border-slate-800 pt-2 first:border-t-0 first:pt-0"
                  >
                    <div className="font-semibold text-white">{inc.name}</div>
                    <div className="text-[10px] font-mono text-amber-300 mt-0.5">
                      id: {inc.id} • status: {inc.status} • impact: {inc.impact}
                    </div>
                    {inc.summary && (
                      <p className="text-slate-300 mt-1 leading-snug">{inc.summary}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* US Scheduled Maintenances */}
        {status !== 'loading' && (
          <section className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                US Scheduled Maintenances ({maintenances.length})
              </h3>
              <span className="text-[10px] font-mono text-slate-400">scheduled_maintenances</span>
            </div>
            {maintenances.length === 0 ? (
              <p className="text-xs text-slate-400">
                No scheduled maintenance windows for US services.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {maintenances.map((m) => (
                  <div
                    key={m.id}
                    className="text-xs border-t border-slate-800 pt-2 first:border-t-0 first:pt-0"
                  >
                    <div className="font-semibold text-white leading-snug">{m.name}</div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                      id: {m.id} • status: {m.status}
                      {m.scheduled_for ? ` • ${formatScheduleDate(m.scheduled_for)}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Details Button pointing directly to OpenText Status Page */}
        <a
          href={OPENTEXT_STATUS_PAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-slate-800 border border-slate-700 p-6 rounded-2xl flex items-center justify-between hover:bg-slate-750 hover:border-slate-500 transition-colors shadow-lg active:scale-[0.99]"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
              <SearchEyeIcon className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg text-white">OpenText Status Details</h3>
              <p className="text-xs text-slate-400 leading-tight">
                View full OpenText status board at status.opentext.com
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
      </main>
    </div>
  );
};

export default OpenTextHealthPage;
