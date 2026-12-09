import { ArrowRight, Compass, Cpu, Layers, Search, ShieldCheck, Workflow } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { HUB_REGISTRY, LAYER_META, READING_PATHS, type HubId, type StackLayer } from '../data/hubRegistry';
import type { AppView } from '../utils/router';

interface PortalLandingProps {
  onSelectTopic: (topic: AppView) => void;
  onOpenPalette?: () => void;
}

const LAYER_ORDER: StackLayer[] = ['systems', 'orchestration', 'governance'];

const LAYER_ICONS: Record<StackLayer, typeof Cpu> = {
  systems: Cpu,
  orchestration: Workflow,
  governance: ShieldCheck,
};

export const PortalLanding = ({ onSelectTopic, onOpenPalette }: PortalLandingProps) => {
  const { lang } = useLanguage();

  const scrollToLayer = (layer: StackLayer) => {
    const el = document.getElementById(`layer-${layer}`);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative z-10 space-y-16 pb-8">
      {/* NoirLuxe Hero */}
      <section className="pt-6 pb-10 border-b border-[rgba(242,240,235,0.08)]">
        <div className="max-w-4xl">
          <span className="nl-status-premium inline-flex items-center gap-2 mb-5">
            {lang === 'vi'
              ? 'CẨM NANG KỸ THUẬT AI THỰC CHIẾN · 2026'
              : 'PRODUCTION AI ENGINEERING HANDBOOK · 2026'}
          </span>

          <h1 className="font-display text-[44px] sm:text-[58px] font-bold leading-[1.15] text-[#F2F0EB]">
            {lang === 'vi' ? 'Bản đồ Thống nhất Kỹ thuật AI' : 'Universal AI Practices Hub'}
          </h1>

          <p className="mt-5 text-[16px] sm:text-[17px] font-light leading-[1.65] text-[#B0ABA0] max-w-3xl">
            {lang === 'vi'
              ? 'Bảy chuyên đề kỹ thuật được hợp nhất thành một kiến trúc 3 tầng mạch lạc — từ phần cứng lượng tử hóa và hệ thống suy luận tốc độ cao, đến điều phối agent ổn định, truy vết OpenTelemetry/MAST và khung quản trị rủi ro biên giới.'
              : 'Seven engineering disciplines unified into one coherent 3-layer production stack — from NVFP4 silicon quantization and roofline-optimal serving, through bounded agentic workflows and MAST/OpenTelemetry reliability, up to frontier safety and EU AI Act governance.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => scrollToLayer('systems')}
              className="nl-btn-primary h-12 px-8 text-[15px] inline-flex items-center gap-2"
            >
              <span>{lang === 'vi' ? 'Khám phá Kiến trúc 3 Tầng' : 'Explore the 3-Layer Stack'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {onOpenPalette && (
              <button
                type="button"
                onClick={onOpenPalette}
                className="nl-btn-secondary h-12 px-7 text-[15px] inline-flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                <span>{lang === 'vi' ? 'Tra cứu nhanh (⌘K)' : 'Quick Jump (⌘K)'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive 3-Layer Architecture Map */}
        <div className="mt-12 nl-card-elevated">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-[rgba(242,240,235,0.08)]">
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4 text-[#C9A84C]" />
              <span className="nl-label text-[#F2F0EB]">
                {lang === 'vi'
                  ? 'BẢN ĐỒ KIẾN TRÚC 3 TẦNG LIÊN KẾT'
                  : 'INTERACTIVE 3-LAYER ARCHITECTURE MAP'}
              </span>
            </div>
            <span className="text-[12px] font-mono text-[#7E7A71]">
              {lang === 'vi' ? 'Nhấn vào từng mô-đun để đi thẳng' : 'Select any module to jump directly'}
            </span>
          </div>

          <div className="space-y-3">
            {[...LAYER_ORDER].reverse().map((layerKey) => {
              const meta = LAYER_META[layerKey];
              const Icon = LAYER_ICONS[layerKey];
              const hubs = HUB_REGISTRY.filter((h) => h.layer === layerKey);

              return (
                <div
                  key={layerKey}
                  className="nl-sunken p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0 lg:w-72 shrink-0">
                    <div className="w-8 h-8 rounded-[6px] bg-[#161618] border border-[#C9A84C]/40 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-[#C9A84C]" />
                    </div>
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">
                        {lang === 'vi' ? meta.labelVi : meta.label}
                      </div>
                      <div className="text-[13px] font-light text-[#B0ABA0] mt-0.5">
                        {lang === 'vi' ? meta.subtitleVi : meta.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {hubs.map((hub) => (
                      <button
                        key={hub.id}
                        type="button"
                        onClick={() => onSelectTopic(hub.id)}
                        className={`text-left px-3.5 py-2.5 rounded-[8px] border transition cursor-pointer flex items-center justify-between gap-2 group ${
                          hubs.length === 1
                            ? 'sm:col-span-3 bg-[#161618] border-[#C9A84C]/50 hover:border-[#C9A84C]'
                            : 'bg-[#161618] border-[rgba(242,240,235,0.08)] hover:border-[#C9A84C]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-[#F2F0EB] group-hover:text-[#C9A84C] truncate transition">
                            {lang === 'vi' ? hub.shortTitleVi : hub.shortTitle}
                          </div>
                          <div className="text-[11px] font-mono text-[#7E7A71] truncate">
                            {hub.metrics[0]}
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#7E7A71] group-hover:text-[#C9A84C] shrink-0 transition" />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Grouped Layer Bands */}
      {LAYER_ORDER.map((layerKey) => {
        const meta = LAYER_META[layerKey];
        const hubs = HUB_REGISTRY.filter((h) => h.layer === layerKey);
        const isGovernance = layerKey === 'governance';

        return (
          <section key={layerKey} id={`layer-${layerKey}`} className="scroll-mt-24 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-[1.2px] text-[#C9A84C] block mb-1.5">
                  {lang === 'vi' ? meta.labelVi : meta.label}
                </span>
                <h2 className="font-display text-[32px] font-bold leading-[1.25] text-[#F2F0EB]">
                  {lang === 'vi' ? meta.subtitleVi : meta.subtitle}
                </h2>
                <p className="text-[15px] font-light text-[#B0ABA0] mt-1.5 max-w-3xl">
                  {lang === 'vi' ? meta.questionVi : meta.question}
                </p>
              </div>
              <span className="text-[11px] font-mono text-[#7E7A71] border border-[rgba(242,240,235,0.08)] rounded-full px-3 py-1 self-start md:self-auto">
                {hubs.length} {hubs.length === 1 ? 'Hub' : 'Hubs'}
              </span>
            </div>

            <div
              className={`grid grid-cols-1 gap-6 ${
                isGovernance ? 'md:grid-cols-1' : 'md:grid-cols-3'
              }`}
            >
              {hubs.map((hub) => (
                <div
                  key={hub.id}
                  onClick={() => onSelectTopic(hub.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onSelectTopic(hub.id);
                  }}
                  className={`${
                    isGovernance ? 'nl-card-elevated' : 'nl-card'
                  } hover:border-[#C9A84C] hover:shadow-[0_0_16px_rgba(201,168,76,0.16)] transition duration-200 flex flex-col justify-between cursor-pointer group`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="text-[11px] font-mono uppercase tracking-[1px] text-[#C9A84C]">
                        Layer {hub.layerNum}
                      </span>
                      <span className="nl-status-active">Active</span>
                    </div>

                    <h3 className="font-display text-[26px] font-bold leading-[1.25] text-[#F2F0EB] group-hover:text-[#C9A84C] transition">
                      {lang === 'vi' ? hub.titleVi : hub.title}
                    </h3>

                    <p className="mt-3 text-[14px] font-light leading-[1.6] text-[#B0ABA0]">
                      {lang === 'vi' ? hub.taglineVi : hub.tagline}
                    </p>

                    <div className="mt-5 pt-4 border-t border-[rgba(242,240,235,0.08)] flex flex-wrap gap-2">
                      {hub.metrics.map((metric) => (
                        <span
                          key={metric}
                          className="text-[11px] font-mono text-[#B0ABA0] bg-[#060607] border border-[rgba(242,240,235,0.08)] rounded-[4px] px-2.5 py-1"
                        >
                          {metric}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[rgba(242,240,235,0.08)] flex items-center justify-between text-[13px] font-medium text-[#C9A84C]">
                    <span>
                      {lang === 'vi' ? 'Mở chuyên đề' : 'Open Engineering Hub'}
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {/* Curated Role-Based Reading Paths */}
      <section className="pt-4 border-t border-[rgba(242,240,235,0.08)] space-y-6">
        <div className="flex items-center gap-2.5">
          <Compass className="w-4 h-4 text-[#C9A84C]" />
          <span className="nl-label">
            {lang === 'vi' ? 'LỘ TRÌNH ĐỌC THEO VAI TRÒ' : 'CURATED ROLE-BASED READING PATHS'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {READING_PATHS.map((path) => (
            <div key={path.id} className="nl-card flex flex-col justify-between">
              <div>
                <h3 className="text-[18px] font-medium text-[#F2F0EB]">
                  {lang === 'vi' ? path.roleVi : path.role}
                </h3>
                <p className="mt-2 text-[13px] font-light text-[#B0ABA0] leading-[1.6]">
                  {lang === 'vi' ? path.goalVi : path.goal}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[rgba(242,240,235,0.08)] flex flex-wrap items-center gap-1.5">
                {path.steps.map((stepId: HubId, idx) => {
                  const hub = HUB_REGISTRY.find((h) => h.id === stepId);
                  if (!hub) return null;
                  return (
                    <div key={stepId} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectTopic(stepId)}
                        className="text-[12px] font-mono text-[#C9A84C] hover:underline bg-[#060607] border border-[rgba(201,168,76,0.3)] rounded px-2.5 py-1 cursor-pointer"
                      >
                        {lang === 'vi' ? hub.shortTitleVi : hub.shortTitle}
                      </button>
                      {idx < path.steps.length - 1 && (
                        <ArrowRight className="w-3 h-3 text-[#7E7A71]" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Derived Handbook Metrics */}
      <section className="nl-sunken p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="text-[14px] font-medium text-[#F2F0EB]">
            {lang === 'vi'
              ? 'Tiêu chuẩn Kỹ thuật AI Thực chiến (Phiên bản 2026)'
              : 'Open Production AI Standards (2026 Edition)'}
          </div>
          <p className="text-[13px] font-light text-[#7E7A71] mt-1">
            {lang === 'vi'
              ? 'Tổng hợp thực nghiệm từ Anthropic, OpenAI, Google DeepMind, NVIDIA Blackwell, vLLM/SGLang, UC Berkeley MAST và EU AI Act.'
              : 'Synthesizing Anthropic RSP & Building Effective Agents, OpenAI Preparedness v2, DeepMind FSF v3, NVIDIA Blackwell, vLLM V1/SGLang, UC Berkeley MAST, and EU AI Act.'}
          </p>
        </div>

        <div className="flex items-center gap-8 shrink-0">
          <div>
            <span className="block font-mono text-[24px] font-semibold text-[#C9A84C]">
              {HUB_REGISTRY.length}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[1px] text-[#7E7A71]">
              {lang === 'vi' ? 'Chuyên đề' : 'Active Hubs'}
            </span>
          </div>
          <div className="h-8 w-px bg-[rgba(242,240,235,0.08)]" />
          <div>
            <span className="block font-mono text-[24px] font-semibold text-[#F2F0EB]">3</span>
            <span className="text-[10px] font-mono uppercase tracking-[1px] text-[#7E7A71]">
              {lang === 'vi' ? 'Tầng Stack' : 'Stack Layers'}
            </span>
          </div>
          <div className="h-8 w-px bg-[rgba(242,240,235,0.08)]" />
          <div>
            <span className="block font-mono text-[24px] font-semibold text-[#F2F0EB]">2026</span>
            <span className="text-[10px] font-mono uppercase tracking-[1px] text-[#7E7A71]">
              {lang === 'vi' ? 'Phiên bản' : 'Standards'}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
export default PortalLanding;
