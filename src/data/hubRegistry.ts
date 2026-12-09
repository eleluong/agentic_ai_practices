import type { AppView } from '../utils/router';

export type HubId = Exclude<AppView, 'portal'>;
export type StackLayer = 'systems' | 'orchestration' | 'governance';

export interface HubSectionMeta {
  id: string;
  label: string;
  labelVi: string;
  keywords: string[];
}

export interface HubRelation {
  id: HubId;
  why: string;
  whyVi: string;
}

export interface HubMeta {
  id: HubId;
  layer: StackLayer;
  layerNum: 'I' | 'II' | 'III';
  title: string;
  titleVi: string;
  shortTitle: string;
  shortTitleVi: string;
  tagline: string;
  taglineVi: string;
  metrics: string[];
  sections: HubSectionMeta[];
  relatedHubs: HubRelation[];
}

export interface ReadingPath {
  id: string;
  role: string;
  roleVi: string;
  goal: string;
  goalVi: string;
  steps: HubId[];
}

export const LAYER_META: Record<
  StackLayer,
  {
    label: string;
    labelVi: string;
    subtitle: string;
    subtitleVi: string;
    question: string;
    questionVi: string;
  }
> = {
  systems: {
    label: 'Layer I · Systems & Silicon',
    labelVi: 'Tầng I · Hệ thống & Phần cứng',
    subtitle: 'Precision, Serving & Economics',
    subtitleVi: 'Độ chính xác, Phục vụ & Kinh tế học',
    question: 'How do we run models fast, accurately, and economically on real hardware?',
    questionVi: 'Làm sao vận hành mô hình nhanh, chính xác và tối ưu chi phí trên phần cứng thực tế?',
  },
  orchestration: {
    label: 'Layer II · Orchestration & Reliability',
    labelVi: 'Tầng II · Điều phối & Độ tin cậy',
    subtitle: 'Workflows, Autonomy & Observability',
    subtitleVi: 'Luồng xử lý, Tự chủ & Quan sát hệ thống',
    question: 'How do we turn raw LLM calls into predictable workflows and debuggable agents?',
    questionVi: 'Làm sao biến các lệnh gọi LLM thô thành quy trình ổn định và agent dễ gỡ lỗi?',
  },
  governance: {
    label: 'Layer III · Safety & Governance',
    labelVi: 'Tầng III · An toàn & Quản trị',
    subtitle: 'Thresholds, Compliance & Alignment',
    subtitleVi: 'Ngưỡng rủi ro, Tuân thủ & Căn chỉnh',
    question: 'How do we enforce risk thresholds, compliance, and alignment across the whole stack?',
    questionVi: 'Làm sao thực thi ngưỡng rủi ro, tuân thủ pháp lý và an toàn xuyên suốt toàn bộ hệ thống?',
  },
};

export const HUB_REGISTRY: HubMeta[] = [
  {
    id: 'quantization',
    layer: 'systems',
    layerNum: 'I',
    title: 'LLM Quantization & Precision',
    titleVi: 'Lượng Tử Hóa & Độ Chính Xác LLM',
    shortTitle: 'Quantization',
    shortTitleVi: 'Lượng Tử Hóa',
    tagline:
      'From PTQ to Blackwell NVFP4: cut VRAM up to 4×, match the memory-vs-compute bottleneck, and preserve reasoning and safety fidelity.',
    taglineVi:
      'Từ PTQ đến Blackwell NVFP4: giảm VRAM tới 4×, cân bằng nút thắt băng thông bộ nhớ và bảo toàn năng lực suy luận.',
    metrics: ['NVFP4 / MXFP4 / FP8', 'GPTQ / AWQ / GGUF', 'Up to 4× VRAM cut'],
    sections: [
      { id: 'overview', label: 'Overview & Trilemma', labelVi: 'Tổng quan & Bộ ba đánh đổi', keywords: ['trilemma', 'vram', 'memory', 'precision'] },
      { id: 'foundations', label: 'Empirical Frontier & KLD', labelVi: 'Biên thực nghiệm & KLD', keywords: ['kld', 'tail divergence', 'top-1', 'sweet spot'] },
      { id: 'strategy', label: 'PTQ vs QAT & Traps', labelVi: 'PTQ vs QAT & Bẫy hiệu chuẩn', keywords: ['ptq', 'qat', 'calibration', 'perplexity'] },
      { id: 'algorithms', label: 'Algorithms & GPTQ vs AWQ', labelVi: 'Thuật toán & GPTQ vs AWQ', keywords: ['gptq', 'awq', 'qlora', 'nf4', 'int8'] },
      { id: 'formats', label: 'Numeric Formats (FP8/NVFP4)', labelVi: 'Định dạng số học (FP8/NVFP4)', keywords: ['fp8', 'nvfp4', 'mxfp4', 'bf16'] },
      { id: 'production', label: 'DeepSeek FP8 & Edge', labelVi: 'DeepSeek FP8 & Edge', keywords: ['deepseek', 'gguf', 'k-quant', 'mlx'] },
      { id: 'calculator', label: 'VRAM & KV Calculator', labelVi: 'Tính VRAM & KV Cache', keywords: ['calculator', 'vram', 'gqa', 'concurrency'] },
      { id: 'decision-framework', label: 'Decision Matrix & Rules', labelVi: 'Ma trận quyết định', keywords: ['decision', 'cloud', 'workstation', 'edge'] },
      { id: 'backup', label: 'Hardware & Safety Fidelity', labelVi: 'Phần cứng & An toàn từ chối', keywords: ['blackwell', 'h100', 'safety refusal', 'repos'] },
    ],
    relatedHubs: [
      {
        id: 'inference',
        why: 'Apply FP8/NVFP4 weights & KV cache directly inside PagedAttention, MLA, and roofline-bound decode loops.',
        whyVi: 'Áp dụng trọng số & KV cache FP8/NVFP4 trực tiếp vào PagedAttention, MLA và pha decode.',
      },
      {
        id: 'optimization',
        why: 'Translate memory savings into blended cost-per-million-tokens and production SLA budgets.',
        whyVi: 'Quy đổi mức tiết kiệm VRAM thành chi phí token và ngân sách SLA thực tế.',
      },
      {
        id: 'governance',
        why: 'Verify that aggressive 2–4 bit compression does not erode safety refusal boundaries or eval scores.',
        whyVi: 'Kiểm chứng nén 2–4 bit không làm suy giảm rào cản an toàn và độ chính xác đánh giá.',
      },
    ],
  },
  {
    id: 'inference',
    layer: 'systems',
    layerNum: 'I',
    title: 'LLM Inference Systems',
    titleVi: 'Hệ Thống Suy Luận LLM',
    shortTitle: 'Inference Systems',
    shortTitleVi: 'Suy Luận LLM',
    tagline:
      'From the roofline model to disaggregated serving: master prefill vs. decode, vLLM V1, SGLang RadixAttention, MLA, and speculative decoding.',
    taglineVi:
      'Từ mô hình Roofline đến phục vụ tách pha: làm chủ prefill/decode, vLLM V1, SGLang RadixAttention, MLA và giải mã suy đoán.',
    metrics: ['vLLM V1 / SGLang', 'Roofline & PagedAttention', 'TTFT < 200ms SLA'],
    sections: [
      { id: 'mechanics', label: 'Prefill, Decode & Roofline', labelVi: 'Prefill, Decode & Roofline', keywords: ['ttft', 'itl', 'roofline', 'arithmetic intensity', 'hbm'] },
      { id: 'kv-cache', label: 'KV Cache, PagedAttention & MLA', labelVi: 'KV Cache, PagedAttention & MLA', keywords: ['pagedattention', 'mla', 'radixattention', 'prefix caching'] },
      { id: 'kv-lab', label: 'Interactive KV Memory Lab', labelVi: 'Phòng Lab Bộ nhớ KV', keywords: ['kv lab', 'gqa', 'mha', 'nvfp4'] },
      { id: 'distributed', label: 'Distributed TP / PP / EP', labelVi: 'Song song TP / PP / EP', keywords: ['tensor parallel', 'nvlink', 'pipeline', 'expert'] },
      { id: 'engines', label: 'Serving Engines (vLLM V1 / SGLang)', labelVi: 'Engine Phục vụ (vLLM V1 / SGLang)', keywords: ['vllm v1', 'sglang', 'tensorrt-llm', 'radixattention'] },
      { id: 'kernels', label: 'FlashAttention & GPU Kernels', labelVi: 'FlashAttention & Kernel GPU', keywords: ['flashattention', 'blackwell', 'hopper', 'triton'] },
      { id: 'optimizations', label: 'Speculative, Disagg & Sampling', labelVi: 'Giải mã suy đoán & Tách pha', keywords: ['speculative', 'disaggregated', 'eagle', 'constrained decoding'] },
      { id: 'checklist', label: 'Production Checklist & Glossary', labelVi: 'Checklist & Thuật ngữ', keywords: ['checklist', 'glossary', 'sla', 'goodput'] },
    ],
    relatedHubs: [
      {
        id: 'quantization',
        why: 'Lower weight and KV-cache bit-widths to shift decode off the HBM memory-bandwidth wall.',
        whyVi: 'Giảm bit-width trọng số và KV cache để vượt nút thắt băng thông bộ nhớ HBM.',
      },
      {
        id: 'optimization',
        why: 'Pair engine-level RadixAttention and prefix caching with prompt ordering for ~90% cache discounts.',
        whyVi: 'Kết hợp RadixAttention và sắp xếp prompt để đạt chiết khấu ~90% chi phí cache.',
      },
      {
        id: 'patterns',
        why: 'Parallelize fan-out workflow steps and bound tail latency across concurrent tool calls.',
        whyVi: 'Song song hóa các bước workflow và kiểm soát độ trễ đuôi khi gọi nhiều công cụ.',
      },
    ],
  },
  {
    id: 'optimization',
    layer: 'systems',
    layerNum: 'I',
    title: 'AI Optimization & Economics',
    titleVi: 'Tối Ưu Hóa & Kinh Tế Học AI',
    shortTitle: 'AI Optimization',
    shortTitleVi: 'Tối Ưu Hóa',
    tagline:
      'Bridge prompt caching (~90% input discount), model routing cascades, SLA latency budgets, and self-hosted serving blueprints.',
    taglineVi:
      'Kết nối prompt caching (giảm ~90% input), định tuyến mô hình, ngân sách SLA độ trễ và cấu hình tự vận hành.',
    metrics: ['~90% Cache Discount', '80/20 Routing Cascade', '21-Point Audit'],
    sections: [
      { id: 'sla-economics', label: 'SLA Budgets & Token Economics', labelVi: 'Ngân sách SLA & Kinh tế Token', keywords: ['prompt caching', '90%', 'routing', 'sla', 'ttft', 'voice'] },
      { id: 'optimization-stack', label: '3-Tier Optimization Trinity', labelVi: 'Kiến trúc 3 tầng Tối ưu', keywords: ['accuracy', 'latency', 'economics', 'api'] },
      { id: 'trade-off', label: 'Quality-Latency-Cost Tradeoff', labelVi: 'Đánh đổi Chất lượng-Độ trễ-Chi phí', keywords: ['precision', 'fp16', 'int8', 'int4', 'fp4'] },
      { id: 'blueprints', label: 'Production Configs', labelVi: 'Cấu hình thực chiến', keywords: ['vllm', 'autoawq', 'prefix caching', 'docker'] },
      { id: 'observability', label: 'Telemetry & Anomaly Alerts', labelVi: 'Đo lường & Cảnh báo', keywords: ['p50', 'p95', 'cache hit rate'] },
      { id: 'checklist', label: '21-Point Maturity Audit', labelVi: 'Checklist 21 tiêu chí', keywords: ['audit', 'checklist', 'maturity'] },
    ],
    relatedHubs: [
      {
        id: 'inference',
        why: 'Inspect the underlying Roofline, KV Cache, and vLLM V1 / SGLang mechanics behind SLA numbers.',
        whyVi: 'Khám phá cơ chế Roofline, KV Cache và vLLM V1 / SGLang đằng sau các chỉ số SLA.',
      },
      {
        id: 'quantization',
        why: 'Choose the exact numeric format (FP8, AWQ, NVFP4) for your hardware envelope.',
        whyVi: 'Chọn đúng định dạng số học (FP8, AWQ, NVFP4) cho cấu hình phần cứng.',
      },
      {
        id: 'agentic',
        why: 'Avoid burning 6×–20× tokens by choosing deterministic workflows over unconstrained agent loops.',
        whyVi: 'Tránh đốt 6×–20× token bằng cách chọn workflow tất định thay vì vòng lặp agent tự do.',
      },
    ],
  },
  {
    id: 'patterns',
    layer: 'orchestration',
    layerNum: 'II',
    title: 'Mini Patterns for Stable AI',
    titleVi: 'Mô Hình Thiết Kế AI Ổn Định',
    shortTitle: 'AI Patterns',
    shortTitleVi: 'Mô Hình AI',
    tagline:
      'Isolate failure modes and bound cost multipliers with 4 interactive execution patterns mapped to Anthropic’s Building Effective Agents taxonomy.',
    taglineVi:
      'Cô lập điểm lỗi và giới hạn chi phí với 4 mô hình tương tác đối chiếu theo chuẩn Building Effective Agents của Anthropic.',
    metrics: ['4 Live Simulators', 'Anthropic 5-Pattern Map', 'Bounded Latency'],
    sections: [
      { id: 'divide-conquer', label: '1. Divide & Conquer', labelVi: '1. Chia để trị', keywords: ['parallel', 'orchestrator', 'workers', 'decompose'] },
      { id: 'enrichment', label: '2. Context Enrichment', labelVi: '2. Làm giàu ngữ cảnh', keywords: ['rag', 'schema', 'chaining', 'grounding'] },
      { id: 'reflection', label: '3. Evaluator-Optimizer', labelVi: '3. Phản hồi & Tự sửa', keywords: ['reflection', 'evaluator', 'optimizer', 'retry'] },
      { id: 'branch-merge', label: '4. Branch & Merge', labelVi: '4. Phân nhánh & Hợp nhất', keywords: ['dag', 'branch', 'merge', 'isolated'] },
      { id: 'sandbox', label: 'Live Pattern Sandbox', labelVi: 'Sandbox mô phỏng trực tiếp', keywords: ['sandbox', 'json', 'pydantic', 'simulation'] },
      { id: 'matrix', label: 'Anthropic Taxonomy Matrix', labelVi: 'Ma trận chuẩn Anthropic', keywords: ['routing', 'prompt chaining', 'parallelization', 'anthropic'] },
    ],
    relatedHubs: [
      {
        id: 'agentic',
        why: 'Compare when these deterministic patterns suffice vs. when an open-ended autonomous agent is justified.',
        whyVi: 'So sánh khi nào các pattern tất định đủ dùng vs. khi nào cần agent tự chủ.',
      },
      {
        id: 'debug',
        why: 'Trace branched and reflected trajectories with OpenTelemetry spans and circuit breakers.',
        whyVi: 'Truy vết các nhánh thực thi và vòng phản hồi bằng OpenTelemetry và ngắt mạch.',
      },
      {
        id: 'inference',
        why: 'Keep shared system prompts cache-aligned across parallel fan-out workers.',
        whyVi: 'Giữ system prompt đồng nhất để tận dụng prefix caching khi chạy song song.',
      },
    ],
  },
  {
    id: 'agentic',
    layer: 'orchestration',
    layerNum: 'II',
    title: 'Agentic Types Playbook',
    titleVi: 'Cẩm Nang Kiến Trúc Agent',
    shortTitle: 'Agentic Types',
    shortTitleVi: 'Các Loại Agent',
    tagline:
      'Compare single LLM calls, deterministic workflows, and autonomous agents with SWE-bench Verified, τ-bench evidence, and 2026 SDK trade-offs.',
    taglineVi:
      'So sánh LLM Call, Workflow và Agent tự chủ dựa trên bằng chứng SWE-bench Verified, τ-bench và khung SDK 2026.',
    metrics: ['SWE-bench Verified', 'τ-bench Evidence', 'Live Execution Lab'],
    sections: [
      { id: 'comparison-matrix', label: 'Comparison & Benchmarks', labelVi: 'So sánh & Benchmark', keywords: ['swe-bench', 'tau-bench', 'cost', 'latency'] },
      { id: 'llm-call', label: '1. Single LLM Call', labelVi: '1. Lệnh gọi LLM đơn', keywords: ['zero tools', 'structured output'] },
      { id: 'agentic-workflow', label: '2. Agentic Workflow', labelVi: '2. Quy trình Agentic', keywords: ['dag', 'deterministic', 'gates'] },
      { id: 'autonomous-agent', label: '3. Autonomous Agent', labelVi: '3. Agent Tự Chủ', keywords: ['react', 'planning', 'memory'] },
      { id: 'live-lab', label: 'Live Architecture Lab', labelVi: 'Phòng Lab Thực Thi', keywords: ['demo', 'simulation', 'tokens'] },
      { id: 'decision-flow', label: 'Decision & SDK Matrix', labelVi: 'Luồng quyết định & SDK', keywords: ['langgraph', 'openai agents sdk', 'claude agent sdk'] },
      { id: 'implementation-guide', label: 'Implementation Blueprints', labelVi: 'Hướng dẫn triển khai', keywords: ['pydantic', 'state machine', 'code'] },
    ],
    relatedHubs: [
      {
        id: 'patterns',
        why: 'Compose reliable workflows using the 4 concrete structural mini-patterns.',
        whyVi: 'Xây dựng workflow ổn định bằng 4 mini-pattern cấu trúc cụ thể.',
      },
      {
        id: 'debug',
        why: 'Measure reliability decay (p^k) and diagnose MAST multi-agent failure modes.',
        whyVi: 'Đo lường suy giảm độ tin cậy (p^k) và chẩn đoán lỗi đa tác tử theo chuẩn MAST.',
      },
      {
        id: 'governance',
        why: 'Apply capability gates and human-in-the-loop approvals to high-autonomy agents.',
        whyVi: 'Áp dụng chốt chặn năng lực và phê duyệt con người cho các agent tự chủ cao.',
      },
    ],
  },
  {
    id: 'debug',
    layer: 'orchestration',
    layerNum: 'II',
    title: 'Agentic Debugging & Reliability',
    titleVi: 'Gỡ Lỗi & Độ Tin Cậy Agent',
    shortTitle: 'Agentic Debug',
    shortTitleVi: 'Gỡ Lỗi Agent',
    tagline:
      'Diagnose 14 MAST multi-agent failure modes, instrument OpenTelemetry gen_ai.* spans, and harden probabilistic loops with FSM gates.',
    taglineVi:
      'Chẩn đoán 14 dạng lỗi đa tác tử theo chuẩn MAST, gắn OpenTelemetry gen_ai.* và gia cố bằng chốt chặn FSM.',
    metrics: ['14 MAST Failure Modes', 'OTel gen_ai.* Spans', 'p^k Decay Lab'],
    sections: [
      { id: 'reliability-crisis', label: 'p^k Reliability Decay', labelVi: 'Suy giảm tin cậy p^k', keywords: ['math', 'compounding', 'probability'] },
      { id: 'failure-modes', label: 'MAST 14-Mode Taxonomy', labelVi: 'Phân loại lỗi MAST', keywords: ['mast', 'berkeley', 'looping', 'memory poisoning', 'error cascade'] },
      { id: 'observability', label: 'OpenTelemetry gen_ai.* Spans', labelVi: 'Truy vết OpenTelemetry', keywords: ['otel', 'gen_ai', 'spans', 'trace', 'finish_reasons'] },
      { id: 'debug-loop', label: 'Trajectory Debugging Loop', labelVi: 'Quy trình gỡ lỗi quỹ đạo', keywords: ['replay', 'eval', 'assertion'] },
      { id: 'patterns', label: 'Circuit Breakers & FSM', labelVi: 'Ngắt mạch & FSM', keywords: ['circuit breaker', 'fsm', 'budget cap'] },
      { id: 'governance', label: 'Runtime Guardrails', labelVi: 'Rào chắn thực thi', keywords: ['guardrail', 'sandbox', 'hitl'] },
    ],
    relatedHubs: [
      {
        id: 'governance',
        why: 'Connect runtime circuit breakers and incident logging to EU AI Act & RSP obligations.',
        whyVi: 'Kết nối ngắt mạch thực thi và nhật ký sự cố với nghĩa vụ EU AI Act & RSP.',
      },
      {
        id: 'agentic',
        why: 'Reduce step depth k by replacing open-ended loops with bounded workflows.',
        whyVi: 'Giảm số bước k bằng cách thay vòng lặp mở bằng workflow có giới hạn.',
      },
      {
        id: 'optimization',
        why: 'Cap token burnout and monitor per-node p95 latency and cache-hit regressions.',
        whyVi: 'Giới hạn đốt token và theo dõi độ trễ p95 cùng tỷ lệ trúng cache từng nút.',
      },
    ],
  },
  {
    id: 'governance',
    layer: 'governance',
    layerNum: 'III',
    title: 'AI Governance Convergence',
    titleVi: 'Hội Tụ Quản Trị AI Toàn Cầu',
    shortTitle: 'AI Governance',
    shortTitleVi: 'Quản Trị AI',
    tagline:
      'Align frontier safety frameworks (Anthropic RSP v3.x, OpenAI Preparedness v2, DeepMind FSF v3.x) with EU AI Act (>10^25 FLOPs), NIST AI 600-1, and ISO 42001.',
    taglineVi:
      'Đối chiếu khung an toàn tiên phong (Anthropic RSP v3.x, OpenAI Preparedness v2, DeepMind FSF v3.x) với EU AI Act (>10^25 FLOPs), NIST AI 600-1 và ISO 42001.',
    metrics: ['EU AI Act 2025–2026', 'RSP / Prep v2 / FSF v3', 'NIST AI 600-1 & ISO 42001'],
    sections: [
      { id: 'explorer', label: 'Convergence Themes', labelVi: 'Chủ đề hội tụ', keywords: ['rsp', 'asl-3', 'preparedness', 'fsf', 'ccl'] },
      { id: 'synthesis', label: 'Four-Layer Governance Stack', labelVi: 'Kiến trúc quản trị 4 tầng', keywords: ['stack', 'normative', 'behavioral', 'red-teaming'] },
      { id: 'simulator', label: 'Escalation Simulator', labelVi: 'Mô phỏng leo thang rủi ro', keywords: ['cbrn', 'cyber', 'autonomy', 'scenario'] },
      { id: 'matrix', label: 'Labs & Regulatory Matrix', labelVi: 'Ma trận Phòng Lab & Pháp lý', keywords: ['eu ai act', '10^25 flops', 'nist', 'iso 42001'] },
      { id: 'playbook', label: 'Enterprise Audit Playbook', labelVi: 'Cẩm nang kiểm toán', keywords: ['system card', 'audit', 'playbook'] },
    ],
    relatedHubs: [
      {
        id: 'debug',
        why: 'Implement the runtime telemetry, circuit breakers, and incident trails required by systemic-risk audits.',
        whyVi: 'Triển khai đo lường, ngắt mạch và nhật ký sự cố theo yêu cầu kiểm toán rủi ro hệ thống.',
      },
      {
        id: 'quantization',
        why: 'Audit post-quantization safety refusal drift and reasoning fidelity before deployment.',
        whyVi: 'Kiểm định độ trượt rào cản an toàn và năng lực suy luận sau khi lượng tử hóa.',
      },
      {
        id: 'agentic',
        why: 'Gate autonomous agent tool permissions according to risk tier and human-in-the-loop policies.',
        whyVi: 'Phân quyền công cụ cho agent tự chủ theo bậc rủi ro và chính sách con người giám sát.',
      },
    ],
  },
];

export const READING_PATHS: ReadingPath[] = [
  {
    id: 'silicon',
    role: 'Inference & Silicon Engineer',
    roleVi: 'Kỹ sư Suy luận & Phần cứng',
    goal: 'Cut VRAM 4×, break the HBM bandwidth wall, and hit voice/chat SLAs.',
    goalVi: 'Giảm VRAM 4×, vượt nút thắt HBM và đạt chuẩn SLA thời gian thực.',
    steps: ['quantization', 'inference', 'optimization'],
  },
  {
    id: 'architect',
    role: 'Agentic Systems Architect',
    roleVi: 'Kiến trúc sư Hệ thống Agentic',
    goal: 'Pick the right autonomy tier, bound loops with stable patterns, and trace MAST failures.',
    goalVi: 'Chọn đúng mức tự chủ, kiểm soát vòng lặp bằng pattern và truy vết lỗi MAST.',
    steps: ['patterns', 'agentic', 'debug'],
  },
  {
    id: 'governance',
    role: 'AI Governance & Risk Lead',
    roleVi: 'Trưởng nhóm Quản trị & Rủi ro AI',
    goal: 'Map frontier RSP/FSF thresholds to EU AI Act, runtime guardrails, and safety-preserving compression.',
    goalVi: 'Ánh xạ ngưỡng RSP/FSF vào EU AI Act, rào chắn thực thi và kiểm định nén mô hình.',
    steps: ['governance', 'debug', 'quantization'],
  },
];
