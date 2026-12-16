import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Compass,
  LogOut,
  Mail,
  PlusCircle,
  User as UserIcon,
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
import { useAuth } from '../auth';
import { get } from '../../services/api';
import {
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from '../../motion/variants';

function getInitials(name, email) {
  const source = (name || '').trim();
  if (source) {
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return 'HX';
}

export default function Profile() {
  const { user, logout } = useAuth();
  const reduxCredits = useSelector((state) => state.wallet.credits);
  const navigate = useNavigate();

  const activeUserId = user?.id;
  const [profileUser, setProfileUser] = useState(null);
  const [mySkills, setMySkills] = useState([]);
  const [bookedSessions, setBookedSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      if (!activeUserId) {
        setLoading(false);
        setError('Your account does not have a valid user ID.');
        return;
      }

      try {
        setLoading(true);
        setError('');
        const [userData, allSkills, allUsers, userSessions] = await Promise.all([
          get(`/users/${encodeURIComponent(activeUserId)}`),
          get('/skills'),
          get('/users'),
          get(`/sessions?studentId=${encodeURIComponent(activeUserId)}`),
        ]);
        if (!isMounted) return;

        setProfileUser(userData);

        const skillsList = Array.isArray(allSkills) ? allSkills : [];
        const usersList = Array.isArray(allUsers) ? allUsers : [];
        const sessionsList = Array.isArray(userSessions) ? userSessions : [];

        setMySkills(
          skillsList.filter(
            (skill) => String(skill.teacherId) === String(activeUserId)
          )
        );

        const skillMap = new Map(skillsList.map((s) => [String(s.id), s]));
        const userMap = new Map(usersList.map((u) => [String(u.id), u]));

        const enrichedSessions = [...sessionsList].reverse().map((sess) => {
          const matchedSkill = skillMap.get(String(sess.skillId));
          const matchedTeacher = userMap.get(String(sess.teacherId));
          const matchedStudent = userMap.get(String(sess.studentId));
          return {
            ...sess,
            skillTitle: matchedSkill?.name || `Skill #${sess.skillId}`,
            teacherName:
              matchedTeacher?.name || matchedSkill?.teacher || 'Peer Teacher',
            studentName: matchedStudent?.name || userData?.name || 'Student',
          };
        });

        setBookedSessions(enrichedSessions);
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Could not load profile details.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [activeUserId]);

  const effectiveUser = profileUser || user;
  const displayName =
    effectiveUser?.name ||
    effectiveUser?.fullName ||
    effectiveUser?.email?.split('@')[0] ||
    'HourX Member';
  const email = effectiveUser?.email || '';
  const avatarUrl = effectiveUser?.avatar || effectiveUser?.photoURL || '';
  const initials = getInitials(
    effectiveUser?.name || effectiveUser?.fullName,
    email
  );

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 sm:space-y-10">
      {/* Page Intro */}
      <motion.section
        variants={fadeUpVariants}
        initial="initial"
        animate="animate"
        className="max-w-2xl"
      >
        <Badge variant="violet" className="mb-3">
          Member Profile
        </Badge>
        <h1 className="text-display text-ink-dark mb-3">Your HourX space.</h1>
        <p className="text-body sm:text-[1.05rem] text-ink-muted leading-relaxed">
          Your personal hub for the skills you share, your time-credit balance,
          and your account details.
        </p>
      </motion.section>

      {/* A. Profile Overview */}
      <motion.section
        variants={fadeUpVariants}
        initial="initial"
        animate="animate"
        aria-labelledby="profile-overview-heading"
      >
        <Card padding="lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-20 h-20 rounded-full object-cover border-2 border-brand-100 shadow-xs shrink-0"
                />
              ) : (
                <div
                  aria-label={`Avatar initials for ${displayName}`}
                  className="w-20 h-20 rounded-full bg-brand-800 text-surface flex items-center justify-center text-2xl font-extrabold tracking-tight shadow-xs shrink-0 select-none"
                >
                  {initials}
                </div>
              )}

              <div className="min-w-0 space-y-1.5">
                <h2
                  id="profile-overview-heading"
                  className="text-h2 text-ink-dark truncate"
                >
                  {displayName}
                </h2>

                {email && (
                  <p className="inline-flex items-center gap-2 text-body-sm text-ink-muted break-all">
                    <Mail size={15} className="shrink-0 text-ink-subtle" aria-hidden="true" />
                    <span>{email}</span>
                  </p>
                )}

                {effectiveUser?.bio && (
                  <p className="text-body-sm text-ink-muted max-w-xl leading-relaxed pt-1">
                    {effectiveUser.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="shrink-0 self-start sm:self-center">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                aria-label="Log out of HourX"
              >
                <LogOut size={15} aria-hidden="true" />
                <span>Log out</span>
              </Button>
            </div>
          </div>
        </Card>
      </motion.section>

      {/* B. Account Details (Read-only) + E. Wallet Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.section
          variants={fadeUpVariants}
          initial="initial"
          animate="animate"
          aria-labelledby="account-details-heading"
        >
          <Card padding="lg" className="h-full flex flex-col justify-between">
            <div>
              <h2
                id="account-details-heading"
                className="text-h3 text-ink-dark flex items-center gap-2 mb-4"
              >
                <UserIcon size={18} className="text-brand-700 shrink-0" aria-hidden="true" />
                <span>Account details</span>
              </h2>

              <dl className="space-y-4">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Name
                  </dt>
                  <dd className="text-base font-semibold text-ink-dark mt-0.5">
                    {effectiveUser?.name || effectiveUser?.fullName || 'Not provided'}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Email address
                  </dt>
                  <dd className="text-base font-semibold text-ink-dark mt-0.5 break-all">
                    {email || 'Not provided'}
                  </dd>
                </div>
              </dl>
            </div>

            <p className="text-caption text-ink-muted mt-6 pt-4 border-t border-border-subtle">
              Account details are managed from your current sign-up session and
              are read-only here.
            </p>
          </Card>
        </motion.section>

        <motion.section
          variants={fadeUpVariants}
          initial="initial"
          animate="animate"
          aria-labelledby="profile-wallet-heading"
        >
          <Card padding="lg" className="h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2
                  id="profile-wallet-heading"
                  className="text-h3 text-ink-dark flex items-center gap-2"
                >
                  <Wallet size={18} className="text-brand-700 shrink-0" aria-hidden="true" />
                  <span>Time Credit balance</span>
                </h2>
                <Badge variant="brand">1 Credit = 1 Hour</Badge>
              </div>

              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-700 mb-2">
                {reduxCredits} {reduxCredits === 1 ? 'Hour' : 'Hours'}
              </div>

              <p className="text-body-sm text-ink-muted leading-relaxed">
                Earned by sharing skills with the community and used to book
                sessions with fellow learners.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-border-subtle flex items-center justify-between gap-3">
              <Link
                to="/wallet"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-800 hover:underline"
              >
                <span>View Wallet & History</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </Card>
        </motion.section>
      </div>

      {/* C. My Skills */}
      <section aria-labelledby="my-skills-heading">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2
              id="my-skills-heading"
              className="text-h2 text-ink-dark flex items-center gap-2.5"
            >
              <BookOpen size={20} className="text-brand-700 shrink-0" aria-hidden="true" />
              <span>Skills you share</span>
              <Badge variant="brand">{mySkills.length}</Badge>
            </h2>
            <p className="text-body-sm text-ink-muted mt-1">
              Listings you have published on HourX.
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/teach')}
          >
            <PlusCircle size={15} aria-hidden="true" />
            <span>Share a Skill</span>
          </Button>
        </div>

        {loading ? (
          <LoadingIndicator label="Loading your shared skills..." centered />
        ) : error ? (
          <ErrorMessage title="Could not load profile" message={error} />
        ) : mySkills.length > 0 ? (
          <motion.div
            variants={staggerContainerVariants}
            initial="initial"
            animate="animate"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {mySkills.map((skill) => (
              <motion.div
                key={skill.id}
                variants={staggerItemVariants}
                className="h-full"
              >
                <SkillCard skill={skill} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <EmptyState
            icon={<BookOpen size={24} />}
            title="You haven't shared a skill yet"
            description="Have something you enjoy doing? Publish your first skill listing and earn +1 Time Credit."
            action={
              <Button variant="primary" onClick={() => navigate('/teach')}>
                <PlusCircle size={16} aria-hidden="true" />
                <span>Share a Skill</span>
              </Button>
            }
          />
        )}
      </section>

      {/* D. Booked Sessions */}
      <section aria-labelledby="my-sessions-heading">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2
              id="my-sessions-heading"
              className="text-h2 text-ink-dark flex items-center gap-2.5"
            >
              <Calendar size={20} className="text-brand-700 shrink-0" aria-hidden="true" />
              <span>Your booked sessions</span>
              <Badge variant="brand">{bookedSessions.length}</Badge>
            </h2>
            <p className="text-body-sm text-ink-muted mt-1">
              Learning sessions you have reserved using Time Credits.
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/discover')}
          >
            <Compass size={15} aria-hidden="true" />
            <span>Explore Skills</span>
          </Button>
        </div>

        {loading ? (
          <LoadingIndicator label="Loading your sessions..." centered />
        ) : error ? (
          <ErrorMessage title="Could not load sessions" message={error} />
        ) : bookedSessions.length > 0 ? (
          <div className="space-y-3">
            {bookedSessions.map((sess) => (
              <Card key={sess.id} padding="md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-semibold text-ink-dark truncate">
                        {sess.skillTitle}
                      </h3>
                      <Badge
                        variant={
                          sess.status === 'confirmed'
                            ? 'success'
                            : sess.status === 'cancelled'
                              ? 'neutral'
                              : 'brand'
                        }
                      >
                        {sess.status}
                      </Badge>
                    </div>
                    <p className="text-body-sm text-ink-muted">
                      Teacher: <strong className="text-ink">{sess.teacherName}</strong>
                      {' · '}
                      Student: <strong className="text-ink">{sess.studentName}</strong>
                    </p>
                    {sess.date && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                        <Clock size={13} aria-hidden="true" />
                        <span>{sess.date}</span>
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 text-sm font-bold text-brand-800 tabular-nums">
                    {sess.creditsCost}{' '}
                    {sess.creditsCost === 1 ? 'Credit' : 'Credits'}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Calendar size={24} />}
            title="No booked sessions yet"
            description="Browse skills in Discover and reserve your first 1-on-1 session using Time Credits."
            action={
              <Button variant="primary" onClick={() => navigate('/discover')}>
                <Compass size={16} aria-hidden="true" />
                <span>Explore Skills</span>
              </Button>
            }
          />
        )}
      </section>
    </div>
  );
}
