import React from 'react';
import { Loader2 } from 'lucide-react';

const SIZE_MAP = {
  sm: 18,
  md: 24,
  lg: 34,
};

/**
 * Accessible loading indicator with optional friendly status message.
 */
export default function LoadingIndicator({
  label = 'Loading...',
  size = 'md',
  centered = false,
  className = '',
}) {
  const iconSize = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'inline-flex items-center gap-2.5 text-ink-muted text-body-sm font-medium',
        centered ? 'w-full justify-center py-8' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Loader2
        size={iconSize}
        className="animate-spin text-brand-700 shrink-0"
        aria-hidden="true"
      />
      {label && <span>{label}</span>}
    </div>
  );
}
