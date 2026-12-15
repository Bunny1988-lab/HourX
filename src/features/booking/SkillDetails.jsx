import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Sparkles,
  User,
  Wallet,
} from 'lucide-react';
import { SkillCard } from '../discovery';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorMessage,
  LoadingIndicator,
} from '../../components/ui';
import { get } from '../../services/api';
import { useAuth } from '../auth';
import { bookSkillSession, fetchWallet } from '../wallet';
import {
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from '../../motion/variants';

function getInitials(name) {
  const source = (name || '').trim();
  if (!source) return 'HX';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function SkillDetails() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const userCredits = useSelector((state) => state.wallet.credits);
  const navigate = useNavigate();
  const { id } = useParams();

  const activeUserId = user?.id;

  const [skill, setSkill] = useState(null);
  const [relatedSkills, setRelatedSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [isBooked, setIsBooked] = useState(false);
  const [bookingError, setBookingError] = useState('');
  // Synchronous guard against rapid double-clicks before React re-renders.
  const isBookingRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function loadSkillDetails() {
      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setNotFound(false);
        setError('');
        setIsBooked(false);
        setBookingError('');
        isBookingRef.current = false;

        const fetchedSkill = await get(`/skills/${encodeURIComponent(id)}`);
        if (!isMounted) return;

        setSkill(fetchedSkill);

        if (fetchedSkill?.category) {
          const sameCategory = await get(
            `/skills?category=${encodeURIComponent(fetchedSkill.category)}`
          );
          if (isMounted && Array.isArray(sameCategory)) {
            setRelatedSkills(
              sameCategory
                .filter((item) => String(item.id) !== String(fetchedSkill.id))
                .slice(0, 3)
            );
          }
        }
      } catch (err) {
        if (!isMounted) return;
        if (err.status === 404) {
          setNotFound(true);
        } else {
          setError(err.message || 'Could not load skill details.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadSkillDetails();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto py-14">
        <LoadingIndicator label="Loading skill details..." centered />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto py-10 sm:py-14 space-y-4">
        <ErrorMessage
          title="Could not load skill"
          message={error}
          action={
            <Button variant="primary" onClick={() => navigate('/discover')}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Discover</span>
            </Button>
          }
        />
      </div>
    );
  }

  if (notFound || !skill) {
    return (
      <div className="max-w-2xl mx-auto py-10 sm:py-14">
        <EmptyState
          icon={<Compass size={26} />}
          title="We couldn't find that skill"
          description="This skill may have been removed, or the link might be outdated. Head back to Discover to explore what else is shared."
          action={
            <Button variant="primary" onClick={() => navigate('/discover')}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Discover</span>
            </Button>
          }
        />
      </div>
    );
  }

  const isOwnSkill = Boolean(
    skill.teacherId && String(skill.teacherId) === String(activeUserId)
  );
  const hasValidCost =
    typeof skill.creditsPerHour === 'number' &&
    Number.isFinite(skill.creditsPerHour) &&
    skill.creditsPerHour > 0;
  const hasEnoughCredits = hasValidCost && userCredits >= skill.creditsPerHour;

  const bookingRestrictionMessage = isOwnSkill
    ? 'You cannot book your own skill listing.'
    : !hasValidCost
      ? 'This skill does not have a valid credit cost right now.'
      : !hasEnoughCredits && !isBooked
        ? `You need ${skill.creditsPerHour} Time ${
            skill.creditsPerHour === 1 ? 'Credit' : 'Credits'
          } to book this session, and your current balance is ${userCredits} ${
            userCredits === 1 ? 'Hour' : 'Hours'
          }.`
        : '';

  async function handleBookSession() {
    if (isBooked || isBooking || isBookingRef.current) return;
    if (!activeUserId) {
      setBookingError('Your account does not have a valid user ID.');
      return;
    }
    if (isOwnSkill || !hasValidCost || !hasEnoughCredits) {
      setBookingError(bookingRestrictionMessage);
      return;
    }

    isBookingRef.current = true;
    setIsBooking(true);
    setBookingError('');

    try {
      await dispatch(
        bookSkillSession({ skill, studentId: activeUserId })
      ).unwrap();
      await dispatch(fetchWallet(activeUserId));
      setIsBooked(true);
    } catch (err) {
      setBookingError(
        typeof err === 'string'
          ? err
          : err?.message || 'Could not complete your booking.'
      );
    } finally {
      isBookingRef.current = false;
      setIsBooking(false);
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto space-y-8 sm:space-y-10">
      {/* A. Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-sm text-ink-muted"
      >
        <Link
          to="/"
          className="font-medium hover:text-brand-700 transition-colors duration-fast rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
        >
          Home
        </Link>
        <span className="text-ink-subtle" aria-hidden="true">
          /
        </span>
        <Link
          to="/discover"
          className="font-medium hover:text-brand-700 transition-colors duration-fast rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
        >
          Discover
        </Link>
        <span className="text-ink-subtle" aria-hidden="true">
          /
        </span>
        <span
          aria-current="page"
          className="font-semibold text-ink-dark truncate max-w-[260px] sm:max-w-md"
        >
          {skill.name}
        </span>
      </nav>

      {/* F. Booking Confirmation Banner */}
      {isBooked && (
        <motion.div
          variants={fadeUpVariants}
          initial="initial"
          animate="animate"
          role="status"
          aria-live="polite"
          className="rounded-lg border border-status-success-border bg-status-success-bg text-status-success-text p-4 sm:p-5 flex items-start gap-3.5 shadow-xs"
        >
          <CheckCircle2
            size={22}
            className="text-status-success shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-bold text-ink-dark">
              You're all set! Your session is booked.
            </p>
            <p className="text-body-sm leading-relaxed">
              You reserved <strong>{skill.name}</strong> with {skill.teacher}.
              View it in your{' '}
              <Link to="/profile" className="font-semibold underline">
                Profile sessions
              </Link>{' '}
              or check your updated balance in your{' '}
              <Link to="/wallet" className="font-semibold underline">
                Wallet
              </Link>
              .
            </p>
          </div>
        </motion.div>
      )}

      {/* B & C. Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Left Column: Introduction, Learning Info, Teacher Info */}
        <motion.div
          variants={staggerContainerVariants}
          initial="initial"
          animate="animate"
          className="lg:col-span-8 space-y-6"
        >
          {/* B. Skill Introduction */}
          <motion.section variants={staggerItemVariants}>
            <Card padding="lg" className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {skill.category && <Badge variant="brand">{skill.category}</Badge>}
                {skill.level && <Badge variant="neutral">{skill.level}</Badge>}
              </div>

              <h1 className="font-display text-h1 sm:text-[2.6rem] text-ink-dark leading-[1.15]">
                {skill.name}
              </h1>

              {skill.description && (
                <p className="text-base sm:text-[1.05rem] text-ink-muted leading-relaxed">
                  {skill.description}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-border-subtle text-sm">
                <div className="flex items-center gap-3">
                  {skill.teacherAvatar ? (
                    <img
                      src={skill.teacherAvatar}
                      alt={skill.teacher}
                      className="w-10 h-10 rounded-full object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-10 h-10 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-xs shrink-0"
                    >
                      {getInitials(skill.teacher)}
                    </div>
                  )}
                  <div>
                    <span className="text-xs text-ink-muted block">Taught by</span>
                    <span className="font-semibold text-ink-dark">
                      {skill.teacher}
                    </span>
                  </div>
                </div>

                {skill.creditsPerHour !== undefined && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 text-brand-800 px-3.5 py-1.5 font-semibold tabular-nums">
                    <Clock size={15} aria-hidden="true" />
                    <span>
                      {skill.creditsPerHour}{' '}
                      {skill.creditsPerHour === 1 ? 'Credit' : 'Credits'} / hour
                    </span>
                  </div>
                )}
              </div>
            </Card>
          </motion.section>

          {/* Learning Details */}
          <motion.section variants={staggerItemVariants}>
            <Card padding="lg" className="space-y-6">
              <div>
                <h2 className="font-display text-h3 text-ink-dark flex items-center gap-2.5 mb-3">
                  <BookOpen
                    size={19}
                    className="text-brand-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span>What you will learn</span>
                </h2>
                <p className="text-body text-ink leading-relaxed">
                  {skill.description}
                </p>
              </div>

              {Array.isArray(skill.learningOutcomes) &&
                skill.learningOutcomes.length > 0 && (
                  <div className="pt-5 border-t border-border-subtle">
                    <h3 className="font-display text-lg font-semibold text-ink-dark flex items-center gap-2 mb-3.5">
                      <Sparkles
                        size={17}
                        className="text-terracotta-500 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Session focus areas</span>
                    </h3>
                    <ul className="space-y-2.5">
                      {skill.learningOutcomes.map((outcome, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2.5 text-body-sm sm:text-base text-ink leading-relaxed"
                        >
                          <CheckCircle2
                            size={17}
                            className="text-brand-700 shrink-0 mt-1"
                            aria-hidden="true"
                          />
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              {skill.availability && (
                <div className="pt-5 border-t border-border-subtle">
                  <h3 className="font-display text-lg font-semibold text-ink-dark flex items-center gap-2 mb-3">
                    <Calendar
                      size={17}
                      className="text-brand-700 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Typical availability</span>
                  </h3>
                  <div className="inline-flex items-center gap-2.5 rounded-sm bg-sage-100 border border-sage-200 text-ink-dark px-4 py-2.5 text-sm font-semibold">
                    <Clock
                      size={15}
                      className="text-sage-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{skill.availability}</span>
                  </div>
                </div>
              )}
            </Card>
          </motion.section>

          {/* D. Teacher Information */}
          <motion.section variants={staggerItemVariants}>
            <Card padding="lg">
              <h2 className="font-display text-h3 text-ink-dark flex items-center gap-2.5 mb-4">
                <User
                  size={19}
                  className="text-brand-700 shrink-0"
                  aria-hidden="true"
                />
                <span>Meet your peer teacher</span>
              </h2>

              <div className="flex items-center gap-4">
                {skill.teacherAvatar ? (
                  <img
                    src={skill.teacherAvatar}
                    alt={skill.teacher}
                    className="w-14 h-14 rounded-full object-cover border border-border shrink-0"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="w-14 h-14 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-lg shrink-0"
                  >
                    {getInitials(skill.teacher)}
                  </div>
                )}

                <div className="min-w-0 space-y-1">
                  <h3 className="font-display text-lg font-semibold text-ink-dark">
                    {skill.teacher}
                  </h3>
                  <p className="text-body-sm text-ink-muted">
                    Sharing in {skill.category}
                  </p>
                  {skill.teacherBio && (
                    <p className="text-body-sm text-ink leading-relaxed pt-1">
                      {skill.teacherBio}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          </motion.section>
        </motion.div>

        {/* E. Booking Card */}
        <motion.aside
          variants={fadeUpVariants}
          initial="initial"
          animate="animate"
          aria-label="Book a learning session"
          className="lg:col-span-4 lg:sticky lg:top-24"
        >
          <Card padding="lg" className="space-y-5 shadow-md">
            <div className="space-y-1">
              <h2 className="font-display text-h3 text-ink-dark">
                Book a learning session
              </h2>
              <p className="text-body-sm text-ink-muted">
                Learn from a peer and exchange time credits.
              </p>
            </div>

            <div className="rounded-md bg-surface-subtle border border-border p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-ink-muted">
                  Session cost
                </span>
                <span className="font-display text-xl font-semibold text-brand-800 tabular-nums">
                  {skill.creditsPerHour}{' '}
                  {skill.creditsPerHour === 1 ? 'Credit' : 'Credits'} / hr
                </span>
              </div>

              <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted">
                  <Wallet
                    size={15}
                    className="text-brand-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Your balance</span>
                </span>
                <span className="text-sm font-bold text-ink-dark tabular-nums">
                  {userCredits} {userCredits === 1 ? 'Hour' : 'Hours'}
                </span>
              </div>
            </div>

            {(bookingError || bookingRestrictionMessage) && (
              <ErrorMessage
                message={bookingError || bookingRestrictionMessage}
                action={
                  !hasEnoughCredits && !isOwnSkill ? (
                    <Link
                      to="/wallet"
                      className="text-xs font-bold text-brand-800 hover:underline"
                    >
                      View your Wallet →
                    </Link>
                  ) : null
                }
              />
            )}

            <Button
              variant="primary"
              size="lg"
              fullWidth={true}
              onClick={handleBookSession}
              loading={isBooking}
              disabled={
                isBooked || isOwnSkill || !hasValidCost || !hasEnoughCredits
              }
            >
              {isBooked ? (
                <>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>Session Booked</span>
                </>
              ) : (
                <span>{isBooking ? 'Booking...' : 'Book this session'}</span>
              )}
            </Button>

            {isBooked && (
              <p className="text-caption text-status-success-text text-center font-medium">
                Confirmed! Your balance has been updated.
              </p>
            )}
          </Card>
        </motion.aside>
      </div>

      {/* Related Skills */}
      {relatedSkills.length > 0 && (
        <section
          aria-labelledby="related-skills-heading"
          className="pt-8 border-t border-border space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="related-skills-heading"
              className="font-display text-h2 text-ink-dark"
            >
              More in {skill.category}
            </h2>
            <Link
              to="/discover"
              className="text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline"
            >
              Browse all skills →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {relatedSkills.map((related) => (
              <SkillCard key={related.id} skill={related} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
