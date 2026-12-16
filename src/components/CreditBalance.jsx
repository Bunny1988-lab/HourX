import React from 'react';
import { useSelector } from 'react-redux';
import { Clock, TrendingUp } from 'lucide-react';

export default function CreditBalance({ credits, variant = 'badge' }) {
  const reduxCredits = useSelector((state) => state.wallet.credits);
  const displayCredits = credits !== undefined ? credits : reduxCredits;

  if (variant === 'card') {
    return (
      <div className="rounded-xl bg-brand-700 text-surface p-7 shadow-md flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-brand-100">Your Balance</span>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-surface">
            <TrendingUp size={13} aria-hidden="true" />
            <span>Active Timebank</span>
          </div>
        </div>

        <div className="font-display text-4xl font-semibold tracking-tight tabular-nums my-3">
          {displayCredits} {displayCredits === 1 ? 'Hour' : 'Hours'}
        </div>
        <p className="text-sm text-brand-100 leading-relaxed">
          Time Credits earned by teaching skills. 1 Credit = 1 Hour of Learning.
        </p>
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-2 rounded-full border border-sage-200 bg-sage-100 text-ink-dark px-3.5 py-1.5 text-xs sm:text-[0.84rem] font-semibold tabular-nums"
      title="Your current Time Credits balance"
    >
      <Clock size={15} className="text-sage-600 shrink-0" aria-hidden="true" />
      <span>{displayCredits} Hours Credit</span>
    </div>
  );
}
