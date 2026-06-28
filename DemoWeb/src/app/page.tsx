'use client';

import '@/app/marketing.css';
import { useRef, useState } from 'react';
import { Hero } from '@/components/marketing/Hero';
import { Narrative } from '@/components/marketing/Narrative';
import { DemoHandoff } from '@/components/marketing/DemoHandoff';
import { ParticleCanvas } from '@/components/marketing/ParticleCanvas';
import { MARKETING_COPY } from '@/content/marketingCopy';
import type { DemoLocale } from '@/lib/demoTypes';

export default function LandingPage() {
  const [locale, setLocale] = useState<DemoLocale>('en');
  const demoSectionRef = useRef<HTMLElement>(null);
  const copy = MARKETING_COPY[locale];

  return (
    <main className="mkt-landing">
      <ParticleCanvas />
      <Hero
        copy={copy}
        locale={locale}
        onLocaleChange={setLocale}
        demoRef={demoSectionRef}
      />
      <Narrative copy={copy} />
      <DemoHandoff locale={locale} sectionRef={demoSectionRef} />
    </main>
  );
}

