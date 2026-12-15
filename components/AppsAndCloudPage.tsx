/**
 * Unified Applications & Cloud Providers Status Page
 *
 * Combines "ACE App Cloud Service Status" and "EdgeWatch By Cloud Provider"
 * into a single deduplicated monitoring directory.
 *
 * Overlapping services that share the same underlying check are merged into
 * unified tiles named for both application and infrastructure terminology
 * (e.g., "AWS & E-Commerce", "Azure & SSO", "Cloudflare & Claims Suite").
 */

import React, { useState, useMemo } from 'react';
import type { Page } from '../App';
import SalesforceTrustModal, { TrustProductId } from './SalesforceTrustModal';
import {
  BackArrowIcon,
  FamilyIcon,
  TableauIcon,
  MuleSoftIcon,
  CaDmvIcon,
  GuidewireIcon,
  SalesforceIcon,
  GitHubIcon,
  MSEntraIcon,
  MSTeamsIcon,
  SearchEyeIcon,
  ComputerIcon,
  MobilePassIcon,
  OpenTextIcon,
  VerizonIcon,
  CloudflareIcon,
  GenesysIcon,
  AWSIcon,
  AzureIcon,
  AzureHealthIcon,
  BingIcon,
  GoogleMapsIcon,
  Microsoft365Icon,
  OutlookIcon,
  IntuneIcon,
  AdyenIcon,
  AppleIcon,
  GoogleColorIcon,
} from './icons';

interface AppsAndCloudPageProps {
  onNavigate: (page: Page) => void;
}

interface ServiceTileConfig {
  id: string;
  icon: React.ReactNode;
  title: React.ReactNode;
  searchTitle?: string;
  subtitle?: string;
  keywords?: string;
  onClick: () => void;
}

interface TileProps {
  icon: React.ReactNode;
  title: React.ReactNode;
  subtitle?: string;
  onClick?: () => void;
  disabled?: boolean;
}

const ServiceTile: React.FC<TileProps> = ({ icon, title, subtitle, onClick, disabled = false }) => {
  const baseClasses =
    'edgewatch-card border border-sky-300/25 rounded-2xl p-4 flex flex-col items-center justify-center aspect-square text-center space-y-2.5 transition-all duration-200 shadow-[0_8px_24px_rgba(2,8,23,0.6)]';
  const interactiveClasses = 'hover:border-sky-300/60 hover:scale-[1.02] transform cursor-pointer active:scale-95';
  const disabledClasses = 'opacity-50 cursor-not-allowed';

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${disabled ? disabledClasses : interactiveClasses}`}
    >
      <div className="flex items-center justify-center p-2.5 rounded-xl bg-[#071630]/85 border-[1.5px] border-sky-400/50 shadow-[0_0_14px_rgba(56,189,248,0.2)]">
        {icon}
      </div>
      <div className="flex flex-col items-center leading-tight">
        <span className="font-bold text-sm text-white">{title}</span>
        {subtitle && <span className="text-[11px] text-slate-300/85 mt-1 font-normal leading-snug">{subtitle}</span>}
      </div>
    </button>
  );
};

const MessageBox: React.FC<{ isOpen: boolean; message: string; onConfirm: () => void; onCancel: () => void }> = ({
  isOpen,
  message,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 border border-slate-600 rounded-xl shadow-2xl max-w-sm w-full p-6 text-center ring-1 ring-white/10">
        <p className="text-white text-base mb-6 leading-relaxed">{message}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onCancel}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2.5 px-4 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors shadow-lg shadow-cyan-500/20"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

const AppsAndCloudPage: React.FC<AppsAndCloudPageProps> = ({ onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [popupState, setPopupState] = useState<{ isOpen: boolean; message: string; onConfirm: () => void }>({
    isOpen: false,
    message: '',
    onConfirm: () => {},
  });
  const [activeTrustTarget, setActiveTrustTarget] = useState<TrustProductId | null>(null);

  const closePopup = () => {
    setPopupState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleRadarClick = () => {
    onNavigate('radar-status');
  };

  const handleSalesforceClick = () => {
    setActiveTrustTarget('salesforce');
  };

  const handleTableauClick = () => {
    setActiveTrustTarget('tableau');
  };

  const handleMulesoftClick = () => {
    setActiveTrustTarget('mulesoft');
  };

  const handleCloudflareClick = () => {
    setPopupState({
      isOpen: true,
      message: 'This test is still in beta and access to results may vary.',
      onConfirm: () => {
        closePopup();
        onNavigate('cloudflare-status');
      },
    });
  };

  const openExternal = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const tiles: ServiceTileConfig[] = [
    // Pinned core platforms (shared by both App & Cloud views)
    {
      id: 'guidewire',
      icon: <GuidewireIcon className="h-9 w-9" />,
      title: 'Guidewire',
      subtitle: 'Health Check',
      keywords: 'claimcenter policycenter billingcenter insurance',
      onClick: () => onNavigate('guidewire'),
    },
    {
      id: 'genesys',
      icon: <GenesysIcon className="h-9 w-9" />,
      title: 'GENESYS',
      subtitle: 'Health Check',
      keywords: 'call center contact phone purecloud',
      onClick: () => onNavigate('genesys'),
    },
    {
      id: 'salesforce',
      icon: <SalesforceIcon className="h-9 w-9" />,
      title: 'Salesforce',
      subtitle: 'Status Board',
      keywords: 'crm cloud status',
      onClick: handleSalesforceClick,
    },

    // Combined App + Cloud Provider tiles (same underlying check)
    {
      id: 'aws-ecommerce',
      icon: <AWSIcon className="h-9 w-9" />,
      title: 'AWS & E-Commerce',
      subtitle: 'Cloud / Storefront • Health Check',
      keywords: 'amazon web services aws ecommerce storefront cloud downdetector',
      onClick: () => onNavigate('aws'),
    },
    {
      id: 'azure-sso',
      icon: <AzureIcon className="h-9 w-9" />,
      title: 'Azure & SSO',
      subtitle: 'Cloud / Auth • Health Check',
      keywords: 'microsoft azure sso single sign on windows login downdetector',
      onClick: () => onNavigate('azure'),
    },
    {
      id: 'cloudflare-claims',
      icon: <CloudflareIcon className="h-9 w-9" />,
      title: 'Cloudflare & Claims Suite',
      subtitle: 'Claims Pay, TLO, N2uitive & ISO',
      keywords: 'cloudflare claims pay tlo n2uitive iso cdn waf',
      onClick: handleCloudflareClick,
    },

    // Official Microsoft Azure Service Health (distinct URL from DownDetector)
    {
      id: 'azure-health',
      icon: <AzureHealthIcon className="h-9 w-9" />,
      title: 'Azure Service Health',
      subtitle: 'Official MS Portal',
      keywords: 'microsoft azure portal service issues official',
      onClick: () => openExternal('https://portal.azure.com/#view/Microsoft_Azure_Health/AzureHealthBrowseBlade/~/serviceIssues'),
    },

    // Maps & ERS Dispatch Validation
    {
      id: 'radar',
      icon: <FamilyIcon />,
      title: 'ERS Dispatch Maps Validation',
      subtitle: 'Bing & Google Maps',
      keywords: 'ers dispatch maps validation radar member validation bing google',
      onClick: handleRadarClick,
    },
    {
      id: 'bing-maps',
      icon: <BingIcon className="h-9 w-9" />,
      title: 'Bing Maps',
      subtitle: 'Map Diagnostic',
      keywords: 'microsoft bing maps location',
      onClick: () => onNavigate('bing'),
    },
    {
      id: 'google-maps',
      icon: <GoogleMapsIcon className="h-9 w-9" />,
      title: 'Google Maps',
      subtitle: 'Map Diagnostic',
      keywords: 'google maps location geo',
      onClick: () => onNavigate('googlemaps'),
    },

    // Salesforce Ecosystem Products
    {
      id: 'tableau',
      icon: <TableauIcon className="h-9 w-9" />,
      title: 'Tableau',
      subtitle: 'Salesforce Analytics',
      keywords: 'bi dashboard analytics salesforce',
      onClick: handleTableauClick,
    },
    {
      id: 'mulesoft',
      icon: <MuleSoftIcon className="h-9 w-9" />,
      title: 'MuleSoft',
      subtitle: 'Salesforce Integration',
      keywords: 'api integration salesforce anypoint',
      onClick: handleMulesoftClick,
    },

    // Microsoft Productivity & Identity Stack
    {
      id: 'microsoft-365',
      icon: <Microsoft365Icon className="h-9 w-9" />,
      title: 'Microsoft 365',
      subtitle: 'Suite • Health Check',
      keywords: 'm365 office 365 word excel sharepoint downdetector',
      onClick: () => onNavigate('microsoft'),
    },
    {
      id: 'ms-entra',
      icon: <MSEntraIcon className="h-9 w-9" />,
      title: 'MS Entra',
      subtitle: 'Identity • Health Check',
      keywords: 'microsoft entra id active directory ad auth downdetector',
      onClick: () => onNavigate('msentra'),
    },
    {
      id: 'ms-teams',
      icon: <MSTeamsIcon className="h-9 w-9" />,
      title: 'MS Teams',
      subtitle: 'Collab • Health Check',
      keywords: 'microsoft teams chat video meetings downdetector',
      onClick: () => onNavigate('msteams'),
    },
    {
      id: 'outlook',
      icon: <OutlookIcon className="h-9 w-9" />,
      title: 'Outlook',
      subtitle: 'Email • Health Check',
      keywords: 'microsoft exchange email mail downdetector',
      onClick: () => onNavigate('outlook'),
    },
    {
      id: 'intune',
      icon: <IntuneIcon className="h-9 w-9" />,
      title: 'Intune',
      subtitle: 'MDM • Health Check',
      keywords: 'microsoft intune endpoint device management mobile statusgator',
      onClick: () => onNavigate('intune'),
    },

    // DevOps & External Services
    {
      id: 'github',
      icon: <GitHubIcon className="h-9 w-9 text-white" />,
      title: 'GitHub',
      subtitle: 'DevOps • Health Check',
      keywords: 'git actions ci cd code repositories copilot status',
      onClick: () => onNavigate('github'),
    },
    {
      id: 'ca-dmv',
      icon: <CaDmvIcon className="h-9 w-9" />,
      title: 'CA DMV',
      subtitle: 'External • DownDetector',
      keywords: 'california dmv motor vehicles registration',
      onClick: () => openExternal('https://downdetector.com/status/california-dmv/'),
    },
    {
      id: 'mobilepass',
      icon: <MobilePassIcon className="h-9 w-9" />,
      title: 'MobilePass',
      subtitle: 'Thales / SafeNet MFA',
      keywords: 'mobilepass mobilepass+ thales safenet sta mfa otp push token authentication',
      onClick: () => onNavigate('mobilepass'),
    },
    {
      id: 'adyen',
      icon: <AdyenIcon className="h-9 w-9" />,
      title: 'Adyen',
      subtitle: 'Payments • Health Check',
      keywords: 'adyen payments credit card gateway checkout status',
      onClick: () => onNavigate('adyen'),
    },
    {
      id: 'apple-services',
      icon: <AppleIcon className="h-9 w-9" />,
      title: (
        <>
          Apple Services
          <br />
          (Apple Pay)
        </>
      ),
      searchTitle: 'Apple Services (Apple Pay)',
      subtitle: 'Health Check',
      keywords: 'apple pay apple services icloud app store wallet apple cash card system status payments',
      onClick: () => onNavigate('apple-services'),
    },
    {
      id: 'google-pay',
      icon: <GoogleColorIcon className="h-9 w-9" />,
      title: 'GooglePay',
      subtitle: 'Payments • Health Check',
      keywords: 'google pay googlepay android web checkout spa api status payments',
      onClick: () => onNavigate('googlepay'),
    },
    {
      id: 'opentext',
      icon: <OpenTextIcon className="h-9 w-9" />,
      title: 'OpenText',
      subtitle: 'ECM • Health Check',
      keywords: 'opentext ecm document management statusgator health',
      onClick: () => onNavigate('opentext'),
    },
    {
      id: 'verizon',
      icon: <VerizonIcon className="h-9 w-9" />,
      title: 'Verizon',
      subtitle: 'Internet Test',
      keywords: 'verizon internet broadband carrier network speed ping test',
      onClick: () => onNavigate('verizon'),
    },
    {
      id: 'remote-access',
      icon: <ComputerIcon className="h-9 w-9 text-emerald-400" />,
      title: 'Remote Access Portals',
      subtitle: 'VPN, Citrix & F5 Gateways',
      keywords: 'remote access portals vpn pulsesecure citrix big-ip f5 ingress gateway',
      onClick: () => onNavigate('aceingress'),
    },
  ];

  const filteredTiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tiles;
    return tiles.filter((t) => {
      const titleText = t.searchTitle ?? (typeof t.title === 'string' ? t.title : '');
      return (
        titleText.toLowerCase().includes(q) ||
        (t.subtitle && t.subtitle.toLowerCase().includes(q)) ||
        (t.keywords && t.keywords.toLowerCase().includes(q))
      );
    });
  }, [searchQuery]);

  return (
    <div className="flex flex-col min-h-screen px-5 pt-4 pb-10 relative edgewatch-bg text-white">
      <MessageBox
        isOpen={popupState.isOpen}
        message={popupState.message}
        onConfirm={popupState.onConfirm}
        onCancel={closePopup}
      />

      <SalesforceTrustModal
        targetId={activeTrustTarget}
        onClose={() => setActiveTrustTarget(null)}
      />

      <header className="mb-5">
        <div className="flex items-center">
          <button
            onClick={() => onNavigate('home')}
            className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors"
            aria-label="Back to Home"
          >
            <BackArrowIcon />
          </button>
          <div className="ml-2">
            <h1 className="text-xl font-bold tracking-tight">ACE Apps & Cloud Status</h1>
            <div className="h-[1.5px] w-14 bg-gradient-to-r from-amber-400/90 to-transparent my-1" />
            <p className="text-xs text-slate-300/80">Apps, cloud providers &amp; remote access</p>
          </div>
        </div>

        {/* Quick Search Filter */}
        <div className="relative mt-4">
          <SearchEyeIcon className="h-4 w-4 text-sky-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter apps or cloud providers (e.g. AWS, SSO, Claims)..."
            className="w-full edgewatch-card border border-sky-300/20 rounded-xl pl-10 pr-8 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400/60 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </header>

      {filteredTiles.length === 0 ? (
        <div className="flex-grow flex flex-col items-center justify-center text-center py-12 px-4 text-slate-400">
          <p className="text-sm font-medium">No services match "{searchQuery}"</p>
          <button
            onClick={() => setSearchQuery('')}
            className="mt-3 text-xs text-cyan-400 hover:text-cyan-300 underline"
          >
            Show all {tiles.length} services
          </button>
        </div>
      ) : (
        <main className="grid grid-cols-2 gap-4">
          {filteredTiles.map((tile) => (
            <ServiceTile
              key={tile.id}
              icon={tile.icon}
              title={tile.title}
              subtitle={tile.subtitle}
              onClick={tile.onClick}
            />
          ))}
        </main>
      )}
    </div>
  );
};

export default AppsAndCloudPage;
