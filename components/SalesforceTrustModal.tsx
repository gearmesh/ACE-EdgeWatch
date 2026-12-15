import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ShieldCheckIcon,
  AlertTriangleIcon,
  RefreshIcon,
  ExternalLinkIcon,
} from './icons';

export type TrustProductId = 'salesforce' | 'tableau' | 'mulesoft';

interface SalesforceAffectedInstance {
  key: string;
  environment: string;
  status: string;
}

interface SalesforceStatusData {
  productName: string;
  region: string;
  totalCount: number;
  counts: {
    available: number;
    serviceDisruption: number;
    degradation: number;
    maintenance: number;
  };
  items: {
    available: string[];
    serviceDisruption: SalesforceAffectedInstance[];
    degradation: SalesforceAffectedInstance[];
    maintenance: SalesforceAffectedInstance[];
  };
  checkedAt: string;
}

export interface TrustProductTarget {
  id: TrustProductId;
  displayName: string;
  shortPathLabel: string;
  detailsUrl: string;
  serverApi: string;
  productApi: string;
  showCurrentIssuesButton: boolean;
}

type SalesforceModalState =
  | { phase: 'closed' }
  | { phase: 'loading'; target: TrustProductTarget }
  | { phase: 'ready'; target: TrustProductTarget; data: SalesforceStatusData }
  | { phase: 'error'; target: TrustProductTarget; errorMessage: string };

const SALESFORCE_CURRENT_ISSUES_URL = 'https://status.salesforce.com/current';
const SALESFORCE_PREVIEW_API = 'https://api.status.salesforce.com/v1/instances/status/preview';

export const TRUST_TARGETS: Record<TrustProductId, TrustProductTarget> = {
  salesforce: {
    id: 'salesforce',
    displayName: 'Salesforce Services',
    shortPathLabel: 'Salesforce_Services',
    detailsUrl: 'https://status.salesforce.com/products/Salesforce_Services',
    serverApi: '/api/salesforce-status',
    productApi: 'https://api.status.salesforce.com/v1/products/Salesforce_Services',
    showCurrentIssuesButton: true,
  },
  tableau: {
    id: 'tableau',
    displayName: 'Tableau',
    shortPathLabel: 'Tableau',
    detailsUrl: 'https://status.salesforce.com/products/Tableau',
    serverApi: '/api/tableau-status',
    productApi: 'https://api.status.salesforce.com/v1/products/Tableau',
    showCurrentIssuesButton: false,
  },
  mulesoft: {
    id: 'mulesoft',
    displayName: 'MuleSoft',
    shortPathLabel: 'Mulesoft',
    detailsUrl: 'https://status.salesforce.com/products/Mulesoft',
    serverApi: '/api/mulesoft-status',
    productApi: 'https://api.status.salesforce.com/v1/products/Mulesoft',
    showCurrentIssuesButton: false,
  },
};

const classifySalesforceStatus = (
  rawStatus: string
): 'available' | 'serviceDisruption' | 'degradation' | 'maintenance' => {
  const s = (rawStatus || 'OK').trim().toUpperCase();
  if (s === 'OK' || s === 'AVAILABLE') return 'available';
  if (s.includes('MAJOR_INCIDENT') || s.includes('DISRUPTION')) return 'serviceDisruption';
  if (s.includes('MINOR_INCIDENT') || s.includes('DEGRADATION')) return 'degradation';
  if (s.includes('MAINTENANCE')) return 'maintenance';
  return 'available';
};

const formatSalesforceDetailStatus = (rawStatus: string): string => {
  switch ((rawStatus || '').trim().toUpperCase()) {
    case 'MAJOR_INCIDENT_CORE':
      return 'Service Disruption';
    case 'MAJOR_INCIDENT_NONCORE':
      return 'Service Disruption (Non-Core)';
    case 'MINOR_INCIDENT_CORE':
      return 'Degradation';
    case 'MINOR_INCIDENT_NONCORE':
      return 'Degradation (Non-Core)';
    case 'MAINTENANCE_CORE':
      return 'Maintenance';
    case 'MAINTENANCE_NONCORE':
      return 'Maintenance (Non-Core)';
    default:
      return 'Available';
  }
};

interface SalesforceTrustModalProps {
  targetId: TrustProductId | null;
  onClose: () => void;
}

const SalesforceTrustModal: React.FC<SalesforceTrustModalProps> = ({ targetId, onClose }) => {
  const [sfModal, setSfModal] = useState<SalesforceModalState>({ phase: 'closed' });
  const [showAvailableList, setShowAvailableList] = useState(false);
  const sfDetailsLinkRef = useRef<HTMLAnchorElement>(null);

  const handleClose = useCallback(() => {
    setSfModal({ phase: 'closed' });
    onClose();
  }, [onClose]);

  const inspectTrustProductAmericas = useCallback(async (target: TrustProductTarget) => {
    // Blur focused input so subsequent key presses trigger "Press any key to see details"
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setShowAvailableList(false);
    setSfModal({ phase: 'loading', target });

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

    try {
      // 1) Primary: Same-origin server endpoint (zero CORS issues)
      try {
        const serverRes = await fetchWithTimeout(target.serverApi, 12000);
        if (serverRes.ok) {
          const payload = (await serverRes.json()) as Partial<SalesforceStatusData>;
          if (
            payload.counts &&
            payload.items &&
            typeof payload.totalCount === 'number' &&
            payload.totalCount > 0
          ) {
            setShowAvailableList(payload.items.available.length <= 60);
            setSfModal({
              phase: 'ready',
              target,
              data: {
                productName: payload.productName || target.displayName,
                region: payload.region || 'Americas',
                totalCount: payload.totalCount,
                counts: payload.counts,
                items: payload.items,
                checkedAt,
              },
            });
            return;
          }
        }
      } catch {
        // Fall through to direct browser fetch
      }

      // 2) Fallback: Direct preflight-free Salesforce Trust API fetch
      const [productRes, previewRes] = await Promise.all([
        fetchWithTimeout(target.productApi, 10000),
        fetchWithTimeout(SALESFORCE_PREVIEW_API, 10000).catch(() => null),
      ]);

      if (!productRes.ok) {
        throw new Error(`HTTP ${productRes.status}`);
      }

      const productJson = (await productRes.json()) as {
        name?: string;
        Instances?: Array<{
          key: string;
          location?: string;
          environment?: string;
          status?: string;
          isActive?: boolean;
        }>;
      };

      const rawInstances = Array.isArray(productJson.Instances) ? productJson.Instances : [];
      const liveStatusByKey = new Map<string, string>();
      if (previewRes && previewRes.ok) {
        try {
          const previewList = (await previewRes.json()) as Array<{ key?: string; status?: string }>;
          if (Array.isArray(previewList)) {
            for (const item of previewList) {
              if (item && typeof item.key === 'string' && typeof item.status === 'string') {
                liveStatusByKey.set(item.key, item.status);
              }
            }
          }
        } catch {
          // Ignore preview parse failure and use product statuses
        }
      }

      const americasInstances = rawInstances.filter((inst) => {
        if (!inst || inst.isActive === false || !inst.key) return false;
        const loc = (inst.location || '').trim().toUpperCase();
        return loc === 'NA' || loc === 'AMERICAS';
      });

      if (americasInstances.length === 0) {
        throw new Error('No active Americas instances returned');
      }

      const available: string[] = [];
      const serviceDisruption: SalesforceAffectedInstance[] = [];
      const degradation: SalesforceAffectedInstance[] = [];
      const maintenance: SalesforceAffectedInstance[] = [];

      for (const inst of americasInstances) {
        const liveRawStatus = liveStatusByKey.get(inst.key) || inst.status || 'OK';
        const bucket = classifySalesforceStatus(liveRawStatus);
        const env = (inst.environment || 'production').toLowerCase();

        if (bucket === 'available') {
          available.push(inst.key);
        } else if (bucket === 'serviceDisruption') {
          serviceDisruption.push({
            key: inst.key,
            environment: env,
            status: formatSalesforceDetailStatus(liveRawStatus),
          });
        } else if (bucket === 'degradation') {
          degradation.push({
            key: inst.key,
            environment: env,
            status: formatSalesforceDetailStatus(liveRawStatus),
          });
        } else {
          maintenance.push({
            key: inst.key,
            environment: env,
            status: formatSalesforceDetailStatus(liveRawStatus),
          });
        }
      }

      const naturalSort = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });
      available.sort(naturalSort);
      serviceDisruption.sort((a, b) => naturalSort(a.key, b.key));
      degradation.sort((a, b) => naturalSort(a.key, b.key));
      maintenance.sort((a, b) => naturalSort(a.key, b.key));

      setShowAvailableList(available.length <= 60);
      setSfModal({
        phase: 'ready',
        target,
        data: {
          productName: productJson.name || target.displayName,
          region: 'Americas',
          totalCount: americasInstances.length,
          counts: {
            available: available.length,
            serviceDisruption: serviceDisruption.length,
            degradation: degradation.length,
            maintenance: maintenance.length,
          },
          items: {
            available,
            serviceDisruption,
            degradation,
            maintenance,
          },
          checkedAt,
        },
      });
    } catch {
      setSfModal({
        phase: 'error',
        target,
        errorMessage: `Unable to reach status.salesforce.com right now to inspect ${target.displayName} (Americas).`,
      });
    }
  }, []);

  useEffect(() => {
    if (!targetId) {
      setSfModal({ phase: 'closed' });
      return;
    }
    inspectTrustProductAmericas(TRUST_TARGETS[targetId]);
  }, [targetId, inspectTrustProductAmericas]);

  const openTrustProductDetails = useCallback(() => {
    const detailsUrl =
      sfModal.phase !== 'closed' ? sfModal.target.detailsUrl : TRUST_TARGETS.salesforce.detailsUrl;
    handleClose();
    if (sfDetailsLinkRef.current) {
      sfDetailsLinkRef.current.href = detailsUrl;
      sfDetailsLinkRef.current.click();
    } else {
      window.open(detailsUrl, '_blank', 'noopener,noreferrer');
    }
  }, [sfModal, handleClose]);

  useEffect(() => {
    if (sfModal.phase !== 'ready') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
      event.preventDefault();
      openTrustProductDetails();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sfModal.phase, openTrustProductDetails]);

  const activeTrustTarget = sfModal.phase === 'closed' ? null : sfModal.target;

  return (
    <>
      <a
        ref={sfDetailsLinkRef}
        href={activeTrustTarget?.detailsUrl || TRUST_TARGETS.salesforce.detailsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      >
        {activeTrustTarget?.displayName || 'Salesforce Services'} Status
      </a>

      {sfModal.phase !== 'closed' && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70] p-4"
          onClick={() => {
            if (sfModal.phase !== 'loading') {
              handleClose();
            }
          }}
        >
          <div
            className="relative bg-slate-900 border border-sky-400/30 rounded-2xl shadow-2xl max-w-sm w-full p-5 text-left ring-1 ring-white/10 max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {sfModal.phase !== 'loading' && (
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="absolute top-3 right-3 text-slate-400 hover:text-white text-sm font-bold p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            )}

            {sfModal.phase === 'loading' && (
              <div className="py-6 flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-sky-500/15 border border-sky-400/40 flex items-center justify-center mb-4">
                  <RefreshIcon className="h-6 w-6 text-sky-400 animate-spin" />
                </div>
                <h2 className="text-base font-bold text-white mb-1.5">
                  Checking {sfModal.target.displayName}
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Filtering <span className="text-slate-200 font-semibold">Americas</span> at{' '}
                  <span className="font-mono text-sky-300">status.salesforce.com</span>…
                </p>
              </div>
            )}

            {sfModal.phase === 'ready' && (() => {
              const { counts, items, totalCount, checkedAt } = sfModal.data;
              const target = sfModal.target;
              const hasDisruption = counts.serviceDisruption > 0;
              const hasDegradation = counts.degradation > 0;
              const hasMaintenance = counts.maintenance > 0;
              const allAvailable = !hasDisruption && !hasDegradation && !hasMaintenance;

              return (
                <div className="flex flex-col min-h-0">
                  <div className="flex items-center gap-3 pr-7 mb-3">
                    <div
                      className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center border ${
                        allAvailable
                          ? 'bg-emerald-500/15 border-emerald-400/40'
                          : hasDisruption
                          ? 'bg-rose-500/15 border-rose-400/40'
                          : 'bg-amber-500/15 border-amber-400/40'
                      }`}
                    >
                      {allAvailable ? (
                        <ShieldCheckIcon className="h-6 w-6 text-emerald-400" />
                      ) : (
                        <AlertTriangleIcon
                          className={`h-6 w-6 ${hasDisruption ? 'text-rose-400' : 'text-amber-400'}`}
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-white leading-tight">
                        {sfModal.data.productName}
                      </h2>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        Region: Americas • {totalCount} items • {checkedAt}
                      </p>
                    </div>
                  </div>

                  {/* Status Breakdown */}
                  <div className="overflow-y-auto pr-0.5 space-y-2.5 max-h-[46vh] mb-4">
                    {/* 1. Available */}
                    <div className="bg-slate-950/80 border border-emerald-500/30 rounded-xl p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                          <span className="text-xs font-bold text-emerald-300">Available</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black font-mono text-white">
                            {counts.available}
                          </span>
                          {items.available.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setShowAvailableList((prev) => !prev)}
                              className="text-[10px] font-semibold text-sky-300 hover:text-sky-200 underline"
                            >
                              {showAvailableList ? 'Hide list' : 'List all'}
                            </button>
                          )}
                        </div>
                      </div>
                      {showAvailableList && items.available.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-800 max-h-32 overflow-y-auto flex flex-wrap gap-1">
                          {items.available.map((key) => (
                            <span
                              key={key}
                              className="px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 font-mono text-[10px]"
                            >
                              {key}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 2. Service Disruption */}
                    <div className="bg-slate-950/80 border border-rose-500/30 rounded-xl p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                          <span className="text-xs font-bold text-rose-300">Service Disruption</span>
                        </div>
                        <span
                          className={`text-sm font-black font-mono ${
                            counts.serviceDisruption > 0 ? 'text-rose-300' : 'text-slate-400'
                          }`}
                        >
                          {counts.serviceDisruption}
                        </span>
                      </div>
                      {items.serviceDisruption.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-800 space-y-1">
                          {items.serviceDisruption.map((inst) => (
                            <div
                              key={inst.key}
                              className="flex items-center justify-between gap-2 text-[11px]"
                            >
                              <span className="font-mono font-semibold text-white">
                                {inst.key}{' '}
                                <span className="text-[10px] text-slate-400 font-sans">
                                  ({inst.environment})
                                </span>
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 font-mono text-[10px] shrink-0">
                                {inst.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 3. Degradation */}
                    <div className="bg-slate-950/80 border border-amber-500/30 rounded-xl p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                          <span className="text-xs font-bold text-amber-300">Degradation</span>
                        </div>
                        <span
                          className={`text-sm font-black font-mono ${
                            counts.degradation > 0 ? 'text-amber-300' : 'text-slate-400'
                          }`}
                        >
                          {counts.degradation}
                        </span>
                      </div>
                      {items.degradation.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-800 space-y-1 max-h-32 overflow-y-auto">
                          {items.degradation.map((inst) => (
                            <div
                              key={inst.key}
                              className="flex items-center justify-between gap-2 text-[11px]"
                            >
                              <span className="font-mono font-semibold text-white">
                                {inst.key}{' '}
                                <span className="text-[10px] text-slate-400 font-sans">
                                  ({inst.environment})
                                </span>
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono text-[10px] shrink-0">
                                {inst.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 4. Maintenance */}
                    <div className="bg-slate-950/80 border border-purple-500/30 rounded-xl p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-purple-400 shrink-0" />
                          <span className="text-xs font-bold text-purple-300">Maintenance</span>
                        </div>
                        <span
                          className={`text-sm font-black font-mono ${
                            counts.maintenance > 0 ? 'text-purple-300' : 'text-slate-400'
                          }`}
                        >
                          {counts.maintenance}
                        </span>
                      </div>
                      {items.maintenance.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-800 space-y-1 max-h-32 overflow-y-auto">
                          {items.maintenance.map((inst) => (
                            <div
                              key={inst.key}
                              className="flex items-center justify-between gap-2 text-[11px]"
                            >
                              <span className="font-mono font-semibold text-white">
                                {inst.key}{' '}
                                <span className="text-[10px] text-slate-400 font-sans">
                                  ({inst.environment})
                                </span>
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 font-mono text-[10px] shrink-0">
                                {inst.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Primary Action: Press any key to see details */}
                  <div className="space-y-2">
                    <a
                      href={target.detailsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleClose}
                      className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs py-3 px-4 rounded-xl transition-colors shadow-lg shadow-sky-500/25"
                    >
                      <span>Press any key to see details</span>
                      <ExternalLinkIcon className="h-3.5 w-3.5 text-slate-950" />
                    </a>

                    {target.showCurrentIssuesButton && (
                      <a
                        href={SALESFORCE_CURRENT_ISSUES_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleClose}
                        className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-semibold text-xs py-2.5 px-4 rounded-xl transition-colors"
                      >
                        <span>Current Issues List</span>
                        <ExternalLinkIcon className="h-3.5 w-3.5 text-sky-300" />
                      </a>
                    )}

                    <p className="text-[10px] text-slate-400 text-center pt-0.5">
                      Press any key to open{' '}
                      <span className="font-mono text-slate-300">{target.shortPathLabel}</span>
                    </p>
                  </div>
                </div>
              );
            })()}

            {sfModal.phase === 'error' && (
              <div className="flex flex-col items-center text-center py-2">
                <div className="w-12 h-12 rounded-full bg-rose-500/15 border border-rose-400/40 flex items-center justify-center mb-3">
                  <AlertTriangleIcon className="h-7 w-7 text-rose-400" />
                </div>
                <h2 className="text-base font-bold text-white mb-2">
                  Unable to Verify {sfModal.target.displayName} Status
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  {sfModal.errorMessage}
                </p>
                <div className="space-y-2 w-full">
                  <button
                    type="button"
                    onClick={() => inspectTrustProductAmericas(sfModal.target)}
                    className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs py-2.5 px-4 rounded-xl transition-colors"
                  >
                    Retry
                  </button>
                  <a
                    href={sfModal.target.detailsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleClose}
                    className="w-full flex items-center justify-center gap-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-xl transition-colors"
                  >
                    <span>Open {sfModal.target.displayName}</span>
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                  </a>
                  {sfModal.target.showCurrentIssuesButton && (
                    <a
                      href={SALESFORCE_CURRENT_ISSUES_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleClose}
                      className="w-full flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-semibold text-xs py-2.5 px-4 rounded-xl transition-colors"
                    >
                      <span>Current Issues List</span>
                      <ExternalLinkIcon className="h-3.5 w-3.5 text-sky-300" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default SalesforceTrustModal;
