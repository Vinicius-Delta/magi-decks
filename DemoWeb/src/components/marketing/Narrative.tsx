'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotionPreference } from '@/lib/useReducedMotionPreference';
import type { MarketingCopy } from '@/content/marketingCopy';

type NarrativeProps = {
  copy: MarketingCopy;
};

/**
 * Three scroll-locked statements, each pinned and cross-faded in turn.
 * The container is 400vh tall so the sticky section pins for the full scroll.
 * Opacity starts at 0.12 (not 0) — content always visible, scroll enhances.
 * Reduced-motion: statements rendered as a static readable sequence.
 */
export function Narrative({ copy }: NarrativeProps) {
  const isReducedMotion = useReducedMotionPreference();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Statement 1: visible at entry (0.12 floor), fades out by 0.38
  const opacity0 = useTransform(scrollYProgress, [0, 0.06, 0.28, 0.38], [0.12, 1, 1, 0]);
  // Statement 2: starts invisible, enters at 0.38, fades out by 0.68
  const opacity1 = useTransform(scrollYProgress, [0.3, 0.38, 0.58, 0.68], [0, 1, 1, 0]);
  // Statement 3: starts invisible, enters at 0.72, stays to end
  const opacity2 = useTransform(scrollYProgress, [0.63, 0.72, 1, 1], [0, 1, 1, 1]);

  const opacities = [opacity0, opacity1, opacity2];

  if (isReducedMotion) {
    return (
      <section className="mkt-narrative mkt-narrative--static" aria-label="Product narrative">
        <div className="mkt-narrative__static-list">
          {copy.statements.map((text, i) => (
            <p key={i} className="mkt-narrative__statement mkt-narrative__statement--static">
              {text}
            </p>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div ref={containerRef} className="mkt-narrative-scroll-container" aria-hidden="false">
      <section className="mkt-narrative mkt-narrative--sticky" aria-label="Product narrative">
        {/* Scroll progress hairline */}
        <div className="mkt-narrative__progress-track" aria-hidden="true" />
        {copy.statements.map((text, i) => (
          <motion.p
            key={i}
            className="mkt-narrative__statement"
            style={{ opacity: opacities[i] }}
            aria-hidden={i !== 0}
          >
            {text}
          </motion.p>
        ))}
      </section>
    </div>
  );
}
