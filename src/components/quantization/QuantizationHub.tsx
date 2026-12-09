import { useState } from 'react';
import {
    Boxes,
    CircleAlert,
    Gauge,
    Layers,
    Play,
    Scale,
    ShieldAlert,
    Target,
    TrendingDown,
    TriangleAlert,
    Workflow,
    Wrench,
} from 'lucide-react';
import type { AppView } from '../../utils/router';
import { AnchorRail, HubBridge, HubHero, SourcesFooter } from '../ui/NoirLuxe';
import {
    ACCENT,
    ALGORITHM_CARDS,
    CALIBRATION_TRAPS,
    DEEPSEEK_POINTS,
    DECISION_TIERS,
    EDGE_PLATFORMS,
    EMPIRICAL_DATA,
    FOUNDATION_TAKEAWAYS,
    FORMAT_CARDS,
    GRANULARITY_ROWS,
    GRANULARITY_SCHEMES,
    HARDWARE_MATRIX,
    KQUANT_DETAILS,
    KV_TIERS,
    PILLARS,
    PIPELINE_STEPS,
    QUANT_MODULES,
    REPO_GROUPS,
    RULES_OF_THUMB,
    SHOOTOUT_ROWS,
    STRATEGY_CARDS,
} from '../../data/quantizationData';
import { ModelFootprintBar, EmpiricalDualAxis, GptqAwqBars, TrilemmaRadar, FormatThroughput, AlgorithmVisual } from './charts';
import { SlideDeck } from './SlideDeck';
import { VramCalculator } from './VramCalculator';
import { useLanguage } from '../../context/LanguageContext';
import { translations } from '../../data/translations';

interface QuantizationHubProps {
    scrollToSection: (id: string) => void;
    onNavigate?: (view: AppView) => void;
}

const TAKEAWAY_ICONS = {
    plateau: Gauge,
    sweetspot: Target,
    cliff: TrendingDown,
    tail: ShieldAlert,
} as const;

const TRAP_ICONS = {
    corpus: Layers,
    runtime: Wrench,
    ppl: CircleAlert,
} as const;

const SectionHeading = ({
    index,
    heading,
    subtitle,
    accent,
    slideRefs,
}: {
    index: string;
    heading: string;
    subtitle: string;
    accent: (typeof QUANT_MODULES)[number]['accent'];
    slideRefs: string;
}) => (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-8 pb-5 border-b border-[rgba(242,240,235,0.08)]">
        <div>
            <div className={`text-[11px] font-mono font-medium tracking-[1.2px] uppercase mb-1.5 ${ACCENT[accent].text}`}>{index}</div>
            <h2 className="font-display text-[32px] font-bold leading-[1.25] text-[#F2F0EB]">{heading}</h2>
            <p className="text-[15px] font-light text-[#B0ABA0] mt-2 max-w-3xl">{subtitle}</p>
        </div>
        <span className="text-[11px] font-mono text-[#7E7A71] border border-[rgba(242,240,235,0.08)] rounded-full px-3 py-1 whitespace-nowrap">
            {slideRefs}
        </span>
    </div>
);

const SECTION = 'scroll-mt-32 nl-card';

export const QuantizationHub = ({ scrollToSection, onNavigate }: QuantizationHubProps) => {
    const { lang } = useLanguage();
    const t = translations[lang];
    const [deckOpen, setDeckOpen] = useState(false);
    const [decisionTab, setDecisionTab] = useState<'cloud' | 'workstation' | 'edge'>('cloud');

    const activeTier = DECISION_TIERS.find((tier) => tier.id === decisionTab) ?? DECISION_TIERS[0];

    const qm = (i: number) => {
        const m = QUANT_MODULES[i];
        return {
            ...m,
            heading: lang === 'vi' ? m.headingVi : m.heading,
            subtitle: lang === 'vi' ? m.subtitleVi : m.subtitle,
        };
    };

    const anchors = QUANT_MODULES.map((m) => ({
        id: m.id,
        label: lang === 'vi' ? m.navLabelVi : m.navLabel,
    }));

    return (
        <div className="space-y-12">
            <HubHero
                layer="systems"
                title={`${t.quant.heroTitle} — ${t.quant.heroSubtitle}`}
                subtitle={t.quant.heroDesc}
                primaryCtaLabel={t.quant.openDeck}
                onPrimaryCta={() => setDeckOpen(true)}
                secondaryCtaLabel={t.quant.navCalculator}
                onSecondaryCta={() => scrollToSection('calculator')}
                kpis={[
                    { label: t.quant.statSweetSpot, value: '4-bit' },
                    { label: t.quant.statVram, value: '41%' },
                    { label: t.quant.statThroughput, value: '2×' },
                    { label: t.quant.statSlides, value: '15 Slides' },
                ]}
            />

            <AnchorRail items={anchors} onSelect={scrollToSection} />

            {/* MODULE 00 — Overview */}
            <section id="overview" className={SECTION}>
                <SectionHeading {...qm(0)} />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    {PILLARS.map((p) => (
                        <div
                            key={p.title}
                            className={`glass-card glass-card-hover rounded-2xl p-6 border ${ACCENT[p.accent].border} relative overflow-hidden`}
                        >
                            <div className={`text-[10px] font-mono font-bold tracking-widest mb-2 ${ACCENT[p.accent].text}`}>
                                {p.index}
                            </div>
                            <h3 className="text-base font-bold text-[#F2F0EB] mb-4">{p.title}</h3>
                            <ul className="space-y-3 text-xs text-[#B0ABA0] mb-4">
                                {p.points.map((pt) => (
                                    <li key={pt.strong} className="flex items-start gap-2">
                                        <span className={`mt-1 h-1.5 w-1.5 rounded-full shrink-0`} style={{ backgroundColor: ACCENT[p.accent].fill }} />
                                        <span>
                                            <strong className={pt.warn ? 'text-[#EF4444]' : 'text-[#F2F0EB]'}>{pt.strong}</strong>{' '}
                                            {pt.body}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                            <div className="text-[11px] text-[#7E7A71] border-t border-[rgba(242,240,235,0.08)] pt-3 italic">{p.insight}</div>
                        </div>
                    ))}
                </div>

                {/* Trilemma radar */}
                <div id="trilemma" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
                    <div className="lg:col-span-7 glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)]">
                        <div className="mb-4">
                            <h3 className="text-sm font-bold text-[#F2F0EB]">{t.quant.trilemmaTitle}</h3>
                            <p className="text-[11px] text-[#7E7A71]">{t.quant.trilemmaDesc}</p>
                        </div>
                        <TrilemmaRadar />
                    </div>
                    <div className="lg:col-span-5 glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)] flex flex-col justify-between">
                        <div>
                            <h3 className="text-sm font-bold text-[#F2F0EB] mb-3">{t.quant.bottleneckTitle}</h3>
                            <div className="space-y-4 text-xs text-[#B0ABA0]">
                                <div className="p-3 rounded-xl bg-[#4ADE80]/10 border border-[#4ADE80]/30">
                                    <div className="font-bold text-[#4ADE80] mb-1">{t.quant.bottleneckLow}</div>
                                    {t.quant.bottleneckLowDesc}
                                </div>
                                <div className="p-3 rounded-xl bg-[#60A5FA]/10 border border-[#60A5FA]/30">
                                    <div className="font-bold text-[#60A5FA] mb-1">{t.quant.bottleneckHigh}</div>
                                    {t.quant.bottleneckHighDesc}
                                </div>
                                <div className="p-3 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30">
                                    <div className="font-bold text-[#EF4444] mb-1">{t.quant.bottleneckTrap}</div>
                                    {t.quant.bottleneckTrapDesc}
                                </div>
                            </div>
                        </div>
                        <div className="mt-6">
                            <ModelFootprintBar />
                        </div>
                    </div>
                </div>

                {/* Pipeline + granularity */}
                <div className="glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-4 border-b border-[rgba(242,240,235,0.08)] gap-2">
                        <div>
                            <h3 className="text-sm font-bold text-[#F2F0EB]">{t.quant.pipelineTitle}</h3>
                            <p className="text-[11px] text-[#7E7A71]">{t.quant.pipelineDesc}</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-6">
                        {PIPELINE_STEPS.map((s) => (
                            <div key={s.step} className={`p-3.5 rounded-xl bg-[#060607] border ${ACCENT[s.accent].border}`}>
                                <div className={`text-[9px] font-mono font-bold mb-1.5 ${ACCENT[s.accent].text}`}>{s.step}</div>
                                <div className="text-xs font-bold text-[#F2F0EB] mb-1">{s.title}</div>
                                <div className="text-[10px] text-[#7E7A71] leading-relaxed">{s.detail}</div>
                                {s.mono && <div className="text-[10px] text-[#60A5FA] font-mono mt-2">{s.mono}</div>}
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-8 overflow-x-auto">
                            <table className="w-full text-xs data-table">
                                <thead>
                                    <tr className="text-[#7E7A71] border-b border-[rgba(242,240,235,0.08)] bg-[#060607] font-mono">
                                        <th className="text-left p-3">SCHEME</th>
                                        <th className="text-left p-3">ELEMENT</th>
                                        <th className="text-left p-3">SCALE META</th>
                                        <th className="text-right p-3">GROUP</th>
                                        <th className="text-right p-3">EFF. BPW</th>
                                    </tr>
                                </thead>
                                <tbody className="text-[#B0ABA0]">
                                    {GRANULARITY_ROWS.map((r) => (
                                        <tr key={r.scheme} className="border-b border-[rgba(242,240,235,0.08)]">
                                            <td className={`p-3 font-semibold ${ACCENT[r.accent].text}`}>{r.scheme}</td>
                                            <td className="p-3 font-mono">{r.elementBits}</td>
                                            <td className="p-3 text-[#7E7A71]">{r.scaleMeta}</td>
                                            <td className="p-3 text-right font-mono">{r.group}</td>
                                            <td className="p-3 text-right font-mono font-bold">{r.effectiveBpw}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="lg:col-span-4 space-y-3">
                            {GRANULARITY_SCHEMES.map((g) => (
                                <div key={g.title} className={`p-4 rounded-xl bg-[#060607] border ${ACCENT[g.accent].border}`}>
                                    <div className={`text-xs font-bold mb-1 ${ACCENT[g.accent].text}`}>{g.title}</div>
                                    <div className="text-[11px] text-[#7E7A71] leading-relaxed">{g.desc}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* MODULE 01 — Foundations */}
            <section id="foundations" className={SECTION}>
                <SectionHeading {...qm(1)} />

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    {FOUNDATION_TAKEAWAYS.map((t) => {
                        const Icon = TAKEAWAY_ICONS[t.icon];
                        return (
                            <div key={t.tag} className={`glass-card rounded-xl p-4 border ${ACCENT[t.accent].border}`}>
                                <Icon size={18} className={`mb-2 ${ACCENT[t.accent].text}`} />
                                <div className={`text-[9px] font-mono font-bold mb-1 ${ACCENT[t.accent].text}`}>{t.tag}</div>
                                <div className="text-xs font-bold text-[#F2F0EB] mb-1">{t.title}</div>
                                <p className="text-[10px] text-[#7E7A71] leading-relaxed">{t.body}</p>
                            </div>
                        );
                    })}
                </div>

                <div id="empirical-table" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)]">
                        <div className="mb-4">
                            <div className="text-[10px] font-mono text-[#60A5FA] font-bold mb-1">FOOTPRINT VS. QUALITY</div>
                            <h3 className="text-sm font-bold text-[#F2F0EB]">10-Tier Empirical Frontier</h3>
                        </div>
                        <EmpiricalDualAxis />
                    </div>
                    <div className="lg:col-span-5 glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)] flex flex-col">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-bold text-[#F2F0EB]">Raw Measurements</h3>
                            <span className="text-[10px] font-mono text-[#7E7A71]">KLD ↓ better</span>
                        </div>
                        <div className="overflow-x-auto max-h-80 overflow-y-auto deck-scroll rounded-lg border border-[rgba(242,240,235,0.08)]">
                            <table className="w-full text-[10px] data-table">
                                <thead className="sticky top-0 bg-[#060607] font-mono text-[#7E7A71] border-b border-[rgba(242,240,235,0.08)]">
                                    <tr>
                                        <th className="text-left p-2">QUANT</th>
                                        <th className="text-right p-2">GB</th>
                                        <th className="text-right p-2">TOP-1</th>
                                        <th className="text-right p-2">MEAN</th>
                                        <th className="text-right p-2">99.9%</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {EMPIRICAL_DATA.map((t) => (
                                        <tr
                                            key={t.quant}
                                            className={`border-b border-[rgba(242,240,235,0.08)] ${t.highlight ? 'bg-[#60A5FA]/10 text-[#60A5FA]' : t.baseline ? 'bg-[#4ADE80]/10 text-[#4ADE80]' : 'text-[#B0ABA0]'
                                                }`}
                                        >
                                            <td className="p-2 font-mono">{t.quant}</td>
                                            <td className="p-2 text-right font-mono">{t.gb}</td>
                                            <td className="p-2 text-right font-mono">{t.top1}</td>
                                            <td className="p-2 text-right font-mono">{t.meanKLD}</td>
                                            <td className="p-2 text-right font-mono">{t.tailKLD}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-3 text-[10px] text-[#7E7A71]">
                            <strong className="text-[#60A5FA]">UD-Q4_K_XL</strong> is the sweet spot;{' '}
                            <strong className="text-[#4ADE80]">Q8_0</strong> is the baseline.
                        </p>
                    </div>
                </div>
            </section>

            {/* MODULE 02 — Strategy */}
            <section id="strategy" className={SECTION}>
                <SectionHeading {...qm(2)} />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {STRATEGY_CARDS.map((c) => (
                        <div
                            key={c.title}
                            className={`glass-card glass-card-hover rounded-2xl p-6 border ${ACCENT[c.accent].border} ${c.recommended ? 'ring-1 ring-[#C9A84C]/50' : ''
                                }`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${ACCENT[c.accent].bg} ${ACCENT[c.accent].text}`}>
                                    {c.badge}
                                </span>
                                <span className="text-[9px] text-[#7E7A71] font-mono">{c.badgeNote}</span>
                            </div>
                            <h3 className="text-base font-bold text-[#F2F0EB] mb-2">{c.title}</h3>
                            <p className="text-xs text-[#7E7A71] leading-relaxed mb-4">{c.desc}</p>
                            <div className="space-y-1.5 text-[11px] border-t border-[rgba(242,240,235,0.08)] pt-3">
                                {c.facts.map((f) => (
                                    <div key={f.label} className="flex justify-between gap-3">
                                        <span className="text-[#7E7A71]">{f.label}</span>
                                        <span className="font-mono text-[#B0ABA0] text-right">{f.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {CALIBRATION_TRAPS.map((t) => {
                        const Icon = TRAP_ICONS[t.icon];
                        return (
                            <div key={t.title} className={`p-5 rounded-xl bg-[#060607] border ${ACCENT[t.accent].border}`}>
                                <Icon size={18} className={`mb-2 ${ACCENT[t.accent].text}`} />
                                <h3 className="text-sm font-bold text-[#F2F0EB] mb-2">{t.title}</h3>
                                <p className="text-[11px] text-[#7E7A71] leading-relaxed">{t.body}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* MODULE 03 — Algorithms */}
            <section id="algorithms" className={SECTION}>
                <SectionHeading {...qm(3)} />

                <div className="space-y-6 mb-8">
                    {ALGORITHM_CARDS.map((c, idx) => (
                        <div key={c.id} className={`glass-card rounded-2xl p-6 border ${ACCENT[c.accent].border}`}>
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                {/* Visualization + identity + metrics */}
                                <div className="lg:col-span-5 space-y-4">
                                    <AlgorithmVisual id={c.id} />
                                    <div className="rounded-xl border border-[rgba(242,240,235,0.08)] bg-[#161618] p-3 font-mono text-[11px] text-[#B0ABA0] break-words">
                                        <div className={`text-[9px] uppercase tracking-widest mb-1 ${ACCENT[c.accent].text}`}>identity</div>
                                        {c.formula}
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {c.metrics.map((m) => (
                                            <div key={m.label} className="rounded-lg border border-[rgba(242,240,235,0.08)] bg-[#060607] p-2.5">
                                                <div className="text-[9px] font-mono text-[#7E7A71]">{m.label}</div>
                                                <div className={`text-xs font-bold mt-0.5 ${ACCENT[c.accent].text}`}>{m.value}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Detail */}
                                <div className="lg:col-span-7">
                                    <div className="flex items-start justify-between gap-3 mb-1">
                                        <div>
                                            <div className={`text-[10px] font-mono font-bold tracking-widest uppercase mb-1 ${ACCENT[c.accent].text}`}>
                                                {String(idx + 1).padStart(2, '0')} · {c.category}
                                            </div>
                                            <h3 className="text-lg font-bold text-[#F2F0EB]">{c.name}</h3>
                                        </div>
                                        <Workflow size={18} className={ACCENT[c.accent].text} />
                                    </div>
                                    <p className="text-sm text-[#B0ABA0] leading-relaxed mb-3">{c.tagline}</p>
                                    <p className="text-xs text-[#B0ABA0] leading-relaxed mb-4">{c.principle}</p>

                                    <div className="text-[10px] font-mono font-bold text-[#7E7A71] mb-2">MECHANISM</div>
                                    <ol className="space-y-2 mb-4">
                                        {c.steps.map((s, i) => (
                                            <li key={s} className="flex items-start gap-2 text-[11px] text-[#B0ABA0]">
                                                <span className={`shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-mono font-bold ${ACCENT[c.accent].bg} ${ACCENT[c.accent].text}`}>
                                                    {i + 1}
                                                </span>
                                                {s}
                                            </li>
                                        ))}
                                    </ol>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                                        <div className="rounded-lg border border-[rgba(242,240,235,0.08)] bg-[#060607] p-3">
                                            <div className="text-[9px] font-mono text-[#7E7A71] mb-1">KERNEL</div>
                                            <div className="text-[11px] text-[#B0ABA0]">{c.kernel}</div>
                                        </div>
                                        <div className="rounded-lg border border-[rgba(242,240,235,0.08)] bg-[#060607] p-3">
                                            <div className="text-[9px] font-mono text-[#7E7A71] mb-1">RUNTIME</div>
                                            <div className="text-[11px] text-[#B0ABA0]">{c.runtime}</div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-1.5 mb-3">
                                        {c.bestFor.map((b) => (
                                            <span key={b} className={`text-[10px] rounded-full border px-2.5 py-1 ${ACCENT[c.accent].border} ${ACCENT[c.accent].bg} ${ACCENT[c.accent].text}`}>
                                                {b}
                                            </span>
                                        ))}
                                    </div>

                                    {c.warning && (
                                        <div className="flex items-start gap-2 text-[10px] text-[#EF4444] border-t border-[rgba(242,240,235,0.08)] pt-3">
                                            <TriangleAlert size={12} className="mt-0.5 shrink-0" />
                                            {c.warning}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)]">
                    <div className="mb-4">
                        <div className="text-[10px] font-mono text-[#4ADE80] font-bold mb-1">GPTQ VS. AWQ</div>
                        <h3 className="text-sm font-bold text-[#F2F0EB]">The Production Face-Off</h3>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                        <div className="lg:col-span-7 overflow-x-auto">
                            <table className="w-full text-xs data-table">
                                <thead className="bg-[#060607] font-mono text-[#7E7A71] border-b border-[rgba(242,240,235,0.08)]">
                                    <tr>
                                        <th className="text-left p-3">DIMENSION</th>
                                        <th className="text-left p-3">GPTQ</th>
                                        <th className="text-left p-3">AWQ</th>
                                        <th className="text-left p-3">VERDICT</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {SHOOTOUT_ROWS.map((r) => (
                                        <tr key={r.dimension} className="border-b border-[rgba(242,240,235,0.08)]">
                                            <td className="p-3 text-[#B0ABA0] font-semibold">{r.dimension}</td>
                                            <td className="p-3 text-[#7E7A71]">{r.gptq}</td>
                                            <td className={`p-3 ${r.awqWins ? 'text-[#4ADE80]' : 'text-[#7E7A71]'}`}>{r.awq}</td>
                                            <td className={`p-3 font-mono font-bold ${r.awqWins ? 'text-[#4ADE80]' : 'text-[#7E7A71]'}`}>
                                                {r.verdict}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="lg:col-span-5">
                            <GptqAwqBars />
                        </div>
                    </div>
                </div>
            </section>

            {/* MODULE 04 — Formats */}
            <section id="formats" className={SECTION}>
                <SectionHeading {...qm(4)} />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {FORMAT_CARDS.map((c) => (
                        <div key={c.title} className={`glass-card glass-card-hover rounded-2xl p-6 border ${ACCENT[c.accent].border}`}>
                            <div className="flex items-center justify-between mb-3">
                                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${ACCENT[c.accent].bg} ${ACCENT[c.accent].text}`}>
                                    {c.badge}
                                </span>
                                <span className="text-[9px] text-[#7E7A71] font-mono">{c.badgeNote}</span>
                            </div>
                            <h3 className="text-base font-bold text-[#F2F0EB] mb-2">{c.title}</h3>
                            <p className="text-[11px] text-[#7E7A71] leading-relaxed mb-4">{c.desc}</p>
                            <div className="space-y-2 mb-4 font-mono text-[11px]">
                                {c.rows.map((r) => (
                                    <div key={r.label} className="p-2.5 rounded bg-[#060607] border border-[rgba(242,240,235,0.08)]">
                                        <div className="flex justify-between items-center gap-2">
                                            <span className="text-[#7E7A71]">{r.label}</span>
                                            <span className="text-[#F2F0EB] text-right">{r.value}</span>
                                        </div>
                                        {r.note && <div className="text-[9px] text-[#7E7A71] mt-1">{r.note}</div>}
                                    </div>
                                ))}
                            </div>
                            {(c.id === 'fp8' || c.id === 'nvfp4') && (
                                <div className="mb-4">
                                    <AlgorithmVisual id={c.id} />
                                </div>
                            )}

                            <div
                                className={`text-[10px] font-mono font-semibold ${c.footerTone === 'warn' ? 'text-[#FBBF24]' : 'text-[#4ADE80]'
                                    }`}
                            >
                                {c.footer}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)]">
                    <div className="mb-4">
                        <div className="text-[10px] font-mono text-[#60A5FA] font-bold mb-1">COMPUTE THROUGHPUT</div>
                        <h3 className="text-sm font-bold text-[#F2F0EB]">Relative Dense GEMM Rate by Format</h3>
                    </div>
                    <FormatThroughput />
                </div>
            </section>

            {/* MODULE 05 — Production */}
            <section id="production" className={SECTION}>
                <SectionHeading {...qm(5)} />

                {/* DeepSeek */}
                <div className="glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)] mb-8 relative overflow-hidden">
                    <div className="mb-4">
                        <div className="text-[10px] font-mono text-[#4ADE80] font-bold mb-1">CASE STUDY — DEEPSEEK-V3</div>
                        <h3 className="text-sm font-bold text-[#F2F0EB]">Pre-Training 671B Parameters in FP8</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {DEEPSEEK_POINTS.map((p) => (
                            <div key={p.title} className={`p-4 rounded-xl bg-[#060607] border ${ACCENT[p.accent].border}`}>
                                <div className={`text-[10px] font-mono font-bold mb-2 ${ACCENT[p.accent].text}`}>{p.label}</div>
                                <div className="text-sm font-bold text-[#F2F0EB] mb-1">{p.title}</div>
                                <p className="text-[11px] text-[#7E7A71] leading-relaxed">{p.body}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* KV cache tiers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    {KV_TIERS.map((t) => (
                        <div key={t.title} className={`p-5 rounded-xl bg-[#060607] border ${ACCENT[t.accent].border}`}>
                            <div className="flex items-center gap-2 mb-2">
                                <Layers size={16} className={ACCENT[t.accent].text} />
                                <h3 className="text-sm font-bold text-[#F2F0EB]">{t.title}</h3>
                            </div>
                            <p className="text-[11px] text-[#7E7A71] leading-relaxed">{t.body}</p>
                        </div>
                    ))}
                </div>

                {/* Calculator */}
                <div id="calculator" className="scroll-mt-24 mb-8">
                    <VramCalculator />
                </div>

                {/* Edge platforms */}
                <div className="glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)] mb-8">
                    <div className="mb-4">
                        <div className="text-[10px] font-mono text-[#4ADE80] font-bold mb-1">LOCAL & EDGE RUNTIMES</div>
                        <h3 className="text-sm font-bold text-[#F2F0EB]">MLX vs. GGUF (llama.cpp)</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {EDGE_PLATFORMS.map((p) => (
                            <div key={p.name} className={`p-5 rounded-xl bg-[#060607] border ${ACCENT[p.accent].border}`}>
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="text-sm font-bold text-[#F2F0EB]">{p.name}</h4>
                                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${ACCENT[p.accent].bg} ${ACCENT[p.accent].text}`}>
                                        {p.badge}
                                    </span>
                                </div>
                                <ul className="space-y-2 text-[11px] text-[#B0ABA0]">
                                    {p.points.map((pt) => (
                                        <li key={pt.text} className={`flex items-start gap-2 ${pt.warn ? 'text-[#FBBF24]' : ''}`}>
                                            {pt.warn ? (
                                                <TriangleAlert size={12} className="mt-0.5 shrink-0" />
                                            ) : (
                                                <span className="mt-1.5 h-1 w-1 rounded-full bg-[#7E7A71] shrink-0" />
                                            )}
                                            <span>{pt.text}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        {KQUANT_DETAILS.map((k) => (
                            <div key={k.title} className="p-4 rounded-xl bg-[#060607] border border-[rgba(242,240,235,0.08)]">
                                <div className="text-xs font-bold text-[#60A5FA] mb-1 font-mono">{k.title}</div>
                                <p className="text-[11px] text-[#7E7A71] leading-relaxed">{k.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* MODULE 06 — Decision framework */}
            <section id="decision-framework" className={SECTION}>
                <SectionHeading {...qm(6)} />

                <div className="glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)] mb-8">
                    <div className="flex flex-wrap gap-2 mb-6">
                        {DECISION_TIERS.map((tier) => (
                            <button
                                key={tier.id}
                                onClick={() => setDecisionTab(tier.id)}
                                className={`text-xs px-3.5 py-1.5 rounded-lg border font-medium transition ${decisionTab === tier.id
                                    ? `${ACCENT[tier.accent].bg} ${ACCENT[tier.accent].border} ${ACCENT[tier.accent].text}`
                                    : 'bg-[#1E1E21] border-[rgba(242,240,235,0.08)] text-[#7E7A71] hover:text-[#F2F0EB]'
                                    }`}
                            >
                                {tier.id === 'cloud' ? 'Enterprise Cloud' : tier.id === 'workstation' ? 'Workstation' : 'Mac / CPU / Edge'}
                            </button>
                        ))}
                    </div>
                    <p className="text-[11px] font-mono text-[#7E7A71] mb-4">{activeTier.label}</p>
                    <div className={`grid grid-cols-1 ${activeTier.branches.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
                        {activeTier.branches.map((b) => (
                            <div key={b.tag} className={`p-5 rounded-xl bg-[#060607] border ${ACCENT[b.accent].border}`}>
                                <div className={`text-[10px] font-mono font-bold mb-1 ${ACCENT[b.accent].text}`}>{b.tag}</div>
                                <h4 className="text-sm font-bold text-[#F2F0EB] mb-2">{b.title}</h4>
                                <p className="text-[11px] text-[#7E7A71] leading-relaxed mb-3">{b.desc}</p>
                                <div className={`text-[11px] font-mono font-semibold ${ACCENT[b.accent].text}`}>{b.primaryNote}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)]">
                    <div className="mb-4">
                        <div className="text-[10px] font-mono text-[#60A5FA] font-bold mb-1">RULES OF THUMB</div>
                        <h3 className="text-sm font-bold text-[#F2F0EB]">Five Rules Before You Ship</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
                        {RULES_OF_THUMB.map((r) => (
                            <div key={r.num} className="p-4 rounded-xl bg-[#060607] border border-[rgba(242,240,235,0.08)]">
                                <div className={`text-[10px] font-mono font-bold mb-2 ${ACCENT[r.accent].text}`}>{r.num}</div>
                                <div className="text-xs font-bold text-[#F2F0EB] mb-1">{r.title}</div>
                                <p className="text-[10px] text-[#7E7A71] leading-relaxed">{r.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Backup */}
            <section id="backup" className={SECTION}>
                <SectionHeading {...qm(7)} />

                <div className="glass-card rounded-2xl p-6 border border-[rgba(242,240,235,0.08)] mb-8">
                    <div className="mb-4 flex items-center gap-2">
                        <Scale size={16} className="text-[#60A5FA]" />
                        <h3 className="text-sm font-bold text-[#F2F0EB]">Hardware Reality Checks</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs data-table">
                            <thead className="bg-[#060607] font-mono text-[#7E7A71] border-b border-[rgba(242,240,235,0.08)]">
                                <tr>
                                    <th className="text-left p-3">FEATURE</th>
                                    <th className="text-left p-3">STATUS</th>
                                    <th className="text-left p-3">ADVICE</th>
                                </tr>
                            </thead>
                            <tbody>
                                {HARDWARE_MATRIX.map((h) => (
                                    <tr key={h.feature} className="border-b border-[rgba(242,240,235,0.08)]">
                                        <td className={`p-3 font-semibold ${ACCENT[h.accent].text}`}>{h.feature}</td>
                                        <td className="p-3 text-[#B0ABA0]">{h.status}</td>
                                        <td className="p-3 text-[#7E7A71]">{h.advice}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {REPO_GROUPS.map((g) => (
                        <div key={g.title} className={`p-5 rounded-xl bg-[#060607] border ${ACCENT[g.accent].border}`}>
                            <div className="flex items-center gap-2 mb-3">
                                <Boxes size={15} className={ACCENT[g.accent].text} />
                                <div className={`text-[10px] font-mono font-bold ${ACCENT[g.accent].text}`}>{g.title}</div>
                            </div>
                            <ul className="space-y-2 text-[11px]">
                                {g.items.map((it) => (
                                    <li key={it.name}>
                                        <span className="font-mono text-[#F2F0EB]">{it.name}</span>
                                        <span className="text-[#7E7A71]"> — {it.detail}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-8 p-5 rounded-[8px] bg-[#C9A84C]/10 border border-[#C9A84C]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C] mb-1">
                            Quantization &amp; Safety Refusal Fidelity
                        </div>
                        <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6] max-w-3xl">
                            Aggressive 2–3 bit post-training quantization can spike 99.9% tail KLD and silently erode safety refusal boundaries or multi-step reasoning calibration. Re-run safety &amp; capability evals on the quantized checkpoint before release.
                        </p>
                    </div>
                    {onNavigate && (
                        <button
                            type="button"
                            onClick={() => onNavigate('governance')}
                            className="nl-btn-secondary h-10 px-4 text-[12px] shrink-0"
                        >
                            Audit in Governance →
                        </button>
                    )}
                </div>

                <div className="flex justify-center mt-10">
                    <button
                        onClick={() => setDeckOpen(true)}
                        className="nl-btn-primary h-11 px-6 text-[14px] inline-flex items-center gap-2"
                    >
                        <Play size={16} /> Present the Full Deck
                    </button>
                </div>
            </section>

            <SlideDeck open={deckOpen} onClose={() => setDeckOpen(false)} />
            <SourcesFooter
                asOf="2026"
                sources={[
                    {
                        label: 'AWQ (Lin et al., MLSys 2024) & GPTQ (Frantar et al.)',
                        detail: 'Activation-aware salient channel scaling vs. Hessian column-wise PTQ.',
                        url: 'https://arxiv.org/abs/2306.00978',
                    },
                    {
                        label: 'OCP Microscaling Formats (MXFP4) & NVIDIA NVFP4',
                        detail: 'Block-scaled 4-bit floating point formats for Blackwell datacenter inference.',
                        url: 'https://www.opencompute.org/',
                    },
                    {
                        label: 'DeepSeek-V3 Technical Report',
                        detail: 'Fine-grained FP8 block scaling at 671B parameter scale.',
                        url: 'https://arxiv.org/abs/2412.19437',
                    },
                ]}
            />
            <HubBridge currentHub="quantization" onNavigate={onNavigate} />
        </div>
    );
};

export default QuantizationHub;