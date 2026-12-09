import { useState, useEffect, useRef } from 'react';
import {
  GitFork,
  Layers,
  RotateCw,
  Network,
  Play,
  Zap,
  Cpu,
  Check,
  Terminal,
  GitBranch,
  GitCommit,
  GitMerge,
  Search,
  PenTool,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { AppView } from '../utils/router';
import { AnchorRail, CodePanel, HubBridge, HubHero, SectionCard, SourcesFooter } from './ui/NoirLuxe';

interface AIPatternsProps {
  onNavigate?: (view: AppView) => void;
}

const PYDANTIC_CONTRACT = `from pydantic import BaseModel, Field

class SubtaskOutput(BaseModel):
    step_id: str
    confidence: float = Field(ge=0.0, le=1.0)
    verified_facts: list[str]
    needs_reflection: bool = False`;

export const AIPatterns = ({ onNavigate }: AIPatternsProps) => {
  const { lang } = useLanguage();

  // Pattern 1: Divide & Conquer
  const [divideStep, setDivideStep] = useState<number>(0);
  const divideTimerRef = useRef<number[]>([]);

  const resetDivideSim = () => {
    divideTimerRef.current.forEach(clearTimeout);
    divideTimerRef.current = [];
    setDivideStep(0);
  };

  const runDivideSim = () => {
    resetDivideSim();
    setDivideStep(1);
    divideTimerRef.current = [
      window.setTimeout(() => setDivideStep(2), 900),
      window.setTimeout(() => setDivideStep(3), 1800),
      window.setTimeout(() => setDivideStep(4), 2700),
    ];
  };

  // Pattern 2: Enrichment
  const [enrichStep, setEnrichStep] = useState<number>(0);
  const enrichTimerRef = useRef<number[]>([]);

  const resetEnrichSim = () => {
    enrichTimerRef.current.forEach(clearTimeout);
    enrichTimerRef.current = [];
    setEnrichStep(0);
  };

  const runEnrichSim = () => {
    resetEnrichSim();
    setEnrichStep(1);
    enrichTimerRef.current = [window.setTimeout(() => setEnrichStep(2), 1100)];
  };

  // Pattern 3: Reflection
  const [reflectStep, setReflectStep] = useState<number>(0);
  const reflectTimerRef = useRef<number[]>([]);

  const resetReflectSim = () => {
    reflectTimerRef.current.forEach(clearTimeout);
    reflectTimerRef.current = [];
    setReflectStep(0);
  };

  const runReflectSim = () => {
    resetReflectSim();
    setReflectStep(1);
    reflectTimerRef.current = [
      window.setTimeout(() => setReflectStep(2), 900),
      window.setTimeout(() => setReflectStep(3), 2000),
      window.setTimeout(() => setReflectStep(4), 3000),
    ];
  };

  // Pattern 4: Branch -> Resolve -> Merge
  const [branchStep, setBranchStep] = useState<number>(0);
  const branchTimerRef = useRef<number[]>([]);

  const resetBranchSim = () => {
    branchTimerRef.current.forEach(clearTimeout);
    branchTimerRef.current = [];
    setBranchStep(0);
  };

  const runBranchSim = () => {
    resetBranchSim();
    setBranchStep(1);
    branchTimerRef.current = [
      window.setTimeout(() => setBranchStep(2), 1000),
      window.setTimeout(() => setBranchStep(3), 2100),
      window.setTimeout(() => setBranchStep(4), 3300),
    ];
  };

  // Sandbox
  const [sbTask, setSbTask] = useState<'code' | 'research' | 'customer'>('code');
  const [useDivide, setUseDivide] = useState(true);
  const [useEnrich, setUseEnrich] = useState(true);
  const [useReflect, setUseReflect] = useState(true);
  const [useBranch, setUseBranch] = useState(true);

  const [sbRunning, setSbRunning] = useState(false);
  const [sbProgress, setSbProgress] = useState(0);
  const [sbLogs, setSbLogs] = useState<{ text: string; color: string }[]>([
    {
      text: '// System initialized. Configure patterns and click "Run Agentic Workflow".',
      color: 'text-[#7E7A71]',
    },
  ]);
  const [sbStatus, setSbStatus] = useState<'Ready' | 'Executing...' | 'Finished'>('Ready');
  const [metrics, setMetrics] = useState({ rel: '99.4%', reuse: '78%', retries: 0 });
  const sandboxTimerRef = useRef<number[]>([]);
  const consoleContainerRef = useRef<HTMLDivElement>(null);

  const executeSandbox = () => {
    sandboxTimerRef.current.forEach(clearTimeout);
    sandboxTimerRef.current = [];
    setSbRunning(true);
    setSbStatus('Executing...');
    setSbProgress(5);

    const taskLabel =
      sbTask === 'code'
        ? 'Refactor Legacy Codebase with Security Patching'
        : sbTask === 'research'
          ? 'Aggregate & Synthesize 10 Research Papers'
          : 'Automate Enterprise Refund & Dispute Resolution';

    setSbLogs([
      { text: `[START] Initializing workflow execution: ${taskLabel}`, color: 'text-[#60A5FA]' },
    ]);

    let delay = 450;
    let step = 10;
    const timers: number[] = [];

    const addLog = (text: string, color: string, inc: number) => {
      const t = window.setTimeout(() => {
        setSbLogs((prev) => [...prev, { text, color }]);
        step += inc;
        setSbProgress(Math.min(step, 92));
      }, delay);
      timers.push(t);
      delay += 650;
    };

    if (useDivide) {
      addLog('[Divide & Conquer] Decomposing request into 3 schema-typed subtasks...', 'text-[#60A5FA]', 15);
      addLog('  ├─ Subtask A: Schema Extraction & Validation', 'text-[#B0ABA0]', 10);
      addLog('  ├─ Subtask B: Core Business Logic Processing', 'text-[#B0ABA0]', 10);
      addLog('  └─ Subtask C: Edge-Case Alignment', 'text-[#B0ABA0]', 10);
    } else {
      addLog('[Monolithic Step] Sending unsplit prompt directly to LLM...', 'text-[#FBBF24]', 25);
    }

    if (useBranch) {
      addLog('[Branch → Merge] Forking isolated sub-agent #b12 for missing refs...', 'text-[#C9A84C]', 15);
      addLog('  └─ Branch #b12 resolved and merged cleanly without polluting main context.', 'text-[#C9A84C]', 10);
    }

    if (useEnrich) {
      addLog('[Enrichment] Applying delta updates onto preserved output state...', 'text-[#4ADE80]', 15);
    }

    if (useReflect) {
      addLog('[Evaluator-Optimizer] Critic inspecting combined schema...', 'text-[#FBBF24]', 10);
      addLog('  ├─ Check 1: Pydantic schema check -> PASS', 'text-[#B0ABA0]', 5);
      addLog('  └─ Check 2: Policy & constraint check -> PASS', 'text-[#B0ABA0]', 5);
    }

    const finalT = window.setTimeout(() => {
      setSbProgress(100);
      setSbStatus('Finished');
      setSbLogs((prev) => [
        ...prev,
        { text: '[SUCCESS] Workflow completed with bounded latency and verified state.', color: 'text-[#4ADE80]' },
      ]);
      setSbRunning(false);
      const numPatterns = [useDivide, useEnrich, useReflect, useBranch].filter(Boolean).length;
      setMetrics({
        rel: `${(85 + numPatterns * 3.5).toFixed(1)}%`,
        reuse: `${20 + numPatterns * 15}%`,
        retries: useReflect ? 1 : 0,
      });
    }, delay);

    timers.push(finalT);
    sandboxTimerRef.current = timers;
  };

  useEffect(() => {
    if (consoleContainerRef.current) {
      consoleContainerRef.current.scrollTop = consoleContainerRef.current.scrollHeight;
    }
  }, [sbLogs]);

  useEffect(() => {
    return () => {
      divideTimerRef.current.forEach(clearTimeout);
      enrichTimerRef.current.forEach(clearTimeout);
      reflectTimerRef.current.forEach(clearTimeout);
      branchTimerRef.current.forEach(clearTimeout);
      sandboxTimerRef.current.forEach(clearTimeout);
    };
  }, []);

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const anchors = [
    { id: 'divide-conquer', label: '1. Divide & Conquer' },
    { id: 'enrichment', label: '2. Enrichment' },
    { id: 'reflection', label: '3. Reflection' },
    { id: 'branch-merge', label: '4. Branch & Merge' },
    { id: 'sandbox', label: 'Live Sandbox' },
    { id: 'matrix', label: 'Anthropic 5-Pattern Map' },
  ];

  return (
    <div>
      <HubHero
        layer="orchestration"
        title={
          lang === 'vi'
            ? 'Mô Hình Thiết Kế cho Quy Trình AI Ổn Định'
            : 'Mini Patterns for Stable AI Workflows'
        }
        subtitle={
          lang === 'vi'
            ? 'Ngừng phụ thuộc vào một câu lệnh khổng lồ dễ gãy. Kiểm soát độ phức tạp, cô lập lỗi và giữ trạng thái tất định với 4 mô hình tương tác ánh xạ trực tiếp sang chuẩn Building Effective Agents của Anthropic.'
            : 'Stop relying on brittle monolithic prompts. Isolate failure modes, preserve verified state, and bound cost multipliers with four lightweight design patterns mapped to Anthropic’s Building Effective Agents taxonomy.'
        }
        primaryCtaLabel={lang === 'vi' ? 'Chạy Sandbox tương tác' : 'Launch Live Sandbox'}
        onPrimaryCta={() => scrollToAnchor('sandbox')}
        secondaryCtaLabel={lang === 'vi' ? 'Xem Ma trận Anthropic' : 'View Anthropic Taxonomy'}
        onSecondaryCta={() => scrollToAnchor('matrix')}
        kpis={[
          { label: 'Core Patterns', value: '4 + 5 Anthropic' },
          { label: 'Cost Multiplier', value: '1× – (N+2)× bounded' },
          { label: 'Retry Bound', value: 'Max 2–3 passes' },
          { label: 'Contract Layer', value: 'Pydantic / JSON Schema' },
        ]}
      />

      <AnchorRail items={anchors} onSelect={scrollToAnchor} />

      {/* Pattern 1: Divide & Conquer */}
      <SectionCard
        id="divide-conquer"
        index="PATTERN 01 · PARALLELIZATION / ORCHESTRATOR-WORKERS"
        title="Divide & Conquer"
        subtitle={
          lang === 'vi'
            ? 'Tách tác vụ phức tạp thành các nhánh con độc lập, chạy song song và tổng hợp bằng schema chặt chẽ.'
            : 'Decompose a high-entropy prompt into independent schema-typed subtasks, execute in parallel, and synthesize deterministically.'
        }
        badge="Cost: (N+2)× · Parallel Latency"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="nl-sunken p-4 border-l-2 border-l-[#C9A84C]">
              <div className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C] mb-1">
                Core Principle
              </div>
              <p className="text-[13px] font-light text-[#B0ABA0]">
                Complexity becomes testable, cacheable, and recoverable when isolated into independent sub-units.
              </p>
            </div>

            <div className="space-y-3 text-[13px] text-[#B0ABA0]">
              {[
                ['1. Decompose', 'Planner splits the input into N orthogonal subtasks.'],
                ['2. Parallel Solve', 'Workers execute concurrently via asyncio.gather / Promise.all.'],
                ['3. Aggregate', 'Deterministic reducer merges typed JSON outputs.'],
              ].map(([head, body]) => (
                <div key={head} className="nl-sunken p-3">
                  <span className="font-mono text-[#F2F0EB] font-medium">{head}: </span>
                  <span className="font-light">{body}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button type="button" onClick={runDivideSim} className="nl-btn-primary h-10 px-5 text-[13px] inline-flex items-center gap-2">
                <Play className="w-3.5 h-3.5" /> Simulate Step-by-Step
              </button>
              <button type="button" onClick={resetDivideSim} className="nl-btn-ghost h-10 px-4 text-[13px] border border-[rgba(242,240,235,0.12)]">
                Reset
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 nl-sunken p-6">
            <div className="flex items-center justify-between border-b border-[rgba(242,240,235,0.08)] pb-3 mb-5">
              <span className="text-[12px] font-mono text-[#B0ABA0] flex items-center gap-2">
                <Network className="w-4 h-4 text-[#C9A84C]" /> Flowchart: Divide & Conquer
              </span>
              <span className={divideStep === 4 ? 'nl-status-active' : 'nl-status-premium'}>
                {divideStep === 0 && 'Idle'}
                {divideStep === 1 && 'Step 1: Decomposing'}
                {divideStep === 2 && 'Step 2: Parallel Subtasks'}
                {divideStep === 3 && 'Step 3: Aggregating'}
                {divideStep === 4 && 'Complete'}
              </span>
            </div>

            <div className="py-2 flex flex-col items-center">
              <div className={`px-6 py-3 rounded-[8px] border text-center w-64 transition ${divideStep >= 1 ? 'border-[#C9A84C] bg-[#C9A84C]/10' : 'border-[rgba(242,240,235,0.24)] bg-[#161618]'}`}>
                <div className="text-[10px] font-mono text-[#B0ABA0] uppercase">Input Task</div>
                <div className="text-[14px] font-medium text-[#F2F0EB]">Complex Reasoning Task</div>
              </div>

              {/* Input -> Decompose arrow */}
              <svg width="24" height="24" viewBox="0 0 24 24" className="my-0.5 shrink-0" aria-hidden="true">
                <line x1="12" y1="2" x2="12" y2="18" stroke={divideStep >= 1 ? '#C9A84C' : '#D6D1C7'} strokeWidth="2" />
                <polyline points="7,14 12,20 17,14" fill="none" stroke={divideStep >= 1 ? '#C9A84C' : '#D6D1C7'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>

              <div className={`px-6 py-2.5 rounded-[8px] border text-center w-56 transition ${divideStep >= 1 ? 'border-[#60A5FA] bg-[#60A5FA]/10' : 'border-[rgba(242,240,235,0.24)] bg-[#161618]'}`}>
                <div className="text-[11px] font-mono text-[#60A5FA]">STEP 1: DECOMPOSE</div>
                <div className="text-[13px] text-[#F2F0EB]">Planner / Router</div>
              </div>

              {/* 3-way fan-out fork */}
              <svg viewBox="0 0 480 34" className="w-full max-w-lg h-8 my-0.5" aria-hidden="true">
                <path
                  d="M240 2 V14 M78 14 H402 M78 14 V28 M240 14 V28 M402 14 V28"
                  fill="none"
                  stroke={divideStep >= 2 ? '#C9A84C' : '#D6D1C7'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {[78, 240, 402].map((x) => (
                  <polyline
                    key={x}
                    points={`${x - 5},24 ${x},30 ${x + 5},24`}
                    fill="none"
                    stroke={divideStep >= 2 ? '#C9A84C' : '#D6D1C7'}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </svg>

              <div className="grid grid-cols-3 gap-3 w-full max-w-lg">
                {['Parse Schema', 'Analyze Logic', 'Format Output'].map((lbl, idx) => (
                  <div
                    key={lbl}
                    className={`p-3 rounded-[8px] border text-center transition ${
                      divideStep >= 2
                        ? 'border-[#C9A84C] bg-[#C9A84C]/10 glow-gold-sm'
                        : 'border-[rgba(242,240,235,0.24)] bg-[#161618]'
                    }`}
                  >
                    <div className="text-[10px] font-mono text-[#B0ABA0]">SUBTASK {idx + 1}</div>
                    <div className="text-[12px] font-medium text-[#F2F0EB] mt-0.5">{lbl}</div>
                  </div>
                ))}
              </div>

              {/* 3-way fan-in merge */}
              <svg viewBox="0 0 480 34" className="w-full max-w-lg h-8 my-0.5" aria-hidden="true">
                <path
                  d="M78 2 V16 M240 2 V16 M402 2 V16 M78 16 H402 M240 16 V28"
                  fill="none"
                  stroke={divideStep >= 3 ? '#60A5FA' : '#D6D1C7'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points="235,24 240,30 245,24"
                  fill="none"
                  stroke={divideStep >= 3 ? '#60A5FA' : '#D6D1C7'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div className={`px-6 py-2.5 rounded-[8px] border text-center w-56 transition ${divideStep >= 3 ? 'border-[#60A5FA] bg-[#60A5FA]/10' : 'border-[rgba(242,240,235,0.24)] bg-[#161618]'}`}>
                <div className="text-[11px] font-mono text-[#60A5FA]">STEP 2: AGGREGATE</div>
                <div className="text-[13px] text-[#F2F0EB]">Typed Synthesizer</div>
              </div>

              {/* Aggregate -> Output arrow */}
              <svg width="24" height="24" viewBox="0 0 24 24" className="my-0.5 shrink-0" aria-hidden="true">
                <line x1="12" y1="2" x2="12" y2="18" stroke={divideStep === 4 ? '#4ADE80' : '#D6D1C7'} strokeWidth="2" />
                <polyline points="7,14 12,20 17,14" fill="none" stroke={divideStep === 4 ? '#4ADE80' : '#D6D1C7'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>

              <div className={`px-6 py-3 rounded-[8px] border text-center w-64 transition ${divideStep === 4 ? 'border-[#4ADE80] bg-[#4ADE80]/10' : 'border-[rgba(242,240,235,0.24)] bg-[#161618]'}`}>
                <div className="text-[10px] font-mono text-[#4ADE80]">OUTPUT</div>
                <div className="text-[13px] font-medium text-[#F2F0EB]">High-Precision Result</div>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Pattern 2: Enrichment */}
      <SectionCard
        id="enrichment"
        index="PATTERN 02 · PROMPT CHAINING / DELTA STATE"
        title="Enrichment, Not Replacement"
        subtitle={
          lang === 'vi'
            ? 'Khóa các trường dữ liệu đã xác thực và chỉ bơm phần bổ sung (delta) để tránh sụp đổ ngữ cảnh.'
            : 'Freeze verified state and inject delta updates from new retrieval/tool outputs instead of regenerating everything from scratch.'
        }
        badge="Token Savings: 40–65%"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="nl-sunken p-4 border-l-2 border-l-[#4ADE80]">
              <div className="text-[11px] font-mono uppercase tracking-[1px] text-[#4ADE80] mb-1">
                Core Principle
              </div>
              <p className="text-[13px] font-light text-[#B0ABA0]">
                Incremental delta patching preserves verified structure, eliminates regression drift, and slashes output tokens.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button type="button" onClick={runEnrichSim} className="nl-btn-primary h-10 px-5 text-[13px] inline-flex items-center gap-2">
                <Play className="w-3.5 h-3.5" /> Simulate Enrichment
              </button>
              <button type="button" onClick={resetEnrichSim} className="nl-btn-ghost h-10 px-4 text-[13px] border border-[rgba(242,240,235,0.12)]">
                Reset
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 nl-sunken p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(242,240,235,0.08)] pb-3">
              <span className="text-[12px] font-mono text-[#B0ABA0] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#4ADE80]" /> Enrichment Engine
              </span>
              <span className={enrichStep === 2 ? 'nl-status-active' : 'nl-status-premium'}>
                {enrichStep === 0 && 'Ready'}
                {enrichStep === 1 && 'Merging Delta...'}
                {enrichStep === 2 && 'Preserved & Enriched'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`p-4 rounded-[8px] border bg-[#161618] ${enrichStep >= 1 ? 'border-[#4ADE80]' : 'border-[rgba(242,240,235,0.22)]'}`}>
                <div className="text-[11px] font-mono text-[#4ADE80] mb-2">PRESERVED STATE</div>
                <pre className="text-[12px] font-mono text-[#B0ABA0]">{`{\n  "title": "Q4 Report",\n  "status": "Verified"\n}`}</pre>
              </div>
              <div className={`p-4 rounded-[8px] border bg-[#161618] ${enrichStep >= 1 ? 'border-[#60A5FA]' : 'border-[rgba(242,240,235,0.22)]'}`}>
                <div className="text-[11px] font-mono text-[#60A5FA] mb-2">NEW DELTA CONTEXT</div>
                <div className="text-[12px] font-mono text-[#B0ABA0]">
                  + Live Financial Metrics<br />+ Audited Citations
                </div>
              </div>
            </div>

            {/* 2-way merge connector */}
            <svg viewBox="0 0 480 28" className="w-full h-7 -my-2" aria-hidden="true">
              <path
                d="M120 2 V14 H360 V2 M240 14 V24"
                fill="none"
                stroke={enrichStep >= 1 ? '#C9A84C' : '#D6D1C7'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="235,20 240,26 245,20"
                fill="none"
                stroke={enrichStep >= 1 ? '#C9A84C' : '#D6D1C7'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <div className={`p-4 rounded-[8px] border bg-[#161618] ${enrichStep === 2 ? 'border-[#C9A84C]' : 'border-[rgba(242,240,235,0.22)]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono text-[#C9A84C] flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" /> MERGED OUTPUT
                </span>
                <span className="text-[11px] font-mono text-[#7E7A71]">
                  {enrichStep === 2 ? 'Zero Regeneration' : 'Waiting'}
                </span>
              </div>
              <pre className="text-[12px] font-mono text-[#F2F0EB] overflow-x-auto">
                {enrichStep < 2
                  ? '// Click "Simulate Enrichment" to inspect delta state merging...'
                  : `{\n  "title": "Q4 Report",           // preserved\n  "status": "Verified",           // preserved\n  "metrics": { "rev": "$2.4M" },  // enriched\n  "sources": ["SEC-10K", "Audit"] // enriched\n}`}
              </pre>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Pattern 3: Reflection */}
      <SectionCard
        id="reflection"
        index="PATTERN 03 · EVALUATOR-OPTIMIZER"
        title="Reflection Loop"
        subtitle={
          lang === 'vi'
            ? 'Tách riêng Generator và Critic với giới hạn vòng lặp cứng (tối đa 2–3 lần) để bắt lỗi biên.'
            : 'Separate generation from verification using an explicit rubric Critic with a hard retry cap (2–3 max passes).'
        }
        badge="Cost: 2× – 4× · Bounded Retries"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="nl-sunken p-4 border-l-2 border-l-[#FBBF24]">
              <div className="text-[11px] font-mono uppercase tracking-[1px] text-[#FBBF24] mb-1">
                Core Principle
              </div>
              <p className="text-[13px] font-light text-[#B0ABA0]">
                A separate evaluator prompt or deterministic linter catches edge-case bugs that single-shot generation overlooks.
              </p>
            </div>

            <CodePanel label="PYDANTIC CONTRACT" code={PYDANTIC_CONTRACT} />

            <div className="flex items-center gap-3">
              <button type="button" onClick={runReflectSim} className="nl-btn-primary h-10 px-5 text-[13px] inline-flex items-center gap-2">
                <Play className="w-3.5 h-3.5" /> Trigger Reflection Loop
              </button>
              <button type="button" onClick={resetReflectSim} className="nl-btn-ghost h-10 px-4 text-[13px] border border-[rgba(242,240,235,0.12)]">
                Reset
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 nl-sunken p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(242,240,235,0.08)] pb-3">
              <span className="text-[12px] font-mono text-[#B0ABA0] flex items-center gap-2">
                <RotateCw className="w-4 h-4 text-[#FBBF24]" /> Reflection & Revision Loop
              </span>
              <span className="nl-status-pending">
                Pass {reflectStep === 0 ? '0' : reflectStep <= 2 ? '1' : '2'} / 2
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`p-4 rounded-[8px] border bg-[#161618] ${reflectStep >= 1 ? 'border-[#C9A84C]' : 'border-[rgba(242,240,235,0.22)]'}`}>
                <div className="flex items-center gap-2 text-[12px] font-mono text-[#F2F0EB] mb-2">
                  <PenTool className="w-4 h-4 text-[#C9A84C]" /> Generator
                </div>
                <pre className="text-[12px] font-mono text-[#B0ABA0] whitespace-pre-wrap min-h-[68px]">
                  {reflectStep === 0 && 'Pending generation...'}
                  {(reflectStep === 1 || reflectStep === 2) && "def parse_data(raw):\n  return raw.split(',') # No None guard"}
                  {reflectStep >= 3 && "def parse_data(raw):\n  if not raw: return []\n  return [x.strip() for x in raw.split(',')]"}
                </pre>
              </div>

              <div className={`p-4 rounded-[8px] border bg-[#161618] ${reflectStep >= 2 ? 'border-[#FBBF24]' : 'border-[rgba(242,240,235,0.22)]'}`}>
                <div className="flex items-center gap-2 text-[12px] font-mono text-[#F2F0EB] mb-2">
                  <Search className="w-4 h-4 text-[#FBBF24]" /> Evaluator / Critic
                </div>
                <div className="text-[12px] font-mono min-h-[68px]">
                  {reflectStep < 2 && <span className="text-[#7E7A71]">Idle</span>}
                  {reflectStep === 2 && <span className="text-[#EF4444]">Rejected: Fails on raw=None or whitespace.</span>}
                  {reflectStep === 3 && <span className="text-[#FBBF24]">Re-evaluating revised function...</span>}
                  {reflectStep === 4 && <span className="text-[#4ADE80]">Accepted: Boundary & lint checks pass.</span>}
                </div>
              </div>
            </div>

            {/* Feedback loop connector */}
            <svg viewBox="0 0 480 34" className="w-full h-8 -mt-1" aria-hidden="true">
              <path
                d="M120 4 V16 H360 V4"
                fill="none"
                stroke={reflectStep === 2 ? '#EF4444' : reflectStep >= 3 ? '#4ADE80' : '#D6D1C7'}
                strokeWidth="2"
                strokeDasharray="5 4"
                strokeLinecap="round"
              />
              <polyline
                points="115,8 120,2 125,8"
                fill="none"
                stroke={reflectStep === 2 ? '#EF4444' : reflectStep >= 3 ? '#4ADE80' : '#D6D1C7'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text x="240" y="30" textAnchor="middle" fontSize="10" fill="#C8C3B8" fontFamily="JetBrains Mono, monospace">
                feedback rubric → bounded revision (max 2 passes)
              </text>
            </svg>
          </div>
        </div>
      </SectionCard>

      {/* Pattern 4: Branch -> Resolve -> Merge */}
      <SectionCard
        id="branch-merge"
        index="PATTERN 04 · ISOLATED CONTEXT RECOVERY"
        title="Branch → Resolve → Merge"
        subtitle={
          lang === 'vi'
            ? 'Tách nhánh tạm cho các tác vụ con dễ gây nhiễu để không làm hỏng ngữ cảnh luồng chính.'
            : 'Fork uncertain debugging or tool-discovery tasks onto an isolated branch, verify, and merge only the clean resolution back.'
        }
        badge="Zero Context Pollution"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="nl-sunken p-4 border-l-2 border-l-[#C9A84C]">
              <div className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C] mb-1">
                Key Idea
              </div>
              <p className="text-[13px] font-light text-[#B0ABA0]">
                Keep exploratory tool noise and retry traces off the main context window; merge back only the verified artifact.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button type="button" onClick={runBranchSim} className="nl-btn-primary h-10 px-5 text-[13px] inline-flex items-center gap-2">
                <Play className="w-3.5 h-3.5" /> Simulate Git-Style Branch
              </button>
              <button type="button" onClick={resetBranchSim} className="nl-btn-ghost h-10 px-4 text-[13px] border border-[rgba(242,240,235,0.12)]">
                Reset
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 nl-sunken p-6">
            <div className="flex items-center justify-between border-b border-[rgba(242,240,235,0.08)] pb-3 mb-4">
              <span className="text-[12px] font-mono text-[#B0ABA0] flex items-center gap-2">
                <GitFork className="w-4 h-4 text-[#C9A84C]" /> Isolated DAG Execution
              </span>
              <span className={branchStep === 4 ? 'nl-status-active' : 'nl-status-premium'}>
                {branchStep === 0 && 'HEAD: main (c1)'}
                {branchStep === 1 && 'main: c1 → c2'}
                {branchStep === 2 && 'forked: b1'}
                {branchStep === 3 && 'b2 validated'}
                {branchStep === 4 && 'merged → c3'}
              </span>
            </div>

            <div className="bg-[#161618] border border-[rgba(242,240,235,0.08)] rounded-[8px] p-4 overflow-x-auto">
              <div className="w-[480px] mx-auto relative">
                <svg className="w-full h-44 absolute inset-0 pointer-events-none z-0" viewBox="0 0 500 180">
                  <path d="M 60 45 L 440 45" stroke="rgba(242,240,235,0.38)" strokeWidth="3" strokeDasharray="6 6" />
                  <path
                    d="M 60 45 L 440 45"
                    stroke="#C9A84C"
                    strokeWidth="3.5"
                    fill="none"
                    strokeDasharray="380"
                    strokeDashoffset={branchStep === 0 ? 380 : branchStep <= 2 ? 190 : branchStep === 3 ? 95 : 0}
                    className="transition-all duration-700"
                  />
                  <path d="M 90 45 C 130 45, 130 135, 170 135 L 330 135 C 370 135, 370 45, 410 45" stroke="rgba(242,240,235,0.36)" strokeWidth="3" fill="none" strokeDasharray="4 4" />
                  <path
                    d="M 90 45 C 130 45, 130 135, 170 135 L 330 135 C 370 135, 370 45, 410 45"
                    stroke="#60A5FA"
                    strokeWidth="3.5"
                    fill="none"
                    strokeDasharray="600"
                    strokeDashoffset={branchStep < 2 ? 600 : branchStep <= 3 ? 280 : 0}
                    className="transition-all duration-700"
                  />
                </svg>

                <div className="relative z-10 grid grid-rows-2 gap-10 py-2">
                  <div className="flex items-center justify-between px-2">
                    {[
                      { id: 'c1', tag: 'main', active: true, Icon: GitCommit },
                      { id: 'c2', tag: 'main', active: branchStep >= 1, Icon: GitCommit },
                      { id: 'c3', tag: 'merge', active: branchStep === 4, Icon: GitMerge },
                    ].map((node) => (
                      <div key={node.id} className="flex flex-col items-center">
                        <span className="text-[10px] font-mono text-[#7E7A71] mb-1 flex items-center gap-1">
                          <node.Icon className="w-3 h-3 text-[#C9A84C]" /> {node.tag}
                        </span>
                        <div
                          className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-[12px] font-mono font-bold transition ${
                            node.active
                              ? 'bg-[#0C0C0E] border-[#C9A84C] text-[#C9A84C]'
                              : 'bg-[#0C0C0E] border-[rgba(242,240,235,0.42)] text-[#C8C3B8]'
                          }`}
                        >
                          {node.id}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-center gap-20">
                    {[
                      { id: 'b1', label: 'isolate', active: branchStep >= 2, Icon: GitBranch },
                      { id: 'b2', label: 'verified', active: branchStep >= 3, Icon: Check },
                    ].map((node) => (
                      <div key={node.id} className={`flex flex-col items-center transition ${node.active ? 'opacity-100' : 'opacity-75'}`}>
                        <span className="text-[10px] font-mono text-[#60A5FA] mb-1 flex items-center gap-1">
                          <node.Icon className="w-3 h-3" /> {node.label}
                        </span>
                        <div
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-[12px] font-mono font-bold ${
                            node.active
                              ? 'bg-[#0C0C0E] border-[#60A5FA] text-[#60A5FA]'
                              : 'bg-[#0C0C0E] border-[rgba(242,240,235,0.42)] text-[#C8C3B8]'
                          }`}
                        >
                          {node.id}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Live Sandbox */}
      <SectionCard
        id="sandbox"
        index="05 · INTERACTIVE PLAYGROUND"
        title="Live AI Workflow Execution Simulator"
        subtitle="Combine the four mini-patterns and observe reliability, token reuse, and retry counts live."
        elevated
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 nl-sunken p-5 space-y-5">
            <div>
              <label className="nl-label block mb-2">1. Task Scenario</label>
              <select
                value={sbTask}
                onChange={(e) => setSbTask(e.target.value as 'code' | 'research' | 'customer')}
                className="nl-input w-full cursor-pointer"
              >
                <option value="code">Refactor Legacy Codebase with Security Patching</option>
                <option value="research">Aggregate & Synthesize 10 Research Papers</option>
                <option value="customer">Automate Enterprise Refund & Dispute Resolution</option>
              </select>
            </div>

            <div>
              <label className="nl-label block mb-2">2. Enabled Patterns</label>
              <div className="space-y-2">
                {[
                  { label: 'Pattern 1: Divide & Conquer', checked: useDivide, set: setUseDivide },
                  { label: 'Pattern 2: Enrichment', checked: useEnrich, set: setUseEnrich },
                  { label: 'Pattern 3: Reflection Loop', checked: useReflect, set: setUseReflect },
                  { label: 'Pattern 4: Branch & Merge', checked: useBranch, set: setUseBranch },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => opt.set(!opt.checked)}
                    className={`w-full flex items-center justify-between p-3 rounded-[8px] border text-left transition cursor-pointer ${
                      opt.checked
                        ? 'bg-[#C9A84C]/10 border-[#C9A84C]/50 text-[#F2F0EB]'
                        : 'bg-[#161618] border-[rgba(242,240,235,0.08)] text-[#B0ABA0]'
                    }`}
                  >
                    <span className="text-[13px] font-normal">{opt.label}</span>
                    <span
                      className={`w-[18px] h-[18px] rounded-[4px] border flex items-center justify-center ${
                        opt.checked
                          ? 'bg-[#C9A84C] border-[#C9A84C] text-[#0C0C0E]'
                          : 'border-[rgba(242,240,235,0.22)]'
                      }`}
                    >
                      {opt.checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={executeSandbox}
              disabled={sbRunning}
              className="nl-btn-primary w-full h-11 text-[14px] inline-flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4" /> Run Agentic Workflow
            </button>
          </div>

          <div className="lg:col-span-7 nl-sunken p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-[rgba(242,240,235,0.08)] pb-3 mb-3">
                <span className="text-[12px] font-mono text-[#B0ABA0] flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#C9A84C]" /> Workflow Execution Logs
                </span>
                <span
                  className={
                    sbStatus === 'Finished'
                      ? 'nl-status-active'
                      : sbStatus === 'Executing...'
                        ? 'nl-status-pending'
                        : 'nl-status-premium'
                  }
                >
                  {sbStatus}
                </span>
              </div>

              <div className="w-full bg-[#161618] rounded-full h-1.5 mb-4 overflow-hidden">
                <div className="bg-[#C9A84C] h-1.5 transition-all duration-300" style={{ width: `${sbProgress}%` }} />
              </div>

              <div
                ref={consoleContainerRef}
                className="font-mono text-[12px] bg-[#161618] rounded-[8px] p-4 h-60 overflow-y-auto border border-[rgba(242,240,235,0.08)] space-y-1.5"
              >
                {sbLogs.map((log, i) => (
                  <div key={i} className={log.color}>
                    {log.text}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[rgba(242,240,235,0.08)] grid grid-cols-3 gap-3 text-center">
              <div className="p-2.5 rounded-[8px] bg-[#161618] border border-[rgba(242,240,235,0.08)]">
                <div className="text-[10px] font-mono text-[#7E7A71]">RELIABILITY</div>
                <div className="font-mono text-[15px] font-semibold text-[#4ADE80] mt-0.5">{metrics.rel}</div>
              </div>
              <div className="p-2.5 rounded-[8px] bg-[#161618] border border-[rgba(242,240,235,0.08)]">
                <div className="text-[10px] font-mono text-[#7E7A71]">TOKEN REUSE</div>
                <div className="font-mono text-[15px] font-semibold text-[#60A5FA] mt-0.5">{metrics.reuse}</div>
              </div>
              <div className="p-2.5 rounded-[8px] bg-[#161618] border border-[rgba(242,240,235,0.08)]">
                <div className="text-[10px] font-mono text-[#7E7A71]">RETRIES</div>
                <div className="font-mono text-[15px] font-semibold text-[#C9A84C] mt-0.5">{metrics.retries}</div>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Anthropic Taxonomy Matrix */}
      <SectionCard
        id="matrix"
        index="06 · ANTHROPIC BUILDING EFFECTIVE AGENTS"
        title={lang === 'vi' ? 'Ma trận Mô hình & Hệ số Chi phí' : 'Pattern & Cost-Multiplier Matrix'}
        subtitle={
          lang === 'vi'
            ? 'Ánh xạ trực tiếp 4 mini-pattern sang 5 kiến trúc quy trình nền tảng của Anthropic.'
            : 'Mapping the 4 simulated mini-patterns directly onto Anthropic’s 5 foundational workflow architectures.'
        }
      >
        <div className="nl-sunken overflow-x-auto">
          <table className="w-full data-table border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-[#161618]">
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">Pattern</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">Anthropic Equivalent</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">Cost Multiplier</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">Failure Guarantee & Use Case</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Divide & Conquer', 'Parallelization (Sectioning) / Orchestrator-Workers', '(N + 2)× calls', 'Parallel execution bounds latency to slowest subtask; ideal for multi-file or multi-doc synthesis.'],
                ['Enrichment, Not Replacement', 'Prompt Chaining with Programmatic Gates', '1× – 2× delta', 'Locks verified JSON fields against regression; ideal for incremental RAG and compliance updates.'],
                ['Reflection Loop', 'Evaluator-Optimizer', '2× – 4× (capped)', 'Separates draft generation from rubric grading with hard retry cap; ideal for SQL/code verification.'],
                ['Branch → Resolve → Merge', 'Isolated Sub-agent / Routing Recovery', '1× main + branch', 'Prevents noisy tool exploration from poisoning main context; ideal for recovery and tool lookup.'],
                ['Input Classifier Gate', 'Routing', '1× + specialized route', 'Directs simple queries to small models and hard edge cases to frontier models before heavy work.'],
              ].map((row) => (
                <tr key={row[0]}>
                  <td className="font-medium text-[#F2F0EB] text-[13px]">{row[0]}</td>
                  <td className="font-mono text-[12px] text-[#C9A84C]">{row[1]}</td>
                  <td className="font-mono text-[12px] text-[#B0ABA0]">{row[2]}</td>
                  <td className="text-[13px] font-light text-[#B0ABA0]">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SourcesFooter
        asOf="2026"
        sources={[
          {
            label: 'Anthropic — Building Effective Agents',
            detail: 'Canonical 5 workflow patterns: Prompt Chaining, Routing, Parallelization, Orchestrator-Workers, Evaluator-Optimizer.',
            url: 'https://www.anthropic.com/engineering/building-effective-agents',
          },
          {
            label: 'Pydantic / Structured Outputs',
            detail: 'Schema-typed contracts at step boundaries to prevent downstream silent drift.',
            url: 'https://docs.pydantic.dev/',
          },
        ]}
      />

      <HubBridge currentHub="patterns" onNavigate={onNavigate} />
    </div>
  );
};
export default AIPatterns;
