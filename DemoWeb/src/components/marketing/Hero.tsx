'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { DemoLocale } from '@/lib/demoTypes';
import { useReducedMotionPreference } from '@/lib/useReducedMotionPreference';
import type { MarketingCopy } from '@/content/marketingCopy';

type HeroProps = {
  copy: MarketingCopy;
  locale: DemoLocale;
  onLocaleChange: (locale: DemoLocale) => void;
  demoRef: React.RefObject<HTMLElement | null>;
};

export function Hero({ copy, locale, onLocaleChange, demoRef }: HeroProps) {
  const isReducedMotion = useReducedMotionPreference();
  const heroRef = useRef<HTMLElement>(null);

  function handleSkip() {
    demoRef.current?.scrollIntoView({ behavior: isReducedMotion ? 'instant' : 'smooth' });
  }

  return (
    <section ref={heroRef} className="mkt-hero" aria-label="Landing hero">
      {/* Subtle technical grid — CSS-only, no WebGL */}
      <div className="mkt-hero__grid" aria-hidden="true" />

      <div className="mkt-hero__content">
        <motion.h1
          className="mkt-hero__headline"
          initial={isReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        >
          {copy.headline}
        </motion.h1>

        <motion.div
          className="mkt-hero__actions"
          initial={isReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.9 }}
        >
          <button
            id="mkt-skip-to-demo"
            className="mkt-skip-btn"
            onClick={handleSkip}
            type="button"
          >
            {copy.skipLabel}
            <span className="mkt-skip-btn__arrow" aria-hidden="true">↓</span>
          </button>
        </motion.div>
      </div>

      <div className="mkt-hero__lang-toggle" aria-label={copy.langLabel}>
        <button
          id="mkt-lang-en"
          className={`mkt-lang-btn${locale === 'en' ? ' is-active' : ''}`}
          onClick={() => onLocaleChange('en')}
          type="button"
        >
          EN
        </button>
        <button
          id="mkt-lang-pt"
          className={`mkt-lang-btn${locale === 'pt-BR' ? ' is-active' : ''}`}
          onClick={() => onLocaleChange('pt-BR')}
          type="button"
        >
          PT-BR
        </button>
      </div>
    </section>
  );
}
