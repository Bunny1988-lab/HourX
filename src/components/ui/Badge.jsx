import React from 'react';

const BADGE_VARIANTS = {
  brand: 'bg-brand-100 text-brand-800 border-brand-200',
  violet: 'bg-terracotta-100 text-ink-dark border-terracotta-200',
  terracotta: 'bg-terracotta-100 text-ink-dark border-terracotta-200',
  sage: 'bg-sage-100 text-ink-dark border-sage-200',
  success: 'bg-status-success-bg text-status-success-text border-status-success-border',
  warning: 'bg-status-warning-bg text-status-warning-text border-status-warning-border',
  danger: 'bg-status-danger-bg text-status-danger-text border-status-danger-border',
  neutral: 'bg-surface-muted text-ink-muted border-border',
};

/**
 * Compact, muted editorial Badge.
 */
export default function Badge({
  children,
  variant = 'brand',
  className = '',
  ...rest
}) {
  const style = BADGE_VARIANTS[variant] || BADGE_VARIANTS.brand;

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1',
        'text-xs font-semibold tracking-normal',
        style,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </span>
  );
}
