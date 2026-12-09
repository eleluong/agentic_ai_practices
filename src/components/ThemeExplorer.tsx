import { useState } from 'react';
import * as Icons from 'lucide-react';
import { themes, themesVi } from '../data/governanceData';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../data/translations';
import { SectionCard } from './ui/NoirLuxe';

const IconRenderer = ({ name, className }: { name: string; className?: string }) => {
  const IconComponent = (Icons as Record<string, unknown>)[name] as
    | React.ComponentType<{ className?: string }>
    | undefined;
  if (!IconComponent) return <Icons.HelpCircle className={className} />;
  return <IconComponent className={className} />;
};

const getReferenceUrl = (title: string) => {
  const t = title.toLowerCase();
  if (t.includes('principles') || t.includes('nguyên tắc') || t.includes('fsf') || t.includes('frontier'))
    return 'https://ai.google/responsibility/principles/';
  if (t.includes('constitution') || t.includes('constitutional') || t.includes('hiến pháp'))
    return 'https://www.anthropic.com/constitution';
  if (t.includes('scaling') || t.includes('rsp') || t.includes('mở rộng'))
    return 'https://www.anthropic.com/news/responsible-scaling-policy-updates';
  if (t.includes('preparedness') || t.includes('chuẩn bị'))
    return 'https://openai.com/news/our-updated-preparedness-framework';
  if (t.includes('charter') || t.includes('hiến chương')) return 'https://openai.com/charter';
  return null;
};

export const ThemeExplorer = () => {
  const [activeThemeId, setActiveThemeId] = useState(1);
  const { lang } = useLanguage();
  const t = translations[lang];

  const currentThemes = lang === 'vi' ? themesVi : themes;
  const activeTheme = currentThemes.find((item) => item.id === activeThemeId) || currentThemes[0];

  return (
    <SectionCard
      id="explorer"
      index="01 · CONVERGENCE MATRIX"
      title={t.governance.themeTitle}
      subtitle={t.governance.themeSubtitle}
      badge={t.governance.themeMatrix}
    >
      {/* Theme Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-8">
        {currentThemes.map((theme) => {
          const isActive = theme.id === activeThemeId;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => setActiveThemeId(theme.id)}
              className={`p-3.5 rounded-[8px] text-left border transition flex flex-col justify-between min-h-[104px] cursor-pointer ${
                isActive
                  ? 'bg-[#C9A84C]/10 border-[#C9A84C] text-[#F2F0EB] glow-gold-sm'
                  : 'bg-[#060607] border-[rgba(242,240,235,0.08)] hover:border-[rgba(242,240,235,0.16)] text-[#B0ABA0]'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-[11px] font-mono uppercase tracking-[0.8px] text-[#C9A84C]">
                  {t.governance.themeTheme} 0{theme.id}
                </span>
                <IconRenderer
                  name={theme.icon}
                  className={`w-4 h-4 ${isActive ? 'text-[#C9A84C]' : 'text-[#7E7A71]'}`}
                />
              </div>
              <span className="text-[13px] font-medium leading-snug line-clamp-2 mt-2 text-[#F2F0EB]">
                {theme.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Theme Content */}
      <div className="nl-sunken p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[rgba(242,240,235,0.08)]">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">
              {t.governance.themeTheme} 0{activeTheme.id} · {activeTheme.subtitle}
            </span>
            <h3 className="font-display text-[26px] font-normal text-[#F2F0EB] mt-1">
              {activeTheme.title}
            </h3>
          </div>
          <p className="max-w-md text-[13px] font-light text-[#B0ABA0] md:text-right">
            {activeTheme.meta}
          </p>
        </div>

        {/* 3 Provider Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[
            {
              label: t.governance.googleIntegration,
              data: activeTheme.google,
              accent: 'text-[#60A5FA]',
              borderTop: 'border-t-[#60A5FA]',
            },
            {
              label: t.governance.anthropicIntegration,
              data: activeTheme.anthropic,
              accent: 'text-[#FBBF24]',
              borderTop: 'border-t-[#FBBF24]',
            },
            {
              label: t.governance.openaiIntegration,
              data: activeTheme.openai,
              accent: 'text-[#4ADE80]',
              borderTop: 'border-t-[#4ADE80]',
            },
          ].map((col) => {
            const url = getReferenceUrl(col.data.title);
            return (
              <div
                key={col.label}
                className={`bg-[#161618] border border-[rgba(242,240,235,0.08)] border-t-2 ${col.borderTop} rounded-[8px] p-5 flex flex-col justify-between`}
              >
                <div>
                  <span className={`text-[11px] font-mono uppercase tracking-[0.8px] ${col.accent} block mb-2.5`}>
                    {col.label}
                  </span>
                  <h4 className="text-[17px] font-medium text-[#F2F0EB] mb-2">{col.data.title}</h4>
                  <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">{col.data.text}</p>
                </div>
                {url && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-[11px] font-mono text-[#C9A84C] hover:underline mt-4"
                  >
                    {t.governance.themeSource}
                  </a>
                )}
              </div>
            );
          })}
        </div>

        {/* Analysis Note */}
        <div className="bg-[#161618] border border-[#C9A84C]/35 rounded-[8px] p-5 flex items-start gap-4">
          <div className="p-2 rounded-[6px] bg-[#C9A84C]/12 text-[#C9A84C] shrink-0">
            <Icons.Info className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-[14px] font-medium text-[#F2F0EB]">{t.governance.themeAnalysis}</h4>
            <p className="text-[13px] font-light text-[#B0ABA0] mt-1 leading-[1.6]">
              {activeTheme.elaboration}
            </p>
          </div>
        </div>
      </div>
    </SectionCard>
  );
};
export default ThemeExplorer;
