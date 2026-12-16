import React from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { buttonTapProps } from '../motion/variants';

const VARIANT_CLASSES = {
  primary:
    'bg-brand-800 text-surface shadow-xs hover:bg-brand-700 hover:shadow-sm border border-transparent',
  secondary:
    'bg-surface text-brand-800 border-[1.5px] border-brand-700 shadow-xs hover:bg-brand-100/60',
  outline:
    'bg-transparent text-brand-700 border-[1.5px] border-brand-200 hover:border-brand-700 hover:bg-brand-100/50',
  ghost:
    'bg-transparent text-ink-muted border border-transparent hover:bg-surface-muted hover:text-ink-dark',
  danger:
    'bg-status-danger text-surface border border-transparent shadow-xs hover:bg-red-800',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs sm:text-[0.85rem] rounded-sm min-h-[36px]',
  md: 'px-5 py-2.5 text-sm rounded-md min-h-[42px]',
  lg: 'px-6 py-3 text-[0.95rem] rounded-md min-h-[48px]',
};

/**
 * Shared Button component using HourX Plum editorial styling and Motion tap feedback.
 */
export default function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  ...rest
}) {
  const isDisabled = disabled || loading;
  const variantStyle = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeStyle = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      {...(!isDisabled ? buttonTapProps : {})}
      className={[
        'inline-flex items-center justify-center gap-2 font-semibold leading-tight',
        'select-none whitespace-nowrap transition-all duration-base',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas',
        'disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none',
        variantStyle,
        sizeStyle,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading && <Loader2 size={16} className="animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </motion.button>
  );
}
