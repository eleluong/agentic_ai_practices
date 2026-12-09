import {
  MessageSquare,
  Workflow,
  Bot,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Route,
  ShieldCheck,
  Lightbulb,
  Database,
  PenTool,
  Eye,
  Cpu,
  Play,
  RotateCcw,
  Terminal,
  Timer,
  LoaderCircle,
  Check,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import type { ComponentType } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { AppView } from '../utils/router';
import { AnchorRail, CodePanel, HubBridge, HubHero, SectionCard, SourcesFooter } from './ui/NoirLuxe';

interface AgentTypesBlogProps {
  onNavigate?: (view: AppView) => void;
}

type SimType = 'llm' | 'workflow' | 'agent';
type SimNodeKey = 'input' | 'call' | 'gate' | 'query' | 'draft' | 'plan' | 'act' | 'observe' | 'output';

interface SimNode {
  label: string;
  icon: SimNodeKey;
  at: number;
}
interface SimLine {
  text: string;
  tone: string;
}

const NODE_ICONS: Record<SimNodeKey, ComponentType<{ className?: string }>> = {
  input: MessageSquare,
  call: Cpu,
  gate: ShieldCheck,
  query: Database,
  draft: PenTool,
  plan: Route,
  act: Bot,
  observe: Eye,
  output: CheckCircle2,
};

const SIM_META: Record<
  SimType,
  {
    label: string;
    accent: string;
    calls: number;
    latencyMs: number;
    costX: number;
    nodes: SimNode[];
    script: SimLine[];
  }
> = {
  llm: {
    label: 'LLM Call',
    accent: 'text-[#60A5FA]',
    calls: 1,
    latencyMs: 800,
    costX: 1,
    nodes: [
      { label: 'Input', icon: 'input', at: 0 },
      { label: 'LLM Call', icon: 'call', at: 1 },
      { label: 'Output', icon: 'output', at: 2 },
    ],
    script: [
      { text: '▶ call #1 · POST /v1/chat/completions (zero tools)', tone: 'text-[#60A5FA]' },
      { text: '  prompt: classify + extract (few-shot, structured output)', tone: 'text-[#B0ABA0]' },
      { text: '⏎ parse: { intent: "refund", priority: "high", conf: 0.93 }', tone: 'text-[#F2F0EB]' },
      { text: '✓ 1 call · no loops · emit answer', tone: 'text-[#4ADE80]' },
    ],
  },
  workflow: {
    label: 'Agentic Workflow',
    accent: 'text-[#4ADE80]',
    calls: 5,
    latencyMs: 3400,
    costX: 6,
    nodes: [
      { label: 'Extract', icon: 'query', at: 0 },
      { label: 'Schema Gate', icon: 'gate', at: 1 },
      { label: 'Query KB', icon: 'query', at: 2 },
      { label: 'Draft', icon: 'draft', at: 3 },
      { label: 'Rule Gate', icon: 'gate', at: 4 },
      { label: 'Output', icon: 'output', at: 5 },
    ],
    script: [
      { text: '[1/6] extract entities from ticket', tone: 'text-[#60A5FA]' },
      { text: '[2/6] gate · schema validation -> PASS', tone: 'text-[#4ADE80]' },
      { text: '[3/6] query knowledge base (top-3 chunks)', tone: 'text-[#B0ABA0]' },
      { text: '[4/6] draft response from grounded context', tone: 'text-[#60A5FA]' },
      { text: '[5/6] gate · business-rule check -> PASS', tone: 'text-[#4ADE80]' },
      { text: '[6/6] emit final answer + node telemetry', tone: 'text-[#F2F0EB]' },
    ],
  },
  agent: {
    label: 'Autonomous Agent',
    accent: 'text-[#C9A84C]',
    calls: 14,
    latencyMs: 9800,
    costX: 24,
    nodes: [
      { label: 'Plan', icon: 'plan', at: 0 },
      { label: 'Act #1', icon: 'act', at: 1 },
      { label: 'Observe #1', icon: 'observe', at: 3 },
      { label: 'Act #2', icon: 'act', at: 4 },
      { label: 'Observe #2', icon: 'observe', at: 6 },
      { label: 'Done', icon: 'output', at: 7 },
    ],
    script: [
      { text: '[plan] goal: resolve ticket autonomously', tone: 'text-[#C9A84C]' },
      { text: '[act] classify_ticket() -> intent=refund', tone: 'text-[#60A5FA]' },
      { text: '[observe] refund policies available: 2', tone: 'text-[#B0ABA0]' },
      { text: '[act] look_up_policy("refund") -> 2 policies', tone: 'text-[#60A5FA]' },
      { text: '[observe] policy #1 matches: 14-day window', tone: 'text-[#B0ABA0]' },
      { text: '[act] draft_reply(policy#1) -> draft ok', tone: 'text-[#60A5FA]' },
      { text: '[check] confidence 0.92 >= 0.85 · budget left: 62%', tone: 'text-[#FBBF24]' },
      { text: '[done] goal met -> emit resolution', tone: 'text-[#4ADE80]' },
    ],
  },
};

const QUIZ_QUESTIONS: { key: 'q1' | 'q2' | 'q3'; text: string; hint: string }[] = [
  { key: 'q1', text: 'Can it be solved in ONE call with acceptable accuracy?', hint: 'No tools, no lookups, first-shot accuracy suffices.' },
  { key: 'q2', text: 'Can you enumerate the steps at design time?', hint: 'You can draw the DAG flowchart on a whiteboard today.' },
  { key: 'q3', text: 'Is the path unknowable AND do guardrails exist?', hint: 'Budget caps, sandboxed tools, idempotency, human approval.' },
];

const AGENT_SKELETON = `# Goal-first autonomous loop (ReAct skeleton)
while not done and budget_remaining():
    thought = plan_next_action(goal, observations)
    if thought.is_final():      # done — emit answer
        break
    action = pick_tool(thought) # restricted toolset
    result = action.invoke()    # idempotency key + structured errors
    observations.append(result)
    log_trajectory(thought, action, result)`;

export const AgentTypesBlog = ({ onNavigate }: AgentTypesBlogProps) => {
  const { lang } = useLanguage();

  const [simType, setSimType] = useState<SimType>('workflow');
  const [simTask, setSimTask] = useState<'ticket' | 'code' | 'research'>('ticket');
  const [simRunning, setSimRunning] = useState(false);
  const [simStep, setSimStep] = useState(-1);
  const [simLogs, setSimLogs] = useState<SimLine[]>([]);
  const [simProgress, setSimProgress] = useState(0);
  const [simStatus, setSimStatus] = useState<'Ready' | 'Running…' | 'Complete'>('Ready');
  const simTimersRef = useRef<number[]>([]);
  const simConsoleRef = useRef<HTMLDivElement>(null);

  const [quiz, setQuiz] = useState<{ q1: boolean | null; q2: boolean | null; q3: boolean | null }>({
    q1: null,
    q2: null,
    q3: null,
  });
  const quizComplete = quiz.q1 !== null && quiz.q2 !== null && quiz.q3 !== null;
  const quizRecommendation: 'llm' | 'workflow' | 'agent' | 'shrink' | null = (() => {
    if (!quizComplete) return null;
    if (quiz.q1) return 'llm';
    if (quiz.q2) return 'workflow';
    if (quiz.q3) return 'agent';
    return 'shrink';
  })();

  const runSim = () => {
    simTimersRef.current.forEach(clearTimeout);
    simTimersRef.current = [];
    const meta = SIM_META[simType];
    const taskWeight = simTask === 'ticket' ? 1 : simTask === 'code' ? 1.4 : 1.8;

    setSimRunning(true);
    setSimStatus('Running…');
    setSimLogs([]);
    setSimStep(-1);
    setSimProgress(4);

    const timers: number[] = [];
    let delay = 250;
    meta.script.forEach((line, i) => {
      const t = window.setTimeout(() => {
        setSimStep(i);
        setSimLogs((prev) => [...prev, line]);
        setSimProgress(Math.min(8 + Math.round(((i + 1) / meta.script.length) * 88), 96));
      }, delay);
      timers.push(t);
      delay += i === 0 ? 500 : 650;
    });

    const finish = window.setTimeout(() => {
      setSimProgress(100);
      setSimStep(meta.nodes.length);
      setSimStatus('Complete');
      setSimRunning(false);
      setSimLogs((prev) => [
        ...prev,
        {
          text: `[done] ${meta.script.length} steps · ${meta.calls} calls · ~${Math.round(meta.latencyMs * taskWeight)}ms · ${Math.round(meta.costX * taskWeight)}× cost`,
          tone: 'text-[#4ADE80]',
        },
      ]);
    }, delay + 150);
    timers.push(finish);
    simTimersRef.current = timers;
  };

  const resetSim = () => {
    simTimersRef.current.forEach(clearTimeout);
    simTimersRef.current = [];
    setSimRunning(false);
    setSimStatus('Ready');
    setSimLogs([]);
    setSimStep(-1);
    setSimProgress(0);
  };

  useEffect(() => {
    if (simConsoleRef.current) {
      simConsoleRef.current.scrollTop = simConsoleRef.current.scrollHeight;
    }
  }, [simLogs]);

  useEffect(() => {
    return () => {
      simTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  const meters = SIM_META[simType];
  const latencyPct = Math.min(100, Math.round((meters.latencyMs / 10000) * 100));
  const costPct = Math.min(100, Math.round(meters.costX * 4));

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const anchors = [
    { id: 'comparison-matrix', label: 'Comparison & Benchmarks' },
    { id: 'llm-call', label: '1. LLM Call' },
    { id: 'agentic-workflow', label: '2. Workflow' },
    { id: 'autonomous-agent', label: '3. Autonomous Agent' },
    { id: 'live-lab', label: 'Live Demo Lab' },
    { id: 'decision-flow', label: 'Decision & SDK Stack' },
    { id: 'implementation-guide', label: 'Playbooks' },
  ];

  return (
    <div>
      <HubHero
        layer="orchestration"
        title={
          lang === 'vi'
            ? 'LLM Call vs. Quy trình Agentic vs. Agent Tự Chủ'
            : 'LLM Call vs. Agentic Workflow vs. Autonomous Agent'
        }
        subtitle={
          lang === 'vi'
            ? 'Ba mô hình này không phải bậc thang bắt buộc phải leo — chúng là phổ đánh đổi giữa Kiểm soát và Tự chủ. Lựa chọn tối ưu là phương án ít tự chủ nhất nhưng vẫn giải quyết trọn vẹn bài toán.'
            : 'These three patterns are a spectrum of control vs. autonomy, not a ladder you must climb. Pick the least autonomous option that solves the problem reliably.'
        }
        primaryCtaLabel={lang === 'vi' ? 'Chạy Lab So sánh' : 'Launch Live Architecture Lab'}
        onPrimaryCta={() => scrollToAnchor('live-lab')}
        secondaryCtaLabel={lang === 'vi' ? 'Xem Bằng chứng Benchmark' : 'Inspect Benchmark Evidence'}
        onSecondaryCta={() => scrollToAnchor('comparison-matrix')}
        kpis={[
          { label: 'Control Axis', value: 'Code vs. Model' },
          { label: 'Cost Spread', value: '1× → 50×' },
          { label: 'SWE-bench Verified', value: '500 Real Issues' },
          { label: 'τ-bench', value: 'Policy + Tool Fidelity' },
        ]}
      />

      <AnchorRail items={anchors} onSelect={scrollToAnchor} />

      {/* Who owns control flow */}
      <SectionCard
        index="CORE THESIS"
        title="Who Owns the Control Flow?"
        subtitle="The load-bearing distinction across all agentic engineering."
      >
        <div className="grid md:grid-cols-3 gap-4 mb-5">
          {[
            {
              icon: MessageSquare,
              title: 'LLM Call',
              accent: 'text-[#60A5FA]',
              desc: 'You ask the model to produce something once. Zero tooling. Your code handles everything else.',
            },
            {
              icon: Workflow,
              title: 'Agentic Workflow',
              accent: 'text-[#4ADE80]',
              desc: 'Your code orchestrates deterministic steps and validation gates. The model thinks; code routes.',
            },
            {
              icon: Bot,
              title: 'Autonomous Agent',
              accent: 'text-[#C9A84C]',
              desc: 'The model plans its own trajectory, chooses tools, and decides when to stop inside guardrails.',
            },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="nl-sunken p-5">
                <div className={`flex items-center gap-2 font-medium text-[15px] ${c.accent} mb-2`}>
                  <Icon className="w-4 h-4" />
                  <span>{c.title}</span>
                </div>
                <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">{c.desc}</p>
              </div>
            );
          })}
        </div>
        <div className="nl-sunken p-4 border-l-2 border-l-[#C9A84C] text-[14px] text-[#F2F0EB]">
          In a workflow, your code leads; in an agent, the model leads —{' '}
          <span className="text-[#C9A84C]">and only the model can go off-script.</span>
        </div>
      </SectionCard>

      {/* Comparison Matrix & Benchmark Evidence */}
      <SectionCard
        id="comparison-matrix"
        index="01 · MATRIX & EMPIRICAL BENCHMARKS"
        title="Comparison Matrix & Benchmark Evidence"
        subtitle="Real-world cost, latency, and benchmark findings from SWE-bench Verified and τ-bench."
      >
        <div className="nl-sunken overflow-x-auto mb-8">
          <table className="w-full data-table border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-[#161618]">
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">Dimension</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#60A5FA]">LLM Call</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#4ADE80]">Agentic Workflow</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">Autonomous Agent</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Control flow owner', 'Your code (trivially)', 'Your code — fixed DAG & gates', 'Model — chosen dynamically per run'],
                ['LLM calls per task', '1', '2–10 deterministic', '5–50+ dynamic'],
                ['Latency envelope', '0.3s – 2s', '1s – 10s', '10s – minutes'],
                ['Relative token cost', '1×', '3× – 10×', '10× – 50×'],
                ['Consistency', 'High on simple tasks', 'High — repeatable path', 'Low–Medium without FSM gates'],
                ['Failure behavior', 'Retry once / fallback', 'Bounded gate repair', 'Can loop or poison state unless capped'],
              ].map((row) => (
                <tr key={row[0]}>
                  <td className="font-medium text-[#F2F0EB] text-[13px]">{row[0]}</td>
                  <td className="text-[13px] font-light text-[#B0ABA0]">{row[1]}</td>
                  <td className="text-[13px] font-light text-[#B0ABA0]">{row[2]}</td>
                  <td className="text-[13px] font-light text-[#B0ABA0]">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Benchmark Evidence Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="nl-sunken p-5 border-t-2 border-t-[#C9A84C]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">
                SWE-bench Verified (500 Instances)
              </span>
              <span className="nl-status-premium">Software Engineering</span>
            </div>
            <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">
              <em>Qualitative architectural takeaway:</em> On 500 human-validated GitHub Python issues, structured <strong className="text-[#F2F0EB] font-medium">orchestrator-worker + evaluator-optimizer</strong> harnesses (localized search → edit → run pytest → repair) consistently outperform unconstrained open-ended loops on patch reliability and token spend. See live leaderboard for current per-model scores.
            </p>
          </div>
          <div className="nl-sunken p-5 border-t-2 border-t-[#60A5FA]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-[1px] text-[#60A5FA]">
                τ-bench (Retail & Airline Domains)
              </span>
              <span className="nl-status-active">Tool & Policy Fidelity</span>
            </div>
            <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">
              <em>Qualitative architectural takeaway:</em> Evaluates multi-turn tool-using agents under strict domain policies and DB mutations, highlighting <strong className="text-[#F2F0EB] font-medium">pass^k consistency decay</strong> across repeated trials—showing why deterministic policy gates and confirmation checkpoints remain mandatory.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* Deep dives for 3 types */}
      <SectionCard id="llm-call" index="02 · ATOMIC UNIT" title="1. Single LLM Call" badge="1× Cost · <1s">
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <p className="text-[14px] font-light text-[#B0ABA0] leading-[1.6]">
              One prompt in, one structured completion out. Zero tools, zero loops. Use structured outputs (<code className="font-mono text-[#C9A84C]">response_schema</code>) and put static instructions first so prompt caching hits.
            </p>
            <div className="nl-sunken p-4 font-mono text-[12px] text-[#60A5FA]">
              input → [System Prefix (Cached) + Examples] → LLM → Schema Validation
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              'Sentiment & intent classification',
              'Structured entity extraction',
              'Document summarization',
              'SQL / unit-test drafting',
            ].map((use) => (
              <div key={use} className="nl-sunken p-3 flex items-center gap-2 text-[13px] text-[#B0ABA0]">
                <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
                <span>{use}</span>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      <SectionCard id="agentic-workflow" index="03 · DETERMINISTIC DAG" title="2. Agentic Workflow" badge="3×–10× Cost · High Control">
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <p className="text-[14px] font-light text-[#B0ABA0] leading-[1.6]">
              A code-orchestrated sequence of LLM calls, tools, and deterministic validation gates. If you can draw the flowchart on a whiteboard today, build a workflow—not an autonomous agent.
            </p>
            <div className="nl-sunken p-4 font-mono text-[12px] text-[#4ADE80]">
              extract → schema_gate → query_kb → draft → business_rule_gate → emit
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              'Grounded RAG + re-ranking',
              'Quality-gated content pipelines',
              'Test-driven code repair loops',
              'Human-approved support flows',
            ].map((use) => (
              <div key={use} className="nl-sunken p-3 flex items-center gap-2 text-[13px] text-[#B0ABA0]">
                <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <span>{use}</span>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      <SectionCard id="autonomous-agent" index="04 · MODEL-DRIVEN LOOP" title="3. Autonomous Agent" badge="10×–50× Cost · Guardrails Required">
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <p className="text-[14px] font-light text-[#B0ABA0] leading-[1.6]">
              A ReAct loop (<code className="font-mono text-[#C9A84C]">Reason → Act → Observe</code>) where the model selects tools and termination dynamically. Reserve strictly for open-ended paths with hard iteration/dollar budgets, idempotent tools, and HITL gates.
            </p>
            <div className="nl-sunken p-4 font-mono text-[12px] text-[#FBBF24]">
              goal → plan → tool_call(idempotency_key) → observe → budget_check → done?
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              'Multi-hop repo exploration',
              'Open-ended incident investigation',
              'Cross-service research synthesis',
              'Dynamic multi-turn concierge',
            ].map((use) => (
              <div key={use} className="nl-sunken p-3 flex items-center gap-2 text-[13px] text-[#B0ABA0]">
                <AlertTriangle className="w-4 h-4 text-[#FBBF24] shrink-0" />
                <span>{use}</span>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      {/* Live Demo Lab */}
      <SectionCard
        id="live-lab"
        index="05 · LIVE ARCHITECTURE LAB"
        title="See the Trade-Off Live"
        subtitle="Select a task and architecture tier to compare execution paths, call counts, latency, and cost."
        elevated
      >
        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <div>
              <label className="nl-label block mb-2">Task Workload</label>
              <select
                value={simTask}
                onChange={(e) => setSimTask(e.target.value as 'ticket' | 'code' | 'research')}
                className="nl-input w-full cursor-pointer"
              >
                <option value="ticket">Support ticket triage (1.0×)</option>
                <option value="code">Code review & patch (1.4×)</option>
                <option value="research">Research synthesis (1.8×)</option>
              </select>
            </div>

            <div>
              <label className="nl-label block mb-2">Architecture</label>
              <div className="space-y-2">
                {(Object.keys(SIM_META) as SimType[]).map((key) => {
                  const meta = SIM_META[key];
                  const active = simType === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSimType(key);
                        resetSim();
                      }}
                      className={`w-full flex items-center justify-between gap-3 rounded-[8px] border px-3.5 py-2.5 text-[13px] text-left transition cursor-pointer ${
                        active
                          ? 'border-[#C9A84C] bg-[#C9A84C]/10 text-[#F2F0EB] font-medium'
                          : 'border-[rgba(242,240,235,0.08)] bg-[#060607] text-[#B0ABA0] hover:border-[rgba(242,240,235,0.16)]'
                      }`}
                    >
                      <span>{meta.label}</span>
                      <span className="font-mono text-[11px] text-[#C9A84C]">
                        {meta.calls} calls · {meta.costX}×
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3">
              <button type="button" onClick={runSim} disabled={simRunning} className="nl-btn-primary flex-1 h-10 text-[13px] inline-flex items-center justify-center gap-2">
                {simRunning ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>{simRunning ? 'Running…' : 'Run Simulation'}</span>
              </button>
              <button type="button" onClick={resetSim} className="nl-btn-ghost h-10 px-4 text-[13px] border border-[rgba(242,240,235,0.12)] inline-flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            <div className="nl-sunken p-4 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#161618] border border-[rgba(242,240,235,0.08)] rounded-[6px] p-2">
                  <div className="font-mono text-[16px] font-semibold text-[#F2F0EB]">{meters.calls}</div>
                  <div className="text-[10px] font-mono text-[#7E7A71]">CALLS</div>
                </div>
                <div className="bg-[#161618] border border-[rgba(242,240,235,0.08)] rounded-[6px] p-2">
                  <div className="font-mono text-[16px] font-semibold text-[#F2F0EB]">{(meters.latencyMs / 1000).toFixed(1)}s</div>
                  <div className="text-[10px] font-mono text-[#7E7A71]">LATENCY</div>
                </div>
                <div className="bg-[#161618] border border-[rgba(242,240,235,0.08)] rounded-[6px] p-2">
                  <div className="font-mono text-[16px] font-semibold text-[#C9A84C]">{meters.costX}×</div>
                  <div className="text-[10px] font-mono text-[#7E7A71]">COST</div>
                </div>
              </div>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[10px] font-mono text-[#7E7A71] mb-1">
                    <span>LATENCY</span><span>{latencyPct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#161618] overflow-hidden">
                    <div className="h-full bg-[#60A5FA] transition-all duration-300" style={{ width: `${latencyPct}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-mono text-[#7E7A71] mb-1">
                    <span>COST</span><span>{Math.min(100, costPct)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#161618] overflow-hidden">
                    <div className="h-full bg-[#C9A84C] transition-all duration-300" style={{ width: `${Math.min(100, costPct)}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <div className="nl-sunken p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">Execution Pipeline</span>
                <span className={simStatus === 'Complete' ? 'nl-status-active' : simStatus === 'Running…' ? 'nl-status-pending' : 'nl-status-premium'}>
                  {simStatus}
                </span>
              </div>
              <div className="flex items-stretch gap-2 overflow-x-auto pb-2">
                {SIM_META[simType].nodes.map((node, idx) => {
                  const Icon = NODE_ICONS[node.icon];
                  const isActive = simRunning && simStep === idx;
                  const isDone = simStatus === 'Complete' || (simRunning && simStep > idx);
                  return (
                    <div key={idx} className="flex items-center gap-2 shrink-0">
                      <div
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-[8px] border px-3 py-3 min-w-[82px] transition ${
                          isActive
                            ? 'border-[#C9A84C] bg-[#C9A84C]/15'
                            : isDone
                              ? 'border-[#4ADE80]/50 bg-[#4ADE80]/10'
                              : 'border-[rgba(242,240,235,0.08)] bg-[#161618]'
                        }`}
                      >
                        {isDone && !isActive ? (
                          <Check className="w-4 h-4 text-[#4ADE80]" />
                        ) : (
                          <Icon className={`w-4 h-4 ${isActive ? 'text-[#C9A84C]' : 'text-[#7E7A71]'}`} />
                        )}
                        <span className={`text-[10px] font-mono ${isActive ? 'text-[#F2F0EB]' : isDone ? 'text-[#4ADE80]' : 'text-[#7E7A71]'}`}>
                          {node.label}
                        </span>
                      </div>
                      {idx < SIM_META[simType].nodes.length - 1 && (
                        <ArrowRight className="w-3.5 h-3.5 text-[#7E7A71]" />
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-[#161618] overflow-hidden">
                <div className="h-full bg-[#C9A84C] transition-all duration-300" style={{ width: `${simProgress}%` }} />
              </div>
            </div>

            <div className="nl-sunken overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[rgba(242,240,235,0.08)] bg-[#161618]">
                <span className="text-[11px] font-mono text-[#B0ABA0] flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-[#C9A84C]" /> agent_sandbox — trace
                </span>
                <span className="text-[11px] font-mono text-[#7E7A71] flex items-center gap-1">
                  <Timer className="w-3 h-3" /> {simStatus}
                </span>
              </div>
              <div ref={simConsoleRef} className="h-44 overflow-y-auto px-4 py-3 font-mono text-[12px] space-y-1">
                {simLogs.length === 0 ? (
                  <span className="text-[#7E7A71]">$ press Run Simulation to stream an execution trace…</span>
                ) : (
                  simLogs.map((log, i) => (
                    <div key={i} className={log.tone}>
                      {log.text}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Decision Quiz */}
        <div className="mt-6 nl-sunken p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[#C9A84C]" />
              <span className="text-[15px] font-medium text-[#F2F0EB]">
                Quick Decision Quiz — Where Should You Start?
              </span>
            </div>
            <button
              type="button"
              onClick={() => setQuiz({ q1: null, q2: null, q3: null })}
              className="text-[12px] font-mono text-[#C9A84C] hover:underline cursor-pointer"
            >
              Reset quiz
            </button>
          </div>
          <div className="space-y-3">
            {QUIZ_QUESTIONS.map((q) => (
              <div key={q.key} className="flex flex-wrap items-center justify-between gap-3 bg-[#161618] border border-[rgba(242,240,235,0.08)] rounded-[8px] px-4 py-3">
                <div>
                  <div className="text-[13px] font-medium text-[#F2F0EB]">{q.text}</div>
                  <div className="text-[12px] font-light text-[#7E7A71]">{q.hint}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setQuiz((prev) => ({ ...prev, [q.key]: true }))}
                    className={`px-3 py-1 rounded-[6px] text-[12px] font-mono border cursor-pointer ${
                      quiz[q.key] === true
                        ? 'bg-[#4ADE80]/15 text-[#4ADE80] border-[#4ADE80]/50'
                        : 'border-[rgba(242,240,235,0.12)] text-[#B0ABA0]'
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuiz((prev) => ({ ...prev, [q.key]: false }))}
                    className={`px-3 py-1 rounded-[6px] text-[12px] font-mono border cursor-pointer ${
                      quiz[q.key] === false
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/50'
                        : 'border-[rgba(242,240,235,0.12)] text-[#B0ABA0]'
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            ))}
          </div>
          {quizRecommendation && (
            <div className="mt-4 p-4 rounded-[8px] border border-[#C9A84C] bg-[#C9A84C]/10">
              <div className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C] mb-1">
                Recommendation
              </div>
              <div className="text-[16px] font-medium text-[#F2F0EB]">
                {quizRecommendation === 'llm' && 'Start with a Single LLM Call — keep it one-shot.'}
                {quizRecommendation === 'workflow' && 'Start with an Agentic Workflow — encode the DAG & validation gates.'}
                {quizRecommendation === 'agent' && 'Use an Autonomous Agent — enforce strict budgets, idempotency, and HITL.'}
                {quizRecommendation === 'shrink' && 'Shrink the problem scope first before introducing autonomy.'}
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      {/* Decision Flow & 2026 SDK Matrix */}
      <SectionCard
        id="decision-flow"
        index="06 · PRODUCTION STACK MATRIX (2026)"
        title={lang === 'vi' ? 'Ma trận Lựa chọn Khung Điều phối (2026)' : 'Orchestration Stack Decision Matrix'}
        subtitle={
          lang === 'vi'
            ? 'So sánh máy trạng thái viết tay, LangGraph, OpenAI Agents SDK và Claude Agent SDK.'
            : 'Choosing between raw typed state machines, LangGraph, OpenAI Agents SDK, and Claude Agent SDK.'
        }
      >
        <div className="nl-sunken overflow-x-auto">
          <table className="w-full data-table border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#161618]">
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">Framework / Stack</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">Best Fit</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">Control Granularity</th>
                <th className="text-[11px] font-mono uppercase tracking-[1px] text-[#7E7A71]">Observability & HITL</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Raw Typed Code + Pydantic', 'LLM Calls & Linear Workflows', 'Total — zero framework magic', 'Direct OpenTelemetry spans; minimal latency overhead'],
                ['LangGraph', 'Stateful Cycles & Multi-Step DAGs', 'Explicit state graph & checkpointing', 'Native time-travel checkpoints + LangSmith / OTel tracing'],
                ['OpenAI Agents SDK', 'Lightweight Handoffs & Guardrails', 'Minimalist Python primitives + handoffs', 'Built-in input/output guardrails and trace hooks'],
                ['Claude Agent SDK', 'Coding, File & Shell Tool Loops', 'Sandboxed tool loop + sub-agent isolation', 'Structured transcript logs + permission approval hooks'],
              ].map((row) => (
                <tr key={row[0]}>
                  <td className="font-medium text-[#F2F0EB] text-[13px]">{row[0]}</td>
                  <td className="font-mono text-[12px] text-[#C9A84C]">{row[1]}</td>
                  <td className="text-[13px] font-light text-[#B0ABA0]">{row[2]}</td>
                  <td className="text-[13px] font-light text-[#B0ABA0]">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Implementation Guide */}
      <SectionCard
        id="implementation-guide"
        index="07 · GUARDRAIL SKELETON"
        title="Three Production Playbooks & Skeleton"
        subtitle="Non-negotiable minimums before shipping any autonomous loop."
      >
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          {[
            {
              icon: MessageSquare,
              title: '1. LLM Call',
              rule: 'Start zero-shot, enforce structured schema, put static instructions first for prompt cache hits.',
            },
            {
              icon: Workflow,
              title: '2. Agentic Workflow',
              rule: 'Parallelize independent DAG branches, add schema/rule gates, classify transient vs. semantic faults.',
            },
            {
              icon: Bot,
              title: '3. Autonomous Agent',
              rule: 'Cap max steps/dollars, require idempotency keys, gate irreversible side effects behind humans.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="nl-sunken p-4">
                <div className="flex items-center gap-2 text-[#C9A84C] text-[14px] font-medium mb-2">
                  <Icon className="w-4 h-4" />
                  <span>{item.title}</span>
                </div>
                <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">{item.rule}</p>
              </div>
            );
          })}
        </div>

        <CodePanel label="REACT GUARDRAIL SKELETON" code={AGENT_SKELETON} />
      </SectionCard>

      <SourcesFooter
        asOf="2026"
        sources={[
          {
            label: 'Anthropic — Building Effective Agents',
            detail: 'Distinction between composable workflows and open-ended autonomous agents.',
            url: 'https://www.anthropic.com/engineering/building-effective-agents',
          },
          {
            label: 'SWE-bench Verified Leaderboard',
            detail: '500 human-validated real-world Python software engineering tasks.',
            url: 'https://www.swebench.com/',
          },
          {
            label: 'τ-bench (Sierra Research)',
            detail: 'Multi-turn tool-use & policy-adherence benchmark measuring pass^k consistency.',
            url: 'https://github.com/sierra-research/tau-bench',
          },
        ]}
      />

      <HubBridge currentHub="agentic" onNavigate={onNavigate} />
    </div>
  );
};
export default AgentTypesBlog;
