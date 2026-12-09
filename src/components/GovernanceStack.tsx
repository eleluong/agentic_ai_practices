import React from 'react';
import { Shield, Zap, Cpu, Power, ArrowRight, ArrowDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../data/translations';
import { SectionCard } from './ui/NoirLuxe';

export const GovernanceStack = () => {
  const { lang } = useLanguage();
  const t = translations[lang];

  const layers =
    lang === 'vi'
      ? [
          {
            level: 'L1',
            title: 'Nền Tảng Định Chuẩn',
            description:
              'Mỏ neo đạo đức nền tảng. Thiết lập giá trị cốt lõi và nghĩa vụ tín thác (nhân loại trên lợi nhuận, quyền hiến định) định hướng mọi ưu tiên.',
            footerLabel: 'AI Principles · Charter',
            icon: <Shield className="w-4 h-4" />,
            accent: 'text-[#60A5FA]',
          },
          {
            level: 'L2',
            title: 'Kích Hoạt Theo Năng Lực',
            description:
              'Các ngưỡng CBRN, an ninh mạng, tự sao chép kích hoạt tăng cường bảo mật và đóng băng phát hành khi mô hình vượt mốc rủi ro.',
            footerLabel: 'RSP v3 · Prep v2 · FSF v3',
            icon: <Zap className="w-4 h-4" />,
            accent: 'text-[#FBBF24]',
          },
          {
            level: 'L3',
            title: 'Nhúng Trực Tiếp Vào Mô Hình',
            description:
              'Quản trị được mã hóa trực tiếp vào trọng số và chuỗi suy luận qua Constitutional AI và đặc tả Model Spec máy đọc được.',
            footerLabel: 'Constitutional AI · Model Spec',
            icon: <Cpu className="w-4 h-4" />,
            accent: 'text-[#C9A84C]',
          },
          {
            level: 'L4',
            title: 'Cầu Dao Nhân Sự',
            description:
              'Quyền phủ quyết dứt khoát từ LTBT, Safety Advisory Group và cơ quan quản lý EU AI Office đối với phân phối mô hình.',
            footerLabel: 'LTBT · SAG · EU AI Office',
            icon: <Power className="w-4 h-4" />,
            accent: 'text-[#4ADE80]',
          },
        ]
      : [
          {
            level: 'L1',
            title: 'Normative Foundation',
            description:
              'The moral anchor establishing non-negotiable fiduciary priorities (humanity over profit, constitutional hierarchies) before capabilities scale.',
            footerLabel: 'AI Principles · Charter',
            icon: <Shield className="w-4 h-4" />,
            accent: 'text-[#60A5FA]',
          },
          {
            level: 'L2',
            title: 'Capability-Triggered',
            description:
              'Dynamic tripwires (CBRN, cyber offense, autonomous replication) enforcing air-gapped security and hard deployment freezes.',
            footerLabel: 'RSP v3 · Prep v2 · FSF v3',
            icon: <Zap className="w-4 h-4" />,
            accent: 'text-[#FBBF24]',
          },
          {
            level: 'L3',
            title: 'In-Model Embedding',
            description:
              'Governance encoded directly into model weights and runtime inference via Constitutional AI and machine-readable Model Specs.',
            footerLabel: 'Constitutional AI · Model Spec',
            icon: <Cpu className="w-4 h-4" />,
            accent: 'text-[#C9A84C]',
          },
          {
            level: 'L4',
            title: 'Human Circuit-Breaker',
            description:
              'Independent veto power held by Anthropic’s LTBT, OpenAI’s SAG/Board, and statutory EU AI Office oversight.',
            footerLabel: 'LTBT · SAG · EU AI Office',
            icon: <Power className="w-4 h-4" />,
            accent: 'text-[#4ADE80]',
          },
        ];

  return (
    <SectionCard
      id="synthesis"
      index="02 · DEFENSE IN DEPTH"
      title={t.governance.stackTitle}
      subtitle={t.governance.stackSubtitle}
    >
      <div className="flex flex-col lg:flex-row items-stretch justify-between gap-4">
        {layers.map((layer, index) => (
          <React.Fragment key={layer.level}>
            <div className="flex-1 nl-sunken p-5 flex flex-col justify-between hover:border-[rgba(242,240,235,0.16)] transition">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`font-mono text-[13px] font-semibold ${layer.accent}`}>
                    {layer.level}
                  </span>
                  <span className={layer.accent}>{layer.icon}</span>
                </div>
                <h4 className="text-[17px] font-medium text-[#F2F0EB] mb-2">{layer.title}</h4>
                <p className="text-[13px] font-light text-[#B0ABA0] leading-[1.6]">
                  {layer.description}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[rgba(242,240,235,0.08)] text-[11px] font-mono text-[#7E7A71]">
                {layer.footerLabel}
              </div>
            </div>

            {index < layers.length - 1 && (
              <div className="flex items-center justify-center text-[#7E7A71] shrink-0">
                <ArrowRight className="hidden lg:block w-5 h-5 text-[#C9A84C]/70" />
                <ArrowDown className="lg:hidden w-5 h-5 text-[#C9A84C]/70 my-1" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </SectionCard>
  );
};
export default GovernanceStack;
