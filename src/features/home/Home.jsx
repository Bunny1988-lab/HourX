import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Compass,
  PlusCircle,
  Wallet,
} from 'lucide-react';
import { SkillCard } from '../discovery';
import SessionCard from './SessionCard';
import {
  BotanicalAccent,
  EarnCreditsIllustration,
  LearnNewIllustration,
  ShareSkillIllustration,
} from '../../components/illustrations/EditorialArt';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorMessage,
  LoadingIndicator,
} from '../../components/ui';
import { useAuth } from '../auth';
import { get } from '../../services/api';
import { upcomingSessions } from '../../data/sessions';
import heroPhoto from '../../assets/hero-collaboration.jpg';
import {
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from '../../motion/variants';

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Share a skill.',
    description:
      'Offer an hour on something you enjoy—whether it is Python scripting, Figma wireframes, or acoustic guitar.',
    Illustration: ShareSkillIllustration,
  },
  {
    number: '02',
    title: 'Earn time credits.',
    description:
      'Every hour you spend teaching adds Time Credits to your balance, recorded transparently in your wallet.',
    Illustration: EarnCreditsIllustration,
  },
  {
    number: '03',
    title: 'Learn something new.',
    description:
      'Use your credits to book 1-on-1 sessions with peers across the community and pick up a new craft.',
    Illustration: LearnNewIllustration,
  },
];

export default function Home() {
  const credits = useSelector((state) => state.wallet.credits);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadSkills() {
      try {
        setLoading(true);
        setError('');
        const data = await get('/skills');
        if (isMounted) {
          setSkills(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Could not load recommended skills.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadSkills();
    return () => {
      isMounted = false;
    };
  }, []);

  const firstName = user?.name ? user.name.trim().split(' ')[0] : '';
  // Show the 3 most recently added skills first so newly published skills appear here.
  const recommendedSkills = [...skills].reverse().slice(0, 3);

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* Section 2 — Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-2 sm:pt-4">
        <motion.div
          variants={fadeUpVariants}
          initial="initial"
          animate="animate"
          className="lg:col-span-6 space-y-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="terracotta">Student timebanking</Badge>
            {firstName && (
              <span className="text-body-sm font-medium text-ink-muted">
                Welcome back, {firstName}
              </span>
            )}
          </div>

          <h1 className="font-display text-display text-ink-dark">
            Your skills are worth sharing.
          </h1>

          <p className="text-base sm:text-[1.1rem] text-ink-muted max-w-xl leading-relaxed">
            A community where people learn from each other, one hour at a time.
          </p>

          <div className="flex flex-col xs:flex-row flex-wrap gap-3.5 pt-1">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/discover')}
              className="w-full xs:w-auto"
            >
              <Compass size={18} aria-hidden="true" />
              <span>Explore Skills</span>
            </Button>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/teach')}
              className="w-full xs:w-auto"
            >
              <PlusCircle size={18} aria-hidden="true" />
              <span>Share a Skill</span>
            </Button>
          </div>

          {/* Understated Redux Wallet Link */}
          <div className="pt-2">
            <Link
              to="/wallet"
              className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface px-4 py-2 text-sm text-ink hover:border-brand-700 hover:bg-brand-100/60 transition-colors duration-fast"
            >
              <Wallet size={15} className="text-brand-700 shrink-0" aria-hidden="true" />
              <span>
                Your balance:{' '}
                <strong className="text-brand-800 tabular-nums">
                  {credits} {credits === 1 ? 'Hour' : 'Hours'}
                </strong>
              </span>
              <ArrowRight size={14} className="text-ink-muted" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>

        {/* Editorial Photography + Organic Illustration Accent */}
        <motion.div
          variants={fadeUpVariants}
          initial="initial"
          animate="animate"
          className="lg:col-span-6 relative"
        >
          <div className="relative rounded-2xl overflow-hidden border border-border bg-terracotta-100 shadow-lg aspect-[4/3]">
            <img
              src={heroPhoto}
              alt="Students smiling and collaborating together at a sunlit wooden table"
              className="w-full h-full object-cover"
            />
          </div>

          <BotanicalAccent className="hidden sm:block w-32 h-32 lg:w-36 lg:h-36 absolute -bottom-7 -left-7 pointer-events-none select-none drop-shadow-sm" />
        </motion.div>
      </section>

      {/* Section 3 — How HourX works */}
      <section aria-labelledby="how-it-works-heading" className="space-y-8">
        <div className="max-w-2xl">
          <p className="text-caption font-semibold text-terracotta-600 mb-2">
            How HourX works
          </p>
          <h2 id="how-it-works-heading" className="font-display text-h1 text-ink-dark">
            Three simple steps to trade time for knowledge
          </h2>
        </div>

        <motion.div
          variants={staggerContainerVariants}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6"
        >
          {HOW_IT_WORKS_STEPS.map(({ number, title, description, Illustration }) => (
            <motion.div key={number} variants={staggerItemVariants} className="h-full">
              <Card padding="lg" className="h-full flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-4">
                  <Illustration className="w-14 h-14 shrink-0" />
                  <span className="font-display text-2xl font-semibold text-brand-300 tabular-nums">
                    {number}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-h3 text-ink-dark">{title}</h3>
                  <p className="text-body-sm sm:text-[0.95rem] text-ink-muted leading-relaxed">
                    {description}
                  </p>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Section 4 — Recommended skills */}
      <section aria-labelledby="recommended-skills-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-caption font-semibold text-terracotta-600 mb-1.5">
              From the directory
            </p>
            <h2 id="recommended-skills-heading" className="font-display text-h1 text-ink-dark">
              Recommended skills
            </h2>
          </div>

          <Link
            to="/discover"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline self-start sm:self-auto"
          >
            <span>Explore all skills</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <LoadingIndicator label="Loading recommended skills..." centered />
        ) : error ? (
          <ErrorMessage
            title="Could not load skills"
            message={error}
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/discover')}
              >
                Go to Discover
              </Button>
            }
          />
        ) : recommendedSkills.length > 0 ? (
          <motion.div
            variants={staggerContainerVariants}
            initial="initial"
            animate="animate"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          >
            {recommendedSkills.map((skill) => (
              <motion.div key={skill.id} variants={staggerItemVariants} className="h-full">
                <SkillCard skill={skill} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <EmptyState
            title="No skills listed yet"
            description="Be the first to share something you know with the HourX community."
            action={
              <Button variant="primary" onClick={() => navigate('/teach')}>
                <PlusCircle size={16} aria-hidden="true" />
                <span>Share a Skill</span>
              </Button>
            }
          />
        )}
      </section>

      {/* Section 5 — Upcoming sessions */}
      <section aria-labelledby="upcoming-sessions-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-caption font-semibold text-terracotta-600 mb-1.5">
              Community schedule
            </p>
            <h2 id="upcoming-sessions-heading" className="font-display text-h1 text-ink-dark">
              Upcoming sessions
            </h2>
            <p className="text-body-sm text-ink-muted mt-1">
              Sample peer sessions currently listed on the community schedule.
            </p>
          </div>
        </div>

        {upcomingSessions.length > 0 ? (
          <motion.div
            variants={staggerContainerVariants}
            initial="initial"
            animate="animate"
            className="flex flex-col gap-3.5"
          >
            {upcomingSessions.map((session) => (
              <motion.div key={session.id} variants={staggerItemVariants}>
                <SessionCard session={session} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <EmptyState
            icon={<Calendar size={24} />}
            title="No upcoming sessions scheduled"
            description="Nothing on your calendar yet. Browse available skills to book your next hour of learning."
            action={
              <Button variant="primary" onClick={() => navigate('/discover')}>
                <Compass size={16} aria-hidden="true" />
                <span>Explore Skills</span>
              </Button>
            }
          />
        )}
      </section>

      {/* Section 6 — Community story */}
      <section
        aria-labelledby="community-story-heading"
        className="rounded-2xl border border-border bg-surface-subtle p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
      >
        <div className="lg:col-span-7 space-y-4">
          <Badge variant="sage">Mutual exchange</Badge>
          <h2 id="community-story-heading" className="font-display text-h1 text-ink-dark">
            A little time can teach a lot.
          </h2>
          <p className="text-body sm:text-[1.05rem] text-ink-muted leading-relaxed">
            Everyone has something to teach, and everyone has something to learn.
            HourX is built around a simple promise: an hour of your time holds
            the same value whether you are walking someone through Python loops,
            reviewing a design layout, or teaching basic guitar chords.
          </p>
          <p className="text-body-sm sm:text-base text-ink-muted leading-relaxed">
            When knowledge moves freely between peers, learning feels less like a
            transaction and more like a conversation.
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-xl bg-surface border border-border p-6 sm:p-8 text-center">
          <BotanicalAccent className="w-36 h-36 mb-4" />
          <p className="font-display text-xl font-semibold text-ink-dark mb-1">
            1 Hour Taught = 1 Hour Learned
          </p>
          <p className="text-body-sm text-ink-muted max-w-xs">
            Time credits keep every exchange fair, approachable, and open to all.
          </p>
        </div>
      </section>

      {/* Section 7 — Final CTA */}
      <section
        aria-labelledby="final-cta-heading"
        className="rounded-2xl bg-brand-800 text-surface px-6 py-10 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
      >
        <div className="max-w-xl space-y-3">
          <h2 id="final-cta-heading" className="font-display text-h1 text-surface">
            Ready for your next hour?
          </h2>
          <p className="text-body text-brand-100 leading-relaxed">
            Discover something new from a fellow student, or publish a skill you
            enjoy sharing to earn your next Time Credit.
          </p>
        </div>

        <div className="flex flex-col xs:flex-row flex-wrap gap-3 shrink-0">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/discover')}
            className="bg-surface text-brand-800 border-transparent hover:bg-terracotta-100"
          >
            <Compass size={18} aria-hidden="true" />
            <span>Explore Skills</span>
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate('/teach')}
            className="border-white/40 text-surface hover:bg-white/15 hover:border-white"
          >
            <PlusCircle size={18} aria-hidden="true" />
            <span>Share a Skill</span>
          </Button>
        </div>
      </section>

      {/* Section 8 — Footer */}
      <footer className="border-t border-border pt-8 pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-brand-800"
          >
            <span className="w-7 h-7 rounded-xs bg-brand-800 text-surface flex items-center justify-center">
              <Clock size={14} aria-hidden="true" />
            </span>
            <span>HourX</span>
          </Link>
          <p className="text-body-sm text-ink-muted">
            Everyone has something to teach, and everyone has something to learn.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ink-muted"
        >
          <Link to="/" className="hover:text-brand-700 transition-colors">
            Home
          </Link>
          <Link to="/discover" className="hover:text-brand-700 transition-colors">
            Discover
          </Link>
          <Link to="/teach" className="hover:text-brand-700 transition-colors">
            Teach
          </Link>
          <Link to="/wallet" className="hover:text-brand-700 transition-colors">
            Wallet
          </Link>
          <Link to="/profile" className="hover:text-brand-700 transition-colors">
            Profile
          </Link>
        </nav>
      </footer>
    </div>
  );
}
