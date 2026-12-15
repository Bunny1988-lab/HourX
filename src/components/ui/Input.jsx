import React, { forwardRef } from 'react';

/**
 * Accessible text input with optional error styling and leading/trailing slots.
 */
const Input = forwardRef(function Input(
  { error = false, leftIcon = null, rightElement = null, className = '', ...rest },
  ref
) {
  return (
    <div className="relative flex items-center w-full">
      {leftIcon && (
        <span
          className="absolute left-3.5 text-ink-subtle pointer-events-none flex items-center"
          aria-hidden="true"
        >
          {leftIcon}
        </span>
      )}
      <input
        ref={ref}
        aria-invalid={error ? 'true' : undefined}
        className={[
          'w-full rounded-sm border-[1.5px] bg-surface text-ink-dark font-sans text-[0.95rem]',
          'py-2.5 transition-all duration-fast outline-none placeholder:text-ink-subtle',
          leftIcon ? 'pl-10' : 'pl-3.5',
          rightElement ? 'pr-10' : 'pr-3.5',
          error
            ? 'border-status-danger bg-red-50/30 focus:border-status-danger focus:ring-2 focus:ring-red-500/15'
            : 'border-border focus:border-brand-700 focus:ring-2 focus:ring-brand-700/15',
          'disabled:bg-surface-muted disabled:text-ink-muted disabled:cursor-not-allowed',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />
      {rightElement && (
        <span className="absolute right-3 flex items-center">{rightElement}</span>
      )}
    </div>
  );
});

export default Input;
