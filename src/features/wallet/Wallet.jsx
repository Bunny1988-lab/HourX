import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  Compass,
  History,
  PlusCircle,
  Wallet as WalletIcon,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorMessage,
  LoadingIndicator,
} from '../../components/ui';
import { useAuth } from '../auth';
import { fetchWallet } from './walletSlice';
import {
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from '../../motion/variants';

function formatTransactionAmount(amount, isEarned) {
  if (typeof amount === 'number' && Number.isFinite(amount)) {
    const sign = isEarned ? '+' : '-';
    const unit = amount === 1 ? 'Hour' : 'Hours';
    return `${sign}${amount} ${unit}`;
  }
  return amount;
}

function formatTransactionDate(dateValue) {
  if (!dateValue || typeof dateValue !== 'string') return '';
  const trimmed = dateValue.trim();
  // Format ISO timestamps cleanly while preserving legacy human-readable strings
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    }
  }
  return trimmed;
}

export default function Wallet() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { credits, transactions, status, error } = useSelector(
    (state) => state.wallet
  );
  const navigate = useNavigate();

  const activeUserId = user?.id;

  useEffect(() => {
    if (status === 'idle' && activeUserId) {
      dispatch(fetchWallet(activeUserId));
    }
  }, [status, activeUserId, dispatch]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 sm:space-y-10">
      {/* Page Intro */}
      <motion.section
        variants={fadeUpVariants}
        initial="initial"
        animate="animate"
        className="max-w-2xl"
      >
        <Badge variant="violet" className="mb-3">
          Timebank Ledger
        </Badge>
        <h1 className="text-display text-ink-dark mb-3">Your time, your balance.</h1>
        <p className="text-body sm:text-[1.05rem] text-ink-muted leading-relaxed">
          Time Credits represent hours earned by sharing your skills and spent
          when learning from others in the HourX community.
        </p>
      </motion.section>

      {/* A. Balance Overview */}
      <motion.section
        variants={fadeUpVariants}
        initial="initial"
        animate="animate"
        aria-labelledby="wallet-balance-heading"
        className="rounded-xl bg-brand-800 text-surface p-6 sm:p-8 shadow-md"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                id="wallet-balance-heading"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-100"
              >
                <WalletIcon size={16} aria-hidden="true" />
                <span>Available Time Credits</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                <Clock size={13} aria-hidden="true" />
                <span>1 Credit = 1 Hour of Learning</span>
              </span>
            </div>

            <div className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-none pt-1">
              {credits} {credits === 1 ? 'Hour' : 'Hours'}
            </div>

            <p className="text-sm text-brand-100 max-w-md leading-relaxed pt-1">
              Teach a class to earn more credits, or use your current balance to
              book a 1-on-1 session.
            </p>
          </div>

          <div className="flex flex-col xs:flex-row md:flex-col gap-2.5 shrink-0">
            <Button
              variant="secondary"
              size="md"
              onClick={() => navigate('/teach')}
              className="bg-surface text-brand-800 border-transparent hover:bg-terracotta-100"
            >
              <PlusCircle size={16} aria-hidden="true" />
              <span>Share a Skill</span>
            </Button>

            <Button
              variant="outline"
              size="md"
              onClick={() => navigate('/discover')}
              className="border-white/35 text-white hover:bg-white/15 hover:text-white"
            >
              <Compass size={16} aria-hidden="true" />
              <span>Explore Skills</span>
            </Button>
          </div>
        </div>
      </motion.section>

      {/* B. Transaction History */}
      <section aria-labelledby="transaction-history-heading">
        <Card padding="lg">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-border-subtle">
            <div>
              <h2
                id="transaction-history-heading"
                className="text-h2 text-ink-dark flex items-center gap-2.5"
              >
                <History size={20} className="text-brand-700 shrink-0" aria-hidden="true" />
                <span>Transaction History</span>
              </h2>
              <p className="text-body-sm text-ink-muted mt-1">
                A record of credits you have earned by teaching and spent on learning.
              </p>
            </div>

            <Badge variant="brand">
              {transactions.length}{' '}
              {transactions.length === 1 ? 'Activity' : 'Activities'}
            </Badge>
          </div>

          {status === 'loading' ? (
            <LoadingIndicator label="Loading wallet activity..." centered />
          ) : status === 'failed' ? (
            <ErrorMessage
              title="Wallet unavailable"
              message={error || 'Could not load your wallet record.'}
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => activeUserId && dispatch(fetchWallet(activeUserId))}
                >
                  Retry
                </Button>
              }
            />
          ) : transactions.length > 0 ? (
            <motion.ul
              variants={staggerContainerVariants}
              initial="initial"
              animate="animate"
              className="space-y-3"
              aria-label="Credit transactions"
            >
              {transactions.map((tx) => {
                const isEarned = tx.type === 'EARNED';
                const peerLabel = tx.student
                  ? `with ${tx.student}`
                  : tx.teacher
                    ? `with ${tx.teacher}`
                    : '';

                return (
                  <motion.li
                    key={tx.id}
                    variants={staggerItemVariants}
                    className="rounded-md border border-border-subtle bg-surface-subtle hover:bg-surface hover:border-slate-300 hover:shadow-xs transition-all duration-fast px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <div
                        className={[
                          'w-10 h-10 rounded-full flex items-center justify-center shrink-0',
                          isEarned
                            ? 'bg-status-success-bg text-status-success'
                            : 'bg-rose-50 text-rose-600',
                        ].join(' ')}
                        aria-hidden="true"
                      >
                        {isEarned ? (
                          <ArrowUpRight size={18} />
                        ) : (
                          <ArrowDownLeft size={18} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-[0.95rem] font-bold text-ink-dark truncate">
                          {tx.title}
                        </h3>
                        <p className="text-xs sm:text-[0.82rem] text-ink-muted mt-0.5">
                          {formatTransactionDate(tx.date)}
                          {peerLabel ? ` · ${peerLabel}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 pl-13 sm:pl-0 shrink-0">
                      <Badge variant={isEarned ? 'success' : 'neutral'}>
                        {isEarned ? 'Earned' : 'Spent'}
                      </Badge>
                      <span
                        className={[
                          'text-sm sm:text-base font-extrabold tracking-tight tabular-nums',
                          isEarned ? 'text-status-success' : 'text-rose-600',
                        ].join(' ')}
                      >
                        {formatTransactionAmount(tx.amount, isEarned)}
                      </span>
                    </div>
                  </motion.li>
                );
              })}
            </motion.ul>
          ) : (
            <EmptyState
              icon={<History size={24} />}
              title="No credit activity yet"
              description="Your time-credit history will appear here as you teach skills and book learning sessions."
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Button variant="primary" onClick={() => navigate('/teach')}>
                    <PlusCircle size={16} aria-hidden="true" />
                    <span>Share a Skill</span>
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => navigate('/discover')}
                  >
                    <Compass size={16} aria-hidden="true" />
                    <span>Explore Skills</span>
                  </Button>
                </div>
              }
            />
          )}
        </Card>
      </section>
    </div>
  );
}
