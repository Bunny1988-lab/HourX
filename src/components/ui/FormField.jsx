import React from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * Accessible FormField wrapper pairing a label, control, helper text, and error message.
 */
export default function FormField({
  id,
  label,
  required = false,
  helperText = '',
  error = '',
  children,
  className = '',
}) {
  const errorId = id ? `${id}-error` : undefined;

  return (
    <div className={`mb-5 ${className}`.trim()}>
      {label && (
        <label
          htmlFor={id}
          className="flex items-center text-label text-ink-dark mb-1.5"
        >
          <span>{label}</span>
          {required && (
            <span className="text-status-danger ml-1 font-bold" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {children}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-center gap-1.5 text-[0.84rem] font-semibold text-status-danger"
        >
          <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="mt-1.5 text-caption text-ink-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
