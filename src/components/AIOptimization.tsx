import { useState } from 'react';
import {
  Zap,
  Layers,
  Info,
  Sparkles,
  Shield,
  Coins,
  Activity,
  Award,
  AlertTriangle,
  Eye,
  Check,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../data/translations';
import type { AppView } from '../utils/router';
import { AnchorRail, CodePanel, HubBridge, HubHero, SectionCard, SourcesFooter } from './ui/NoirLuxe';
import { usePersistedState } from '../utils/usePersistedState';

interface AIOptimizationProps {
  onNavigate?: (view: AppView) => void;
}

export const AIOptimization = ({ onNavigate }: AIOptimizationProps) => {
  const [activeTab, setActiveTab] = useState<'vllm' | 'autoawq'>('vllm');
  const [sliderVal, setSliderVal] = useState<number>(2);
  const { lang } = useLanguage();
  const t = translations[lang];

  const [tierFilter, setTierFilter] = useState<'all' | 'api' | 'self-hosted' | 'infra'>('all');
  const [activePillar, setActivePillar] = useState<'accuracy' | 'latency' | 'economics'>('accuracy');

  const [checklist, setChecklist, resetChecklist] = usePersistedState('nl_opt_checklist_v1', {
    structuredOutput: false,
    failureClassifier: false,
    oneJobTool: false,
    validateBusinessRules: false,
    parallelizeSteps: false,
    pruneRag: false,
    staticPromptTop: false,
    summarizeHistory: false,
    enablePromptCaching: false,
    routeRoutineSteps: false,
    outputLengthInstructions: false,
    trackCostPerNode: false,
    instrumentEveryNode: false,
    buildP50P95: false,
    trackCacheHitRate: false,
    enableContinuousBatching: false,
    prefillDecodeDisagg: false,
    applyQuantization: false,
    speculativeDecoding: false,
    monitorVramFragmentation: false,
    profileGpuUtilization: false,
  });

  const toggleChecklist = (key: keyof typeof checklist) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const totalItems = Object.keys(checklist).length;
  const checkedItems = Object.values(checklist).filter(Boolean).length;
  const optimizationScore = Math.round((checkedItems / totalItems) * 100);

  const getRankBadge = () => {
    if (optimizationScore === 0) return { name: t.optimization.rankRaw, cls: 'nl-status-expired' };
    if (optimizationScore <= 25) return { name: t.optimization.rankApi, cls: 'nl-status-pending' };
    if (optimizationScore <= 55) return { name: t.optimization.rankEfficiency, cls: 'nl-status-pending' };
    if (optimizationScore <= 85) return { name: t.optimization.rankToken, cls: 'nl-status-premium' };
    if (optimizationScore < 100) return { name: t.optimization.rankAgent, cls: 'nl-status-active' };
    return { name: t.optimization.rankInference, cls: 'nl-status-active' };
  };

  const rankBadge = getRankBadge();

  const isTierActive = (tiers: ('api' | 'self-hosted' | 'infra')[]) => {
    if (tierFilter === 'all') return true;
    return tiers.includes(tierFilter);
  };

  const configs = {
    vllm: {
      title: `${t.optimization.cfgVllmTitle} (vLLM V1 + Prefix Caching)`,
      description: t.optimization.cfgVllmDesc,
      code: `VLLM_USE_V1=1 python3 -m vllm.entrypoints.openai.api_server \\
  --model meta-llama/Meta-Llama-3.3-70B-Instruct \\
  --quantization fp8 \\
  --enable-prefix-caching \\
  --tensor-parallel-size 2 \\
  --max-model-len 8192 \\
  --gpu-memory-utilization 0.90 \\
  --port 8000`,
    },
    autoawq: {
      title: t.optimization.cfgAutoawqTitle,
      description: t.optimization.cfgAutoawqDesc,
      code: `from awq import AutoAWQForCausalLM
from transformers import AutoTokenizer

model_path = "meta-llama/Meta-Llama-3.3-70B-Instruct"
quant_path = "Meta-Llama-3.3-70B-Instruct-AWQ"

quant_config = {
    "zero_point": True,
    "q_group_size": 128,
    "w_bit": 4,
    "version": "GEMM"
}

model = AutoAWQForCausalLM.from_pretrained(model_path, low_cpu_mem_usage=True)
tokenizer = AutoTokenizer.from_pretrained(model_path, trust_remote_code=True)
model.quantize(tokenizer, quant_config=quant_config)
model.save_quantized(quant_path)
tokenizer.save_pretrained(quant_path)`,
    },
  };

  const sliderData = [
    {
      level: 'FP16 / BF16 (Uncompressed)',
      throughput: '18 tok/s',
      vram: '140 GB VRAM',
      accuracy: t.optimization.simFp16Acc,
      hardware: '2× NVIDIA A100 (80GB)',
      description: t.optimization.simFp16Desc,
    },
    {
      level: 'FP8 / INT8 (Balanced Precision)',
      throughput: '35 tok/s',
      vram: '72 GB VRAM',
      accuracy: t.optimization.simInt8Acc,
      hardware: '1× NVIDIA H100 / A100 (80GB)',
      description: t.optimization.simInt8Desc,
    },
    {
      level: 'INT4 AWQ (High Speed)',
      throughput: '65 tok/s',
      vram: '38 GB VRAM',
      accuracy: t.optimization.simInt4Acc,
      hardware: '1× NVIDIA L40S / RTX 4090 / A10G×2',
      description: t.optimization.simInt4Desc,
    },
    {
      level: 'NVFP4 Blackwell (Extreme Efficiency)',
      throughput: '95+ tok/s',
      vram: '20 GB VRAM',
      accuracy: t.optimization.simFp4Acc,
      hardware: '1× Blackwell B200 / Edge 24GB',
      description: t.optimization.simFp4Desc,
    },
  ];

  const currentOpt = sliderData[sliderVal - 1] || sliderData[1];

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const anchors = [
    { id: 'sla-economics', label: 'SLA & Economics' },
    { id: 'optimization-stack', label: t.header.navTrinity },
    { id: 'trade-off', label: t.header.navTradeoff },
    { id: 'blueprints', label: t.header.navBlueprints },
    { id: 'observability', label: t.header.navObservability },
    { id: 'checklist', label: t.header.navChecklist },
  ];

  const checklistGroups: {
    label: string;
    items: { key: keyof typeof checklist; text: string }[];
  }[] = [
    {
      label: t.optimization.accuracyTitle,
      items: [
        { key: 'structuredOutput', text: t.optimization.chkStructuredOutput },
        { key: 'failureClassifier', text: t.optimization.chkFailureClassifier },
        { key: 'oneJobTool', text: t.optimization.chkOneJobTool },
        { key: 'validateBusinessRules', text: t.optimization.chkValidateBusinessRules },
      ],
    },
    {
      label: t.optimization.latencyTitle,
      items: [
        { key: 'parallelizeSteps', text: t.optimization.chkParallelizeSteps },
        { key: 'pruneRag', text: t.optimization.chkPruneRag },
        { key: 'staticPromptTop', text: t.optimization.chkStaticPromptTop },
        { key: 'summarizeHistory', text: t.optimization.chkSummarizeHistory },
      ],
    },
    {
      label: t.optimization.economicsTitle,
      items: [
        { key: 'enablePromptCaching', text: t.optimization.chkEnablePromptCaching },
        { key: 'routeRoutineSteps', text: t.optimization.chkRouteRoutineSteps },
        { key: 'outputLengthInstructions', text: t.optimization.chkOutputLengthInstructions },
        { key: 'trackCostPerNode', text: t.optimization.chkTrackCostPerNode },
      ],
    },
    {
      label: t.optimization.observabilityTitle,
      items: [
        { key: 'instrumentEveryNode', text: t.optimization.chkInstrumentEveryNode },
        { key: 'buildP50P95', text: t.optimization.chkBuildP50P95 },
        { key: 'trackCacheHitRate', text: t.optimization.chkTrackCacheHitRate },
      ],
    },
    {
      label: t.optimization.chkAdvHeader,
      items: [
        { key: 'enableContinuousBatching', text: t.optimization.chkEnableContinuousBatching },
        { key: 'prefillDecodeDisagg', text: t.optimization.chkPrefillDecodeDisagg },
        { key: 'applyQuantization', text: t.optimization.chkApplyQuantization },
        { key: 'speculativeDecoding', text: t.optimization.chkSpeculativeDecoding },
        { key: 'monitorVramFragmentation', text: t.optimization.chkMonitorVramFragmentation },
        { key: 'profileGpuUtilization', text: t.optimization.chkProfileGpuUtilization },
      ],
    },
  ];

  return (
    <div>
      <HubHero
        layer="systems"
        title={t.optimization.title}
        subtitle={t.optimization.subtitle}
        primaryCtaLabel={lang === 'vi' ? 'Xem SLA & Kinh tế học' : 'Inspect SLA & Economics'}
        onPrimaryCta={() => scrollToAnchor('sla-economics')}
        secondaryCtaLabel={lang === 'vi' ? 'Kiểm toán 21 tiêu chí' : 'Open 21-Point Audit'}
        onSecondaryCta={() => scrollToAnchor('checklist')}
        kpis={[
          { label: 'Voice TTFT SLA', value: '< 200 ms' },
          { label: 'Voice ITL SLA', value: '15–20 ms/tok' },
          { label: 'Prompt Cache Discount', value: '~90% Input' },
          { label: '80/20 Routing', value: '60–75% Savings' },
        ]}
      />

      <AnchorRail items={anchors} onSelect={scrollToAnchor} />

      {/* Concrete SLA & Token Economics Matrix */}
      <SectionCard
        id="sla-economics"
        index="01 · PRODUCTION SLAS & TOKEN ECONOMICS"
        title={
          lang === 'vi'
            ? 'Ngân sách Độ trễ SLA & Kinh tế học Token'
            : 'Production Latency SLAs & Token Economics'
        }
        subtitle={
          lang === 'vi'
            ? 'Ánh xạ yêu cầu trải nghiệm người dùng (TTFT/ITL) sang đòn bẩy cache và định tuyến mô hình.'
            : 'Concrete latency envelopes paired with prompt caching (~90% cached input discount) and 80/20 routing cascades.'
        }
        badge="2026 Production Targets"
      >
        <div className="nl-sunken overflow-x-auto mb-6">
          <table className="w-full data-table border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-[#161618]">
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">Workload Tier</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">TTFT Target</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">ITL / Pace</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">Primary Optimization Lever</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Real-Time Voice Agent', '< 200 ms', '15–20 ms/tok (50–65 tok/s)', 'Prefix caching / RadixAttention + FP8/NVFP4 decode + speculative decoding'],
                ['Interactive Chat / Copilot', '< 800 ms', '< 35 ms/tok (30+ tok/s)', 'Static prompt ordering + 80/20 routing cascade + continuous batching'],
                ['Multi-Turn Coding Agent', '< 1.5 s', 'High prefix reuse (>75%)', 'Prompt caching (~90% input discount) + isolated branch summaries'],
                ['Async Batch / Eval Pipeline', 'Minutes OK', 'Max Goodput (tok/s/GPU)', 'Batch API (50% discount) or disaggregated high-batch FP8/INT4 serving'],
              ].map((row) => (
                <tr key={row[0]}>
                  <td className="font-medium text-[#F2F0EB] text-[13px]">{row[0]}</td>
                  <td className="font-mono text-[12px] text-[#4ADE80]">{row[1]}</td>
                  <td className="font-mono text-[12px] text-[#C9A84C]">{row[2]}</td>
                  <td className="text-[13px] font-light text-[#B0ABA0]">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="nl-sunken p-5 border-l-2 border-l-[#C9A84C]">
            <div className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C] mb-1">
              Prompt Caching Math (~90% Discount)
            </div>
            <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">
              Place immutable system prompts, tool schemas, and few-shot blocks at the top of the message array. Multi-turn agents hitting &gt;75% prefix reuse cut input spend by up to ~90% and collapse cold prefill latency.
            </p>
          </div>
          <div className="nl-sunken p-5 border-l-2 border-l-[#4ADE80]">
            <div className="text-[11px] font-mono uppercase tracking-[1px] text-[#4ADE80] mb-1">
              80/20 Routing Cascade Math
            </div>
            <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">
              Routing 80% of classification, extraction, and retrieval grading to a small fast model (1/10th frontier price) and escalating only 20% complex reasoning cuts blended spend by 65–75% at equal task quality.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* 3-Pillar Explorer */}
      <SectionCard
        id="optimization-stack"
        index="02 · THE OPTIMIZATION TRINITY"
        title={t.optimization.pillarTitle}
        subtitle={t.optimization.pillarSubtitle}
      >
        {/* Tier Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {[
            { id: 'all' as const, label: t.optimization.allTiers },
            { id: 'api' as const, label: t.optimization.api },
            { id: 'self-hosted' as const, label: t.optimization.selfHosted },
            { id: 'infra' as const, label: t.optimization.infra },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              data-active={tierFilter === btn.id}
              onClick={() => setTierFilter(btn.id)}
              className="nl-chip-filter"
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Pillar Tabs */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {[
            { id: 'accuracy' as const, icon: Shield, label: t.optimization.pillarAccuracy },
            { id: 'latency' as const, icon: Zap, label: t.optimization.pillarLatency },
            { id: 'economics' as const, icon: Coins, label: t.optimization.pillarEconomics },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activePillar === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePillar(tab.id)}
                className={`py-3 px-4 rounded-[8px] border text-[13px] font-medium flex items-center justify-center gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-[#C9A84C]/12 border-[#C9A84C] text-[#C9A84C]'
                    : 'bg-[#060607] border-[rgba(242,240,235,0.08)] text-[#B0ABA0] hover:text-[#F2F0EB]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activePillar === 'accuracy' && (
          <div className="space-y-5">
            <div className="nl-sunken p-4 border-l-2 border-l-[#60A5FA] flex items-start gap-3">
              <Info className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
              <div className="text-[13px] font-light text-[#B0ABA0]">
                <strong className="text-[#F2F0EB] font-medium block mb-0.5">
                  {t.optimization.accuracyGoal}
                </strong>
                {t.optimization.accuracyDesc}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`nl-sunken p-5 transition ${isTierActive(['api', 'self-hosted']) ? '' : 'opacity-35'}`}>
                <h4 className="text-[15px] font-medium text-[#F2F0EB] mb-2">
                  {t.optimization.t1StructuredOutputTitle}
                </h4>
                <p className="text-[13px] font-light text-[#B0ABA0] mb-3">
                  {t.optimization.t1StructuredOutputDesc}
                </p>
                <div className="bg-[#161618] border border-[rgba(242,240,235,0.08)] rounded-[6px] p-3 text-[12px] font-mono text-[#C9A84C]">
                  {t.optimization.t1SelfHostedFixText}
                </div>
              </div>
              <div className={`nl-sunken p-5 transition ${isTierActive(['api']) ? '' : 'opacity-35'}`}>
                <h4 className="text-[15px] font-medium text-[#F2F0EB] mb-2">
                  {t.optimization.t2AtomicStepsTitle}
                </h4>
                <p className="text-[13px] font-light text-[#B0ABA0] mb-3">
                  {t.optimization.t2AtomicStepsDesc}
                </p>
                <div className="space-y-1.5 text-[12px] text-[#B0ABA0]">
                  <div>✓ {t.optimization.t2Transient}</div>
                  <div>✓ {t.optimization.t2Semantic}</div>
                </div>
              </div>
              <div className={`nl-sunken p-5 md:col-span-2 transition ${isTierActive(['api', 'self-hosted']) ? '' : 'opacity-35'}`}>
                <h4 className="text-[15px] font-medium text-[#F2F0EB] mb-1">
                  {t.optimization.t3GroundingTitle}
                </h4>
                <p className="text-[12px] font-light text-[#7E7A71] mb-4">{t.optimization.t3GroundingDesc}</p>
                <div className="overflow-x-auto">
                  <table className="w-full data-table text-[12px]">
                    <thead>
                      <tr>
                        <th className="text-[#7E7A71] font-mono">{t.optimization.t3TableApproch}</th>
                        <th className="text-[#7E7A71] font-mono">{t.optimization.t3TableCost}</th>
                        <th className="text-[#7E7A71] font-mono">{t.optimization.t3TableUse}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="text-[#F2F0EB]">{t.optimization.t3Approach1Name}</td>
                        <td className="font-mono text-[#4ADE80]">~$0.00</td>
                        <td className="text-[#B0ABA0]">{t.optimization.t3Approach1Use}</td>
                      </tr>
                      <tr>
                        <td className="text-[#F2F0EB]">{t.optimization.t3Approach2Name}</td>
                        <td className="font-mono text-[#4ADE80]">{t.optimization.costNearZero}</td>
                        <td className="text-[#B0ABA0]">{t.optimization.t3Approach2Use}</td>
                      </tr>
                      <tr>
                        <td className="text-[#F2F0EB]">{t.optimization.t3Approach3Name}</td>
                        <td className="font-mono text-[#FBBF24]">{t.optimization.costApiMultiple}</td>
                        <td className="text-[#B0ABA0]">{t.optimization.t3Approach3Use}</td>
                      </tr>
                      <tr>
                        <td className="text-[#F2F0EB]">{t.optimization.t3Approach4Name}</td>
                        <td className="font-mono text-[#EF4444]">{t.optimization.costHigh}</td>
                        <td className="text-[#B0ABA0]">{t.optimization.t3Approach4Use}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activePillar === 'latency' && (
          <div className="space-y-5">
            <div className="nl-sunken p-4 border-l-2 border-l-[#4ADE80] flex items-start gap-3">
              <Zap className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
              <div className="text-[13px] font-light text-[#B0ABA0]">
                <strong className="text-[#F2F0EB] font-medium block mb-0.5">
                  {t.optimization.latencyGoal}
                </strong>
                {t.optimization.latencyDesc}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`nl-sunken p-5 transition ${isTierActive(['api']) ? '' : 'opacity-35'}`}>
                <h4 className="text-[15px] font-medium text-[#F2F0EB] mb-2">
                  {t.optimization.l1ParallelizeTitle}
                </h4>
                <p className="text-[13px] font-light text-[#B0ABA0] mb-3">
                  {t.optimization.l1ParallelizeDesc}
                </p>
                <div className="bg-[#161618] border border-[rgba(242,240,235,0.08)] rounded-[6px] p-3 font-mono text-[12px] flex items-center justify-between">
                  <span className="text-[#EF4444]">2.4s sequential</span>
                  <span className="text-[#7E7A71]">→</span>
                  <span className="text-[#4ADE80]">1.3s parallel</span>
                </div>
              </div>
              <div className={`nl-sunken p-5 transition ${isTierActive(['api']) ? '' : 'opacity-35'}`}>
                <h4 className="text-[15px] font-medium text-[#F2F0EB] mb-2">
                  {t.optimization.l3PrefixCachingTitle}
                </h4>
                <p className="text-[13px] font-light text-[#B0ABA0] mb-3">
                  {t.optimization.l3PrefixCachingDesc}
                </p>
                <div className="space-y-1 font-mono text-[11px]">
                  <div className="p-1.5 rounded bg-[#161618] text-[#4ADE80]">{t.optimization.l3Order1}</div>
                  <div className="p-1.5 rounded bg-[#161618] text-[#60A5FA]">{t.optimization.l3Order2}</div>
                  <div className="p-1.5 rounded bg-[#161618] text-[#C9A84C]">{t.optimization.l3Order3}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activePillar === 'economics' && (
          <div className="space-y-5">
            <div className="nl-sunken p-4 border-l-2 border-l-[#C9A84C] flex items-start gap-3">
              <Coins className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
              <div className="text-[13px] font-light text-[#B0ABA0]">
                <strong className="text-[#F2F0EB] font-medium block mb-0.5">
                  {t.optimization.economicsGoal}
                </strong>
                {t.optimization.economicsGoalDesc}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`nl-sunken p-5 transition ${isTierActive(['api']) ? '' : 'opacity-35'}`}>
                <h4 className="text-[15px] font-medium text-[#F2F0EB] mb-2">
                  {t.optimization.e1PromptCachingTitle}
                </h4>
                <p className="text-[13px] font-light text-[#B0ABA0] mb-3">
                  {t.optimization.e1PromptCachingDesc}
                </p>
                <div className="bg-[#C9A84C]/10 border border-[#C9A84C]/35 rounded-[6px] p-3">
                  <div className="font-mono text-[13px] text-[#C9A84C]">{t.optimization.e1CostReduction}</div>
                  <div className="text-[12px] font-light text-[#B0ABA0] mt-1">{t.optimization.e1CostDetail}</div>
                </div>
              </div>
              <div className={`nl-sunken p-5 transition ${isTierActive(['api']) ? '' : 'opacity-35'}`}>
                <h4 className="text-[15px] font-medium text-[#F2F0EB] mb-2">
                  {t.optimization.e3DynamicRoutingTitle}
                </h4>
                <p className="text-[13px] font-light text-[#B0ABA0] mb-3">
                  {t.optimization.e3DynamicRoutingDesc}
                </p>
                <div className="text-[12px] font-light text-[#B0ABA0] bg-[#161618] p-3 rounded-[6px] border border-[rgba(242,240,235,0.08)]">
                  {t.optimization.e3EscalationDesc}
                </div>
              </div>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Precision Trade-Off Slider */}
      <SectionCard
        id="trade-off"
        index="03 · PRECISION TRADE-OFF SIMULATOR"
        title={t.optimization.simTitle}
        subtitle={t.optimization.simSubtitle}
        badge={t.optimization.simLive}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 nl-sunken p-6 flex flex-col justify-between space-y-5">
            <div>
              <label className="nl-label block mb-4">{t.optimization.simSelector}</label>
              <input
                type="range"
                min="1"
                max="4"
                value={sliderVal}
                onChange={(e) => setSliderVal(Number(e.target.value))}
                className="w-full nl-range cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#7E7A71] mt-2">
                <span>FP16</span>
                <span>FP8/INT8</span>
                <span>INT4 AWQ</span>
                <span>NVFP4</span>
              </div>
              <div className="mt-5 p-4 bg-[#161618] border border-[#C9A84C]/40 rounded-[8px]">
                <div className="font-mono text-[14px] text-[#C9A84C]">{currentOpt.level}</div>
                <p className="text-[13px] font-light text-[#B0ABA0] mt-2">{currentOpt.description}</p>
              </div>
            </div>
            <div className="text-[12px] font-light text-[#7E7A71] flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#C9A84C]" />
              <span>{t.optimization.simReflect}</span>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            {[
              { label: t.optimization.simMetricThroughput, val: currentOpt.throughput, sub: t.optimization.simMetricThroughputSub, icon: Zap },
              { label: t.optimization.simMetricVram, val: currentOpt.vram, sub: t.optimization.simMetricVramSub, icon: Layers },
              { label: t.optimization.simMetricAccuracy, val: currentOpt.accuracy, sub: t.optimization.simMetricAccuracySub, icon: Sparkles },
              { label: t.optimization.simMetricHardware, val: currentOpt.hardware, sub: t.optimization.simMetricHardwareSub, icon: Activity },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.label} className="nl-sunken p-5 flex flex-col justify-between">
                  <span className="nl-label">{m.label}</span>
                  <div>
                    <div className="font-mono text-[22px] sm:text-[26px] font-semibold text-[#F2F0EB] mt-2">
                      {m.val}
                    </div>
                    <div className="text-[12px] text-[#C9A84C] flex items-center gap-1.5 mt-1">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{m.sub}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </SectionCard>

      {/* Production Blueprints */}
      <SectionCard
        id="blueprints"
        index="04 · DEPLOYMENT CONFIGS"
        title={t.optimization.bpTitle}
        subtitle={t.optimization.bpSubtitle}
      >
        <div className="flex flex-wrap gap-2 mb-5">
          <button
            type="button"
            data-active={activeTab === 'vllm'}
            onClick={() => setActiveTab('vllm')}
            className="nl-chip-filter"
          >
            {t.optimization.bpTabRuntime}
          </button>
          <button
            type="button"
            data-active={activeTab === 'autoawq'}
            onClick={() => setActiveTab('autoawq')}
            className="nl-chip-filter"
          >
            {t.optimization.bpTabQuant}
          </button>
        </div>
        <CodePanel label={configs[activeTab].title} code={configs[activeTab].code} />
      </SectionCard>

      {/* Observability */}
      <SectionCard
        id="observability"
        index="05 · TELEMETRY & ANOMALY ALERTS"
        title={t.optimization.obsTitle}
        subtitle={t.optimization.obsSubtitle}
        badge={t.optimization.obsTelemetry}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 nl-sunken p-5 font-mono text-[12px] space-y-2.5">
            <div className="text-[#7E7A71]"># Live per-node latency & cache telemetry</div>
            <div className="flex justify-between">
              <span className="text-[#B0ABA0]">[16:12:01.03] NODE_EXEC</span>
              <span className="text-[#4ADE80]">PLANNER (1024 in, 128 out) · OK</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B0ABA0]">[16:12:01.21] TTFT_LATENCY</span>
              <span className="text-[#F2F0EB]">182 ms (Target &lt; 200ms)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B0ABA0]">[16:12:01.22] PREFIX_CACHE</span>
              <span className="text-[#C9A84C]">HIT · 90% input discount</span>
            </div>
            <div className="flex items-center justify-between text-[#FBBF24] bg-[#FBBF24]/10 border border-[#FBBF24]/30 rounded px-3 py-2">
              <span className="inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> ALERT: [CRITIQUE_CHECK] p95 spike
              </span>
              <span>4.2s / 2.0s SLA</span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="nl-sunken p-5">
              <h4 className="text-[14px] font-medium text-[#F2F0EB] mb-2 flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#C9A84C]" /> {t.optimization.obsCaptureTitle}
              </h4>
              <ul className="space-y-1.5 text-[12px] font-light text-[#B0ABA0]">
                <li>• {t.optimization.obsCaptureTokens}</li>
                <li>• {t.optimization.obsCaptureLatency}</li>
                <li>• {t.optimization.obsCaptureTools}</li>
                <li>• {t.optimization.obsCaptureTrace}</li>
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 21-Point Maturity Audit */}
      <SectionCard
        id="checklist"
        index="06 · MATURITY AUDIT"
        title={t.optimization.chkTitle}
        elevated
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 nl-sunken p-6 text-center space-y-4">
            <span className="nl-label block">{t.optimization.chkScore}</span>
            <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle cx="72" cy="72" r="60" stroke="rgba(242,240,235,0.22)" strokeWidth="10" fill="transparent" />
                <circle
                  cx="72"
                  cy="72"
                  r="60"
                  stroke="#C9A84C"
                  strokeWidth="10"
                  strokeDasharray={2 * Math.PI * 60}
                  strokeDashoffset={2 * Math.PI * 60 * (1 - optimizationScore / 100)}
                  fill="transparent"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute">
                <div className="font-mono text-[28px] font-semibold text-[#F2F0EB]">{optimizationScore}%</div>
                <div className="text-[10px] font-mono text-[#7E7A71] uppercase">{t.optimization.chkOptimized}</div>
              </div>
            </div>
            <div>
              <span className="text-[11px] font-mono text-[#7E7A71] block mb-1">{t.optimization.chkRank}</span>
              <span className={rankBadge.cls}>{rankBadge.name}</span>
            </div>
            <div className="text-[11px] text-[#7E7A71] pt-3 border-t border-[rgba(242,240,235,0.08)] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#C9A84C]" />
                <span>{t.optimization.chkInstructions}</span>
              </span>
              <button
                type="button"
                onClick={resetChecklist}
                className="font-mono text-[#C9A84C] hover:underline cursor-pointer shrink-0"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            {checklistGroups.map((group) => (
              <div key={group.label} className="space-y-2.5">
                <div className="nl-label text-[#C9A84C]">{group.label}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {group.items.map((item) => {
                    const checked = checklist[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => toggleChecklist(item.key)}
                        className={`text-left flex items-center gap-3 p-3 rounded-[8px] border transition cursor-pointer ${
                          checked
                            ? 'border-[#C9A84C]/50 bg-[#C9A84C]/10'
                            : 'border-[rgba(242,240,235,0.08)] bg-[#060607] hover:border-[rgba(242,240,235,0.16)]'
                        }`}
                      >
                        <span
                          className={`w-[18px] h-[18px] rounded-[4px] border flex items-center justify-center shrink-0 ${
                            checked
                              ? 'bg-[#C9A84C] border-[#C9A84C] text-[#0C0C0E]'
                              : 'border-[rgba(242,240,235,0.22)]'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </span>
                        <span className={`text-[13px] ${checked ? 'text-[#7E7A71] line-through' : 'text-[#F2F0EB]'}`}>
                          {item.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      <SourcesFooter
        asOf="2026"
        sources={[
          {
            label: 'Prompt Caching Docs (Anthropic / OpenAI / Gemini)',
            detail: 'Up to ~90% input token discount on repeated immutable system/tool prefixes.',
            url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching',
          },
          {
            label: 'vLLM V1 Engine Architecture',
            detail: 'Prefix caching, continuous batching, and tensor-parallel serving flags.',
            url: 'https://docs.vllm.ai/',
          },
          {
            label: 'Deep-Dive Canonical Hubs',
            detail: 'See LLM Inference Systems for Roofline/KV mechanics and LLM Quantization for FP8/NVFP4 math.',
          },
        ]}
      />

      <HubBridge currentHub="optimization" onNavigate={onNavigate} />
    </div>
  );
};
export default AIOptimization;
