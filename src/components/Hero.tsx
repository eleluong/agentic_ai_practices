import { useLanguage } from '../context/LanguageContext';
import { translations } from '../data/translations';
import { AnchorRail, HubHero } from './ui/NoirLuxe';

interface HeroProps {
  scrollToSection: (id: string) => void;
}

export const Hero = ({ scrollToSection }: HeroProps) => {
  const { lang } = useLanguage();
  const t = translations[lang];

  const anchors = [
    { id: 'explorer', label: t.header.navTheme },
    { id: 'synthesis', label: t.header.navStack },
    { id: 'simulator', label: t.header.navSimulator },
    { id: 'matrix', label: t.header.navMatrix },
    { id: 'playbook', label: t.header.navPlaybooks },
  ];

  return (
    <>
      <HubHero
        layer="governance"
        title={t.governance.heroTitle}
        subtitle={t.governance.heroSubtitle}
        primaryCtaLabel={t.governance.heroExplore}
        onPrimaryCta={() => scrollToSection('explorer')}
        secondaryCtaLabel={t.governance.heroLaunch}
        onSecondaryCta={() => scrollToSection('simulator')}
        kpis={[
          { label: 'EU AI Act GPAI', value: '> 10^25 FLOPs' },
          { label: 'Anthropic RSP', value: 'v3.x · ASL-3' },
          { label: 'OpenAI Prep', value: 'v2 (Apr 2025) · SAG' },
          { label: 'DeepMind FSF', value: 'v3.0–v3.1 · CCL/TCL' },
        ]}
      />
      <AnchorRail items={anchors} onSelect={scrollToSection} />
    </>
  );
};
export default Hero;
