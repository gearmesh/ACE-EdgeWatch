
/**
 * Root Application Component
 *
 * Responsibilities:
 * - Manages the global navigation state (Custom router implementation via `currentPage` state).
 * - Controls the application lifecycle (Splash screen -> Main Content).
 * - Handles global "Back" button interception to prevent accidental app closure on mobile.
 * - Initializes Text-to-Speech (TTS) for the welcome message.
 */

import React, { useState, useCallback, useEffect } from 'react';
import HomePage from './components/HomePage';
import AppsAndCloudPage from './components/AppsAndCloudPage';
import ServicePage from './components/ServicePage';
import SplashScreen from './components/SplashScreen';
import PulseSecurePage from './components/PulseSecurePage';
import RemoteAccessPage from './components/RemoteAccessPage';
import CitrixPage from './components/CitrixPage';
import BigIPPage from './components/BigIPPage';
import SmartITPage from './components/SmartITPage';
import RadarStatusPage from './components/RadarStatusPage';
import CloudflareStatusPage from './components/CloudflareStatusPage';
import SharePage from './components/SharePage';
import HelpPage from './components/HelpPage';
import GenesysPage from './components/GenesysPage';
import GuidewirePage from './components/GuidewirePage';
import BingMapsPage from './components/BingMapsPage';
import GoogleMapsPage from './components/GoogleMapsPage';
import AboutPage from './components/AboutPage';
import VitalSignsPage from './components/VitalSignsPage';
import VerizonTestPage from './components/VerizonTestPage';
import CustomTilesPage from './components/CustomTilesPage';
import MobilePassPage from './components/MobilePassPage';
import AwsHealthPage from './components/AwsHealthPage';
import AzureHealthPage from './components/AzureHealthPage';
import Microsoft365HealthPage from './components/Microsoft365HealthPage';
import MsEntraHealthPage from './components/MsEntraHealthPage';
import MsTeamsHealthPage from './components/MsTeamsHealthPage';
import OutlookHealthPage from './components/OutlookHealthPage';
import IntuneHealthPage from './components/IntuneHealthPage';
import AdyenHealthPage from './components/AdyenHealthPage';
import AppleServicesHealthPage from './components/AppleServicesHealthPage';
import GitHubHealthPage from './components/GitHubHealthPage';
import GooglePayHealthPage from './components/GooglePayHealthPage';
import OpenTextHealthPage from './components/OpenTextHealthPage';

export type Page = 
  'home' | 
  'apps-cloud' | 
  'application' | 
  'ecommerce' | 
  'outlook' | 
  'intune' | 
  'sso' |
  'cloudprovider' |
  'bing' |
  'googlemaps' |
  'azure' |
  'aws' |
  'microsoft' |
  'msentra' |
  'msteams' |
  'salesforce' |
  'pulsesecure' |
  'aceingress' |
  'citrix' |
  'bigip' |
  'smartit' |
  'radar-status' |
  'cloudflare-status' |
  'share' |
  'help' |
  'about' |
  'genesys' |
  'guidewire' |
  'vitalsigns' |
  'verizon' |
  'custom-tiles' |
  'mobilepass' |
  'adyen' |
  'apple-services' |
  'github' |
  'googlepay' |
  'opentext';

// Exit Confirmation Modal Component
const ExitConfirmationModal: React.FC<{ isOpen: boolean; onConfirm: () => void; onCancel: () => void }> = ({ isOpen, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] p-4 backdrop-blur-sm animate-[fade-in-up_0.2s_ease-out]">
      <div className="bg-slate-800 border border-slate-600 rounded-xl shadow-2xl max-w-sm w-full p-6 text-center ring-1 ring-white/10">
        <h3 className="text-xl font-bold text-white mb-2">Exit App?</h3>
        <p className="text-slate-300 mb-8 text-sm leading-relaxed">Are you sure you want to leave?</p>
        <div className="flex gap-4 justify-center">
            <button
                onClick={onCancel}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors shadow-lg"
            >
                No
            </button>
            <button
                onClick={onConfirm}
                className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-3 px-4 rounded-lg transition-colors shadow-lg shadow-cyan-500/20"
            >
                Yes
            </button>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [showSplash, setShowSplash] = useState(true);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [previousPage, setPreviousPage] = useState<Page | null>(null);

  // LIFECYCLE: Splash Screen Timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 4000); // 4 seconds

    return () => clearTimeout(timer);
  }, []);

  // EFFECT: Handle Speech Synthesis (Welcome Message)
  useEffect(() => {
    if (!showSplash) {
      const speak = () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const welcomeMessage = new SpeechSynthesisUtterance("Welcome to ACE Edge Watch 2026.");
          const voices = window.speechSynthesis.getVoices();
          let selectedVoice = voices.find(voice => 
            voice.lang === 'en-GB' && 
            (voice.name.includes('Female') || voice.name.toLowerCase().includes('susan') || voice.name.toLowerCase().includes('hazel') || voice.name.toLowerCase().includes('kate'))
          );
          if (!selectedVoice) {
            selectedVoice = voices.find(voice => voice.lang === 'en-GB');
          }
          if (!selectedVoice) {
            selectedVoice = voices.find(voice => 
              voice.lang.startsWith('en') && 
              (voice.name.includes('Female') || voice.name.includes('Zira') || voice.name.includes('Samantha'))
            );
          }
          if (selectedVoice) {
            welcomeMessage.voice = selectedVoice;
          }
          window.speechSynthesis.speak(welcomeMessage);
        }
      };

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const synth = window.speechSynthesis;
        if (synth.getVoices().length === 0) {
          synth.addEventListener('voiceschanged', speak);
        } else {
          speak();
        }
        return () => {
          synth.removeEventListener('voiceschanged', speak);
          synth.cancel();
        };
      }
    }
  }, [showSplash]);

  // EFFECT: Intercept Swipe-to-Close / Back Button on Home Page
  useEffect(() => {
    if (currentPage === 'home' && !showSplash) {
        window.history.pushState({ page: 'home' }, '', window.location.href);
        const handlePopState = (event: PopStateEvent) => {
            event.preventDefault();
            setShowExitConfirm(true);
        };
        window.addEventListener('popstate', handlePopState);
        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    }
  }, [currentPage, showSplash]);

  const handleExitConfirm = () => {
    setShowExitConfirm(false);
    try {
        window.history.back();
    } catch (e) {
        window.close();
    }
  };

  const handleExitCancel = () => {
    setShowExitConfirm(false);
    window.history.pushState({ page: 'home' }, '', window.location.href);
  };

  const navigate = useCallback((page: Page) => {
    setPreviousPage(currentPage);
    setCurrentPage(page);
  }, [currentPage]);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={navigate} />;
      case 'apps-cloud':
      case 'application':
      case 'cloudprovider':
        return <AppsAndCloudPage onNavigate={navigate} />;
      case 'ecommerce':
        return <ServicePage serviceName="E-Commerce" onBack={() => navigate('apps-cloud')} />;
      case 'outlook':
        return <OutlookHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'intune':
        return <IntuneHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'sso':
        return <ServicePage serviceName="SSO" onBack={() => navigate('apps-cloud')} />;
      case 'bing':
        return <BingMapsPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'googlemaps':
        return <GoogleMapsPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'azure':
        return <AzureHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'aws':
        return <AwsHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'microsoft':
        return <Microsoft365HealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'msentra':
        return <MsEntraHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'msteams':
        return <MsTeamsHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'salesforce':
        return <ServicePage serviceName="Salesforce" onBack={() => navigate('apps-cloud')} />;
      case 'pulsesecure':
        return <PulseSecurePage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'aceingress')} />;
      case 'citrix':
        return <CitrixPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'aceingress')} />;
      case 'bigip':
        return <BigIPPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'aceingress')} />;
      case 'aceingress':
        return <RemoteAccessPage onNavigate={navigate} onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'smartit':
        return <SmartITPage onBack={() => navigate('home')} onNavigate={navigate} />;
      case 'radar-status':
        return <RadarStatusPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'cloudflare-status':
        return <CloudflareStatusPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'share':
        return <SharePage onBack={() => navigate('smartit')} />;
      case 'help':
        return <HelpPage onBack={() => navigate('smartit')} />;
      case 'about':
        return <AboutPage onBack={() => navigate('smartit')} />;
      case 'genesys':
        return <GenesysPage onBack={() => navigate(previousPage || 'home')} />;
      case 'guidewire':
        return <GuidewirePage onBack={() => navigate(previousPage || 'home')} />;
      case 'vitalsigns':
        return <VitalSignsPage onNavigate={navigate} onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'home')} />;
      case 'verizon':
        return <VerizonTestPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'custom-tiles':
        return <CustomTilesPage onBack={() => navigate('home')} onNavigate={navigate} />;
      case 'mobilepass':
        return <MobilePassPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'adyen':
        return <AdyenHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'apple-services':
        return <AppleServicesHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'github':
        return <GitHubHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'googlepay':
        return <GooglePayHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      case 'opentext':
        return <OpenTextHealthPage onBack={() => navigate(previousPage === 'custom-tiles' ? 'custom-tiles' : 'apps-cloud')} />;
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <div className="edgewatch-bg min-h-screen text-white font-sans">
      <ExitConfirmationModal 
        isOpen={showExitConfirm} 
        onConfirm={handleExitConfirm} 
        onCancel={handleExitCancel} 
      />
      <div className="container mx-auto max-w-lg">
        {renderPage()}
      </div>
    </div>
  );
};

export default App;
