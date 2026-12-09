import {
  Bug,
  Braces,
  Network,
  FlaskConical,
  RotateCcw,
  Play,
  Check,
  Eye,
  ShieldCheck,
  Lock,
  Gauge,
  ScrollText,
  LoaderCircle,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import type { ComponentType } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { AppView } from '../utils/router';
import { AnchorRail, CodePanel, HubBridge, HubHero, SectionCard, SourcesFooter } from './ui/NoirLuxe';

interface AgenticDebugProps {
  onNavigate?: (view: AppView) => void;
}

type MastCategory = 'specification' | 'coordination' | 'verification';

interface MastMode {
  id: string;
  title: string;
  desc: string;
  otelSignal: string;
}

const MAST_CATALOG: Record<
  MastCategory,
  {
    label: string;
    labelVi: string;
    share: string;
    accent: string;
    icon: ComponentType<{ className?: string }>;
    modes: MastMode[];
  }
> = {
  specification: {
    label: 'FC1. System Design & Specification',
    labelVi: 'FC1. Thiết kế Hệ thống & Đặc tả',
    share: '~44% of MAST failures (FM-1.1 – FM-1.5)',
    accent: 'text-[#EF4444]',
    icon: Braces,
    modes: [
      {
        id: 'FM-1.1',
        title: 'Disobey Task Specification',
        desc: 'Agent fails to follow explicit constraints, schema contracts, or formatting boundaries stated in the task brief.',
        otelSignal: 'Output schema validator fails on gen_ai.output.messages payload',
      },
      {
        id: 'FM-1.2',
        title: 'Disobey Role Specification',
        desc: 'Agent steps outside its assigned role boundary (e.g., a worker executing privileged actions reserved for an orchestrator).',
        otelSignal: 'execute_tool invoked by an invoke_agent span lacking role permission',
      },
      {
        id: 'FM-1.3',
        title: 'Step Repetition',
        desc: 'Agents unnecessarily repeat already-completed steps or tool calls, burning tokens without advancing state.',
        otelSignal: 'Repeated identical execute_tool(name, args) signatures across consecutive spans',
      },
      {
        id: 'FM-1.4',
        title: 'Loss of Conversation History',
        desc: 'Unexpected context truncation or history drop causes the agent to revert to an outdated state or forget prior constraints.',
        otelSignal: 'gen_ai.usage.input_tokens drops abruptly or exceeds max_model_len',
      },
      {
        id: 'FM-1.5',
        title: 'Unaware of Termination Conditions',
        desc: 'Agents fail to recognize when stop criteria are satisfied and continue conversing or invoking tools indefinitely.',
        otelSignal: 'Excessive chat span depth after post-condition predicate already evaluates true',
      },
    ],
  },
  coordination: {
    label: 'FC2. Inter-Agent Misalignment',
    labelVi: 'FC2. Lệch pha Giữa các Agent',
    share: '~32% of MAST failures (FM-2.1 – FM-2.6)',
    accent: 'text-[#FBBF24]',
    icon: Network,
    modes: [
      {
        id: 'FM-2.1',
        title: 'Conversation Reset',
        desc: 'An unintended reset wipes the active multi-agent dialogue thread, forcing peers to restart from scratch.',
        otelSignal: 'New root trace / empty message history mid-session in invoke_agent',
      },
      {
        id: 'FM-2.2',
        title: 'Fail to Ask for Clarification',
        desc: 'Agent proceeds on ambiguous instructions or missing inputs instead of querying the user or upstream peer.',
        otelSignal: 'High-entropy tool arguments guessed without an intermediate clarification turn',
      },
      {
        id: 'FM-2.3',
        title: 'Task Derailment',
        desc: 'Agents drift away from the core objective into irrelevant tangents or minor sub-arguments.',
        otelSignal: 'Semantic drift between root task embedding and downstream chat spans',
      },
      {
        id: 'FM-2.4',
        title: 'Information Withholding',
        desc: 'An agent uncovers a critical artifact, error, or constraint locally but fails to pass it in its handoff payload.',
        otelSignal: 'Key entity present in Agent A execute_tool output but absent in Agent B input',
      },
      {
        id: 'FM-2.5',
        title: "Ignored Other Agent's Input",
        desc: 'An agent actively disregards or overrides valid feedback, corrections, or outputs supplied by a peer.',
        otelSignal: 'Agent B output contradicts or omits verified fields from Agent A handoff',
      },
      {
        id: 'FM-2.6',
        title: 'Reasoning-Action Mismatch',
        desc: 'Sharp disconnect where the agent’s stated reasoning/plan sounds correct, but the actual tool call or command contradicts it.',
        otelSignal: 'Divergence between assistant reasoning text and actual execute_tool arguments',
      },
    ],
  },
  verification: {
    label: 'FC3. Task Verification & Termination',
    labelVi: 'FC3. Kiểm chứng & Kết thúc Tác vụ',
    share: '~24% of MAST failures (FM-3.1 – FM-3.3)',
    accent: 'text-[#60A5FA]',
    icon: Eye,
    modes: [
      {
        id: 'FM-3.1',
        title: 'Premature Termination',
        desc: 'System halts execution and declares victory before required deliverables or acceptance criteria are met.',
        otelSignal: 'gen_ai.response.finish_reasons=["stop"] while acceptance checks still fail',
      },
      {
        id: 'FM-3.2',
        title: 'No or Incomplete Verification',
        desc: 'Outputs are finalized without running unit tests, linters, or schema checks on intermediate or final artifacts.',
        otelSignal: 'Zero deterministic test/validator spans between final chat and output',
      },
      {
        id: 'FM-3.3',
        title: 'Incorrect Verification',
        desc: 'Reviewer or tester agent misinterprets failing test logs or runs flawed checks, approving broken output as passing.',
        otelSignal: 'Validator span logs PASS despite non-zero exit code in execute_tool span',
      },
    ],
  },
};

type TraceTone = 'ok' | 'warn' | 'err' | 'dim';

const TRACE_SCRIPT: { text: string; tone: TraceTone }[] = [
  { text: '[span:invoke_agent] goal: "Summarize 2026 EU AI Act & RSP obligations"', tone: 'dim' },
  { text: '[step 1/5] Planner: search → verify_sources → synthesize', tone: 'ok' },
  { text: '[span:execute_tool] search(query="EU AI Act 10^25 FLOPs") -> 42 docs', tone: 'ok' },
  { text: '[step 3/5] Synthesizer drafting grounded report…', tone: 'dim' },
  { text: '[span:execute_tool] search(query="Anthopic RSP ASL3")   ← typo in query [FM-2.6]', tone: 'warn' },
  { text: '[observe] execute_tool returned empty string ("") · no verification [FM-3.2]', tone: 'err' },
  { text: '[decide] chat span ignored empty output · finish_reason="stop" [FM-3.1]', tone: 'err' },
  { text: '[localize] Divergence isolated at span #5 (execute_tool -> "")', tone: 'ok' },
  { text: '[rollout] Rewind to checkpoint C2 → enforce schema-validated retry', tone: 'ok' },
  { text: '[resume] Valid grounded result verified · trace clean', tone: 'ok' },
];

const OTEL_SPAN_SAMPLE = `{
  "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
  "span_name": "chat example-frontier-model",
  "attributes": {
    "gen_ai.operation.name": "chat",
    "gen_ai.provider.name": "example_provider",
    "gen_ai.request.model": "example-frontier-model",
    "gen_ai.usage.input_tokens": 4120,
    "gen_ai.usage.output_tokens": 384,
    "gen_ai.response.finish_reasons": ["tool_calls"],
    "app.mast.step_repetition_count": 1,
    "app.mast.verification_passed": true
  }
}`;

export const AgenticDebug = ({ onNavigate }: AgenticDebugProps) => {
  const { lang } = useLanguage();
  const [p, setP] = useState(0.9);
  const [k, setK] = useState(5);
  const successRate = Math.pow(p, k) * 100;

  const [category, setCategory] = useState<MastCategory>('specification');
  const [traceRunning, setTraceRunning] = useState(false);
  const [traceLogs, setTraceLogs] = useState<{ text: string; tone: TraceTone }[]>([]);
  const traceTimersRef = useRef<number[]>([]);
  const traceConsoleRef = useRef<HTMLDivElement>(null);

  const [fsmMode, setFsmMode] = useState<'autonomous' | 'fsm'>('fsm');
  const [obsTool, setObsTool] = useState<'mlflow' | 'langfuse' | 'langsmith'>('mlflow');

  const runTrace = () => {
    traceTimersRef.current.forEach(clearTimeout);
    traceTimersRef.current = [];
    setTraceRunning(true);
    setTraceLogs([]);

    const timers: number[] = [];
    let delay = 280;
    TRACE_SCRIPT.forEach((line, i) => {
      const timer = window.setTimeout(() => {
        setTraceLogs((prev) => [...prev, line]);
      }, delay);
      timers.push(timer);
      delay += i >= 4 && i <= 7 ? 700 : 420;
    });

    timers.push(window.setTimeout(() => setTraceRunning(false), delay + 180));
    traceTimersRef.current = timers;
  };

  const resetTrace = () => {
    traceTimersRef.current.forEach(clearTimeout);
    traceTimersRef.current = [];
    setTraceRunning(false);
    setTraceLogs([]);
  };

  useEffect(() => {
    if (traceConsoleRef.current) {
      traceConsoleRef.current.scrollTop = traceConsoleRef.current.scrollHeight;
    }
  }, [traceLogs]);

  useEffect(() => {
    return () => {
      traceTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const currentCategory = MAST_CATALOG[category];

  const obsTools = {
    mlflow: {
      platform: 'MLflow + OTel',
      strength: 'Unified Vendor-Neutral Tracing',
      feature: 'One-line autolog across 50+ frameworks with native OpenTelemetry gen_ai.* export.',
      note: 'Ideal when engineering teams standardize across LangGraph, PydanticAI, and custom loops.',
    },
    langfuse: {
      platform: 'Langfuse (Open Source)',
      strength: 'Self-Hosted Privacy & Cost Breakdown',
      feature: 'Step-level token/cost waterfall, prompt versioning, and OTel ingestion.',
      note: 'Preferred for strict data residency or VPC-isolated production workloads.',
    },
    langsmith: {
      platform: 'LangSmith',
      strength: 'Automated Failure Clustering',
      feature: 'Clusters production trajectories into recurring failure buckets for regression datasets.',
      note: 'Deepest native integration with LangGraph time-travel checkpoints.',
    },
  } as const;

  const anchors = [
    { id: 'reliability-crisis', label: 'p^k Decay Lab' },
    { id: 'divergence', label: 'Divergence Trace' },
    { id: 'failure-modes', label: 'MAST 14 Modes' },
    { id: 'observability', label: 'OTel gen_ai.*' },
    { id: 'debug-loop', label: 'Methodologies' },
    { id: 'patterns', label: 'FSM Anchoring' },
    { id: 'governance', label: 'Runtime Guardrails' },
  ];

  return (
    <div>
      <HubHero
        layer="orchestration"
        title={
          lang === 'vi'
            ? 'Kỹ thuật Độ tin cậy & Gỡ lỗi Hệ thống Agentic'
            : 'Agentic Reliability & Divergence Debugging'
        }
        subtitle={
          lang === 'vi'
            ? 'Gỡ lỗi Agent không phải là bắt lỗi cú pháp — mà là định vị chính xác điểm phân kỳ trong không gian suy luận xác suất. Chẩn đoán 14 dạng lỗi MAST (UC Berkeley) và truy vết chuẩn OpenTelemetry gen_ai.*.'
            : 'Debugging an agent means localizing divergence inside a probabilistic reasoning graph. Diagnose UC Berkeley’s 14 MAST failure modes, instrument OpenTelemetry gen_ai.* spans, and anchor loops with deterministic FSM gates.'
        }
        primaryCtaLabel={lang === 'vi' ? 'Tính suy giảm p^k' : 'Simulate p^k Decay'}
        onPrimaryCta={() => scrollToAnchor('reliability-crisis')}
        secondaryCtaLabel={lang === 'vi' ? 'Xem 14 lỗi MAST' : 'Inspect 14 MAST Modes'}
        onSecondaryCta={() => scrollToAnchor('failure-modes')}
        kpis={[
          { label: 'MAST Taxonomy', value: '14 Modes · 1,600+ Traces' },
          { label: 'Design Faults', value: '~42–44% of Failures' },
          { label: 'Telemetry Standard', value: 'OTel gen_ai.*' },
          { label: 'HITL Escalation', value: 'Conf < 85%' },
        ]}
      />

      <AnchorRail items={anchors} onSelect={scrollToAnchor} />

      {/* Reliability Crisis p^k */}
      <SectionCard
        id="reliability-crisis"
        index="01 · MULTIPLICATION EFFECT"
        title="The Reliability Crisis (pass = p^k)"
        subtitle="Why long unconstrained chains collapse multiplicatively even when per-step accuracy looks high."
      >
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[14px] font-light text-[#B0ABA0] leading-[1.6]">
              In a chain of <code className="font-mono text-[#C9A84C]">k</code> dependent steps each succeeding with probability{' '}
              <code className="font-mono text-[#C9A84C]">p</code>, end-to-end reliability decays as <code className="font-mono text-[#F2F0EB]">p^k</code>.
            </p>
            <div className="nl-sunken p-5 text-center border-l-2 border-l-[#C9A84C]">
              <div className="font-mono text-[22px] font-semibold text-[#C9A84C]">pass = p^k</div>
              <div className="text-[11px] font-mono text-[#7E7A71] mt-1">
                0.90^5 = 59.0% · 0.90^8 = 43.0% · 0.80^8 = 16.8%
              </div>
            </div>
            <div className="nl-sunken p-4 border border-[#EF4444]/30 text-[13px] font-light text-[#B0ABA0]">
              <span className="font-mono text-[11px] text-[#EF4444] uppercase block mb-1">Engineering Rule</span>
              Shrink <code className="font-mono text-[#F2F0EB]">k</code> via deterministic DAGs and validate between steps so errors cannot compound silently.
            </div>
          </div>

          <div className="lg:col-span-7 nl-sunken p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[rgba(242,240,235,0.08)] pb-3">
              <span className="text-[12px] font-mono text-[#B0ABA0]">Interactive Decay Calculator</span>
              <span className={successRate >= 80 ? 'nl-status-active' : successRate >= 50 ? 'nl-status-pending' : 'nl-status-expired'}>
                {successRate >= 80 ? 'STABLE' : successRate >= 50 ? 'FRAGILE' : 'CRITICAL'}
              </span>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-[12px] font-mono mb-2">
                  <span className="text-[#B0ABA0]">PER-STEP SUCCESS (p)</span>
                  <span className="text-[#C9A84C]">{p.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={0.99}
                  step={0.01}
                  value={p}
                  onChange={(e) => setP(parseFloat(e.target.value))}
                  className="w-full nl-range cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[12px] font-mono mb-2">
                  <span className="text-[#B0ABA0]">CHAIN LENGTH (k)</span>
                  <span className="text-[#60A5FA]">{k} steps</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={k}
                  onChange={(e) => setK(parseInt(e.target.value, 10))}
                  className="w-full nl-range cursor-pointer"
                />
              </div>
            </div>

            <div className="bg-[#161618] border border-[rgba(242,240,235,0.08)] rounded-[8px] p-5">
              <div className="text-[11px] font-mono text-[#7E7A71] uppercase">End-to-End Chain Success</div>
              <div
                className={`font-mono text-[32px] font-semibold mt-1 ${
                  successRate >= 80 ? 'text-[#4ADE80]' : successRate >= 50 ? 'text-[#FBBF24]' : 'text-[#EF4444]'
                }`}
              >
                {successRate.toFixed(1)}%
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#060607] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    successRate >= 80 ? 'bg-[#4ADE80]' : successRate >= 50 ? 'bg-[#FBBF24]' : 'bg-[#EF4444]'
                  }`}
                  style={{ width: `${successRate}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Reasoning Divergence Console */}
      <SectionCard
        id="divergence"
        index="02 · LOCALIZATION"
        title="Reasoning Trajectory Divergence"
        subtitle="Pinpoint the exact span where silent tool error propagation turns into hallucinated synthesis."
      >
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[14px] font-light text-[#B0ABA0] leading-[1.6]">
              Probabilistic agents rarely raise uncaught exceptions. Instead, a malformed tool call returns an empty string, and subsequent LLM calls fabricate over it.
            </p>
            <div className="nl-sunken p-4 font-mono text-[12px] space-y-2">
              <div className="text-[#4ADE80]">Optimal: Plan → Search → Ground → Synthesize</div>
              <div className="text-[#EF4444]">Diverged: Plan → Typo Search → "" → Hallucinate</div>
            </div>
          </div>

          <div className="lg:col-span-7 nl-sunken overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[rgba(242,240,235,0.08)] bg-[#161618]">
              <span className="text-[11px] font-mono text-[#B0ABA0]">agent_trace — OTel span timeline</span>
              <span className={traceRunning ? 'nl-status-pending' : traceLogs.length > 0 ? 'nl-status-active' : 'nl-status-premium'}>
                {traceRunning ? 'Tracing…' : traceLogs.length > 0 ? 'Localized' : 'Idle'}
              </span>
            </div>
            <div ref={traceConsoleRef} className="h-60 overflow-y-auto px-4 py-3 font-mono text-[12px] space-y-1.5">
              {traceLogs.length === 0 ? (
                <span className="text-[#7E7A71]">$ click Run Trace to inspect a MAST FM-2.6 / FM-3.1 / FM-3.2 divergence…</span>
              ) : (
                traceLogs.map((log, i) => (
                  <div
                    key={i}
                    className={
                      log.tone === 'ok'
                        ? 'text-[#4ADE80]'
                        : log.tone === 'warn'
                          ? 'text-[#FBBF24]'
                          : log.tone === 'err'
                            ? 'text-[#EF4444]'
                            : 'text-[#B0ABA0]'
                    }
                  >
                    {log.text}
                  </div>
                ))
              )}
            </div>
            <div className="flex items-center gap-3 px-4 py-3 border-t border-[rgba(242,240,235,0.08)] bg-[#161618]">
              <button type="button" onClick={runTrace} disabled={traceRunning} className="nl-btn-primary h-9 px-4 text-[12px] inline-flex items-center gap-1.5">
                {traceRunning ? <LoaderCircle className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Run Trace</span>
              </button>
              <button type="button" onClick={resetTrace} className="nl-btn-ghost h-9 px-3 text-[12px] border border-[rgba(242,240,235,0.12)]">
                Reset
              </button>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* MAST 14-Mode Failure Taxonomy */}
      <SectionCard
        id="failure-modes"
        index="03 · UC BERKELEY MAST TAXONOMY (ARXIV:2503.13657)"
        title={lang === 'vi' ? '14 Dạng Lỗi Hệ thống Đa tác tử (MAST)' : 'The 14 Multi-Agent Failure Modes (MAST)'}
        subtitle={
          lang === 'vi'
            ? 'Phân loại thực nghiệm từ Cemri et al. trên 1.600+ dấu vết (MetaGPT, ChatDev, AG2, Magentic-One), ánh xạ trực tiếp sang tín hiệu OpenTelemetry.'
            : 'Empirical failure taxonomy from Cemri et al. across 1,600+ annotated traces (MetaGPT, ChatDev, AG2, Magentic-One), mapped to OpenTelemetry signals.'
        }
        badge="FM-1.1 – FM-3.3"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          {(Object.keys(MAST_CATALOG) as MastCategory[]).map((key) => {
            const cat = MAST_CATALOG[key];
            const CatIcon = cat.icon;
            const active = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`p-4 rounded-[8px] border text-left transition flex items-center gap-3 cursor-pointer ${
                  active
                    ? 'border-[#C9A84C] bg-[#C9A84C]/10 glow-gold-sm'
                    : 'border-[rgba(242,240,235,0.08)] bg-[#060607] hover:border-[rgba(242,240,235,0.16)]'
                }`}
              >
                <div className="w-9 h-9 rounded-[6px] bg-[#161618] border border-[rgba(242,240,235,0.08)] flex items-center justify-center shrink-0">
                  <CatIcon className={`w-4 h-4 ${cat.accent}`} />
                </div>
                <div>
                  <div className="text-[13px] font-medium text-[#F2F0EB]">
                    {lang === 'vi' ? cat.labelVi : cat.label}
                  </div>
                  <div className="text-[11px] font-mono text-[#7E7A71] mt-0.5">{cat.share}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentCategory.modes.map((mode) => (
            <div key={mode.id} className="nl-sunken p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-mono text-[11px] ${currentCategory.accent}`}>{mode.id}</span>
                  <Bug className="w-3.5 h-3.5 text-[#7E7A71]" />
                </div>
                <h4 className="text-[15px] font-medium text-[#F2F0EB] mb-2">{mode.title}</h4>
                <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.55] mb-4">{mode.desc}</p>
              </div>
              <div className="bg-[#161618] border border-[rgba(242,240,235,0.08)] rounded-[6px] p-2.5 text-[11px] font-mono text-[#C9A84C]">
                OTel Signal: {mode.otelSignal}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* OpenTelemetry gen_ai.* & Observability Stack */}
      <SectionCard
        id="observability"
        index="04 · OPENTELEMETRY GENAI SEMANTIC CONVENTIONS"
        title={lang === 'vi' ? 'Truy vết Chuẩn OpenTelemetry gen_ai.*' : 'Vendor-Neutral gen_ai.* Span Tracing'}
        subtitle={
          lang === 'vi'
            ? 'Chuẩn hóa đồ thị thực thi bằng span OpenTelemetry GenAI thay vì log JSON độc quyền.'
            : 'Standardize execution graphs with CNCF OpenTelemetry GenAI spans instead of proprietary JSON logs.'
        }
      >
        <div className="grid lg:grid-cols-12 gap-6 mb-6">
          <div className="lg:col-span-5 space-y-3">
            {(Object.keys(obsTools) as (keyof typeof obsTools)[]).map((key) => {
              const tool = obsTools[key];
              const active = obsTool === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setObsTool(key)}
                  className={`w-full text-left p-4 rounded-[8px] border transition cursor-pointer ${
                    active
                      ? 'border-[#C9A84C] bg-[#C9A84C]/10'
                      : 'border-[rgba(242,240,235,0.08)] bg-[#060607] hover:border-[rgba(242,240,235,0.16)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-medium text-[#F2F0EB]">{tool.platform}</span>
                    {active && <Check className="w-4 h-4 text-[#C9A84C]" />}
                  </div>
                  <div className="text-[11px] font-mono text-[#7E7A71] mt-1">{tool.strength}</div>
                  <p className="text-[12px] font-light text-[#B0ABA0] mt-2">{tool.feature}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 space-y-4">
            <CodePanel label="OPENTELEMETRY GEN_AI.* SPAN PAYLOAD" code={OTEL_SPAN_SAMPLE} />
            <div className="nl-sunken p-4 text-[13px] font-light text-[#B0ABA0]">
              <strong className="text-[#F2F0EB] font-medium">{obsTools[obsTool].platform}:</strong>{' '}
              {obsTools[obsTool].note}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Debugging Methodologies */}
      <SectionCard
        id="debug-loop"
        index="05 · SYSTEMATIC REMEDIATION"
        title="Four Trajectory Debugging Methodologies"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              icon: RotateCcw,
              tag: 'State Rollback',
              title: 'Time-Travel Replay',
              desc: 'Rewind a failed trace to the exact checkpoint before divergence, patch the prompt or tool schema, and roll out forward.',
            },
            {
              icon: Network,
              tag: 'Graph Theory',
              title: 'Interaction Graph Cycle Detection',
              desc: 'Analyze multi-agent handoff graphs to detect step repetition (FM-1.3), task derailment (FM-2.3), and orphaned branches.',
            },
            {
              icon: ScrollText,
              tag: 'Quality Audit',
              title: 'Manual Transcript Review',
              desc: 'Inspect raw reasoning transcripts to separate model capability gaps from ambiguous harness instructions.',
            },
            {
              icon: FlaskConical,
              tag: 'Regression Suite',
              title: 'Trajectory-Assertion Sandboxes',
              desc: 'Convert production failures into deterministic replay tests asserting tool sequence, schema, and stop reasons.',
            },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.title} className="nl-sunken p-5">
                <div className="flex items-center justify-between mb-3">
                  <Icon className="w-5 h-5 text-[#C9A84C]" />
                  <span className="nl-status-premium">{m.tag}</span>
                </div>
                <h4 className="text-[16px] font-medium text-[#F2F0EB] mb-1.5">{m.title}</h4>
                <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">{m.desc}</p>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* FSM Anchoring */}
      <SectionCard
        id="patterns"
        index="06 · DETERMINISTIC ANCHORING"
        title="Convert Autonomous Loops to Deterministic FSMs"
        subtitle="Let code own state transitions while the LLM executes bounded reasoning inside each node."
      >
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[14px] font-light text-[#B0ABA0] leading-[1.6]">
              Anchor probabilistic agent transitions inside a <strong className="text-[#F2F0EB] font-medium">Finite State Machine (FSM)</strong> with hard code gates between states so invalid jumps are impossible.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-active={fsmMode === 'fsm'}
                onClick={() => setFsmMode('fsm')}
                className="nl-chip-filter"
              >
                Deterministic FSM Gate
              </button>
              <button
                type="button"
                data-active={fsmMode === 'autonomous'}
                onClick={() => setFsmMode('autonomous')}
                className="nl-chip-filter"
              >
                Unconstrained Loop
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 nl-sunken p-6">
            <div className="flex items-center justify-between border-b border-[rgba(242,240,235,0.08)] pb-3 mb-5">
              <span className="text-[12px] font-mono text-[#B0ABA0]">
                {fsmMode === 'fsm' ? 'Deterministic FSM Gate' : 'Unconstrained Autonomous'}
              </span>
              <span className={fsmMode === 'fsm' ? 'nl-status-active' : 'nl-status-expired'}>
                {fsmMode === 'fsm' ? '100% Reliable Transitions' : 'High Variance / p^k Decay'}
              </span>
            </div>

            {fsmMode === 'fsm' ? (
              <div className="flex flex-wrap items-center justify-center gap-3 py-4">
                <div className="bg-[#161618] border border-[rgba(242,240,235,0.12)] rounded-[8px] px-4 py-3 text-center">
                  <div className="text-[10px] font-mono text-[#7E7A71]">STATE A</div>
                  <div className="text-[13px] font-medium text-[#F2F0EB]">Intent Parsed</div>
                </div>
                <span className="text-[11px] font-mono text-[#4ADE80]">──[gate]──▶</span>
                <div className="bg-[#4ADE80]/10 border border-[#4ADE80]/40 rounded-[8px] px-4 py-3 text-center">
                  <div className="text-[10px] font-mono text-[#4ADE80]">CODE VALIDATOR</div>
                  <div className="text-[13px] font-medium text-[#F2F0EB]">Schema Pass</div>
                </div>
                <span className="text-[11px] font-mono text-[#4ADE80]">──[gate]──▶</span>
                <div className="bg-[#161618] border border-[rgba(242,240,235,0.12)] rounded-[8px] px-4 py-3 text-center">
                  <div className="text-[10px] font-mono text-[#7E7A71]">STATE B</div>
                  <div className="text-[13px] font-medium text-[#F2F0EB]">Tool Executed</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 space-y-2 font-mono text-[12px] text-[#EF4444]">
                <div>Prompt → LLM guesses Tool A? / Tool B? / Infinite Loop?</div>
                <div className="text-[#B0ABA0]">Every unguarded decision step multiplies p^k failure risk.</div>
              </div>
            )}
          </div>
        </div>
      </SectionCard>

      {/* Runtime Guardrails */}
      <SectionCard
        id="governance"
        index="07 · OPERATIONAL GUARDRAILS"
        title="Budget Caps, Circuit Breakers & HITL"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: Gauge,
              title: '1. Resource & Budget Caps',
              items: [
                'Hard max_iterations and context-window ceiling per run',
                'Per-session dollar cap with graceful fallback on breach',
              ],
            },
            {
              icon: ShieldCheck,
              title: '2. Active Circuit Breakers',
              items: [
                'Auto-trip when identical execute_tool calls repeat >= 3×',
                'Time-scoped least-privilege tool credentials',
              ],
            },
            {
              icon: Lock,
              title: '3. Policy-Tool Separation',
              items: [
                'Isolate risk checks & moderation from execution tools',
                'Mandatory Human-in-the-Loop when confidence < 85%',
              ],
            },
          ].map((g) => {
            const Icon = g.icon;
            return (
              <div key={g.title} className="nl-sunken p-5">
                <div className="flex items-center gap-2 text-[#C9A84C] text-[15px] font-medium mb-3">
                  <Icon className="w-4 h-4" />
                  <span>{g.title}</span>
                </div>
                <ul className="space-y-2 text-[13px] font-light text-[#B0ABA0]">
                  {g.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#C9A84C] mt-1">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </SectionCard>

      <SourcesFooter
        asOf="2026"
        sources={[
          {
            label: 'Cemri et al. — MAST (arXiv:2503.13657)',
            detail: 'Why Do Multi-Agent LLM Systems Fail? UC Berkeley analysis of 1,600+ traces (FM-1.1 – FM-3.3).',
            url: 'https://arxiv.org/abs/2503.13657',
          },
          {
            label: 'OpenTelemetry GenAI Semantic Conventions',
            detail: 'Standardized gen_ai.* span attributes for chat, embeddings, tool execution, and agent invocations.',
            url: 'https://opentelemetry.io/docs/specs/semconv/gen-ai/',
          },
          {
            label: 'Langfuse / MLflow / LangSmith Docs',
            detail: 'Production trace ingestion and trajectory evaluation tooling.',
          },
        ]}
      />

      <HubBridge currentHub="debug" onNavigate={onNavigate} />
    </div>
  );
};
export default AgenticDebug;
