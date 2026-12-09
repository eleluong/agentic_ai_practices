import { useLanguage } from '../context/LanguageContext';

export const TrustBadges = () => {
  const { lang } = useLanguage();

  const providers = [
    {
      name: 'Google DeepMind',
      badge: 'FSF v3.0 / v3.1',
      desc:
        lang === 'vi'
          ? 'Đặt trên Nguyên tắc AI và Frontier Safety Framework với các Ngưỡng Năng lực Trọng yếu (CCL) và kiểm định XAI / AISI.'
          : 'Grounded in AI Principles and the Frontier Safety Framework (FSF v3.0/v3.1), enforcing Critical Capability Levels (CCLs) and Dual Review.',
      links: [
        { label: 'AI Principles ↗', href: 'https://ai.google/responsibility/principles/' },
        { label: 'Frontier Safety ↗', href: 'https://deepmind.google/safety/' },
      ],
    },
    {
      name: 'Anthropic',
      badge: 'RSP v3.x',
      desc:
        lang === 'vi'
          ? 'Tiên phong AI Hiến pháp và Chính sách Mở rộng Có trách nhiệm (ASL-1 đến ASL-4) cùng Quỹ Tín thác LTBT độc lập.'
          : 'Pioneered Constitutional AI and Responsible Scaling Policy (ASL-1 to ASL-4) with ASL-3 containment gates and LTBT oversight.',
      links: [
        { label: 'Constitution ↗', href: 'https://www.anthropic.com/constitution' },
        { label: 'Scaling Policy ↗', href: 'https://www.anthropic.com/news/responsible-scaling-policy-updates' },
      ],
    },
    {
      name: 'OpenAI',
      badge: 'Preparedness v2',
      desc:
        lang === 'vi'
          ? 'Vận hành Preparedness Framework v2 dưới Nhóm Tư vấn An toàn (SAG) và Đặc tả Mô hình (Model Spec) có thể kiểm chứng.'
          : 'Operates Preparedness Framework v2 with Safety Advisory Group (SAG) deployment halts and machine-readable Model Spec hierarchies.',
      links: [
        { label: 'Charter ↗', href: 'https://openai.com/charter' },
        { label: 'Preparedness ↗', href: 'https://openai.com/news/our-updated-preparedness-framework' },
      ],
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
      {providers.map((p) => (
        <div key={p.name} className="nl-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h4 className="text-[18px] font-medium text-[#F2F0EB]">{p.name}</h4>
              <span className="nl-status-premium">{p.badge}</span>
            </div>
            <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">{p.desc}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-[rgba(242,240,235,0.08)] flex flex-wrap gap-4">
            {p.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[12px] font-mono text-[#C9A84C] hover:underline"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
export default TrustBadges;
