import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';
import { cx } from '@/lib/designSystem';

type AppButtonVariant = 'primary' | 'secondary' | 'decisionYes' | 'decisionNo';

type AppButtonProps = PropsWithChildren<{
  className?: string;
  disabled?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  variant: AppButtonVariant;
}> & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'disabled'>;

export function AppButton({
  children,
  className,
  disabled = false,
  href,
  rel,
  target,
  type = 'button',
  variant,
  ...buttonProps
}: AppButtonProps) {
  const buttonClassName = cx('app-button', `app-button--${variant}`, disabled && 'is-disabled', className);

  if (href) {
    return (
      <a
        className={buttonClassName}
        data-variant={variant}
        href={href}
        rel={rel}
        target={target}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      {...buttonProps}
      className={buttonClassName}
      data-variant={variant}
      disabled={disabled}
      type={type}
    >
      {children}
    </button>
  );
}

