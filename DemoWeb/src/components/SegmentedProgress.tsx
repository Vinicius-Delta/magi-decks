import type { DemoThemeId } from '@/lib/demoTypes';
import { cx, getDeckCssVars } from '@/lib/designSystem';

type SegmentedProgressProps = {
  activeCount: number;
  count: number;
  themeId: DemoThemeId;
};

export function SegmentedProgress({ activeCount, count, themeId }: SegmentedProgressProps) {
  return (
    <div className="segmented-progress" style={getDeckCssVars(themeId)}>
      {Array.from({ length: count }).map((_, index) => (
        <span
          key={index}
          className={cx('segmented-progress__segment', index < activeCount && 'is-active')}
        />
      ))}
    </div>
  );
}

