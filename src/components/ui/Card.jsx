import React from 'react';

const PADDING_CLASSES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

/**
 * Warm surface Card with subtle warm border and low-opacity shadow.
 */
export default function Card({
  children,
  variant = 'default',
  padding = 'md',
  interactive = false,
  className = '',
  ...rest
}) {
  const surfaceClass =
    variant === 'subtle' ? 'bg-surface-subtle' : 'bg-surface';
  const paddingClass = PADDING_CLASSES[padding] || PADDING_CLASSES.md;
  const interactiveClass = interactive
    ? 'transition-all duration-base hover:-translate-y-0.5 hover:shadow-md hover:border-border-strong'
    : '';

  return (
    <div
      className={[
        'rounded-lg border border-border shadow-sm',
        surfaceClass,
        paddingClass,
        interactiveClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}
