'use client';

import { useRef } from 'react';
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
      {/* Calibration grid */}
      <div className="mkt-hero__grid" aria-hidden="true" />

      {/* Diagnostic coordinate — instrument label, top left */}
      <div className="mkt-hero__coord" aria-hidden="true">
        <span className="mkt-hero__coord-id">MAGI — Diagnostic Tool</span>
        <span className="mkt-hero__coord-sub">Career Materials · v2</span>
      </div>

      <div className="mkt-hero__content">
        <motion.div
          className="mkt-hero__headline-wrap"
          initial={isReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
        >
          <h1 className="mkt-hero__headline">{copy.headline}</h1>
        </motion.div>

        <motion.div
          className="mkt-hero__actions"
          initial={isReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 1.0 }}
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
