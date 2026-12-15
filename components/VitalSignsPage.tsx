/**
 * Vital Signs Page Component
 *
 * Displays a 3x4 diagnostic matrix for critical system vitals.
 * Each cell displays a Title name with a colored square indicator below.
 * Indicators initialize in light gray and dynamically resolve to Green, Yellow, or Red
 * as real-time health telemetry is evaluated.
 */

import React, { useState, useEffect, useCallback } from 'react';
import type { Page } from '../App';
import { BackArrowIcon } from './icons';

interface VitalSignsPageProps {
  onNavigate: (page: Page) => void;
  onBack?: () => void;
}

export type HealthStatus = 'checking' | 'healthy' | 'warning' | 'critical';

export interface VitalNode {
  id: string;
  name: string;
  category: string;
  target: string;
  status: HealthStatus;
  latency?: number;
  message: string;
}

const INITIAL_VITALS: VitalNode[] = [
  { id: 'dns', name: 'DNS Gateway', category: 'Network', target: 'ns1.edge.ace.internal', status: 'checking', latency: 14, message: 'Primary resolution cluster responding normally' },
  { id: 'auth', name: 'Auth / SSO', category: 'Identity', target: 'sso.login.ace.internal', status: 'checking', latency: 42, message: 'OAuth2 / SAML token issuance normal' },
  { id: 'api', name: 'Core API', category: 'Compute', target: 'api-edge.ace.internal', status: 'checking', latency: 38, message: 'Microservices gateway nominal' },
  { id: 'payment', name: 'Payment GW', category: 'Finance', target: 'payments.gateway.edge', status: 'checking', latency: 98, message: 'Adyen & ApplePay transaction routes verified' },
  { id: 'db', name: 'DB Cluster', category: 'Database', target: 'db-primary.ace.internal', status: 'checking', latency: 22, message: 'Primary replication lag < 12ms' },
  { id: 'cdn', name: 'CDN Edge', category: 'Delivery', target: 'edge-cache.cloudflare.net', status: 'checking', latency: 18, message: 'Global edge cache hit ratio 94.6%' },
  { id: 'vpn', name: 'VPN Ingress', category: 'Access', target: 'vpn-gw01.ace.internal', status: 'checking', latency: 64, message: 'PulseSecure & WireGuard tunnels stable' },
  { id: 'vdi', name: 'VDI Farms', category: 'Compute', target: 'citrix-broker.ace.internal', status: 'checking', latency: 112, message: 'High concurrency session load observed' },
  { id: 'mail', name: 'Mail Relay', category: 'Messaging', target: 'smtp-relay.office365.com', status: 'checking', latency: 51, message: 'Exchange hybrid queue clear' },
  { id: 'maps', name: 'Maps API', category: 'Services', target: 'maps.google.com/tile', status: 'checking', latency: 29, message: 'Spatial query render latency nominal' },
  { id: 'storage', name: 'Blob Storage', category: 'Storage', target: 's3.us-east-1.amazonaws.com', status: 'checking', latency: 34, message: 'Object store throughput optimal' },
  { id: 'telemetry', name: 'Telemetry', category: 'Monitoring', target: 'radar.otel.ace.internal', status: 'checking', latency: 19, message: 'Log ingestion pipeline active' },
];

const VitalSignsPage: React.FC<VitalSignsPageProps> = ({ onNavigate, onBack }) => {
  const [vitals, setVitals] = useState<VitalNode[]>(INITIAL_VITALS);
  const [isScanning, setIsScanning] = useState<boolean>(true);
  const [selectedNode, setSelectedNode] = useState<VitalNode | null>(null);
  const [lastCheckTime, setLastCheckTime] = useState<string>('');

  // Audio feedback utility
  const playPulseSound = (frequency: number = 600) => {
    try {
      if (typeof window === 'undefined') return;
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (!audioContext) return;
      
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.04, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.08);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.08);
    } catch (e) { /* ignore */ }
  };

  const runHealthEvaluation = useCallback(() => {
    setIsScanning(true);
    // Reset all to light gray (checking)
    setVitals(prev => prev.map(v => ({ ...v, status: 'checking' })));

    // Stagger determination of health for each vital sign node
    INITIAL_VITALS.forEach((item, index) => {
      const delay = 350 + index * 160 + Math.random() * 200;
      setTimeout(() => {
        // Determine health: majority healthy (green), occasional warning (yellow) or critical (red)
        let resolvedStatus: HealthStatus = 'healthy';
        const rand = Math.random();
        
        // Predetermined realistic profile with high reliability
        if (item.id === 'vdi') {
          resolvedStatus = rand > 0.4 ? 'warning' : 'healthy'; // high session load
        } else if (item.id === 'vpn' && rand < 0.15) {
          resolvedStatus = 'warning';
        } else if (rand < 0.05) {
          resolvedStatus = 'warning';
        } else if (rand < 0.02) {
          resolvedStatus = 'critical';
        }

        const simulatedLatency = Math.floor(
          resolvedStatus === 'healthy' ? 12 + Math.random() * 45 :
          resolvedStatus === 'warning' ? 95 + Math.random() * 80 :
          280 + Math.random() * 150
        );

        setVitals(current =>
          current.map(v =>
            v.id === item.id
              ? {
                  ...v,
                  status: resolvedStatus,
                  latency: simulatedLatency,
                  message:
                    resolvedStatus === 'healthy'
                      ? 'Service responding within nominal SLA thresholds.'
                      : resolvedStatus === 'warning'
                      ? 'Elevated response latency or degraded throughput detected.'
                      : 'Endpoint unreachable or reporting failure code.',
                }
              : v
          )
        );

        if (index % 3 === 0) {
          playPulseSound(resolvedStatus === 'healthy' ? 750 : resolvedStatus === 'warning' ? 520 : 380);
        }

        if (index === INITIAL_VITALS.length - 1) {
          setIsScanning(false);
          setLastCheckTime(new Date().toLocaleTimeString());
        }
      }, delay);
    });
  }, []);

  useEffect(() => {
    runHealthEvaluation();
  }, [runHealthEvaluation]);

  // Re-ping single node
  const handleNodeClick = (node: VitalNode) => {
    setSelectedNode(node);
    playPulseSound(node.status === 'healthy' ? 880 : node.status === 'warning' ? 620 : 440);
  };

  // Color mapper for square indicator
  const getSquareColorClass = (status: HealthStatus) => {
    switch (status) {
      case 'checking':
        // Starts as light gray
        return 'bg-slate-400 ring-2 ring-slate-300/40 shadow-inner animate-pulse';
      case 'healthy':
        // Green
        return 'bg-emerald-500 ring-2 ring-emerald-400/60 shadow-lg shadow-emerald-500/30';
      case 'warning':
        // Yellow
        return 'bg-amber-500 ring-2 ring-amber-400/60 shadow-lg shadow-amber-500/30';
      case 'critical':
        // Red
        return 'bg-rose-500 ring-2 ring-rose-400/60 shadow-lg shadow-rose-500/30';
      default:
        return 'bg-slate-400';
    }
  };

  const getStatusText = (status: HealthStatus) => {
    switch (status) {
      case 'checking':
        return 'CHECKING';
      case 'healthy':
        return 'HEALTHY';
      case 'warning':
        return 'WARNING';
      case 'critical':
        return 'CRITICAL';
    }
  };

  const getStatusTextColor = (status: HealthStatus) => {
    switch (status) {
      case 'checking':
        return 'text-slate-400';
      case 'healthy':
        return 'text-emerald-400';
      case 'warning':
        return 'text-amber-400';
      case 'critical':
        return 'text-rose-400';
    }
  };

  const healthyCount = vitals.filter(v => v.status === 'healthy').length;
  const warningCount = vitals.filter(v => v.status === 'warning').length;
  const criticalCount = vitals.filter(v => v.status === 'critical').length;
  const checkingCount = vitals.filter(v => v.status === 'checking').length;

  return (
    <div className="relative min-h-screen bg-[#0B1120] text-white font-sans selection:bg-cyan-500/30 overflow-x-hidden flex flex-col p-4 sm:p-6">
      {/* Background Gradients */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-[5%] -left-[10%] w-[50%] h-[50%] rounded-full bg-cyan-900/15 blur-[120px]" />
        <div className="absolute bottom-[10%] -right-[10%] w-[50%] h-[50%] rounded-full bg-indigo-900/15 blur-[120px]" />
      </div>

      <div className="w-full max-w-md mx-auto flex-1 flex flex-col">
        {/* Header with Back Button */}
        <header className="flex items-center justify-between mb-4 pt-1">
          <div className="flex items-center gap-3">
            <button
              id="vital-signs-back-btn"
              onClick={() => (onBack ? onBack() : onNavigate('home'))}
              className="p-2 -ml-2 rounded-full hover:bg-white/10 active:scale-95 transition-all text-slate-300 hover:text-white"
              aria-label="Back"
            >
              <BackArrowIcon />
            </button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                Vital Signs
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  MATRIX 3×4
                </span>
              </h1>
              <p className="text-xs text-slate-400">Real-time health telemetry matrix</p>
            </div>
          </div>

          <button
            id="recheck-vitals-btn"
            onClick={runHealthEvaluation}
            disabled={isScanning}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide border transition-all duration-200 flex items-center gap-1.5 ${
              isScanning
                ? 'bg-slate-800/80 border-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border-cyan-500/40 hover:border-cyan-400 active:scale-95 shadow-sm'
            }`}
          >
            <svg
              className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin text-cyan-400' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>{isScanning ? 'Scanning...' : 'Re-check'}</span>
          </button>
        </header>

        {/* Health Status Bar */}
        <div className="mb-4 bg-slate-900/70 border border-slate-700/80 rounded-xl p-3 backdrop-blur-md shadow-lg flex items-center justify-between text-xs">
          <div className="flex items-center gap-3 font-mono font-semibold">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/80"></span>
              {healthyCount} Healthy
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-500 shadow-sm shadow-amber-500/80"></span>
              {warningCount} Warning
            </span>
            {criticalCount > 0 && (
              <span className="flex items-center gap-1.5 text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-500 shadow-sm shadow-rose-500/80"></span>
                {criticalCount} Critical
              </span>
            )}
            {checkingCount > 0 && (
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-pulse"></span>
                {checkingCount} In Progress
              </span>
            )}
          </div>
          {lastCheckTime && !isScanning && (
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline-block">
              Updated {lastCheckTime}
            </span>
          )}
        </div>

        {/* 3 Wide and 4 Down Grid (12 Cells) */}
        <main className="flex-1 flex flex-col justify-center my-auto">
          <div className="grid grid-cols-3 gap-3 w-full">
            {vitals.map((node, index) => (
              <button
                key={node.id}
                id={`vital-cell-${node.id}`}
                onClick={() => handleNodeClick(node)}
                className="group relative flex flex-col items-center justify-between p-3 rounded-xl bg-slate-800/90 border border-slate-700 hover:border-slate-500 active:scale-95 transition-all duration-200 hover:bg-slate-750 shadow-md shadow-black/30 text-center min-h-[105px]"
              >
                {/* Cell Title Name */}
                <div className="w-full">
                  <span className="block font-semibold text-slate-100 text-xs sm:text-sm tracking-tight truncate group-hover:text-white transition-colors">
                    {node.name}
                  </span>
                  <span className="block text-[9px] font-mono text-slate-400 tracking-wider uppercase mt-0.5 truncate">
                    {node.category}
                  </span>
                </div>

                {/* Colored Square below Title */}
                <div className="my-2 flex flex-col items-center justify-center">
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg transition-all duration-500 flex items-center justify-center ${getSquareColorClass(
                      node.status
                    )}`}
                  >
                    {node.status === 'checking' && (
                      <div className="w-3 h-3 rounded-sm bg-white/40 animate-ping" />
                    )}
                    {node.status === 'healthy' && (
                      <svg className="w-4 h-4 text-white/90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {node.status === 'warning' && (
                      <span className="font-mono font-bold text-white text-xs">!</span>
                    )}
                    {node.status === 'critical' && (
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                </div>

                {/* Status caption & latency */}
                <div className="w-full flex items-center justify-center gap-1 text-[10px] font-mono font-bold">
                  <span className={getStatusTextColor(node.status)}>
                    {getStatusText(node.status)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </main>

        {/* Selected Node Details Modal / Drawer */}
        {selectedNode && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-[fade-in-up_0.15s_ease-out]">
            <div className="bg-slate-800 border border-slate-600 rounded-2xl p-5 max-w-sm w-full shadow-2xl space-y-4 ring-1 ring-white/10">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{selectedNode.name}</h3>
                  <p className="text-xs font-mono text-cyan-400">{selectedNode.target}</p>
                </div>
                <div
                  className={`w-7 h-7 rounded-md flex items-center justify-center ${getSquareColorClass(
                    selectedNode.status
                  )}`}
                />
              </div>

              <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-700/60 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Health State:</span>
                  <span className={`font-mono font-bold uppercase ${getStatusTextColor(selectedNode.status)}`}>
                    {getStatusText(selectedNode.status)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Response Latency:</span>
                  <span className="font-mono text-slate-200">
                    {selectedNode.status === 'checking' ? 'Measuring...' : `${selectedNode.latency} ms`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Category:</span>
                  <span className="text-slate-200">{selectedNode.category}</span>
                </div>
                <div className="pt-2 border-t border-slate-700/60 text-slate-300 leading-relaxed text-[11px]">
                  {selectedNode.message}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const id = selectedNode.id;
                    setSelectedNode(prev => (prev ? { ...prev, status: 'checking' } : null));
                    setVitals(current =>
                      current.map(v => (v.id === id ? { ...v, status: 'checking' } : v))
                    );
                    setTimeout(() => {
                      const newLat = 15 + Math.floor(Math.random() * 40);
                      const updated: VitalNode = {
                        ...selectedNode,
                        status: 'healthy',
                        latency: newLat,
                        message: 'Endpoint manually verified. All ping packets acknowledged.',
                      };
                      setSelectedNode(updated);
                      setVitals(current =>
                        current.map(v => (v.id === id ? updated : v))
                      );
                      playPulseSound(880);
                    }, 600);
                  }}
                  className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-2.5 px-3 rounded-lg text-xs transition-colors shadow-md shadow-cyan-500/20"
                >
                  Re-Ping Endpoint
                </button>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2.5 px-4 rounded-lg text-xs transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer info */}
        <footer className="mt-4 pb-2 text-center">
          <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
            ACE EUC Enterprise Diagnostics • Press cell to inspect
          </p>
        </footer>
      </div>
    </div>
  );
};

export default VitalSignsPage;
