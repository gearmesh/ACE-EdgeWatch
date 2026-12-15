import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BackArrowIcon,
  GuidewireIcon,
  LightningIcon,
  ComputerIcon,
  CarCrashIcon,
  TableListIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  RefreshIcon,
  ExternalLinkIcon,
} from './icons';

interface GuidewirePageProps {
  onBack: () => void;
}

interface TileData {
  id: string;
  title: string;
  message: string;
  url: string;
  icon: React.ReactNode;
}

interface StatuspageComponent {
  id: string;
  name: string;
  status: string;
  group: boolean;
  group_id: string | null;
  only_show_if_degraded?: boolean;
  components?: string[];
}

interface StatuspageSummary {
  page?: {
    updated_at?: string;
  };
  status?: {
    indicator?: string;
    description?: string;
  };
  components?: StatuspageComponent[];
}

interface DegradedServiceItem {
  name: string;
  statusLabel: string;
  affectedRegions: string[];
}

type HealthCheckModalState =
  | { phase: 'closed' }
  | { phase: 'loading' }
  | {
      phase: 'operational';
      totalServices: number;
      checkedAt: string;
    }
  | {
      phase: 'degraded';
      totalServices: number;
      degradedServices: DegradedServiceItem[];
      checkedAt: string;
    }
  | {
      phase: 'error';
      errorMessage: string;
    };

const GUIDEWIRE_STATUS_URL = 'https://status.guidewire.com/';
const GUIDEWIRE_SUMMARY_API = 'https://status.guidewire.com/api/v2/summary.json';
const GUIDEWIRE_SERVER_API = '/api/guidewire-status';

const STATUS_SEVERITY: Record<string, number> = {
  major_outage: 4,
  partial_outage: 3,
  degraded_performance: 2,
  under_maintenance: 1,
  operational: 0,
};

const formatStatusLabel = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'operational':
      return 'Operational';
    case 'degraded_performance':
      return 'Degraded Performance';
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

// Standard Info Modal for Maintenance / Incidents / Historical tiles
const MessageBox: React.FC<{
  isOpen: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ isOpen, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-600 rounded-xl shadow-2xl max-w-sm w-full p-6 text-center ring-1 ring-white/10">
        <p className="text-white text-lg mb-6 leading-relaxed font-medium">{message}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onCancel}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-lg shadow-teal-500/20"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

const GuidewirePage: React.FC<GuidewirePageProps> = ({ onBack }) => {
  const [popup, setPopup] = useState<{ isOpen: boolean; message: string; url: string }>({
    isOpen: false,
    message: '',
    url: '',
  });
  const [healthModal, setHealthModal] = useState<HealthCheckModalState>({ phase: 'closed' });
  const detailsLinkRef = useRef<HTMLAnchorElement>(null);

  const tiles: TileData[] = [
    {
      id: 'current',
      title: 'Current Health Status',
      message: 'Current Health is by services, be sure to scroll through the list',
      url: GUIDEWIRE_STATUS_URL,
      icon: <LightningIcon className="h-10 w-10 text-teal-400" />,
    },
    {
      id: 'maintenance',
      title: 'Scheduled Maintenance (Past & Future)',
      message:
        'The Scheduled Maintenance page lists all the previous maintenance. This may help identify a cross linked issue if Guidewire is having issues.',
      url: 'https://status.guidewire.com/?nav=maintenance',
      icon: <ComputerIcon className="h-10 w-10 text-indigo-400" />,
    },
    {
      id: 'incidents',
      title: 'Incidents',
      message: 'The Incidents page lists all Incidents known the last 15 days. Check if there is one today',
      url: 'https://status.guidewire.com/?nav=incidents',
      icon: <CarCrashIcon />,
    },
    {
      id: 'historical',
      title: 'Historical Status of Incidents',
      message: 'Historical Status is great way to see if any maintenance was done the day before',
      url: 'https://status.guidewire.com/history?page=1&nav=historical-status',
      icon: <TableListIcon className="h-10 w-10 text-slate-400" />,
    },
  ];

  const openGuidewireStatusDetails = useCallback(() => {
    setHealthModal({ phase: 'closed' });
    if (detailsLinkRef.current) {
      detailsLinkRef.current.click();
    } else {
      window.open(GUIDEWIRE_STATUS_URL, '_blank', 'noopener,noreferrer');
    }
  }, []);

  // When degraded, pressing any key immediately opens https://status.guidewire.com/
  useEffect(() => {
    if (healthModal.phase !== 'degraded') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
      event.preventDefault();
      openGuidewireStatusDetails();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [healthModal.phase, openGuidewireStatusDetails]);

  const inspectGuidewireHealth = useCallback(async () => {
    setHealthModal({ phase: 'loading' });
    const checkedAt = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const fetchWithTimeout = async (url: string, timeoutMs: number): Promise<Response> => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        return await fetch(url, { signal: controller.signal });
      } finally {
        clearTimeout(timer);
      }
    };

    const applyEvaluation = (totalServices: number, degradedServices: DegradedServiceItem[]) => {
      if (degradedServices.length === 0) {
        setHealthModal({
          phase: 'operational',
          totalServices,
          checkedAt,
        });
      } else {
        setHealthModal({
          phase: 'degraded',
          totalServices,
          degradedServices,
          checkedAt,
        });
      }
    };

    try {
      // 1) Primary: Same-origin server endpoint (zero CORS issues)
      try {
        const serverRes = await fetchWithTimeout(GUIDEWIRE_SERVER_API, 10000);
        if (serverRes.ok) {
          const payload = (await serverRes.json()) as {
            status?: 'operational' | 'degraded';
            totalServices?: number;
            degradedServices?: DegradedServiceItem[];
          };
          if (
            (payload.status === 'operational' || payload.status === 'degraded') &&
            typeof payload.totalServices === 'number' &&
            payload.totalServices > 0 &&
            Array.isArray(payload.degradedServices)
          ) {
            applyEvaluation(payload.totalServices, payload.degradedServices);
            return;
          }
        }
      } catch {
        // Fall through to direct browser strategies
      }

      // 2) Fallback: Preflight-free direct Statuspage JSON summary
      try {
        const res = await fetchWithTimeout(GUIDEWIRE_SUMMARY_API, 9000);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data: StatuspageSummary = await res.json();
        const allComponents = Array.isArray(data.components) ? data.components : [];
        if (allComponents.length === 0) {
          throw new Error('No service items returned from status.guidewire.com');
        }

        const topLevelServices = allComponents.filter((c) => !c.group_id);
        const servicesToInspect = topLevelServices.length > 0 ? topLevelServices : allComponents;

        const childrenByGroup = new Map<string, StatuspageComponent[]>();
        for (const comp of allComponents) {
          if (comp.group_id) {
            const list = childrenByGroup.get(comp.group_id) || [];
            list.push(comp);
            childrenByGroup.set(comp.group_id, list);
          }
        }

        const degradedServices: DegradedServiceItem[] = [];
        for (const service of servicesToInspect) {
          const children = childrenByGroup.get(service.id) || [];
          const nonOpChildren = children.filter(
            (child) => (child.status || '').toLowerCase() !== 'operational'
          );
          const ownStatus = (service.status || 'operational').toLowerCase();

          if (ownStatus !== 'operational' || nonOpChildren.length > 0) {
            let worstStatus = ownStatus;
            for (const child of nonOpChildren) {
              const childStatus = (child.status || '').toLowerCase();
              if ((STATUS_SEVERITY[childStatus] ?? 1) > (STATUS_SEVERITY[worstStatus] ?? 0)) {
                worstStatus = childStatus;
              }
            }
            degradedServices.push({
              name: service.name,
              statusLabel: formatStatusLabel(worstStatus),
              affectedRegions: nonOpChildren.map((c) => c.name),
            });
          }
        }

        applyEvaluation(servicesToInspect.length, degradedServices);
        return;
      } catch {
        // Fall through to HTML parsing fallback
      }

      // 3) Fallback: Fetch https://status.guidewire.com/ HTML directly and parse service rows
      const htmlRes = await fetchWithTimeout(GUIDEWIRE_STATUS_URL, 9000);
      if (!htmlRes.ok) {
        throw new Error(`HTTP ${htmlRes.status}`);
      }

      const html = await htmlRes.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const statusNodes = Array.from(doc.querySelectorAll('[data-component-status]'));

      if (statusNodes.length === 0) {
        throw new Error('No service rows found');
      }

      const degradedServices: DegradedServiceItem[] = [];
      for (const node of statusNodes) {
        const rawStatus = (node.getAttribute('data-component-status') || '').trim().toLowerCase();
        if (rawStatus && rawStatus !== 'operational') {
          const nameEl = node.querySelector('.name');
          const name = nameEl?.textContent?.trim() || 'Guidewire Cloud Service';
          degradedServices.push({
            name,
            statusLabel: formatStatusLabel(rawStatus),
            affectedRegions: [],
          });
        }
      }

      applyEvaluation(statusNodes.length, degradedServices);
    } catch {
      setHealthModal({
        phase: 'error',
        errorMessage:
          'Unable to reach https://status.guidewire.com/ right now to inspect service statuses.',
      });
    }
  }, []);

  const handleTileClick = (tile: TileData) => {
    if (tile.id === 'current') {
      inspectGuidewireHealth();
      return;
    }
    setPopup({
      isOpen: true,
      message: tile.message,
      url: tile.url,
    });
  };

  const handleConfirm = () => {
    const urlToOpen = popup.url;
    setPopup((prev) => ({ ...prev, isOpen: false }));
    window.open(urlToOpen, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex flex-col min-h-screen p-4 text-white relative">
      {/* Hidden native anchor for reliable keyboard-triggered navigation */}
      <a
        ref={detailsLinkRef}
        href={GUIDEWIRE_STATUS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      >
        Guidewire Status
      </a>

      <MessageBox
        isOpen={popup.isOpen}
        message={popup.message}
        onConfirm={handleConfirm}
        onCancel={() => setPopup((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Current Health Status Live Inspection Modal */}
      {healthModal.phase !== 'closed' && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[70] p-4 backdrop-blur-sm"
          onClick={healthModal.phase === 'degraded' ? openGuidewireStatusDetails : undefined}
        >
          <div
            className="relative bg-slate-900 border border-sky-400/30 rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center ring-1 ring-white/10"
            onClick={(e) => {
              if (healthModal.phase !== 'degraded') {
                e.stopPropagation();
              }
            }}
          >
            {healthModal.phase !== 'loading' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setHealthModal({ phase: 'closed' });
                }}
                aria-label="Close"
                className="absolute top-3 right-3 text-slate-400 hover:text-white text-sm font-bold p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            )}

            {healthModal.phase === 'loading' && (
              <div className="py-4 flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-teal-500/15 border border-teal-400/40 flex items-center justify-center mb-4">
                  <RefreshIcon className="h-6 w-6 text-teal-400 animate-spin" />
                </div>
                <h2 className="text-base font-bold text-white mb-1.5">
                  Checking Guidewire Cloud Services
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Inspecting Current Status by Services at{' '}
                  <span className="font-mono text-teal-300">status.guidewire.com</span>…
                </p>
              </div>
            )}

            {healthModal.phase === 'operational' && (
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                  <ShieldCheckIcon className="h-8 w-8 text-emerald-400" />
                </div>
                <h2 className="text-lg font-bold text-emerald-300 leading-snug mb-2">
                  All Guidewire clouds services are Operational
                </h2>
                <p className="text-xs text-slate-400 font-mono mb-5">
                  {healthModal.totalServices} / {healthModal.totalServices} services Operational •{' '}
                  {healthModal.checkedAt}
                </p>
                <div className="flex gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={() => setHealthModal({ phase: 'closed' })}
                    className="flex-1 bg-teal-500 hover:bg-teal-600 text-white font-bold py-2.5 px-4 rounded-xl transition-colors shadow-lg shadow-teal-500/20"
                  >
                    OK
                  </button>
                  <a
                    href={GUIDEWIRE_STATUS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setHealthModal({ phase: 'closed' })}
                    className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs py-2.5 px-3.5 rounded-xl transition-colors"
                  >
                    <span>Status Page</span>
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}

            {healthModal.phase === 'degraded' && (
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-amber-500/15 border border-amber-400/40 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(245,158,11,0.25)]">
                  <AlertTriangleIcon className="h-8 w-8 text-amber-400" />
                </div>
                <h2 className="text-lg font-bold text-amber-300 leading-snug mb-2">
                  Some Guidewire clouds services are degraded
                </h2>
                <p className="text-xs text-slate-400 font-mono mb-3">
                  {healthModal.degradedServices.length} of {healthModal.totalServices} services not
                  Operational • {healthModal.checkedAt}
                </p>

                {/* Compact list of affected services */}
                <div className="w-full max-h-36 overflow-y-auto bg-slate-950/80 border border-amber-500/25 rounded-xl p-2.5 mb-4 text-left space-y-1.5">
                  {healthModal.degradedServices.map((svc) => (
                    <div
                      key={svc.name}
                      className="flex items-start justify-between gap-2 text-[11px] border-b border-slate-800/80 last:border-b-0 pb-1.5 last:pb-0"
                    >
                      <span className="font-semibold text-slate-200 leading-tight">{svc.name}</span>
                      <span className="shrink-0 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono text-[10px]">
                        {svc.statusLabel}
                      </span>
                    </div>
                  ))}
                </div>

                <a
                  href={GUIDEWIRE_STATUS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setHealthModal({ phase: 'closed' });
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm py-3 px-4 rounded-xl transition-colors shadow-lg shadow-amber-500/25"
                >
                  <span>Press any key to see details</span>
                  <ExternalLinkIcon className="h-4 w-4 text-slate-950" />
                </a>
                <p className="text-[11px] text-slate-400 mt-2">
                  Press any key or tap above to open{' '}
                  <span className="font-mono text-slate-300">status.guidewire.com</span>
                </p>
              </div>
            )}

            {healthModal.phase === 'error' && (
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-rose-500/15 border border-rose-400/40 flex items-center justify-center mb-4">
                  <AlertTriangleIcon className="h-8 w-8 text-rose-400" />
                </div>
                <h2 className="text-base font-bold text-white mb-2">
                  Unable to Verify Guidewire Status
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed mb-5">
                  {healthModal.errorMessage}
                </p>
                <div className="flex gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={inspectGuidewireHealth}
                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs py-2.5 px-3 rounded-xl transition-colors"
                  >
                    Retry
                  </button>
                  <a
                    href={GUIDEWIRE_STATUS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setHealthModal({ phase: 'closed' })}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition-colors"
                  >
                    <span>Open Status Page</span>
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <header className="flex items-center mb-8">
        <button onClick={onBack} className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors">
          <BackArrowIcon />
        </button>
        <h1 className="text-xl font-bold ml-2 tracking-wide">Guidewire Health Check</h1>
      </header>

      <main className="flex-grow flex flex-col items-center">
        <div className="mt-2 mb-10">
          <GuidewireIcon className="w-24 h-24" />
        </div>

        <div className="grid grid-cols-2 gap-4 w-full px-4">
          {tiles.map((tile) => (
            <button
              key={tile.id}
              onClick={() => handleTileClick(tile)}
              className="bg-slate-800 border border-slate-700 rounded-xl p-6 flex flex-col items-center justify-center aspect-square space-y-3 shadow-lg hover:border-teal-500/50 hover:bg-slate-750 transition-all active:scale-[0.97]"
            >
              {tile.icon}
              <span className="text-slate-200 text-xs font-bold uppercase tracking-wider leading-tight">
                {tile.title}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-12 text-center text-slate-400 text-sm max-w-xs px-4">
          <p className="opacity-75 italic">
            Monitoring Guidewire Cloud services and InsuranceSuite availability in real-time.
          </p>
        </div>
      </main>
    </div>
  );
};

export default GuidewirePage;
