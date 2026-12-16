import React from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * Human-centered ErrorMessage banner or inline alert.
 */
export default function ErrorMessage({
  title = '',
  message = "Something didn't go as planned. Please try again.",
  action = null,
  className = '',
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={[
        'rounded-md border border-status-danger-border bg-status-danger-bg text-red-900',
        'px-4 py-3 text-body-sm flex items-start gap-3',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <AlertCircle size={18} className="text-status-danger shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1">
        {title && <p className="font-bold text-ink-dark mb-0.5">{title}</p>}
        <p className="font-medium leading-snug">{message}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}
