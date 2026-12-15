import React, { useState, useEffect, useMemo } from 'react';
import type { Page } from '../App';
import {
  BackArrowIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  RefreshIcon,
  ExternalLinkIcon,
  DownloadIcon,
  ActivityIcon,
  WifiIcon,
  ServerIcon,
  CloudIcon,
  KeyIcon,
  CreditCardIcon,
  PhoneIcon,
  MailIcon,
  CartIcon,
  CaDmvIcon,
  TerminalIcon,
  DatabaseIcon,
  CpuIcon,
  BellIcon,
  PlaceholderIcon,
  SearchEyeIcon,
  FamilyIcon,
  GuidewireIcon,
  GenesysIcon,
  SalesforceIcon,
  AWSIcon,
  AzureIcon,
  AzureHealthIcon,
  CloudflareIcon,
  BingIcon,
  GoogleMapsIcon,
  TableauIcon,
  MuleSoftIcon,
  Microsoft365Icon,
  MSEntraIcon,
  MSTeamsIcon,
  OutlookIcon,
  IntuneIcon,
  GitHubIcon,
  MobilePassIcon,
  AdyenIcon,
  AppleIcon,
  GoogleColorIcon,
  OpenTextIcon,
  VerizonIcon,
  PulseSecureIcon,
  CitrixIcon,
  BigIPIcon,
  ComputerIcon,
} from './icons';
import SalesforceTrustModal, { TrustProductId } from './SalesforceTrustModal';
import {
  CustomTile,
  CustomTileIconName,
  AppHealthCheck,
  APP_HEALTH_CHECKS,
  findMatchingHealthCheck,
  getCustomTiles,
  saveCustomTiles,
  runDiagnosticProbe,
  playAlertSiren,
} from '../utils/customConfig';

interface CustomTilesPageProps {
  onBack: () => void;
  onNavigate?: (page: Page) => void;
}

const renderTileIcon = (name: CustomTileIconName, className: string = 'h-8 w-8') => {
  switch (name) {
    case 'guidewire': return <GuidewireIcon className={className} />;
    case 'genesys': return <GenesysIcon className={className} />;
    case 'salesforce': return <SalesforceIcon className={className} />;
    case 'aws': return <AWSIcon className={className} />;
    case 'azure': return <AzureIcon className={className} />;
    case 'azurehealth': return <AzureHealthIcon className={className} />;
    case 'cloudflare': return <CloudflareIcon className={className} />;
    case 'radar': return <FamilyIcon />;
    case 'bing': return <BingIcon className={className} />;
    case 'googlemaps': return <GoogleMapsIcon className={className} />;
    case 'tableau': return <TableauIcon className={className} />;
    case 'mulesoft': return <MuleSoftIcon className={className} />;
    case 'microsoft365': return <Microsoft365Icon className={className} />;
    case 'msentra': return <MSEntraIcon className={className} />;
    case 'msteams': return <MSTeamsIcon className={className} />;
    case 'outlook': return <OutlookIcon className={className} />;
    case 'intune': return <IntuneIcon className={className} />;
    case 'github': return <GitHubIcon className={`${className} text-white`} />;
    case 'mobilepass': return <MobilePassIcon className={className} />;
    case 'adyen': return <AdyenIcon className={className} />;
    case 'apple': return <AppleIcon className={className} />;
    case 'google': return <GoogleColorIcon className={className} />;
    case 'opentext': return <OpenTextIcon className={className} />;
    case 'verizon': return <VerizonIcon className={className} />;
    case 'pulsesecure': return <PulseSecureIcon className={`${className} rounded-md`} />;
    case 'citrix': return <CitrixIcon className={className} />;
    case 'bigip': return <BigIPIcon className={className} />;
    case 'computer': return <ComputerIcon className={`${className} text-emerald-400`} />;
    case 'wifi': return <WifiIcon className={className} />;
    case 'server': return <ServerIcon />;
    case 'cloud': return <CloudIcon className={className} />;
    case 'activity': return <ActivityIcon className={className} />;
    case 'key': return <KeyIcon />;
    case 'creditcard': return <CreditCardIcon className={className} />;
    case 'terminal': return <TerminalIcon className={className} />;
    case 'database': return <DatabaseIcon className={className} />;
    case 'cpu': return <CpuIcon className={className} />;
    case 'bell': return <BellIcon className={className} />;
    case 'phone': return <PhoneIcon />;
    case 'mail': return <MailIcon />;
    case 'cart': return <CartIcon />;
    case 'car': return <CaDmvIcon className={className} />;
    default: return <PlaceholderIcon className={className} />;
  }
};

const COLOR_MAP: Record<CustomTile['accentColor'], { text: string; bg: string; border: string; ring: string }> = {
  cyan: { text: 'text-cyan-400', bg: 'bg-[#071630]/85 border border-cyan-400/45', border: 'border-cyan-500/30 hover:border-cyan-400/60', ring: 'ring-cyan-500/30' },
  emerald: { text: 'text-emerald-400', bg: 'bg-[#071630]/85 border border-emerald-400/45', border: 'border-emerald-500/30 hover:border-emerald-400/60', ring: 'ring-emerald-500/30' },
  indigo: { text: 'text-indigo-400', bg: 'bg-[#071630]/85 border border-indigo-400/45', border: 'border-indigo-500/30 hover:border-indigo-400/60', ring: 'ring-indigo-500/30' },
  orange: { text: 'text-orange-400', bg: 'bg-[#071630]/85 border border-orange-400/45', border: 'border-orange-500/30 hover:border-orange-400/60', ring: 'ring-orange-500/30' },
  violet: { text: 'text-violet-400', bg: 'bg-[#071630]/85 border border-violet-400/45', border: 'border-violet-500/30 hover:border-violet-400/60', ring: 'ring-violet-500/30' },
  rose: { text: 'text-rose-400', bg: 'bg-[#071630]/85 border border-rose-400/45', border: 'border-rose-500/30 hover:border-rose-400/60', ring: 'ring-rose-500/30' },
  amber: { text: 'text-amber-400', bg: 'bg-[#071630]/85 border border-amber-400/45', border: 'border-amber-500/30 hover:border-amber-400/60', ring: 'ring-amber-500/30' },
  blue: { text: 'text-blue-400', bg: 'bg-[#071630]/85 border border-blue-400/45', border: 'border-blue-500/30 hover:border-blue-400/60', ring: 'ring-blue-500/30' },
};

const CATEGORIES: Array<'All' | AppHealthCheck['category']> = [
  'All',
  'Core & Diagnostics',
  'Cloud & SaaS',
  'Remote Access',
  'Smart IT',
];

const CustomTilesPage: React.FC<CustomTilesPageProps> = ({ onBack, onNavigate }) => {
  const [tiles, setTiles] = useState<CustomTile[]>([]);
  const [activeTrustTarget, setActiveTrustTarget] = useState<TrustProductId | null>(null);
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerCategory, setPickerCategory] = useState<'All' | AppHealthCheck['category']>('All');

  const [editingTile, setEditingTile] = useState<CustomTile | null>(null);
  const [editHealthCheckId, setEditHealthCheckId] = useState<string>(APP_HEALTH_CHECKS[0].id);
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editAccentColor, setEditAccentColor] = useState<CustomTile['accentColor']>('cyan');

  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const [showJsonModal, setShowJsonModal] = useState(false);
  const [jsonText, setJsonText] = useState('');
  const [jsonMessage, setJsonMessage] = useState('');
  const [testingTileId, setTestingTileId] = useState<string | null>(null);
  const [diagnosticResult, setDiagnosticResult] = useState<{
    tile: CustomTile;
    latency: number;
    status: string;
    message: string;
  } | null>(null);

  // Load from storage on mount
  useEffect(() => {
    setTiles(getCustomTiles());

    const handleUpdate = () => {
      setTiles(getCustomTiles());
    };
    window.addEventListener('edgewatch:tiles-updated', handleUpdate);
    return () => window.removeEventListener('edgewatch:tiles-updated', handleUpdate);
  }, []);

  // Track which built-in app health checks are already on the board
  const activeHealthCheckIds = useMemo(() => {
    const ids = new Set<string>();
    tiles.forEach((tile) => {
      const matched = findMatchingHealthCheck(tile);
      if (matched) ids.add(matched.id);
    });
    return ids;
  }, [tiles]);

  const filteredHealthChecks = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return APP_HEALTH_CHECKS.filter((hc) => {
      if (pickerCategory !== 'All' && hc.category !== pickerCategory) return false;
      if (!q) return true;
      return (
        hc.title.toLowerCase().includes(q) ||
        hc.subtitle.toLowerCase().includes(q) ||
        hc.category.toLowerCase().includes(q)
      );
    });
  }, [pickerSearch, pickerCategory]);

  const openAddPicker = () => {
    playAlertSiren('click');
    setPickerSearch('');
    setPickerCategory('All');
    setShowAddPicker(true);
  };

  const handleSelectHealthCheck = (hc: AppHealthCheck) => {
    if (activeHealthCheckIds.has(hc.id)) return;
    playAlertSiren('click');
    const newTile: CustomTile = {
      id: `tile-${hc.id}-${Date.now()}`,
      healthCheckId: hc.id,
      targetPage: hc.targetPage,
      trustProductId: hc.trustProductId,
      title: hc.title,
      subtitle: hc.subtitle,
      url: hc.url,
      actionType: hc.actionType,
      iconName: hc.iconName,
      accentColor: hc.accentColor,
      isPinned: false,
      lastStatus: 'unknown',
      lastTested: 'Ready',
    };
    const updated = [newTile, ...tiles];
    setTiles(updated);
    saveCustomTiles(updated);
  };

  const openEditModal = (tile: CustomTile, e: React.MouseEvent) => {
    e.stopPropagation();
    playAlertSiren('click');
    const matched = findMatchingHealthCheck(tile) || APP_HEALTH_CHECKS[0];
    setEditingTile(tile);
    setEditHealthCheckId(matched.id);
    setEditTitle(tile.title);
    setEditSubtitle(tile.subtitle);
    setEditAccentColor(tile.accentColor);
  };

  const handleEditHealthCheckChange = (nextId: string) => {
    setEditHealthCheckId(nextId);
    const nextHc = APP_HEALTH_CHECKS.find((hc) => hc.id === nextId);
    if (nextHc) {
      setEditTitle(nextHc.title);
      setEditSubtitle(nextHc.subtitle);
      setEditAccentColor(nextHc.accentColor);
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTile) return;
    const selectedHc = APP_HEALTH_CHECKS.find((hc) => hc.id === editHealthCheckId);
    if (!selectedHc) return;

    playAlertSiren('click');
    const updated = tiles.map((t) =>
      t.id === editingTile.id
        ? {
            ...t,
            healthCheckId: selectedHc.id,
            targetPage: selectedHc.targetPage,
            trustProductId: selectedHc.trustProductId,
            title: editTitle.trim() || selectedHc.title,
            subtitle: editSubtitle.trim() || selectedHc.subtitle,
            url: selectedHc.url,
            actionType: selectedHc.actionType,
            iconName: selectedHc.iconName,
            accentColor: editAccentColor,
          }
        : t
    );

    setTiles(updated);
    saveCustomTiles(updated);
    setEditingTile(null);
  };

  const handleDeleteTile = (tile: CustomTile, e: React.MouseEvent) => {
    e.stopPropagation();
    playAlertSiren('click');
    setConfirmAction({
      title: 'Remove Health Tile?',
      message: `Remove "${tile.title}" from your customizable buttons grid? You can re-add it anytime from the app health check list.`,
      onConfirm: () => {
        const updated = tiles.filter((t) => t.id !== tile.id);
        setTiles(updated);
        saveCustomTiles(updated);
        setConfirmAction(null);
      },
    });
  };

  const handleTestProbe = async (tile: CustomTile, e: React.MouseEvent) => {
    e.stopPropagation();
    playAlertSiren('click');
    setTestingTileId(tile.id);

    const result = await runDiagnosticProbe(tile.url);
    const updated = tiles.map((t) => {
      if (t.id === tile.id) {
        return {
          ...t,
          lastLatencyMs: result.latencyMs,
          lastStatus: result.status,
          lastTested: 'Just now',
        };
      }
      return t;
    });

    setTiles(updated);
    saveCustomTiles(updated);
    setTestingTileId(null);

    setDiagnosticResult({
      tile,
      latency: result.latencyMs,
      status: result.status,
      message: result.message,
    });
  };

  const openTileDestination = (tile: CustomTile) => {
    const matched = findMatchingHealthCheck(tile);
    const trustProductId = matched?.trustProductId || tile.trustProductId;
    if (trustProductId) {
      setActiveTrustTarget(trustProductId);
      return;
    }
    const targetPage = matched?.targetPage || tile.targetPage;
    if (targetPage && onNavigate) {
      onNavigate(targetPage);
      return;
    }
    const targetUrl = matched?.url || tile.url;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleTileClick = (tile: CustomTile) => {
    playAlertSiren('click');
    openTileDestination(tile);
  };

  const handleExportJson = () => {
    setJsonText(JSON.stringify(tiles, null, 2));
    setJsonMessage('Configuration exported below. You can copy or share it.');
    setShowJsonModal(true);
  };

  const handleApplyJsonImport = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setJsonMessage('Invalid JSON format: expected a non-empty array of tiles.');
        return;
      }

      // Restrict imported tiles to previously created health checks in the app
      const validTiles: CustomTile[] = [];
      for (const rawItem of parsed) {
        if (!rawItem || typeof rawItem !== 'object') continue;
        const matched = findMatchingHealthCheck(rawItem as CustomTile);
        if (!matched) continue;
        validTiles.push({
          id: typeof rawItem.id === 'string' ? rawItem.id : `tile-${matched.id}-${Date.now()}`,
          healthCheckId: matched.id,
          targetPage: matched.targetPage,
          trustProductId: matched.trustProductId,
          title: typeof rawItem.title === 'string' && rawItem.title.trim() ? rawItem.title.trim() : matched.title,
          subtitle: typeof rawItem.subtitle === 'string' && rawItem.subtitle.trim() ? rawItem.subtitle.trim() : matched.subtitle,
          url: matched.url,
          actionType: matched.actionType,
          iconName: matched.iconName,
          accentColor: rawItem.accentColor && COLOR_MAP[rawItem.accentColor as CustomTile['accentColor']]
            ? rawItem.accentColor
            : matched.accentColor,
          isPinned: Boolean(rawItem.isPinned),
          lastLatencyMs: typeof rawItem.lastLatencyMs === 'number' ? rawItem.lastLatencyMs : undefined,
          lastStatus: rawItem.lastStatus || 'unknown',
          lastTested: typeof rawItem.lastTested === 'string' ? rawItem.lastTested : 'Imported',
        });
      }

      if (validTiles.length === 0) {
        setJsonMessage('No valid app health checks found in JSON. Tiles must reference existing app health checks.');
        return;
      }

      setTiles(validTiles);
      saveCustomTiles(validTiles);
      setJsonMessage(`Imported ${validTiles.length} app health check tile${validTiles.length === 1 ? '' : 's'}!`);
      setTimeout(() => setShowJsonModal(false), 800);
    } catch {
      setJsonMessage('Syntax error in JSON string.');
    }
  };

  const handleResetDefaults = () => {
    playAlertSiren('click');
    setConfirmAction({
      title: 'Reset to Defaults?',
      message: 'Reset your customizable health tiles back to the default app health checks?',
      onConfirm: () => {
        localStorage.removeItem('edgewatch_custom_tiles_v1');
        const defaults = getCustomTiles();
        setTiles(defaults);
        saveCustomTiles(defaults);
        setConfirmAction(null);
      },
    });
  };

  const selectedEditHealthCheck = useMemo(
    () => APP_HEALTH_CHECKS.find((hc) => hc.id === editHealthCheckId) || APP_HEALTH_CHECKS[0],
    [editHealthCheckId]
  );

  return (
    <div className="relative min-h-screen edgewatch-bg text-white font-sans selection:bg-cyan-500/30 overflow-x-hidden px-5 pt-4 pb-20">
      {/* Header */}
      <header className="relative z-10 flex flex-col mb-5">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 p-2 -ml-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors"
          >
            <BackArrowIcon className="h-5 w-5 text-cyan-400" />
            <span className="text-xs font-semibold uppercase tracking-wider">Back</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportJson}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Backup / JSON Config"
            >
              <DownloadIcon className="h-4 w-4" />
            </button>
            <button
              onClick={openAddPicker}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center gap-1 shadow-lg shadow-cyan-600/25 transition-all active:scale-95"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Add Health Check</span>
            </button>
          </div>
        </div>

        <div className="border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Customizable Buttons &amp; Health Tiles
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Pin and personalize your favorite existing EdgeWatch health checks. Changes persist in your browser automatically.
          </p>

          {/* Quick Metrics Bar */}
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-2 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
              <strong className="text-cyan-400">{tiles.length}</strong> / {APP_HEALTH_CHECKS.length} active tiles
            </span>
            <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
              <strong className="text-emerald-400">{tiles.filter((t) => t.lastStatus === 'operational').length}</strong> verified operational
            </span>
            <span className="px-2 py-0.5 rounded-full bg-cyan-950/40 border border-cyan-800/50 text-cyan-300 ml-auto flex items-center gap-1">
              <CheckIcon className="h-3 w-3 text-cyan-400" />
              Storage Active
            </span>
          </div>
        </div>
      </header>

      {/* Main Grid of Tiles */}
      <main className="relative z-10 grid grid-cols-2 gap-3.5 max-w-lg mx-auto">
        {tiles.map((tile) => {
          const color = COLOR_MAP[tile.accentColor] || COLOR_MAP.cyan;
          const isTesting = testingTileId === tile.id;
          const matched = findMatchingHealthCheck(tile);
          const isInAppCheck = Boolean(
            matched?.targetPage ||
            tile.targetPage ||
            matched?.trustProductId ||
            tile.trustProductId
          );
          const displayIcon = matched ? matched.iconName : tile.iconName;

          return (
            <div
              key={tile.id}
              onClick={() => handleTileClick(tile)}
              className={`group relative flex flex-col justify-between p-3.5 rounded-2xl edgewatch-card border ${color.border} transition-all duration-200 cursor-pointer shadow-lg shadow-black/30 hover:shadow-cyan-500/10 active:scale-[0.98] ring-1 ring-white/5 min-h-[164px]`}
            >
              {/* Top Controls: Status pill & Edit/Delete triggers */}
              <div className="flex items-start justify-between w-full">
                {/* Status / Latency badge */}
                <div className="flex items-center gap-1 text-[10px] font-mono font-medium">
                  {tile.lastStatus === 'operational' ? (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {tile.lastLatencyMs ? `${tile.lastLatencyMs}ms` : 'OK'}
                    </span>
                  ) : tile.lastStatus === 'degraded' ? (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/20">
                      Degraded
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded bg-slate-700/60 text-slate-300">
                      {isInAppCheck ? 'IN-APP' : tile.actionType.toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Edit & Delete Actions */}
                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => openEditModal(tile, e)}
                    className="p-1 rounded-md bg-slate-700/60 hover:bg-slate-600 text-slate-300 hover:text-white transition-colors"
                    title="Edit tile"
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteTile(tile, e)}
                    className="p-1 rounded-md bg-slate-700/60 hover:bg-rose-900/60 text-slate-300 hover:text-rose-300 transition-colors"
                    title="Remove tile"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Center Icon & Name */}
              <div className="flex flex-col items-center justify-center my-2 text-center">
                <div className={`p-2.5 rounded-xl ${color.bg} ${color.text} mb-2 transition-transform group-hover:scale-110 duration-200 shadow-[0_0_12px_rgba(56,189,248,0.16)]`}>
                  {renderTileIcon(displayIcon, 'h-8 w-8')}
                </div>
                <h3 className="font-bold text-sm text-slate-100 group-hover:text-white tracking-tight line-clamp-1">
                  {tile.title}
                </h3>
                <p className="text-[10px] text-slate-400 tracking-wider uppercase font-semibold mt-0.5 line-clamp-1">
                  {tile.subtitle}
                </p>
              </div>

              {/* Bottom Quick Test / Launch bar */}
              <div className="flex items-center justify-between w-full pt-2 border-t border-slate-700/60 mt-1 text-[10px]">
                <button
                  onClick={(e) => handleTestProbe(tile, e)}
                  disabled={isTesting}
                  className="flex items-center gap-1 text-slate-400 hover:text-cyan-300 transition-colors font-medium px-1.5 py-0.5 rounded hover:bg-slate-700/50"
                  title="Run real-time latency ping"
                >
                  <RefreshIcon className={`h-3 w-3 ${isTesting ? 'animate-spin text-cyan-400' : ''}`} />
                  <span>{isTesting ? 'Pinging...' : 'Ping'}</span>
                </button>

                <div className="flex items-center gap-1 text-slate-400 group-hover:text-slate-200">
                  <span className="text-[9px] uppercase tracking-wider">
                    {isInAppCheck ? 'Open Check' : tile.actionType}
                  </span>
                  <ExternalLinkIcon className="h-3 w-3" />
                </div>
              </div>
            </div>
          );
        })}

        {/* Add Custom Icon / Tile Card — Restricted to Existing App Health Checks */}
        <button
          onClick={openAddPicker}
          className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-slate-700 hover:border-cyan-500/50 hover:bg-slate-800/40 text-slate-400 hover:text-cyan-400 transition-all duration-200 min-h-[164px] group cursor-pointer text-center"
        >
          <div className="p-3 rounded-xl bg-slate-800/80 group-hover:bg-cyan-500/20 text-slate-400 group-hover:text-cyan-400 transition-all mb-2">
            <PlusIcon className="h-6 w-6" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider">Add Custom Tile</span>
          <span className="text-[10px] text-slate-500 mt-1">Select an existing health check</span>
        </button>
      </main>

      {/* Footer Utilities */}
      <footer className="mt-8 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 max-w-lg mx-auto">
        <button
          onClick={handleResetDefaults}
          className="text-slate-500 hover:text-slate-300 underline text-[11px]"
        >
          Reset to Default Tiles
        </button>
        <span className="text-[10px] font-mono text-slate-500">
          ACE EdgeWatch • Custom Studio
        </span>
      </footer>

      {/* SELECT EXISTING APP HEALTH CHECK MODAL */}
      {showAddPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-[fade-in-up_0.15s_ease-out]">
          <div className="bg-slate-900 border border-sky-400/30 rounded-2xl max-w-sm w-full p-5 shadow-2xl ring-1 ring-white/10 max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Select App Health Check
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Choose from previously created health checks in EdgeWatch.
                </p>
              </div>
              <button
                onClick={() => setShowAddPicker(false)}
                className="text-slate-400 hover:text-white text-sm font-bold p-1"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Search Filter */}
            <div className="relative mt-2 mb-2.5">
              <SearchEyeIcon className="h-4 w-4 text-sky-400/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                placeholder="Search health checks (e.g. Guidewire, AWS, Citrix)..."
                className="w-full pl-9 pr-7 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              {pickerSearch && (
                <button
                  type="button"
                  onClick={() => setPickerSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Filter Tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 border-b border-slate-800">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPickerCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap transition-colors ${
                    pickerCategory === cat
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Health Check List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredHealthChecks.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No existing health checks match &ldquo;{pickerSearch}&rdquo;.
                </div>
              ) : (
                filteredHealthChecks.map((hc) => {
                  const isAlreadyAdded = activeHealthCheckIds.has(hc.id);
                  return (
                    <div
                      key={hc.id}
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-colors ${
                        isAlreadyAdded
                          ? 'bg-slate-950/60 border-emerald-500/25 opacity-75'
                          : 'bg-slate-800/70 border-slate-700/80 hover:border-cyan-500/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-1.5 rounded-lg bg-[#071630] border border-sky-400/35 shrink-0 flex items-center justify-center">
                          {renderTileIcon(hc.iconName, 'h-6 w-6')}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-bold text-xs text-white truncate">{hc.title}</h4>
                            {(hc.targetPage || hc.trustProductId) && (
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shrink-0">
                                IN-APP
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 truncate">
                            {hc.subtitle} • {hc.category}
                          </p>
                        </div>
                      </div>

                      {isAlreadyAdded ? (
                        <span className="px-2 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-semibold flex items-center gap-1 shrink-0">
                          <CheckIcon className="h-3 w-3 text-emerald-400" />
                          Added
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSelectHealthCheck(hc)}
                          className="px-2.5 py-1.5 rounded-lg bg-cyan-600/30 hover:bg-cyan-600 border border-cyan-500/40 text-cyan-200 hover:text-white text-xs font-semibold transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <PlusIcon className="h-3 w-3" />
                          <span>Add</span>
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-3 border-t border-slate-800 mt-2">
              <button
                type="button"
                onClick={() => setShowAddPicker(false)}
                className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT EXISTING TILE MODAL (Locked to Existing App Health Checks) */}
      {editingTile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-[fade-in-up_0.15s_ease-out]">
          <div className="bg-slate-900 border border-sky-400/30 rounded-2xl max-w-sm w-full p-5 shadow-2xl ring-1 ring-white/10 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <span className="text-cyan-400">Edit Health Tile</span>
            </h3>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              {/* Linked App Health Check Selector */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Linked App Health Check
                </label>
                <select
                  value={editHealthCheckId}
                  onChange={(e) => handleEditHealthCheckChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
                >
                  {(['Core & Diagnostics', 'Cloud & SaaS', 'Remote Access', 'Smart IT'] as const).map((cat) => (
                    <optgroup key={cat} label={cat}>
                      {APP_HEALTH_CHECKS.filter((hc) => hc.category === cat).map((hc) => (
                        <option key={hc.id} value={hc.id}>
                          {hc.title} ({hc.subtitle})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <div className="mt-2 flex items-center gap-2.5 p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                  <div className="p-1.5 rounded-lg bg-[#071630] border border-sky-400/35 shrink-0">
                    {renderTileIcon(selectedEditHealthCheck.iconName, 'h-6 w-6')}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-cyan-300 uppercase tracking-wider">
                      {selectedEditHealthCheck.targetPage || selectedEditHealthCheck.trustProductId
                        ? 'Built-in Diagnostic Page'
                        : 'App Status Check'}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 truncate">
                      {selectedEditHealthCheck.url}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Display Label</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Subtitle</label>
                <input
                  type="text"
                  value={editSubtitle}
                  onChange={(e) => setEditSubtitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Color Accent Picker */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Accent Color</label>
                <div className="flex items-center gap-2">
                  {(['cyan', 'emerald', 'indigo', 'orange', 'violet', 'rose', 'amber', 'blue'] as const).map((clr) => (
                    <button
                      type="button"
                      key={clr}
                      onClick={() => setEditAccentColor(clr)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        clr === 'cyan' ? 'bg-cyan-500' :
                        clr === 'emerald' ? 'bg-emerald-500' :
                        clr === 'indigo' ? 'bg-indigo-500' :
                        clr === 'orange' ? 'bg-orange-500' :
                        clr === 'violet' ? 'bg-violet-500' :
                        clr === 'rose' ? 'bg-rose-500' :
                        clr === 'amber' ? 'bg-amber-500' : 'bg-blue-500'
                      } ${editAccentColor === clr ? 'scale-125 border-white' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingTile(null)}
                  className="flex-1 py-2.5 px-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold shadow-lg shadow-cyan-600/30 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-[fade-in-up_0.15s_ease-out]">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl ring-1 ring-white/10 text-center">
            <h3 className="text-base font-bold text-white mb-2">{confirmAction.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-5">{confirmAction.message}</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="flex-1 py-2 px-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAction.onConfirm}
                className="flex-1 py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIAGNOSTIC RESULT MODAL */}
      {diagnosticResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-[fade-in-up_0.15s_ease-out]">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl ring-1 ring-white/10 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-3 text-emerald-400">
              <ActivityIcon className="h-6 w-6" />
            </div>

            <h3 className="text-base font-bold text-white mb-1">
              {diagnosticResult.tile.title} Diagnostic Probe
            </h3>
            <p className="text-xs text-slate-400 mb-4 truncate">{diagnosticResult.tile.url}</p>

            <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 mb-4 text-left font-mono text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Latency:</span>
                <span className="text-cyan-400 font-bold">{diagnosticResult.latency} ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Health:</span>
                <span className="text-emerald-400 font-bold capitalize">{diagnosticResult.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Result:</span>
                <span className="text-slate-200 text-[11px] truncate">{diagnosticResult.message}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setDiagnosticResult(null)}
                className="flex-1 py-2 px-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-white transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const targetTile = diagnosticResult.tile;
                  setDiagnosticResult(null);
                  openTileDestination(targetTile);
                }}
                className="flex-1 py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white transition-colors flex items-center justify-center gap-1"
              >
                <span>Open Check</span>
                <ExternalLinkIcon className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* JSON EXPORT / IMPORT MODAL */}
      {showJsonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-[fade-in-up_0.15s_ease-out]">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl ring-1 ring-white/10 flex flex-col max-h-[85vh]">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center justify-between">
              <span>JSON Backup &amp; Share</span>
              <button onClick={() => setShowJsonModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </h3>
            <p className="text-xs text-slate-400 mb-2">
              Copy this JSON to share with teammates, or paste a colleague&apos;s JSON configuration (restricted to built-in EdgeWatch health checks).
            </p>

            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={8}
              className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 font-mono text-[11px] focus:outline-none focus:border-cyan-500 mb-2 resize-none"
            />

            {jsonMessage && (
              <p className="text-xs text-cyan-400 mb-2 font-medium">{jsonMessage}</p>
            )}

            <div className="flex gap-2 pt-2 border-t border-slate-700">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(jsonText);
                  setJsonMessage('Copied to clipboard!');
                }}
                className="flex-1 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-white transition-colors"
              >
                Copy JSON
              </button>
              <button
                onClick={handleApplyJsonImport}
                className="flex-1 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white transition-colors"
              >
                Apply Import
              </button>
            </div>
          </div>
        </div>
      )}

      <SalesforceTrustModal
        targetId={activeTrustTarget}
        onClose={() => setActiveTrustTarget(null)}
      />
    </div>
  );
};

export default CustomTilesPage;
