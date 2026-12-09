import { useState } from 'react';
import { ShieldAlert, GitBranch, Users, GitMerge, RotateCcw } from 'lucide-react';
import { scenarios, scenariosVi } from '../data/governanceData';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../data/translations';
import { SectionCard } from './ui/NoirLuxe';

export const ScenarioSimulator = () => {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const { lang } = useLanguage();
  const t = translations[lang];

  const currentScenarios = lang === 'vi' ? scenariosVi : scenarios;
  const data = selectedKey ? currentScenarios[selectedKey] : null;

  const cards = [
    {
      key: 'replication',
      icon: GitBranch,
      title: t.governance.simReplication,
      desc: t.governance.simReplicationDesc,
      badge: 'ASL-3 / CCL',
    },
    {
      key: 'persuasion',
      icon: Users,
      title: t.governance.simPersuasion,
      desc: t.governance.simPersuasionDesc,
      badge: 'Model Spec',
    },
    {
      key: 'conflict',
      icon: GitMerge,
      title: t.governance.simConflict,
      desc: t.governance.simConflictDesc,
      badge: 'Command Tier',
    },
  ];

  return (
    <SectionCard
      id="simulator"
      index="03 · ESCALATION SIMULATOR"
      title={t.governance.simTitle}
      subtitle={t.governance.simDesc}
      badge={t.governance.simTag}
    >
      {/* Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {cards.map((card) => {
          const Icon = card.icon;
          const isSelected = selectedKey === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setSelectedKey(card.key)}
              className={`text-left p-4 rounded-[8px] border transition flex items-start gap-3.5 cursor-pointer ${
                isSelected
                  ? 'border-[#C9A84C] bg-[#C9A84C]/10 glow-gold-sm'
                  : 'border-[rgba(242,240,235,0.08)] bg-[#060607] hover:border-[rgba(242,240,235,0.16)]'
              }`}
            >
              <div className="p-2 rounded-[6px] bg-[#161618] border border-[rgba(242,240,235,0.08)] text-[#C9A84C] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-medium text-[#F2F0EB] text-[14px]">{card.title}</h4>
                  <span className="text-[10px] font-mono text-[#7E7A71] shrink-0">{card.badge}</span>
                </div>
                <p className="text-[12px] font-light text-[#B0ABA0] mt-1 leading-[1.5]">
                  {card.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Simulation Terminal Screen */}
      <div className="nl-sunken p-6 min-h-[280px] flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[rgba(242,240,235,0.08)]">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                data ? 'bg-[#EF4444] animate-pulse' : 'bg-[#7E7A71]'
              }`}
            />
            <span className="text-[12px] font-mono text-[#B0ABA0]">
              {t.governance.simStatus}:{' '}
              {data ? t.governance.simActiveInvestigation : t.governance.simStandingByStatus}
            </span>
          </div>
          <span className="text-[12px] font-mono text-[#C9A84C] uppercase">
            {t.governance.simCase}: {data ? data.id : t.governance.simNoScenario}
          </span>
        </div>

        <div className="my-6">
          {!data ? (
            <div className="text-center py-10">
              <ShieldAlert className="w-10 h-10 text-[#7E7A71] mx-auto mb-3" />
              <h3 className="font-display text-[24px] text-[#B0ABA0]">{t.governance.simStandingBy}</h3>
              <p className="text-[13px] font-light text-[#7E7A71] max-w-md mx-auto mt-1">
                {t.governance.simStandingByDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-[1px] text-[#EF4444]">
                  {t.governance.simIncidentParameter}
                </span>
                <h3 className="font-display text-[26px] text-[#F2F0EB] mt-1">{data.title}</h3>
                <p className="mt-2 text-[13px] font-light text-[#B0ABA0] bg-[#161618] p-3.5 rounded-[8px] border border-[rgba(242,240,235,0.08)] leading-[1.6]">
                  {data.description}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {[
                  {
                    log: t.governance.simGoogleLog,
                    item: data.google,
                    accent: 'text-[#60A5FA]',
                    border: 'border-[#60A5FA]/30',
                  },
                  {
                    log: t.governance.simAnthropicLog,
                    item: data.anthropic,
                    accent: 'text-[#FBBF24]',
                    border: 'border-[#FBBF24]/30',
                  },
                  {
                    log: t.governance.simOpenaiLog,
                    item: data.openai,
                    accent: 'text-[#4ADE80]',
                    border: 'border-[#4ADE80]/30',
                  },
                ].map((col) => (
                  <div
                    key={col.log}
                    className={`bg-[#161618] p-4 rounded-[8px] border ${col.border} flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className={`text-[11px] font-mono font-medium ${col.accent}`}>
                          {col.log}
                        </span>
                        <span className="nl-status-active">{t.governance.simResolved}</span>
                      </div>
                      <h4 className="text-[15px] font-medium text-[#F2F0EB] mb-2">
                        {col.item.action}
                      </h4>
                      <div className="text-[11px] font-mono text-[#C9A84C] bg-[#060607] border border-[rgba(242,240,235,0.08)] px-2.5 py-1 rounded inline-block mb-3">
                        {col.item.status}
                      </div>
                    </div>
                    <p className="text-[12px] font-light text-[#B0ABA0] leading-[1.6]">
                      {col.item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[rgba(242,240,235,0.08)] flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#7E7A71]">
          <span>{t.governance.simFooterText}</span>
          {data && (
            <button
              type="button"
              onClick={() => setSelectedKey(null)}
              className="nl-btn-ghost px-3 py-1 text-[12px] text-[#C9A84C] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.governance.simReset}</span>
            </button>
          )}
        </div>
      </div>
    </SectionCard>
  );
};
export default ScenarioSimulator;
