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
}>;

export function PaperStack({
  children,
  className,
  frontClassName,
  frontProps,
  frontRef,
  themeId,
  tone = 'neutral',
}: PaperStackProps) {
  const { className: frontPropsClassName, ...restFrontProps } = frontProps ?? {};
  const toneClassName =
    tone === 'deck'
      ? 'paper-stack__front--deck'
      : tone === 'focus'
        ? 'paper-stack__front--focus'
        : 'paper-stack__front--neutral';

  return (
    <div
      className={cx('paper-stack', className)}
      style={themeId ? getDeckCssVars(themeId) : undefined}
    >
      <div aria-hidden="true" className="paper-stack__back paper-stack__back--secondary" />
      <div aria-hidden="true" className="paper-stack__back paper-stack__back--primary" />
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
