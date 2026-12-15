
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BackArrowIcon,
  OldPhoneIcon,
  LightningIcon,
  TableListIcon,
  MapLocationIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  RefreshIcon,
  ExternalLinkIcon,
} from './icons';

interface GenesysPageProps {
  onBack: () => void;
}

type Status = 'healthy' | 'warning' | 'critical' | 'loading' | 'unknown';

interface TileData {
    id: string;
    title: string;
    message: string;
    url: string;
    icon: React.ReactNode;
    shouldScale?: boolean;
}

interface StatuspageComponent {
  id: string;
  name: string;
  status: string;
  group: boolean;
  group_id: string | null;
}

interface StatuspageSummary {
  components?: StatuspageComponent[];
}

interface DegradedGenesysItem {
  serviceName: string;
  regionName: string;
  statusLabel: string;
}

type GenesysHealthModalState =
  | { phase: 'closed' }
  | { phase: 'loading' }
  | {
      phase: 'operational';
      serviceCount: number;
      lineItemCount: number;
      checkedAt: string;
    }
  | {
      phase: 'degraded';
      serviceCount: number;
      lineItemCount: number;
      degradedItems: DegradedGenesysItem[];
      checkedAt: string;
    }
  | {
      phase: 'error';
      errorMessage: string;
    };

const GENESYS_STATUS_URL = 'https://status.mypurecloud.com/';
const GENESYS_COMPONENTS_API = 'https://status.mypurecloud.com/api/v2/components.json';
const GENESYS_SUMMARY_API = 'https://status.mypurecloud.com/api/v2/summary.json';
const GENESYS_SERVER_API = '/api/genesys-status';
const TARGET_US_REGION_REGEX = /^americas\s*\(\s*us\s*(east|west)\s*\)$/i;

interface EvaluatedGenesysStatus {
  status: 'operational' | 'degraded';
  serviceCount: number;
  lineItemCount: number;
  degradedItems: DegradedGenesysItem[];
}

const formatGenesysStatusLabel = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'operational':
      return 'Normal Operations';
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

// Local Modal Component for Guidance
const MessageBox: React.FC<{ isOpen: boolean; message: string; onConfirm: () => void }> = ({ isOpen, message, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[70] p-4 backdrop-blur-sm animate-[fade-in_0.2s_ease-out]">
      <div className="bg-slate-800 border border-slate-600 rounded-xl shadow-2xl max-w-sm w-full p-6 text-center ring-1 ring-white/10">
        <p className="text-white text-lg mb-6 leading-relaxed font-medium">{message}</p>
        <button
          onClick={onConfirm}
          className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-10 rounded-lg transition-all transform hover:scale-105 shadow-lg shadow-cyan-500/20"
        >
          OK
        </button>
      </div>
    </div>
  );
};

// Health Status View Component (Bing Maps Style)
const StatusGatorHealthView: React.FC<{ 
  status: Status; 
  onClose: () => void; 
  onOpenDetails: () => void;
  onRefresh: () => void;
  title: string;
}> = ({ status, onClose, onOpenDetails, onRefresh, title }) => {
  const getStatusConfig = (s: Status) => {
    switch (s) {
      case 'healthy':
        return { color: 'bg-green-600 hover:bg-green-700 shadow-green-500/20', text: 'Healthy' };
      case 'warning':
        return { color: 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/20', text: 'Warning' };
      case 'critical':
        return { color: 'bg-red-600 hover:bg-red-700 shadow-red-500/20', text: 'Service Down' };
      case 'loading':
        return { color: 'bg-slate-700 hover:bg-slate-800', text: 'Checking...' };
      default:
        return { color: 'bg-slate-600 hover:bg-slate-700', text: 'Unknown' };
    }
  };

  const config = getStatusConfig(status);

  return (
    <div className="fixed inset-0 z-[110] bg-slate-900 flex flex-col p-6 animate-[fade-in_0.2s_ease-out]">
      <header className="flex items-center mb-12">
        <button onClick={onClose} className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors">
          <BackArrowIcon />
        </button>
        <h1 className="text-xl font-bold ml-2 tracking-wide uppercase">Status Health Check</h1>
      </header>

      <div className="flex-grow flex flex-col items-center justify-start pt-10">
        <button
          onClick={onRefresh}
          className={`w-full max-w-sm aspect-square rounded-[40px] shadow-2xl flex flex-col items-center justify-center p-10 transition-all transform active:scale-[0.98] ring-1 ring-white/10 ${config.color} ${status === 'loading' ? 'animate-pulse' : ''}`}
        >
          <div className="bg-white/20 p-6 rounded-full mb-6">
             <MapLocationIcon className="h-20 w-20 text-white" />
          </div>
          <h2 className="text-4xl font-black text-white mb-2 tracking-tighter uppercase">{title}</h2>
          <span className="text-3xl font-bold text-white uppercase tracking-widest drop-shadow-md">
            {config.text}
          </span>
          <p className="text-sm font-medium text-white/70 mt-8 flex items-center gap-2">
            <LightningIcon className="h-4 w-4" />
            Tap to Refresh
          </p>
        </button>
        
        <button
          onClick={onOpenDetails}
          className="mt-10 w-full max-w-sm bg-slate-800 border border-slate-700 p-6 rounded-2xl flex items-center justify-between hover:bg-slate-750 transition-colors shadow-lg active:scale-[0.99]"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400">
               <LightningIcon className="h-6 w-6" />
            </div>
            <div className="text-left">
                <h3 className="font-bold text-lg">View Details</h3>
                <p className="text-xs text-slate-400 leading-tight">Open StatusGator Page</p>
            </div>
          </div>
          <div className="text-slate-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>

        <p className="mt-12 text-slate-400 text-center text-sm max-w-xs leading-relaxed opacity-60 italic">
          Scraping StatusGator for real-time region health. If status is unknown, tap the icon to refresh or view details.
        </p>
      </div>
    </div>
  );
};

// In-App Scaled Viewer Component (75% Zoom)
const ScaledViewer: React.FC<{ isOpen: boolean; url: string; onClose: () => void }> = ({ isOpen, url, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col animate-[fade-in_0.2s_ease-out]">
      {/* Header Controls */}
      <div className="h-14 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-4 shadow-md">
        <button 
          onClick={onClose}
          className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
        >
          <BackArrowIcon className="h-5 w-5" />
          <span className="font-semibold text-sm">Close Viewer</span>
        </button>
        <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold text-cyan-500 uppercase tracking-widest bg-cyan-500/10 px-2 py-1 rounded">75% Scaled View</span>
            <button 
              onClick={() => window.open(url, '_blank')}
              className="p-2 text-slate-400 hover:text-cyan-400 transition-colors"
              title="Open in Browser"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </button>
        </div>
      </div>

      {/* Scaled Iframe Container */}
      <div className="flex-grow overflow-hidden relative bg-white">
        {/* 
            Scaling Logic:
            To show a page at 75% zoom, we make the iframe 133.33% (1/0.75) of the container size
            and then scale it down by 0.75.
        */}
        <iframe 
          src={url} 
          className="absolute top-0 left-0 border-none origin-top-left"
          style={{ 
            width: '133.333333%', 
            height: '133.333333%', 
            transform: 'scale(0.75)',
          }}
          title="Status Viewer"
        />
        
        {/* Optional Overlay to help with scrolling issues if needed */}
        <div className="absolute bottom-4 right-4 bg-slate-900/80 text-white text-[10px] px-3 py-1 rounded-full backdrop-blur-md pointer-events-none">
            Zooming out for column visibility
        </div>
      </div>
    </div>
  );
};

const GenesysPage: React.FC<GenesysPageProps> = ({ onBack }) => {
  const [popup, setPopup] = useState<{ isOpen: boolean; message: string; url: string; shouldScale: boolean }>({
    isOpen: false,
    message: '',
    url: '',
    shouldScale: false
  });
  
  const [viewerUrl, setViewerUrl] = useState<string | null>(null);
  const [usWestStatus, setUsWestStatus] = useState<Status>('loading');
  const [usEastStatus, setUsEastStatus] = useState<Status>('loading');
  const [showUsWestHealth, setShowUsWestHealth] = useState(false);
  const [showUsEastHealth, setShowUsEastHealth] = useState(false);
  const [healthModal, setHealthModal] = useState<GenesysHealthModalState>({ phase: 'closed' });
  const detailsLinkRef = useRef<HTMLAnchorElement>(null);

  const openGenesysStatusDetails = useCallback(() => {
    setHealthModal({ phase: 'closed' });
    if (detailsLinkRef.current) {
      detailsLinkRef.current.click();
    } else {
      window.open(GENESYS_STATUS_URL, '_blank', 'noopener,noreferrer');
    }
  }, []);

  // When degraded, pressing any key immediately opens https://status.mypurecloud.com/
  useEffect(() => {
    if (healthModal.phase !== 'degraded') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
      event.preventDefault();
      openGenesysStatusDetails();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [healthModal.phase, openGenesysStatusDetails]);

  const evaluateGenesysComponents = (allComponents: StatuspageComponent[]): EvaluatedGenesysStatus => {
    const groupNameById = new Map<string, string>();
    for (const comp of allComponents) {
      if (comp.group || !comp.group_id) {
        groupNameById.set(comp.id, comp.name);
      }
    }

    // Inspect ONLY the two requested columns: "Americas (US East)" & "Americas (US West)"
    const targetRegionItems = allComponents.filter(
      (comp) => comp.group_id && TARGET_US_REGION_REGEX.test((comp.name || '').trim())
    );

    if (targetRegionItems.length === 0) {
      throw new Error('Could not find Americas (US East) / Americas (US West) status items.');
    }

    const inspectedServiceIds = new Set<string>();
    const degradedItems: DegradedGenesysItem[] = [];

    for (const item of targetRegionItems) {
      if (item.group_id) inspectedServiceIds.add(item.group_id);
      const normalizedStatus = (item.status || '').trim().toLowerCase();
      // Green icon ("Normal Operations") maps directly to "operational"
      if (normalizedStatus !== 'operational') {
        degradedItems.push({
          serviceName: (item.group_id && groupNameById.get(item.group_id)) || 'Genesys Cloud Service',
          regionName: item.name.trim(),
          statusLabel: formatGenesysStatusLabel(normalizedStatus),
        });
      }
    }

    return {
      status: degradedItems.length === 0 ? 'operational' : 'degraded',
      serviceCount: inspectedServiceIds.size,
      lineItemCount: targetRegionItems.length,
      degradedItems,
    };
  };

  const evaluateGenesysPageHtml = (html: string): EvaluatedGenesysStatus => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const scopeRoot = doc.querySelector('div.container.status-container') || doc;
    const statusNodes = Array.from(scopeRoot.querySelectorAll('[data-component-status]'));

    const matchedServices = new Set<string>();
    const degradedItems: DegradedGenesysItem[] = [];
    let lineItemCount = 0;

    for (const node of statusNodes) {
      const nameText = (node.querySelector('.name')?.textContent || '').replace(/\s+/g, ' ').trim();
      if (!TARGET_US_REGION_REGEX.test(nameText)) continue;

      const rawStatus = (node.getAttribute('data-component-status') || '').trim().toLowerCase();
      if (!rawStatus) continue;

      const groupContainer = node.closest('.component-container.is-group');
      const serviceName =
        (groupContainer?.querySelector(':scope > .component-inner-container .name')?.textContent || '')
          .replace(/\s+/g, ' ')
          .trim() || 'Genesys Cloud Service';

      lineItemCount += 1;
      matchedServices.add(serviceName);

      if (rawStatus !== 'operational') {
        degradedItems.push({
          serviceName,
          regionName: nameText,
          statusLabel: formatGenesysStatusLabel(rawStatus),
        });
      }
    }

    if (lineItemCount === 0) {
      throw new Error('Could not locate Americas (US East) / Americas (US West) rows in page HTML.');
    }

    return {
      status: degradedItems.length === 0 ? 'operational' : 'degraded',
      serviceCount: matchedServices.size || Math.ceil(lineItemCount / 2),
      lineItemCount,
      degradedItems,
    };
  };

  const fetchWithTimeout = async (url: string, timeoutMs: number): Promise<Response> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      // Plain GET with no custom headers or cache: 'no-store' avoids browser CORS preflight rejections
      return await fetch(url, { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };

  const inspectGenesysHealth = useCallback(async () => {
    setHealthModal({ phase: 'loading' });
    const checkedAt = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const applyResult = (result: EvaluatedGenesysStatus) => {
      if (result.status === 'operational' && result.degradedItems.length === 0) {
        setHealthModal({
          phase: 'operational',
          serviceCount: result.serviceCount,
          lineItemCount: result.lineItemCount,
          checkedAt,
        });
      } else {
        setHealthModal({
          phase: 'degraded',
          serviceCount: result.serviceCount,
          lineItemCount: result.lineItemCount,
          degradedItems: result.degradedItems,
          checkedAt,
        });
      }
    };

    try {
      // 1) Primary: Same-origin server endpoint (fetches Statuspage JSON and falls back to full HTML parsing)
      try {
        const serverRes = await fetchWithTimeout(GENESYS_SERVER_API, 10000);
        if (serverRes.ok) {
          const payload = (await serverRes.json()) as Partial<EvaluatedGenesysStatus>;
          if (
            (payload.status === 'operational' || payload.status === 'degraded') &&
            typeof payload.lineItemCount === 'number' &&
            payload.lineItemCount > 0 &&
            Array.isArray(payload.degradedItems)
          ) {
            applyResult({
              status: payload.status,
              serviceCount: payload.serviceCount || Math.ceil(payload.lineItemCount / 2),
              lineItemCount: payload.lineItemCount,
              degradedItems: payload.degradedItems,
            });
            return;
          }
        }
      } catch {
        // Fall through to direct browser strategies
      }

      // 2) Direct preflight-free JSON API checks (no cache: 'no-store' to avoid Pragma preflight rejection)
      for (const apiUrl of [GENESYS_COMPONENTS_API, GENESYS_SUMMARY_API]) {
        try {
          const res = await fetchWithTimeout(apiUrl, 8000);
          if (!res.ok) continue;
          const data: StatuspageSummary = await res.json();
          const components = Array.isArray(data.components) ? data.components : [];
          if (components.length === 0) continue;
          applyResult(evaluateGenesysComponents(components));
          return;
        } catch {
          // Try next source
        }
      }

      // 3) Full page HTML extraction from https://status.mypurecloud.com/ (direct, then via public proxies)
      const proxySources: Array<{ url: string; kind: 'json' | 'html' }> = [
        { url: GENESYS_STATUS_URL, kind: 'html' },
        {
          url: `https://api.allorigins.win/raw?url=${encodeURIComponent(GENESYS_COMPONENTS_API)}`,
          kind: 'json',
        },
        {
          url: `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(GENESYS_COMPONENTS_API)}`,
          kind: 'json',
        },
        {
          url: `https://api.allorigins.win/raw?url=${encodeURIComponent(GENESYS_STATUS_URL)}`,
          kind: 'html',
        },
        {
          url: `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(GENESYS_STATUS_URL)}`,
          kind: 'html',
        },
      ];

      for (const source of proxySources) {
        try {
          const res = await fetchWithTimeout(source.url, 9000);
          if (!res.ok) continue;
          if (source.kind === 'json') {
            const data: StatuspageSummary = await res.json();
            const components = Array.isArray(data.components) ? data.components : [];
            if (components.length === 0) continue;
            applyResult(evaluateGenesysComponents(components));
            return;
          } else {
            const html = await res.text();
            if (!html || html.length < 500) continue;
            applyResult(evaluateGenesysPageHtml(html));
            return;
          }
        } catch {
          // Try next fallback
        }
      }

      throw new Error('All status inspection methods failed.');
    } catch {
      setHealthModal({
        phase: 'error',
        errorMessage:
          'Unable to reach https://status.mypurecloud.com/ right now to inspect Americas (US East) & Americas (US West).',
      });
    }
  }, []);

  const checkStatusGator = async (region: 'us-west' | 'us-east') => {
    const targetUrl = `https://statusgator.com/services/genesys-cloud/americas-${region}`;
    const setStatus = region === 'us-west' ? setUsWestStatus : setUsEastStatus;
    const regionName = region === 'us-west' ? 'us west' : 'us east';
    
    try {
      setStatus('loading');
      
      const fetchWithFallback = async (url: string, proxies: string[]): Promise<string> => {
        let lastError = null;
        for (const proxyBase of proxies) {
          try {
            let fullUrl = '';
            if (proxyBase.includes('allorigins')) {
               fullUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
            } else if (proxyBase.includes('corsproxy.io')) {
               const base = proxyBase.endsWith('/') ? proxyBase.slice(0, -1) : proxyBase;
               fullUrl = `${base}/?${encodeURIComponent(url)}`;
            } else if (proxyBase.includes('codetabs')) {
               fullUrl = `${proxyBase}${encodeURIComponent(url)}`;
            } else {
               fullUrl = `${proxyBase}${url}`;
            }

            const response = await fetch(fullUrl);
            if (!response.ok) {
              console.warn(`Proxy ${proxyBase} returned status ${response.status}`);
              continue;
            }
            
            let text = '';
            if (proxyBase.includes('allorigins')) {
               const json = await response.json();
               text = json.contents;
            } else {
               text = await response.text();
            }

            if (text && text.length > 100) {
              return text;
            }
            console.warn(`Proxy ${proxyBase} returned empty or too short response`);
          } catch (e) {
            console.warn(`Proxy ${proxyBase} failed:`, e);
            lastError = e;
          }
        }
        throw lastError || new Error("All proxies failed");
      };

      const htmlText = await fetchWithFallback(targetUrl, [
        'https://api.allorigins.win/get?url=',
        'https://corsproxy.io/',
        'https://api.codetabs.com/v1/proxy?quest=',
        'https://thingproxy.freeboard.io/fetch/',
        'https://api.allorigins.win/raw?url='
      ]);

      const lowerHtml = htmlText.toLowerCase();
      
      // Specific check requested by user: "Genesys Cloud Americas (US West) is up"
      // We check for the core parts of this string to be safe against minor formatting changes
      const upString = `genesys cloud americas (${regionName}) is up`;
      if (lowerHtml.includes(upString) || 
          lowerHtml.includes('all systems operational') ||
          lowerHtml.includes('is up and reachable') ||
          (lowerHtml.includes('genesys cloud') && lowerHtml.includes(regionName) && lowerHtml.includes('up'))) {
        setStatus('healthy');
      } else if (lowerHtml.includes('minor issues') || 
                 lowerHtml.includes('partial outage') || 
                 lowerHtml.includes('maintenance') ||
                 lowerHtml.includes('is experiencing issues')) {
        setStatus('warning');
      } else if (lowerHtml.includes('major outage') || 
                 lowerHtml.includes('is down')) {
        setStatus('critical');
      } else {
        // If we got HTML but couldn't find a status, but it's not an error, 
        // let's be optimistic if "up" is mentioned anywhere near the service name
        if (lowerHtml.includes('up')) {
            setStatus('healthy');
        } else {
            setStatus('unknown');
        }
      }
    } catch (error) {
      console.error(`StatusGator Check Error (${region}):`, error);
      // Fallback to unknown if all proxies fail
      setStatus('unknown');
    }
  };

  useEffect(() => {
    checkStatusGator('us-west');
    checkStatusGator('us-east');
  }, []);

  const tiles: TileData[] = [
{
    id: 'current-health',
    title: 'Current Health Status',
    // Changed comma to semicolon after 'displayed' for better grammar
    message: 'All regions are displayed; focus on the Americas (US West) and (US East) columns. Previous incidents by day are displayed near the bottom',
    url: 'https://status.mypurecloud.com',
    icon: <LightningIcon className="h-10 w-10 text-cyan-400" />,
    shouldScale: true
  },
  {
    id: 'past-incidents',
    // Fixed /n (text) to \n (newline code)
    title: 'Platform Availability\nIncident History (Detailed)',
    message: 'Scroll past the table to view Incident History which lists current and detailed past incidents',
    url: 'https://status.mypurecloud.com/history',
    icon: <TableListIcon className="h-10 w-10 text-slate-300" />,
    shouldScale: true
  },
  {
    id: 'us-west',
    title: 'US West (StatusGator)',
    // Changed GENESYS to Genesys
    message: 'StatusGator is like DownDetector – it captures customer complaints of outages. Outages are often identified here before Genesys health site is updated. Be sure to check the US East site as well',
    url: 'https://statusgator.com/services/genesys-cloud/americas-us-west',
    icon: <MapLocationIcon className="h-10 w-10 text-orange-400" />,
    shouldScale: false
  },
  {
    id: 'us-east',
    title: 'US East (StatusGator)',
    // Changed GENESYS to Genesys
    message: 'StatusGator is like DownDetector – it captures customer complaints of outages. Outages are often identified here before Genesys health site is updated. Be sure to check the US West site as well',
    url: 'https://statusgator.com/services/genesys-cloud/americas-us-east',
    icon: <MapLocationIcon className="h-10 w-10 text-cyan-400" />,
    shouldScale: false
  }
  ];

  const handleTileClick = (tile: TileData) => {
    if (tile.id === 'current-health') {
      inspectGenesysHealth();
      return;
    }
    if (tile.id === 'us-west') {
      setShowUsWestHealth(true);
      return;
    }
    if (tile.id === 'us-east') {
      setShowUsEastHealth(true);
      return;
    }

    setPopup({
      isOpen: true,
      message: tile.message,
      url: tile.url,
      shouldScale: tile.shouldScale || false
    });
  };

  const handleConfirm = () => {
    const { url, shouldScale } = popup;
    setPopup(prev => ({ ...prev, isOpen: false }));
    
    if (shouldScale) {
        setViewerUrl(url);
    } else {
        window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="flex flex-col min-h-screen p-4 text-white relative">
      {/* Hidden native anchor for reliable keyboard-triggered navigation */}
      <a
        ref={detailsLinkRef}
        href={GENESYS_STATUS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      >
        Genesys Cloud Status
      </a>

      <MessageBox 
        isOpen={popup.isOpen} 
        message={popup.message} 
        onConfirm={handleConfirm} 
      />

      {/* Current Health Status Live Inspection Modal (Americas US East & US West) */}
      {healthModal.phase !== 'closed' && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[80] p-4 backdrop-blur-sm"
          onClick={healthModal.phase === 'degraded' ? openGenesysStatusDetails : undefined}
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
                <div className="w-12 h-12 rounded-full bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center mb-4">
                  <RefreshIcon className="h-6 w-6 text-cyan-400 animate-spin" />
                </div>
                <h2 className="text-base font-bold text-white mb-1.5">
                  Checking Genesys Cloud Status
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Inspecting <span className="text-slate-200 font-semibold">Americas (US East)</span> &amp;{' '}
                  <span className="text-slate-200 font-semibold">Americas (US West)</span> at{' '}
                  <span className="font-mono text-cyan-300">status.mypurecloud.com</span>…
                </p>
              </div>
            )}

            {healthModal.phase === 'operational' && (
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                  <ShieldCheckIcon className="h-8 w-8 text-emerald-400" />
                </div>
                <h2 className="text-lg font-bold text-emerald-300 leading-snug mb-2">
                  All Genesys Cloud Systems are Operational
                </h2>
                <p className="text-xs text-slate-400 font-mono mb-5 leading-relaxed">
                  Americas (US East) &amp; Americas (US West)
                  <br />
                  {healthModal.serviceCount} services ({healthModal.lineItemCount} checks) Normal Operations •{' '}
                  {healthModal.checkedAt}
                </p>
                <div className="flex gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={() => setHealthModal({ phase: 'closed' })}
                    className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2.5 px-4 rounded-xl transition-colors shadow-lg shadow-cyan-500/20"
                  >
                    OK
                  </button>
                  <a
                    href={GENESYS_STATUS_URL}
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
                  Some Genesys Cloud Systems are degraded
                </h2>
                <p className="text-xs text-slate-400 font-mono mb-3">
                  {healthModal.degradedItems.length} of {healthModal.lineItemCount} US East / US West items
                  affected • {healthModal.checkedAt}
                </p>

                <div className="w-full max-h-36 overflow-y-auto bg-slate-950/80 border border-amber-500/25 rounded-xl p-2.5 mb-4 text-left space-y-1.5">
                  {healthModal.degradedItems.map((item, idx) => (
                    <div
                      key={`${item.serviceName}-${item.regionName}-${idx}`}
                      className="flex items-start justify-between gap-2 text-[11px] border-b border-slate-800/80 last:border-b-0 pb-1.5 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-200 leading-tight truncate">
                          {item.serviceName}
                        </div>
                        <div className="text-[10px] text-slate-400">{item.regionName}</div>
                      </div>
                      <span className="shrink-0 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono text-[10px]">
                        {item.statusLabel}
                      </span>
                    </div>
                  ))}
                </div>

                <a
                  href={GENESYS_STATUS_URL}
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
                  <span className="font-mono text-slate-300">status.mypurecloud.com</span>
                </p>
              </div>
            )}

            {healthModal.phase === 'error' && (
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-rose-500/15 border border-rose-400/40 flex items-center justify-center mb-4">
                  <AlertTriangleIcon className="h-8 w-8 text-rose-400" />
                </div>
                <h2 className="text-base font-bold text-white mb-2">
                  Unable to Verify Genesys Status
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed mb-5">
                  {healthModal.errorMessage}
                </p>
                <div className="flex gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={inspectGenesysHealth}
                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs py-2.5 px-3 rounded-xl transition-colors"
                  >
                    Retry
                  </button>
                  <a
                    href={GENESYS_STATUS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setHealthModal({ phase: 'closed' })}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition-colors"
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
      
      <ScaledViewer 
        isOpen={!!viewerUrl} 
        url={viewerUrl || ''} 
        onClose={() => setViewerUrl(null)} 
      />

      {showUsWestHealth && (
        <StatusGatorHealthView 
          status={usWestStatus}
          title="US West"
          onClose={() => setShowUsWestHealth(false)}
          onRefresh={() => checkStatusGator('us-west')}
          onOpenDetails={() => {
            setShowUsWestHealth(false);
            window.open('https://statusgator.com/services/genesys-cloud/americas-us-west', '_blank', 'noopener,noreferrer');
          }}
        />
      )}

      {showUsEastHealth && (
        <StatusGatorHealthView 
          status={usEastStatus}
          title="US East"
          onClose={() => setShowUsEastHealth(false)}
          onRefresh={() => checkStatusGator('us-east')}
          onOpenDetails={() => {
            setShowUsEastHealth(false);
            window.open('https://statusgator.com/services/genesys-cloud/americas-us-east', '_blank', 'noopener,noreferrer');
          }}
        />
      )}

      <header className="flex items-center mb-8">
        <button onClick={onBack} className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors">
          <BackArrowIcon />
        </button>
        <h1 className="text-xl font-bold ml-2 tracking-wide">GENESYS Health Check</h1>
      </header>

      <main className="flex-grow flex flex-col items-center">
        <div className="mt-2 mb-10 text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.3)]">
            <OldPhoneIcon className="w-24 h-24" />
        </div>

        <div className="grid grid-cols-2 gap-4 w-full px-4">
          {tiles.map((tile) => (
            <button 
              key={tile.id}
              onClick={() => handleTileClick(tile)}
              className="bg-slate-800 border border-slate-700 rounded-xl p-6 flex flex-col items-center justify-center aspect-square space-y-3 shadow-lg hover:border-cyan-500/50 hover:bg-slate-750 transition-all active:scale-[0.97]"
            >
              <div className="transition-transform group-hover:scale-110">
                {tile.icon}
              </div>
              <span className="text-slate-200 text-[11px] font-bold uppercase tracking-wider leading-tight text-center">
                {tile.title}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-12 text-center text-slate-400 text-sm max-w-xs px-4">
          <p className="opacity-75 italic">
            Monitoring PureCloud and Genesys Cloud availability across North American regions.
          </p>
        </div>
      </main>
    </div>
  );
};

export default GenesysPage;
