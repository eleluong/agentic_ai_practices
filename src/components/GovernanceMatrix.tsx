import { useState } from 'react';
import { Scale, Search } from 'lucide-react';
import {
  regulatoryStandards,
  regulatoryStandardsVi,
  themes,
  themesVi,
} from '../data/governanceData';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../data/translations';
import { SectionCard } from './ui/NoirLuxe';

export const GovernanceMatrix = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'mechanism' | 'philosophy'>('all');
  const { lang } = useLanguage();
  const t = translations[lang];

  const currentThemes = lang === 'vi' ? themesVi : themes;
  const standards = lang === 'vi' ? regulatoryStandardsVi : regulatoryStandards;

  const filteredThemes = currentThemes.filter((theme) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      theme.title.toLowerCase().includes(searchLower) ||
      theme.google.title.toLowerCase().includes(searchLower) ||
      theme.google.text.toLowerCase().includes(searchLower) ||
      theme.anthropic.title.toLowerCase().includes(searchLower) ||
      theme.anthropic.text.toLowerCase().includes(searchLower) ||
      theme.openai.title.toLowerCase().includes(searchLower) ||
      theme.openai.text.toLowerCase().includes(searchLower);

    if (!matchesSearch) return false;
    if (activeFilter === 'mechanism' && ![2, 3, 6].includes(theme.id)) return false;
    if (activeFilter === 'philosophy' && ![1, 4, 5].includes(theme.id)) return false;
    return true;
  });

  return (
    <SectionCard
      id="matrix"
      index="04 · COMPARATIVE & REGULATORY MATRIX"
      title={t.governance.matrixTitle}
      subtitle={t.governance.matrixSubtitle}
      badge="EU AI Act · NIST · ISO 42001"
    >
      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7E7A71] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.governance.matrixSearchPlaceholder}
            className="nl-input w-full pl-10"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all' as const, label: t.governance.matrixAllThemes },
            { id: 'mechanism' as const, label: t.governance.matrixAction },
            { id: 'philosophy' as const, label: t.governance.matrixPhilosophy },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              data-active={activeFilter === btn.id}
              onClick={() => setActiveFilter(btn.id)}
              className="nl-chip-filter whitespace-nowrap"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Provider Matrix */}
      <div className="hidden md:block nl-sunken overflow-hidden mb-10">
        <div className="overflow-x-auto">
          <table className="w-full data-table border-collapse">
            <thead>
              <tr className="bg-[#161618]">
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71] w-1/4">
                  {t.governance.matrixHeaderLayer}
                </th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#60A5FA] w-1/4">
                  {t.governance.matrixHeaderGoogle}
                </th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#FBBF24] w-1/4">
                  {t.governance.matrixHeaderAnthropic}
                </th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#4ADE80] w-1/4">
                  {t.governance.matrixHeaderOpenAI}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredThemes.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-[#7E7A71] text-[14px]">
                    {t.governance.matrixNoResults}
                  </td>
                </tr>
              ) : (
                filteredThemes.map((theme) => (
                  <tr key={theme.id}>
                    <td className="align-top border-r border-[rgba(242,240,235,0.08)]">
                      <div className="flex items-start gap-2.5">
                        <span className="font-mono text-[11px] text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/30 rounded px-1.5 py-0.5 shrink-0 mt-0.5">
                          L{theme.id}
                        </span>
                        <div>
                          <div className="font-medium text-[#F2F0EB] text-[14px]">{theme.title}</div>
                          <div className="text-[12px] text-[#7E7A71] mt-0.5">{theme.subtitle}</div>
                        </div>
                      </div>
                    </td>
                    <td className="align-top border-r border-[rgba(242,240,235,0.08)]">
                      <span className="text-[12px] font-mono text-[#60A5FA] block mb-1">
                        {theme.google.title}
                      </span>
                      <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.55]">
                        {theme.google.text}
                      </p>
                    </td>
                    <td className="align-top border-r border-[rgba(242,240,235,0.08)]">
                      <span className="text-[12px] font-mono text-[#FBBF24] block mb-1">
                        {theme.anthropic.title}
                      </span>
                      <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.55]">
                        {theme.anthropic.text}
                      </p>
                    </td>
                    <td className="align-top">
                      <span className="text-[12px] font-mono text-[#4ADE80] block mb-1">
                        {theme.openai.title}
                      </span>
                      <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.55]">
                        {theme.openai.text}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Provider Cards */}
      <div className="md:hidden space-y-4 mb-10">
        {filteredThemes.map((theme) => (
          <div key={theme.id} className="nl-sunken p-4 space-y-3">
            <div className="flex items-start gap-2.5 border-b border-[rgba(242,240,235,0.08)] pb-3">
              <span className="font-mono text-[11px] text-[#C9A84C] bg-[#C9A84C]/10 px-2 py-0.5 rounded">
                L{theme.id}
              </span>
              <div>
                <div className="font-medium text-[#F2F0EB] text-[14px]">{theme.title}</div>
                <div className="text-[11px] text-[#7E7A71]">{theme.subtitle}</div>
              </div>
            </div>
            {[
              { label: 'Google', item: theme.google, color: 'text-[#60A5FA]' },
              { label: 'Anthropic', item: theme.anthropic, color: 'text-[#FBBF24]' },
              { label: 'OpenAI', item: theme.openai, color: 'text-[#4ADE80]' },
            ].map((p) => (
              <div key={p.label} className="bg-[#161618] p-3 rounded-[6px] border border-[rgba(242,240,235,0.08)]">
                <div className={`text-[11px] font-mono uppercase ${p.color} mb-1`}>
                  {p.label}: {p.item.title}
                </div>
                <p className="text-[12px] font-light text-[#B0ABA0] leading-[1.5]">{p.item.text}</p>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Concrete Regulatory & Standards Mapping Matrix (2025-2026) */}
      <div className="pt-6 border-t border-[rgba(242,240,235,0.08)]">
        <div className="flex items-center gap-2.5 mb-4">
          <Scale className="w-4 h-4 text-[#C9A84C]" />
          <h3 className="font-display text-[24px] text-[#F2F0EB]">
            {lang === 'vi'
              ? 'Đối chiếu Chuẩn mực Pháp lý & Kiểm toán (2025–2026)'
              : 'Regulatory & Standards Mapping Matrix (2025–2026)'}
          </h3>
        </div>
        <p className="text-[13px] font-light text-[#B0ABA0] mb-5 max-w-3xl">
          {lang === 'vi'
            ? 'Cách các khung an toàn nội bộ của phòng lab (RSP, Preparedness v2, FSF v3) ánh xạ trực tiếp sang nghĩa vụ pháp lý bắt buộc và chứng chỉ kiểm toán.'
            : 'How frontier lab safety commitments translate into statutory obligations, compute thresholds, and auditable enterprise compliance artifacts.'}
        </p>

        <div className="nl-sunken overflow-x-auto">
          <table className="w-full data-table border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#161618]">
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">
                  {lang === 'vi' ? 'Chuẩn mực / Luật' : 'Framework / Law'}
                </th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">
                  {lang === 'vi' ? 'Mốc hiệu lực' : 'Timeline'}
                </th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">
                  {lang === 'vi' ? 'Ngưỡng kích hoạt' : 'Trigger Threshold'}
                </th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">
                  {lang === 'vi' ? 'Kiểm soát bắt buộc' : 'Mandatory Controls'}
                </th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">
                  {lang === 'vi' ? 'Hồ sơ bằng chứng' : 'Evidentiary Artifact'}
                </th>
              </tr>
            </thead>
            <tbody>
              {standards.map((std) => (
                <tr key={std.id}>
                  <td className="align-top">
                    <div className="text-[13px] font-medium text-[#F2F0EB]">{std.name}</div>
                    <div className="text-[11px] font-mono text-[#7E7A71] mt-0.5">
                      {std.jurisdiction}
                    </div>
                  </td>
                  <td className="align-top text-[12px] font-mono text-[#B0ABA0]">
                    {std.effectiveTimeline}
                  </td>
                  <td className="align-top text-[12px] font-mono text-[#C9A84C]">
                    {std.triggerThreshold}
                  </td>
                  <td className="align-top text-[12px] font-light text-[#B0ABA0] leading-[1.5]">
                    {std.mandatoryControls}
                  </td>
                  <td className="align-top text-[12px] font-light text-[#F2F0EB] leading-[1.5]">
                    {std.evidentiaryArtifact}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SectionCard>
  );
};
export default GovernanceMatrix;
