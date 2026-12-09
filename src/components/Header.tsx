import { useState } from 'react';
import { ChevronDown, Menu, Search, Sparkles, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { HUB_REGISTRY, LAYER_META, type StackLayer } from '../data/hubRegistry';
import type { AppView } from '../utils/router';

interface HeaderProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  onOpenPalette: () => void;
}

const LAYERS: StackLayer[] = ['systems', 'orchestration', 'governance'];

export const Header = ({ currentView, setCurrentView, onOpenPalette }: HeaderProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openLayer, setOpenLayer] = useState<StackLayer | null>(null);
  const { lang, setLang } = useLanguage();

  const activeHub = HUB_REGISTRY.find((h) => h.id === currentView);

  const go = (view: AppView) => {
    setCurrentView(view);
    setOpenLayer(null);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 h-16 bg-[#0C0C0E]/92 backdrop-blur-md border-b border-[rgba(242,240,235,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
        {/* Unified NoirLuxe Brand Mark */}
        <button
          type="button"
          onClick={() => go('portal')}
          className="flex items-center gap-3 text-left cursor-pointer group shrink-0"
        >
          <div className="w-9 h-9 rounded-[8px] bg-[#161618] border border-[#C9A84C]/60 flex items-center justify-center group-hover:shadow-[0_0_8px_rgba(201,168,76,0.2)] transition">
            <Sparkles className="w-4 h-4 text-[#C9A84C]" />
          </div>
          <div>
            <span className="font-display text-[22px] font-bold leading-none text-[#F2F0EB] block">
              Universal AI
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[1.4px] text-[#C9A84C] block mt-0.5">
              {lang === 'vi' ? 'Cẩm nang Kỹ thuật 2026' : 'Production Handbook'}
            </span>
          </div>
        </button>

        {/* Persistent 3-Layer Stack Navigation (Desktop) */}
        <nav className="hidden lg:flex items-center gap-1">
          <button
            type="button"
            onClick={() => go('portal')}
            className={`px-3.5 py-2 text-[13px] font-medium rounded-[8px] transition cursor-pointer ${
              currentView === 'portal'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/40'
                : 'text-[#B0ABA0] hover:text-[#F2F0EB] hover:bg-[rgba(242,240,235,0.05)]'
            }`}
          >
            {lang === 'vi' ? 'Tổng quan' : 'Overview'}
          </button>

          {LAYERS.map((layerKey) => {
            const layerHubs = HUB_REGISTRY.filter((h) => h.layer === layerKey);
            const isLayerActive = activeHub?.layer === layerKey;
            const isOpen = openLayer === layerKey;
            const meta = LAYER_META[layerKey];

            return (
              <div
                key={layerKey}
                className="relative"
                onMouseEnter={() => setOpenLayer(layerKey)}
                onMouseLeave={() => setOpenLayer(null)}
              >
                <button
                  type="button"
                  onClick={() => setOpenLayer(isOpen ? null : layerKey)}
                  className={`px-3.5 py-2 text-[13px] font-medium rounded-[8px] inline-flex items-center gap-1.5 transition cursor-pointer ${
                    isLayerActive
                      ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/40'
                      : 'text-[#B0ABA0] hover:text-[#F2F0EB] hover:bg-[rgba(242,240,235,0.05)] border border-transparent'
                  }`}
                >
                  <span>{lang === 'vi' ? meta.labelVi : meta.label}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full pt-2 w-80 z-50">
                    <div className="bg-[#1E1E21] border border-[rgba(242,240,235,0.12)] rounded-[12px] p-2 shadow-warm-lg">
                      <div className="px-3 py-2 border-b border-[rgba(242,240,235,0.08)] mb-1">
                        <div className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">
                          {lang === 'vi' ? meta.subtitleVi : meta.subtitle}
                        </div>
                      </div>
                      {layerHubs.map((hub) => {
                        const isCurrent = currentView === hub.id;
                        return (
                          <button
                            key={hub.id}
                            type="button"
                            onClick={() => go(hub.id)}
                            className={`w-full text-left px-3 py-2.5 rounded-[8px] transition cursor-pointer block ${
                              isCurrent
                                ? 'bg-[#C9A84C]/12 border border-[#C9A84C]/50'
                                : 'hover:bg-[rgba(242,240,235,0.04)] border border-transparent'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[14px] font-medium ${
                                  isCurrent ? 'text-[#C9A84C]' : 'text-[#F2F0EB]'
                                }`}
                              >
                                {lang === 'vi' ? hub.shortTitleVi : hub.shortTitle}
                              </span>
                              <span className="text-[10px] font-mono text-[#7E7A71]">
                                {hub.metrics[0]}
                              </span>
                            </div>
                            <p className="text-[12px] font-light text-[#B0ABA0] line-clamp-1 mt-0.5">
                              {lang === 'vi' ? hub.taglineVi : hub.tagline}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {activeHub && (
            <span className="hidden xl:inline-flex items-center px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-[0.6px] bg-[#C9A84C]/12 text-[#C9A84C] border border-[#C9A84C]/35">
              {lang === 'vi' ? activeHub.shortTitleVi : activeHub.shortTitle}
            </span>
          )}

          <button
            type="button"
            onClick={onOpenPalette}
            className="h-9 px-3 bg-[#161618] hover:border-[#C9A84C]/60 border border-[rgba(242,240,235,0.12)] rounded-[8px] text-[12px] text-[#B0ABA0] hover:text-[#F2F0EB] inline-flex items-center gap-2 transition cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#C9A84C]" />
            <span className="hidden sm:inline">{lang === 'vi' ? 'Tìm nhanh' : 'Search'}</span>
            <kbd className="hidden md:inline font-mono text-[10px] text-[#7E7A71] bg-[#060607] px-1.5 py-0.5 rounded border border-[rgba(242,240,235,0.08)]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'vi' : 'en')}
            className="h-9 px-3 bg-[#161618] hover:border-[#C9A84C]/60 border border-[rgba(242,240,235,0.12)] rounded-[8px] text-[12px] font-mono font-medium text-[#F2F0EB] transition cursor-pointer"
          >
            {lang === 'en' ? 'VI' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-[8px] text-[#B0ABA0] hover:text-[#F2F0EB] hover:bg-[rgba(242,240,235,0.05)] cursor-pointer"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-16 bottom-0 bg-[#060607]/90 backdrop-blur-md z-40 overflow-y-auto p-4">
          <div className="bg-[#161618] border border-[rgba(242,240,235,0.12)] rounded-[12px] p-4 space-y-5 shadow-warm-lg">
            <button
              type="button"
              onClick={() => go('portal')}
              className={`w-full text-left px-4 py-3 rounded-[8px] text-[14px] font-medium ${
                currentView === 'portal'
                  ? 'bg-[#C9A84C]/12 text-[#C9A84C] border border-[#C9A84C]/40'
                  : 'text-[#F2F0EB] hover:bg-[rgba(242,240,235,0.04)]'
              }`}
            >
              {lang === 'vi' ? 'Tổng quan Kiến trúc 3 Tầng' : '3-Layer Architecture Overview'}
            </button>

            {LAYERS.map((layerKey) => {
              const meta = LAYER_META[layerKey];
              const layerHubs = HUB_REGISTRY.filter((h) => h.layer === layerKey);
              return (
                <div key={layerKey} className="space-y-1.5">
                  <div className="px-2 text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">
                    {lang === 'vi' ? meta.labelVi : meta.label}
                  </div>
                  {layerHubs.map((hub) => (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => go(hub.id)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-[8px] text-[14px] flex items-center justify-between ${
                        currentView === hub.id
                          ? 'bg-[#C9A84C]/12 text-[#C9A84C] border border-[#C9A84C]/40'
                          : 'text-[#B0ABA0] hover:text-[#F2F0EB] hover:bg-[rgba(242,240,235,0.04)]'
                      }`}
                    >
                      <span>{lang === 'vi' ? hub.titleVi : hub.title}</span>
                      <span className="text-[10px] font-mono text-[#7E7A71]">
                        {hub.metrics[0]}
                      </span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
export default Header;
