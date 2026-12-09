import { useLanguage } from '../context/LanguageContext';
import { translations } from '../data/translations';
import type { AppView } from '../utils/router';
import { HubBridge, SourcesFooter } from './ui/NoirLuxe';

interface GeneralSynthesisProps {
  onNavigate?: (view: AppView) => void;
}

export const GeneralSynthesis = ({ onNavigate }: GeneralSynthesisProps) => {
  const { lang } = useLanguage();
  const t = translations[lang];

  return (
    <>
      <section className="nl-card-elevated mb-8">
        <div className="max-w-3xl">
          <span className="nl-label text-[#C9A84C] block mb-2">SYNTHESIS · LAYER III</span>
          <h3 className="font-display text-[28px] font-bold text-[#F2F0EB] mb-3">
            {t.synthesis.title}
          </h3>
          <p className="text-[15px] font-light text-[#B0ABA0] leading-[1.65] mb-6">
            {t.synthesis.desc}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[rgba(242,240,235,0.08)]">
            <div>
              <div className="font-mono text-[18px] font-semibold text-[#C9A84C]">
                {t.synthesis.antiStatic}
              </div>
              <p className="text-[13px] font-light text-[#B0ABA0] mt-1.5 leading-[1.5]">
                {t.synthesis.antiStaticDesc}
              </p>
            </div>
            <div>
              <div className="font-mono text-[18px] font-semibold text-[#4ADE80]">
                {t.synthesis.auditable}
              </div>
              <p className="text-[13px] font-light text-[#B0ABA0] mt-1.5 leading-[1.5]">
                {t.synthesis.auditableDesc}
              </p>
            </div>
            <div>
              <div className="font-mono text-[18px] font-semibold text-[#60A5FA]">
                {t.synthesis.embedded}
              </div>
              <p className="text-[13px] font-light text-[#B0ABA0] mt-1.5 leading-[1.5]">
                {t.synthesis.embeddedDesc}
              </p>
            </div>
          </div>
        </div>
      </section>
      <SourcesFooter
        asOf="2026"
        sources={[
          {
            label: 'EU AI Act (Official Journal)',
            detail: 'GPAI systemic risk threshold (> 10^25 FLOPs), GPAI obligations live Aug 2, 2025; general enforcement Aug 2026.',
            url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai',
          },
          {
            label: 'Anthropic Responsible Scaling Policy',
            detail: 'RSP v3.x, ASL tiers, Frontier Safety Roadmap, and formal Risk Reports.',
            url: 'https://www.anthropic.com/responsible-scaling-policy',
          },
          {
            label: 'OpenAI Preparedness Framework v2',
            detail: 'Updated April 2025: Tracked vs. Research Categories and Safety Advisory Group (SAG).',
            url: 'https://openai.com/index/updating-our-preparedness-framework/',
          },
          {
            label: 'Google DeepMind Frontier Safety Framework',
            detail: 'FSF v3.0/v3.1 Critical & Tracked Capability Levels (CCLs / TCLs).',
            url: 'https://deepmind.google/safety/',
          },
          {
            label: 'NIST AI RMF 1.0 & GenAI Profile (AI 600-1)',
            detail: 'Govern / Map / Measure / Manage lifecycle risk controls.',
            url: 'https://www.nist.gov/itl/ai-risk-management-framework',
          },
          {
            label: 'Vietnam Law on AI (No. 134/2025/QH15)',
            detail: 'Effective Mar 1, 2026 (with Decree 142/2026/ND-CP): 4-tier risk classification, watermarking, and conformity assessments.',
          },
        ]}
      />
      <HubBridge currentHub="governance" onNavigate={onNavigate} />
    </>
  );
};
export default GeneralSynthesis;
