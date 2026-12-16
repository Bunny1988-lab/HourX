import React from 'react';
import { Compass } from 'lucide-react';

/**
 * Friendly EmptyState component for lists, search results, and blank views.
 */
export default function EmptyState({
  icon = null,
  title = 'Nothing here yet',
  description = "Let's find something worth learning or sharing with the community!",
  action = null,
  className = '',
}) {
  return (
    <div
      className={[
        'bg-surface rounded-xl border border-border shadow-sm',
        'px-6 py-10 sm:py-14 text-center flex flex-col items-center justify-center',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className="w-14 h-14 rounded-full bg-terracotta-100 text-brand-700 flex items-center justify-center mb-4"
        aria-hidden="true"
      >
        {icon || <Compass size={26} />}
      </div>
      <h3 className="font-display text-h3 text-ink-dark mb-2">{title}</h3>
      <p className="text-body-sm text-ink-muted max-w-md mx-auto mb-5 leading-relaxed">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
}
