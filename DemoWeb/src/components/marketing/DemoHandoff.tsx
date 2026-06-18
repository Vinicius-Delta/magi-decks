'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { DemoExperience } from '@/components/DemoExperience';
import { useReducedMotionPreference } from '@/lib/useReducedMotionPreference';
import type { DemoLocale } from '@/lib/demoTypes';

type DemoHandoffProps = {
  locale: DemoLocale;
  sectionRef: React.RefObject<HTMLElement | null>;
};

/**
 * Wraps DemoExperience in a scroll-linked reveal container.
 * The demo emerges from the same canvas background as the landing.
 * No demo internals are modified.
 */
export function DemoHandoff({ locale, sectionRef }: DemoHandoffProps) {
  const isReducedMotion = useReducedMotionPreference();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'start center'],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);
  const translateY = useTransform(scrollYProgress, [0, 1], [40, 0]);

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="mkt-demo-handoff"
      aria-label="Interactive demo"
      id="mkt-demo-section"
    >
      <div ref={wrapperRef} className="mkt-demo-handoff__wrapper">
        <motion.div
          className="mkt-demo-handoff__reveal"
          style={
            isReducedMotion
              ? { opacity: 1, translateY: 0 }
              : { opacity, translateY }
          }
        >
          <DemoExperience initialLocale={locale} />
        </motion.div>
      </div>
    </section>
  );
}
