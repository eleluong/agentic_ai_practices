import { lazy, Suspense, useState, useEffect } from 'react';
import Header from './components/Header';
import CommandPalette from './components/CommandPalette';
import PortalLanding from './components/PortalLanding';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { translations } from './data/translations';
import { HUB_REGISTRY } from './data/hubRegistry';
import { getPathView, getViewPath, type AppView } from './utils/router';

// Route-level code splitting for each engineering hub
const Hero = lazy(() => import('./components/Hero'));
const TrustBadges = lazy(() => import('./components/TrustBadges'));
const ThemeExplorer = lazy(() => import('./components/ThemeExplorer'));
const GovernanceStack = lazy(() => import('./components/GovernanceStack'));
const ScenarioSimulator = lazy(() => import('./components/ScenarioSimulator'));
const GovernanceMatrix = lazy(() => import('./components/GovernanceMatrix'));
const PlaybookConsole = lazy(() => import('./components/PlaybookConsole'));
const GeneralSynthesis = lazy(() => import('./components/GeneralSynthesis'));
const AIOptimization = lazy(() => import('./components/AIOptimization'));
const AIPatterns = lazy(() => import('./components/AIPatterns'));
const AgentTypesBlog = lazy(() => import('./components/AgentTypesBlog'));
const AgenticDebug = lazy(() => import('./components/AgenticDebug'));
const QuantizationHub = lazy(() => import('./components/quantization/QuantizationHub'));
const InferenceHub = lazy(() => import('./components/InferenceHub'));

const HubLoadingFallback = () => (
  <div className="nl-card py-16 text-center space-y-3">
    <div className="w-6 h-6 rounded-full border-2 border-[#C9A84C] border-t-transparent animate-spin mx-auto" />
    <div className="font-mono text-[12px] text-[#7E7A71] uppercase tracking-[1px]">
      Loading Engineering Hub…
    </div>
  </div>
);

function AppContent() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { lang } = useLanguage();
  const t = translations[lang];

  const currentView = getPathView(currentPath);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentView]);

  const navigateTo = (view: AppView, sectionId?: string) => {
    const path = getViewPath(view);
    if (path !== currentPath) {
      window.history.pushState(null, '', path);
      setCurrentPath(path);
    }
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 140);
    }
  };

  const scrollToSection = (id: string) => {
    if (id === 'root') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="root-container" className="relative min-h-screen bg-[#0C0C0E] text-[#F2F0EB]">
      {/* Subtle Obsidian Warm Gold Radial Ambient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_80%_45%_at_50%_-10%,rgba(201,168,76,0.07),transparent_70%)]"
      />

      {/* Sticky Navigation Header */}
      <Header
        currentView={currentView}
        setCurrentView={(view) => navigateTo(view)}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      {/* Global Command Palette (⌘K) */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelect={navigateTo}
      />

      {/* Main Page Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {currentView === 'portal' && (
          <PortalLanding
            onSelectTopic={(view) => navigateTo(view)}
            onOpenPalette={() => setPaletteOpen(true)}
          />
        )}

        <Suspense fallback={<HubLoadingFallback />}>
          {currentView === 'governance' && (
            <>
              <Hero scrollToSection={scrollToSection} />
              <TrustBadges />
              <ThemeExplorer />
              <GovernanceStack />
              <ScenarioSimulator />
              <GovernanceMatrix />
              <PlaybookConsole />
              <GeneralSynthesis onNavigate={navigateTo} />
            </>
          )}

          {currentView === 'optimization' && <AIOptimization onNavigate={navigateTo} />}
          {currentView === 'patterns' && <AIPatterns onNavigate={navigateTo} />}
          {currentView === 'agentic' && <AgentTypesBlog onNavigate={navigateTo} />}
          {currentView === 'debug' && <AgenticDebug onNavigate={navigateTo} />}
          {currentView === 'quantization' && (
            <QuantizationHub scrollToSection={scrollToSection} onNavigate={navigateTo} />
          )}
          {currentView === 'inference' && (
            <InferenceHub scrollToSection={scrollToSection} onNavigate={navigateTo} />
          )}
        </Suspense>
      </main>

      {/* NoirLuxe Footer */}
      <footer className="border-t border-[rgba(242,240,235,0.08)] py-10 bg-[#060607] text-[12px] text-[#7E7A71] relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="font-display text-[20px] font-bold text-[#F2F0EB] mb-1">
              Universal AI Practices
            </div>
            <p className="text-[#B0ABA0]">
              {currentView === 'portal' && t.footer.portalText}
              {currentView === 'governance' && t.footer.govText}
              {currentView === 'optimization' && t.footer.optText}
              {currentView === 'patterns' && t.footer.patternsText}
              {currentView === 'agentic' && t.footer.agenticText}
              {currentView === 'debug' && t.footer.debugText}
              {currentView === 'quantization' && t.footer.quantizationText}
              {currentView === 'inference' && t.footer.inferenceText}
            </p>
            <p className="mt-1">
              {t.footer.copyText} ·{' '}
              <span className="font-mono text-[#7E7A71]">
                {lang === 'vi' ? 'Kiểm chứng nội dung: 2026' : 'Content verified: 2026'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {HUB_REGISTRY.map((hub) => (
              <button
                key={hub.id}
                type="button"
                onClick={() => navigateTo(hub.id)}
                className={`px-2.5 py-1 rounded-[4px] font-mono text-[11px] border transition cursor-pointer ${
                  currentView === hub.id
                    ? 'border-[#C9A84C] text-[#C9A84C] bg-[#C9A84C]/10'
                    : 'border-[rgba(242,240,235,0.08)] text-[#7E7A71] hover:text-[#F2F0EB] hover:border-[rgba(242,240,235,0.16)]'
                }`}
              >
                {lang === 'vi' ? hub.shortTitleVi : hub.shortTitle}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
