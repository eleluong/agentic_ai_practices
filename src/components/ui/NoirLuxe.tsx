import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { HUB_REGISTRY, LAYER_META, type HubId } from '../../data/hubRegistry';
import type { AppView } from '../../utils/router';

export interface HubKpi {
  label: string;
  value: string;
}

interface HubHeroProps {
  layer: 'systems' | 'orchestration' | 'governance';
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  onPrimaryCta: () => void;
  secondaryCtaLabel?: string;
  onSecondaryCta?: () => void;
  kpis?: HubKpi[];
}

export const HubHero = ({
  layer,
  title,
  subtitle,
  primaryCtaLabel,
  onPrimaryCta,
  secondaryCtaLabel,
  onSecondaryCta,
  kpis,
}: HubHeroProps) => {
  const { lang } = useLanguage();
  const layerMeta = LAYER_META[layer];

  return (
    <section className="relative mb-12 pt-4 pb-8 border-b border-[rgba(242,240,235,0.08)]">
      <div className="max-w-4xl">
        <div className="inline-flex items-center gap-2.5 mb-5">
          <span className="nl-status-premium">
            {lang === 'vi' ? layerMeta.labelVi : layerMeta.label}
          </span>
          <span className="text-[11px] font-mono text-[#7E7A71] tracking-wider uppercase">
            {lang === 'vi' ? layerMeta.subtitleVi : layerMeta.subtitle}
          </span>
        </div>

        <h1 className="font-display text-[40px] sm:text-[52px] font-bold leading-[1.2] text-[#F2F0EB] tracking-tight">
          {title}
        </h1>

        <p className="mt-5 text-[15px] sm:text-base font-light leading-[1.6] text-[#B0ABA0] max-w-3xl">
          {subtitle}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onPrimaryCta}
            className="nl-btn-primary h-12 px-8 text-[15px] inline-flex items-center gap-2"
          >
            <span>{primaryCtaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {secondaryCtaLabel && onSecondaryCta && (
            <button
              type="button"
              onClick={onSecondaryCta}
              className="nl-btn-secondary h-12 px-7 text-[15px] inline-flex items-center gap-2"
            >
              <span>{secondaryCtaLabel}</span>
            </button>
          )}
        </div>
      </div>

      {kpis && kpis.length > 0 && (
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="nl-sunken px-4 py-3 flex flex-col justify-between"
            >
              <span className="text-[11px] font-medium uppercase tracking-[1px] text-[#7E7A71]">
                {kpi.label}
              </span>
              <span className="mt-1 font-mono text-[15px] font-medium text-[#C9A84C]">
                {kpi.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

interface AnchorItem {
  id: string;
  label: string;
}

interface AnchorRailProps {
  items: AnchorItem[];
  onSelect: (id: string) => void;
  activeId?: string;
}

export const AnchorRail = ({ items, onSelect, activeId }: AnchorRailProps) => {
  const [observedId, setObservedId] = useState<string | undefined>(items[0]?.id);

  useEffect(() => {
    if (activeId) return;
    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setObservedId(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items, activeId]);

  const currentActive = activeId ?? observedId;

  return (
    <nav
      aria-label="Section navigation"
      className="mb-10 sticky top-16 z-30 -mx-2 px-2 py-2.5 bg-[#0C0C0E]/90 backdrop-blur-md border-b border-[rgba(242,240,235,0.08)] overflow-x-auto"
    >
      <div className="flex items-center gap-2 min-w-max">
        {items.map((item) => {
          const isActive = currentActive === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setObservedId(item.id);
                onSelect(item.id);
              }}
              data-active={isActive}
              className="nl-chip-filter whitespace-nowrap text-[12px]"
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

interface SectionCardProps {
  id?: string;
  index?: string;
  title: string;
  subtitle?: string;
  badge?: string;
  elevated?: boolean;
  children: ReactNode;
  className?: string;
}

export const SectionCard = ({
  id,
  index,
  title,
  subtitle,
  badge,
  elevated = false,
  children,
  className = '',
}: SectionCardProps) => {
  return (
    <section
      id={id}
      className={`scroll-mt-40 ${elevated ? 'nl-card-elevated' : 'nl-card'} mb-8 ${className}`}
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6 pb-5 border-b border-[rgba(242,240,235,0.08)]">
        <div>
          {index && (
            <div className="text-[11px] font-mono font-medium uppercase tracking-[1.2px] text-[#C9A84C] mb-1.5">
              {index}
            </div>
          )}
          <h2 className="font-display text-[32px] font-bold leading-[1.25] text-[#F2F0EB]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[15px] font-light leading-[1.6] text-[#B0ABA0] mt-2 max-w-3xl">
              {subtitle}
            </p>
          )}
        </div>
        {badge && (
          <span className="nl-status-premium shrink-0 self-start md:self-auto">
            {badge}
          </span>
        )}
      </div>
      {children}
    </section>
  );
};

interface CodePanelProps {
  code: string;
  label?: string;
  className?: string;
}

export const CodePanel = ({ code, label = 'CONFIG', className = '' }: CodePanelProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={`nl-sunken overflow-hidden ${className}`}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[rgba(242,240,235,0.08)] bg-[#161618]/60">
        <span className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="nl-btn-ghost px-2.5 py-1 text-[12px] inline-flex items-center gap-1.5"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
              <span className="text-[#4ADE80]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-[13px] font-mono leading-[1.6] text-[#F2F0EB] overflow-x-auto deck-scroll">
        <code>{code}</code>
      </pre>
    </div>
  );
};

interface HubBridgeProps {
  currentHub: HubId;
  onNavigate?: (view: AppView) => void;
}

export const HubBridge = ({ currentHub, onNavigate }: HubBridgeProps) => {
  const { lang } = useLanguage();
  const hub = HUB_REGISTRY.find((h) => h.id === currentHub);
  if (!hub || !onNavigate) return null;

  return (
    <section className="mt-14 pt-10 border-t border-[rgba(242,240,235,0.08)]">
      <div className="mb-6">
        <span className="nl-label block mb-1.5">
          {lang === 'vi' ? 'LIÊN KẾT KIẾN TRÚC' : 'CONTINUE ACROSS THE STACK'}
        </span>
        <h3 className="font-display text-[24px] font-normal leading-[1.3] text-[#F2F0EB]">
          {lang === 'vi'
            ? 'Kết nối trực tiếp với các tầng liên quan'
            : 'Connected Hubs Across the 3-Layer Stack'}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hub.relatedHubs.map((rel) => {
          const target = HUB_REGISTRY.find((h) => h.id === rel.id);
          if (!target) return null;
          const layerInfo = LAYER_META[target.layer];

          return (
            <button
              key={target.id}
              type="button"
              onClick={() => onNavigate(target.id)}
              className="nl-card text-left hover:border-[#C9A84C] hover:shadow-[0_0_12px_rgba(201,168,76,0.16)] transition duration-200 flex flex-col justify-between group cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">
                    {lang === 'vi' ? layerInfo.labelVi : layerInfo.label}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#7E7A71] group-hover:text-[#C9A84C] group-hover:translate-x-1 transition" />
                </div>
                <div className="text-[18px] font-medium text-[#F2F0EB] leading-[1.4]">
                  {lang === 'vi' ? target.titleVi : target.title}
                </div>
                <p className="mt-2 text-[13px] font-normal text-[#B0ABA0] leading-[1.5]">
                  {lang === 'vi' ? rel.whyVi : rel.why}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[rgba(242,240,235,0.08)] flex flex-wrap gap-1.5">
                {target.metrics.slice(0, 2).map((m) => (
                  <span
                    key={m}
                    className="text-[11px] font-mono text-[#7E7A71] bg-[#060607] border border-[rgba(242,240,235,0.08)] rounded px-2 py-0.5"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export interface SourceCitation {
  label: string;
  detail: string;
  url?: string;
}

interface SourcesFooterProps {
  sources: SourceCitation[];
  asOf?: string;
}

export const SourcesFooter = ({ sources, asOf = '2026' }: SourcesFooterProps) => {
  const { lang } = useLanguage();
  return (
    <section className="mt-10 nl-sunken p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-[rgba(242,240,235,0.08)]">
        <span className="nl-label text-[#C9A84C]">
          {lang === 'vi' ? 'NGUỒN THAM CHIẾU CHÍNH THỨC' : 'PRIMARY SOURCES & VERIFICATION'}
        </span>
        <span className="text-[11px] font-mono text-[#7E7A71]">
          {lang === 'vi' ? `Cập nhật: ${asOf}` : `As of ${asOf}`}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {sources.map((src) => (
          <div key={src.label} className="text-[12px]">
            {src.url ? (
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[#C9A84C] hover:underline block"
              >
                {src.label} ↗
              </a>
            ) : (
              <span className="font-mono text-[#F2F0EB] block">{src.label}</span>
            )}
            <span className="text-[11px] font-light text-[#7E7A71] leading-[1.45] block mt-0.5">
              {src.detail}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
