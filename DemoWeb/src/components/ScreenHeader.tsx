import type { PropsWithChildren, ReactNode } from 'react';

type ScreenHeaderProps = PropsWithChildren<{
  topTitle: string;
  mainTitle?: string;
  subtitle?: string;
  trailing?: ReactNode;
  bottomContent?: ReactNode;
}>;

export function ScreenHeader({
  bottomContent,
  mainTitle,
  subtitle,
  topTitle,
  trailing,
}: ScreenHeaderProps) {
  return (
    <header className="screen-header">
      <div className="screen-header__top-row">
        <div className="screen-header__title-block">
          <span className="screen-header__top-title">{topTitle}</span>
        </div>
        {trailing ? <div className="screen-header__trailing">{trailing}</div> : null}
      </div>
      {mainTitle ? (
        <div className="screen-header__body">
          <h1 className="screen-header__main-title">{mainTitle}</h1>
          {subtitle ? <p className="screen-header__subtitle">{subtitle}</p> : null}
        </div>
      ) : null}
      {bottomContent}
    </header>
  );
}

