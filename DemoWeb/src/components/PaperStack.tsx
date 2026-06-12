import type { ComponentPropsWithoutRef, PropsWithChildren, Ref } from 'react';
import type { DemoThemeId } from '@/lib/demoTypes';
import { cx, getDeckCssVars } from '@/lib/designSystem';

type PaperStackProps = PropsWithChildren<{
  className?: string;
  frontClassName?: string;
  frontProps?: ComponentPropsWithoutRef<'div'> & Record<`data-${string}`, string | undefined>;
  frontRef?: Ref<HTMLDivElement>;
  themeId?: DemoThemeId;
  tone?: 'deck' | 'neutral' | 'focus';
  variant?: 'default' | 'ritual-card';
}>;

export function PaperStack({
  children,
  className,
  frontClassName,
  frontProps,
  frontRef,
  themeId,
  tone = 'neutral',
  variant = 'default',
}: PaperStackProps) {
  const { className: frontPropsClassName, ...restFrontProps } = frontProps ?? {};
  const toneClassName =
    tone === 'deck'
      ? 'paper-stack__front--deck'
      : tone === 'focus'
        ? 'paper-stack__front--focus'
        : 'paper-stack__front--neutral';
  const isRitualCard = variant === 'ritual-card';

  return (
    <div
      className={cx('paper-stack', isRitualCard && 'paper-stack--ritual-card', className)}
      style={themeId ? getDeckCssVars(themeId) : undefined}
    >
      <div
        aria-hidden="true"
        className={cx(
          'paper-stack__back',
          'paper-stack__back--secondary',
          isRitualCard && 'paper-stack__back--ritual-secondary'
        )}
      />
      <div
        aria-hidden="true"
        className={cx(
          'paper-stack__back',
          'paper-stack__back--primary',
          isRitualCard && 'paper-stack__back--ritual-primary'
        )}
      />
      <div
        {...restFrontProps}
        className={cx('paper-stack__front', toneClassName, frontClassName, frontPropsClassName)}
        ref={frontRef}
      >
        {children}
      </div>
    </div>
  );
}
