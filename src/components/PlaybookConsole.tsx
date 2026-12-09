import { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  FileText,
  Check,
} from 'lucide-react';
import { globalChecklist, globalChecklistVi, vnChecklist } from '../data/governanceData';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../data/translations';
import { SectionCard } from './ui/NoirLuxe';
import { usePersistedState } from '../utils/usePersistedState';

export const PlaybookConsole = () => {
  const [activeTab, setActiveTab] = useState<'global' | 'vn'>('global');
  const { lang } = useLanguage();
  const t = translations[lang];

  const [globalChecked, setGlobalChecked, resetGlobalChecked] = usePersistedState<Record<string, boolean>>(
    'nl_gov_global_checks_v1',
    {}
  );
  const [vnChecked, setVnChecked, resetVnChecked] = usePersistedState<Record<string, boolean>>(
    'nl_gov_vn_checks_v1',
    {}
  );

  const [globalGates, setGlobalGates, resetGlobalGates] = usePersistedState<Record<string, boolean>>(
    'nl_gov_global_gates_v1',
    { safety: false, oversight: false, transparency: false }
  );
  const [vnGates, setVnGates, resetVnGates] = usePersistedState<Record<string, boolean>>(
    'nl_gov_vn_gates_v1',
    { risk: false, watermark: false, rep: false }
  );

  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({
    '01': true,
  });

  const togglePhase = (phaseNumber: string) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseNumber]: !prev[phaseNumber] }));
  };

  const handleCheck = (id: string, tab: 'global' | 'vn') => {
    if (tab === 'global') {
      setGlobalChecked((prev) => ({ ...prev, [id]: !prev[id] }));
    } else {
      setVnChecked((prev) => ({ ...prev, [id]: !prev[id] }));
    }
  };

  const handleGateCheck = (gateKey: string, tab: 'global' | 'vn') => {
    if (tab === 'global') {
      setGlobalGates((prev) => ({ ...prev, [gateKey]: !prev[gateKey] }));
    } else {
      setVnGates((prev) => ({ ...prev, [gateKey]: !prev[gateKey] }));
    }
  };

  const currentChecklist = useMemo(() => {
    return activeTab === 'global'
      ? lang === 'vi'
        ? globalChecklistVi
        : globalChecklist
      : vnChecklist;
  }, [activeTab, lang]);

  const stats = useMemo(() => {
    const totalTasks = currentChecklist.reduce((acc, phase) => acc + phase.items.length, 0);
    const checkedTasks =
      activeTab === 'global'
        ? Object.values(globalChecked).filter(Boolean).length
        : Object.values(vnChecked).filter(Boolean).length;

    const gatesChecked =
      activeTab === 'global'
        ? Object.values(globalGates).every(Boolean)
        : Object.values(vnGates).every(Boolean);

    const isBlocked = checkedTasks < totalTasks || !gatesChecked;
    const percentage = totalTasks > 0 ? Math.round((checkedTasks / totalTasks) * 100) : 0;
    const missingTasksCount = totalTasks - checkedTasks;

    const missingGates: string[] = [];
    if (activeTab === 'global') {
      if (!globalGates.safety) missingGates.push(t.governance.pbGlobalGate1Title);
      if (!globalGates.oversight) missingGates.push(t.governance.pbGlobalGate2Title);
      if (!globalGates.transparency) missingGates.push(t.governance.pbGlobalGate3Title);
    } else {
      if (!vnGates.risk) missingGates.push(t.governance.pbVnGate1Title);
      if (!vnGates.watermark) missingGates.push(t.governance.pbVnGate2Title);
      if (!vnGates.rep) missingGates.push(t.governance.pbVnGate3Title);
    }

    return {
      totalTasks,
      checkedTasks,
      gatesChecked,
      isBlocked,
      percentage,
      missingTasksCount,
      missingGates,
    };
  }, [activeTab, currentChecklist, globalChecked, vnChecked, globalGates, vnGates, t]);

  const gateEntries =
    activeTab === 'global'
      ? [
          {
            key: 'safety',
            checked: globalGates.safety,
            title: t.governance.pbGlobalGate1Title,
            desc: t.governance.pbGlobalGate1Desc,
          },
          {
            key: 'oversight',
            checked: globalGates.oversight,
            title: t.governance.pbGlobalGate2Title,
            desc: t.governance.pbGlobalGate2Desc,
          },
          {
            key: 'transparency',
            checked: globalGates.transparency,
            title: t.governance.pbGlobalGate3Title,
            desc: t.governance.pbGlobalGate3Desc,
          },
        ]
      : [
          {
            key: 'risk',
            checked: vnGates.risk,
            title: t.governance.pbVnGate1Title,
            desc: t.governance.pbVnGate1Desc,
          },
          {
            key: 'watermark',
            checked: vnGates.watermark,
            title: t.governance.pbVnGate2Title,
            desc: t.governance.pbVnGate2Desc,
          },
          {
            key: 'rep',
            checked: vnGates.rep,
            title: t.governance.pbVnGate3Title,
            desc: t.governance.pbVnGate3Desc,
          },
        ];

  return (
    <SectionCard
      id="playbook"
      index="05 · STAGE-GATE PLAYBOOK"
      title={t.governance.pbConsoleTitle}
      subtitle={t.governance.pbConsoleDesc}
    >
      {/* Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-active={activeTab === 'global'}
            onClick={() => setActiveTab('global')}
            className="nl-chip-filter"
          >
            {t.governance.pbGlobalTab}
          </button>
          <button
            type="button"
            data-active={activeTab === 'vn'}
            onClick={() => setActiveTab('vn')}
            className="nl-chip-filter"
          >
            {t.governance.pbVnTab}
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            if (activeTab === 'global') {
              resetGlobalChecked();
              resetGlobalGates();
            } else {
              resetVnChecked();
              resetVnGates();
            }
          }}
          className="nl-btn-ghost px-3 py-1.5 text-[12px] font-mono text-[#7E7A71] hover:text-[#C9A84C]"
        >
          Reset Audit
        </button>
      </div>

      {/* Console Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="nl-sunken p-6 flex flex-col justify-between lg:col-span-2">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-[24px] text-[#F2F0EB]">
                {activeTab === 'global' ? t.governance.pbGlobalTitle : t.governance.pbVnTitle}
              </h3>
              <span className={stats.isBlocked ? 'nl-status-expired' : 'nl-status-active'}>
                {stats.isBlocked
                  ? activeTab === 'global'
                    ? 'STAGE-GATE BLOCKED'
                    : 'CHƯA ĐỦ ĐIỀU KIỆN'
                  : activeTab === 'global'
                    ? 'DEPLOYMENT READY'
                    : 'ĐỦ ĐIỀU KIỆN LƯU HÀNH'}
              </span>
            </div>
            <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6] mb-6">
              {activeTab === 'global' ? t.governance.pbGlobalDesc : t.governance.pbVnDesc}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-[13px] text-[#B0ABA0]">
              <span className="inline-flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#C9A84C]" />
                <span>
                  {activeTab === 'global'
                    ? t.governance.pbVerificationTasks
                    : t.governance.pbVnProgress}
                </span>
                <span className="font-mono text-[#F2F0EB]">
                  {stats.checkedTasks}/{stats.totalTasks}
                </span>
              </span>
              <span className="font-mono text-[#C9A84C]">
                {stats.percentage}% {t.governance.pbComplete}
              </span>
            </div>
            <div className="w-full bg-[#161618] rounded-full h-2 overflow-hidden border border-[rgba(242,240,235,0.08)]">
              <div
                className="bg-[#C9A84C] h-full transition-all duration-300 rounded-full"
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Executive Gates */}
        <div className="nl-sunken p-6 flex flex-col justify-between">
          <div>
            <h4 className="text-[16px] font-medium text-[#F2F0EB] mb-1.5 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#C9A84C]" />
              <span>
                {activeTab === 'global' ? t.governance.pbGlobalGateTitle : t.governance.pbVnGateTitle}
              </span>
            </h4>
            <p className="text-[12px] font-light text-[#7E7A71] mb-4">
              {activeTab === 'global' ? t.governance.pbGlobalGateDesc : t.governance.pbVnGateDesc}
            </p>

            <div className="space-y-2.5">
              {gateEntries.map((gate) => (
                <button
                  key={gate.key}
                  type="button"
                  onClick={() => handleGateCheck(gate.key, activeTab)}
                  className={`w-full text-left flex items-start gap-3 p-3 rounded-[8px] border transition cursor-pointer ${
                    gate.checked
                      ? 'bg-[#C9A84C]/8 border-[#C9A84C]/50'
                      : 'bg-[#161618] border-[rgba(242,240,235,0.08)] hover:border-[rgba(242,240,235,0.16)]'
                  }`}
                >
                  <span
                    className={`w-[18px] h-[18px] rounded-[4px] border flex items-center justify-center shrink-0 mt-0.5 transition ${
                      gate.checked
                        ? 'bg-[#C9A84C] border-[#C9A84C] text-[#0C0C0E]'
                        : 'border-[rgba(242,240,235,0.22)] bg-transparent'
                    }`}
                  >
                    {gate.checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                  </span>
                  <div className="text-[12px]">
                    <span className="font-medium text-[#F2F0EB] block">{gate.title}</span>
                    <span className="text-[11px] font-light text-[#7E7A71] block mt-0.5">
                      {gate.desc}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Gate Status Banner */}
      <div
        className={`p-4 rounded-[8px] border text-[13px] flex items-start gap-3 mb-6 ${
          stats.isBlocked
            ? 'bg-[#EF4444]/8 border-[#EF4444]/35 text-[#F2F0EB]'
            : 'bg-[#4ADE80]/8 border-[#4ADE80]/35 text-[#F2F0EB]'
        }`}
      >
        {stats.isBlocked ? (
          <AlertCircle className="w-5 h-5 shrink-0 text-[#EF4444] mt-0.5" />
        ) : (
          <ShieldCheck className="w-5 h-5 shrink-0 text-[#4ADE80] mt-0.5" />
        )}
        <div className="space-y-1">
          <span
            className={`font-mono text-[11px] uppercase tracking-[1px] block ${
              stats.isBlocked ? 'text-[#EF4444]' : 'text-[#4ADE80]'
            }`}
          >
            {activeTab === 'global'
              ? t.governance.pbPipelineMessage
              : t.governance.pbVnPipelineMessage}
          </span>
          <div className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">
            {stats.isBlocked ? (
              activeTab === 'global' ? (
                <>
                  {t.governance.pbGlobalBlockedMsg}
                  <ul className="list-disc pl-4 mt-1 space-y-0.5">
                    {stats.missingTasksCount > 0 && (
                      <li>
                        {t.governance.pbGlobalTasksLeftMsg.replace(
                          '{count}',
                          String(stats.missingTasksCount)
                        )}
                      </li>
                    )}
                    {stats.missingGates.map((gate) => (
                      <li key={gate}>
                        {t.governance.pbGlobalGate1Miss.replace('"Safety Gate"', `"${gate}"`)}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  {t.governance.pbVnBlockedMsg}
                  <ul className="list-disc pl-4 mt-1 space-y-0.5">
                    {stats.missingTasksCount > 0 && (
                      <li>
                        {t.governance.pbVnTasksLeftMsg.replace(
                          '{count}',
                          String(stats.missingTasksCount)
                        )}
                      </li>
                    )}
                    {stats.missingGates.map((gate) => (
                      <li key={gate}>
                        {gate === t.governance.pbVnGate1Title
                          ? t.governance.pbVnGate1Miss
                          : gate === t.governance.pbVnGate2Title
                            ? t.governance.pbVnGate2Miss
                            : t.governance.pbVnGate3Miss}
                      </li>
                    ))}
                  </ul>
                </>
              )
            ) : activeTab === 'global' ? (
              t.governance.pbGlobalSuccessMsg
            ) : (
              t.governance.pbVnSuccessMsg
            )}
          </div>
        </div>
      </div>

      {/* Checklist Accordion */}
      <div className="space-y-3">
        {currentChecklist.map((phase) => {
          const isExpanded = !!expandedPhases[phase.phaseNumber];
          const phaseCheckedCount = phase.items.filter((item) =>
            activeTab === 'global' ? globalChecked[item.id] : vnChecked[item.id]
          ).length;
          const isPhaseComplete = phaseCheckedCount === phase.items.length;

          return (
            <div key={phase.phaseNumber} className="nl-sunken overflow-hidden">
              <button
                type="button"
                onClick={() => togglePhase(phase.phaseNumber)}
                className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-[rgba(242,240,235,0.03)] transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                  <span className="text-[11px] font-mono uppercase tracking-[0.8px] text-[#C9A84C]">
                    {t.governance.pbPhase} {phase.phaseNumber} · {phase.category}
                  </span>
                  <span className="text-[15px] font-medium text-[#F2F0EB]">
                    {phase.phaseName}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={
                      isPhaseComplete
                        ? 'nl-status-active'
                        : 'text-[11px] font-mono text-[#7E7A71] bg-[#161618] px-2.5 py-1 rounded-full border border-[rgba(242,240,235,0.08)]'
                    }
                  >
                    {phaseCheckedCount}/{phase.items.length}{' '}
                    {activeTab === 'global' ? t.governance.pbDone : t.governance.pbVnDone}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-[#7E7A71]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#7E7A71]" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 pt-3 border-t border-[rgba(242,240,235,0.08)] grid grid-cols-1 md:grid-cols-3 gap-3">
                  {phase.items.map((item) => {
                    const isChecked =
                      activeTab === 'global' ? !!globalChecked[item.id] : !!vnChecked[item.id];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleCheck(item.id, activeTab)}
                        className={`text-left flex items-start gap-3 p-3.5 rounded-[8px] border transition cursor-pointer ${
                          isChecked
                            ? 'border-[#C9A84C]/50 bg-[#C9A84C]/8'
                            : 'border-[rgba(242,240,235,0.08)] bg-[#161618] hover:border-[rgba(242,240,235,0.16)]'
                        }`}
                      >
                        <span
                          className={`w-[18px] h-[18px] rounded-[4px] border flex items-center justify-center shrink-0 mt-0.5 ${
                            isChecked
                              ? 'bg-[#C9A84C] border-[#C9A84C] text-[#0C0C0E]'
                              : 'border-[rgba(242,240,235,0.22)] bg-transparent'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </span>
                        <div>
                          <span
                            className={`text-[13px] font-medium block ${
                              isChecked ? 'text-[#7E7A71] line-through' : 'text-[#F2F0EB]'
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="text-[12px] font-light text-[#B0ABA0] mt-1 block leading-[1.5]">
                            {item.description}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Vietnam AI Law Explanation */}
      {activeTab === 'vn' && (
        <div className="mt-8 nl-card-elevated">
          <h3 className="font-display text-[26px] text-[#F2F0EB] mb-3 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#C9A84C]" />
            <span>{t.governance.pbExplainTitle}</span>
          </h3>
          <p className="text-[14px] font-light text-[#B0ABA0] leading-[1.6] mb-6">
            {t.governance.pbExplainDesc}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-5 border-t border-[rgba(242,240,235,0.08)]">
            {[
              {
                title: t.governance.pbExplainCol1Title,
                desc: t.governance.pbExplainCol1Desc,
                color: 'text-[#60A5FA]',
              },
              {
                title: t.governance.pbExplainCol2Title,
                desc: t.governance.pbExplainCol2Desc,
                color: 'text-[#4ADE80]',
              },
              {
                title: t.governance.pbExplainCol3Title,
                desc: t.governance.pbExplainCol3Desc,
                color: 'text-[#FBBF24]',
              },
              {
                title: t.governance.pbExplainCol4Title,
                desc: t.governance.pbExplainCol4Desc,
                color: 'text-[#C9A84C]',
              },
            ].map((col) => (
              <div key={col.title}>
                <div className={`text-[14px] font-medium ${col.color}`}>{col.title}</div>
                <p className="text-[12px] font-light text-[#B0ABA0] mt-1.5 leading-[1.55]">
                  {col.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  );
};
export default PlaybookConsole;
