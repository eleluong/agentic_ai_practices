import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { HUB_REGISTRY, LAYER_META } from '../data/hubRegistry';
import type { AppView } from '../utils/router';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelect: (view: AppView, sectionId?: string) => void;
}

interface SearchEntry {
  key: string;
  view: AppView;
  sectionId?: string;
  title: string;
  subtitle: string;
  badge: string;
  searchBlob: string;
}

export const CommandPalette = ({ open, onClose, onSelect }: CommandPaletteProps) => {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const entries = useMemo<SearchEntry[]>(() => {
    const list: SearchEntry[] = [
      {
        key: 'portal',
        view: 'portal',
        title: lang === 'vi' ? 'Tổng quan Kiến trúc 3 Tầng' : '3-Layer Stack Architecture Portal',
        subtitle: lang === 'vi' ? 'Trang chủ & lộ trình đọc' : 'Home overview & curated reading paths',
        badge: 'PORTAL',
        searchBlob: 'portal home overview stack architecture reading paths',
      },
    ];

    for (const hub of HUB_REGISTRY) {
      const layerLabel = lang === 'vi' ? LAYER_META[hub.layer].labelVi : LAYER_META[hub.layer].label;
      const hubTitle = lang === 'vi' ? hub.titleVi : hub.title;
      const hubTagline = lang === 'vi' ? hub.taglineVi : hub.tagline;

      list.push({
        key: `hub-${hub.id}`,
        view: hub.id,
        title: hubTitle,
        subtitle: hubTagline,
        badge: layerLabel,
        searchBlob: `${hub.title} ${hub.titleVi} ${hub.tagline} ${hub.taglineVi} ${hub.metrics.join(' ')}`.toLowerCase(),
      });

      for (const sec of hub.sections) {
        list.push({
          key: `sec-${hub.id}-${sec.id}`,
          view: hub.id,
          sectionId: sec.id,
          title: lang === 'vi' ? sec.labelVi : sec.label,
          subtitle: hubTitle,
          badge: `Layer ${hub.layerNum}`,
          searchBlob: `${sec.label} ${sec.labelVi} ${sec.keywords.join(' ')} ${hub.title}`.toLowerCase(),
        });
      }
    }

    return list;
  }, [lang]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 10);
    return entries.filter((item) => item.searchBlob.includes(q)).slice(0, 12);
  }, [entries, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setSelectedIndex(0);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        const chosen = filtered[selectedIndex];
        onSelect(chosen.view, chosen.sectionId);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose, onSelect, filtered, selectedIndex]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-[#060607]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#1E1E21] border border-[#C9A84C]/60 rounded-[12px] glow-gold-lg shadow-warm-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-[rgba(242,240,235,0.08)] flex items-center gap-3">
          <Search className="w-4 h-4 text-[#C9A84C] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'vi'
                ? 'Tìm hub, chuẩn mực (EU AI Act, MAST, NVFP4, RadixAttention)...'
                : 'Search hubs, sections, or standards (EU AI Act, MAST, NVFP4, RadixAttention)...'
            }
            className="w-full bg-[#060607] border border-[rgba(242,240,235,0.08)] focus:border-[#C9A84C] rounded-[8px] px-3.5 py-2 text-[14px] font-light text-[#F2F0EB] placeholder-[#7E7A71] outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="nl-btn-ghost p-2 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto deck-scroll divide-y divide-[rgba(242,240,235,0.08)]">
          {filtered.length === 0 ? (
            <div className="px-6 py-10 text-center text-[14px] text-[#7E7A71]">
              {lang === 'vi' ? 'Không tìm thấy kết quả phù hợp.' : 'No matching hubs or concepts found.'}
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.key}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    onSelect(item.view, item.sectionId);
                    onClose();
                  }}
                  className={`w-full px-5 py-3.5 text-left flex items-center justify-between gap-4 transition cursor-pointer group ${
                    isSelected
                      ? 'bg-[rgba(201,168,76,0.06)]'
                      : 'hover:bg-[rgba(242,240,235,0.03)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[10px] font-mono uppercase tracking-[0.8px] text-[#C9A84C] bg-[#C9A84C]/10 px-2 py-0.5 rounded-full shrink-0">
                        {item.badge}
                      </span>
                      <span
                        className={`text-[15px] font-normal truncate ${
                          isSelected ? 'text-[#C9A84C]' : 'text-[#F2F0EB]'
                        }`}
                      >
                        {item.title}
                      </span>
                    </div>
                    <p className="text-[12px] font-light text-[#7E7A71] truncate mt-1">
                      {item.subtitle}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition ${
                      isSelected
                        ? 'text-[#C9A84C] translate-x-0.5'
                        : 'text-[#7E7A71] group-hover:text-[#C9A84C]'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="px-5 py-2.5 bg-[#060607] border-t border-[rgba(242,240,235,0.08)] flex items-center justify-between text-[11px] font-mono text-[#7E7A71]">
          <span>{lang === 'vi' ? '↑↓ di chuyển · Enter mở mục' : '↑↓ navigate · Enter to jump'}</span>
          <span>ESC</span>
        </div>
      </div>
    </div>
  );
};
export default CommandPalette;
