import React, { useState, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  PlusCircle,
  CheckCircle2,
  Clock,
  Calendar,
  Sparkles,
  ArrowRight,
  Wallet,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ErrorMessage,
  FormField,
  Input,
} from '../../components/ui';
import { publishSkillAndEarnCredit } from '../wallet';
import { useAuth } from '../auth';
import { fadeUpVariants } from '../../motion/variants';

const INITIAL_FORM = {
  name: '',
  category: 'Programming',
  level: 'Beginner',
  description: '',
  availability: '',
};

const CATEGORIES = ['Programming', 'Design', 'Music', 'Soft Skills', 'Business'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];

function getInitials(name) {
  const source = (name || '').trim();
  if (!source) return 'HX';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function Teach() {
  const dispatch = useDispatch();
  const { user } = useAuth();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  // Synchronous guard against rapid double-clicks before React re-renders.
  const isSubmittingRef = useRef(false);

  const publisherId = user?.id;

  const teacherName = user?.name || user?.fullName || '';
  const teacherAvatar = user?.avatar || user?.photoURL || '';
  const teacherInitials = getInitials(teacherName);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    if (errors[name] || errors.form) {
      setErrors((prev) => ({ ...prev, [name]: '', form: '' }));
    }

    if (isSubmitted) {
      setIsSubmitted(false);
    }
  }

  function validateForm() {
    const nextErrors = {};

    if (!formData.name.trim()) {
      nextErrors.name = 'Give your skill a clear, memorable title.';
    }
    if (!formData.availability.trim()) {
      nextErrors.availability =
        'Let learners know when you are typically available.';
    }
    if (!formData.description.trim()) {
      nextErrors.description =
        'A little more detail will help learners understand what you offer.';
    }

    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting || isSubmittingRef.current) return;

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors({
        ...validationErrors,
        form: 'Please take a quick look at the highlighted fields before publishing.',
      });
      return;
    }

    if (!publisherId) {
      setErrors({
        form: 'Your account does not have a valid user ID. Please sign in with a valid account.',
      });
      return;
    }

    const trimmedName = formData.name.trim();
    const trimmedAvailability = formData.availability.trim();
    const trimmedDescription = formData.description.trim();

    const newSkill = {
      name: trimmedName,
      category: formData.category,
      level: formData.level,
      teacher: teacherName,
      teacherAvatar,
      rating: 5.0,
      reviewsCount: 1,
      creditsPerHour: 1.0,
      availability: trimmedAvailability,
      description: trimmedDescription,
      learningOutcomes: [
        'Fundamental concepts & practical hands-on examples',
        'Interactive 1-on-1 Q&A session',
        'Custom student learning resources',
      ],
    };

    try {
      isSubmittingRef.current = true;
      setIsSubmitting(true);
      setErrors({});
      await dispatch(
        publishSkillAndEarnCredit({ skillData: newSkill, publisherId })
      ).unwrap();
      setFormData(INITIAL_FORM);
      setIsSubmitted(true);
    } catch (error) {
      setErrors({
        form:
          (typeof error === 'string' ? error : error?.message) ||
          'Could not publish your skill right now. Please try again.',
      });
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  const selectClassName =
    'w-full rounded-sm border-[1.5px] border-border bg-surface text-ink-dark font-sans text-[0.95rem] px-3.5 py-2.5 outline-none transition-all duration-fast focus:border-brand-700 focus:ring-2 focus:ring-brand-500/20';

  return (
    <div className="max-w-5xl mx-auto space-y-8 sm:space-y-10">
      {/* A. Welcoming Introduction */}
      <motion.section
        variants={fadeUpVariants}
        initial="initial"
        animate="animate"
        className="max-w-2xl"
      >
        <Badge variant="violet" className="mb-3">
          <Sparkles size={13} aria-hidden="true" />
          <span>Earn +1 Time Credit when you publish</span>
        </Badge>
        <h1 className="text-display text-ink-dark mb-3">Share what you know.</h1>
        <p className="text-body sm:text-[1.05rem] text-ink-muted leading-relaxed">
          Everyone has something worth teaching. Create your skill listing and
          help someone learn something new.
        </p>
      </motion.section>

      {/* Success Confirmation */}
      {isSubmitted && (
        <motion.div
          variants={fadeUpVariants}
          initial="initial"
          animate="animate"
          role="status"
          aria-live="polite"
          className="rounded-lg border border-status-success-border bg-status-success-bg text-status-success-text p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              size={22}
              className="text-status-success shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-bold text-ink-dark">
                Your skill is ready to meet its first learner!
              </p>
              <p className="text-body-sm mt-0.5">
                It is now listed in Discover, and <strong>+1.0 Time Credit</strong>{' '}
                has been added to your wallet.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              to="/discover"
              className="inline-flex items-center gap-1.5 rounded-sm bg-surface border border-status-success-border px-3 py-1.5 text-xs font-bold text-status-success-text hover:bg-emerald-100/60 transition-colors"
            >
              <span>View in Discover</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link
              to="/wallet"
              className="inline-flex items-center gap-1.5 rounded-sm bg-status-success text-white px-3 py-1.5 text-xs font-bold hover:bg-emerald-700 transition-colors"
            >
              <Wallet size={14} aria-hidden="true" />
              <span>View Wallet</span>
            </Link>
          </div>
        </motion.div>
      )}

      {/* Main Grid: Form (7 cols) + Live Preview (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* B. Skill Information Form */}
        <motion.div
          variants={fadeUpVariants}
          initial="initial"
          animate="animate"
          className="lg:col-span-7"
        >
          <Card padding="lg" className="shadow-md">
            <form onSubmit={handleSubmit} noValidate>
              {errors.form && (
                <ErrorMessage message={errors.form} className="mb-6" />
              )}

              {/* Section 1: Skill Basics */}
              <div className="mb-6 pb-6 border-b border-border-subtle">
                <h2 className="text-h3 text-ink-dark mb-1">Skill information</h2>
                <p className="text-body-sm text-ink-muted mb-5">
                  Start with a clear title and choose where your skill fits best.
                </p>

                <FormField
                  id="name"
                  label="Skill Title"
                  required
                  error={errors.name}
                  helperText="Keep it specific—for example, 'Python Scripting Basics' or 'Figma Auto-Layout'."
                >
                  <Input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    error={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    placeholder="e.g. Python Scripting Basics, Acoustic Guitar Chords"
                    required
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField id="category" label="Category" className="mb-0">
                    <select
                      id="category"
                      name="category"
                      className={selectClassName}
                      value={formData.category}
                      onChange={handleChange}
                    >
                      {CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id="level" label="Experience Level" className="mb-0">
                    <select
                      id="level"
                      name="level"
                      className={selectClassName}
                      value={formData.level}
                      onChange={handleChange}
                    >
                      {LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>
              </div>

              {/* Section 2: Session Details */}
              <div className="mb-6 pb-6 border-b border-border-subtle">
                <h2 className="text-h3 text-ink-dark mb-1">Session details</h2>
                <p className="text-body-sm text-ink-muted mb-5">
                  Help learners know when you are free and what you will cover together.
                </p>

                <FormField
                  id="availability"
                  label="Your Availability"
                  required
                  error={errors.availability}
                  helperText="Share the days and hours you are usually free for 1-on-1 sessions."
                >
                  <Input
                    type="text"
                    id="availability"
                    name="availability"
                    value={formData.availability}
                    onChange={handleChange}
                    error={Boolean(errors.availability)}
                    aria-describedby={
                      errors.availability ? 'availability-error' : undefined
                    }
                    placeholder="e.g. Mon & Wed (5:00 PM - 7:00 PM)"
                    required
                  />
                </FormField>

                <FormField
                  id="description"
                  label="Skill Description"
                  required
                  error={errors.description}
                  helperText="Mention who this session is best for and what a learner can expect."
                  className="mb-0"
                >
                  <textarea
                    id="description"
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.description) || undefined}
                    aria-describedby={
                      errors.description ? 'description-error' : undefined
                    }
                    placeholder="Explain what learners will explore in your session..."
                    required
                    className={[
                      'w-full rounded-sm border-[1.5px] bg-surface text-ink-dark font-sans text-[0.95rem]',
                      'px-3.5 py-2.5 min-h-[112px] resize-y leading-relaxed outline-none transition-all duration-fast placeholder:text-ink-subtle',
                      errors.description
                        ? 'border-status-danger bg-red-50/30 focus:border-status-danger focus:ring-2 focus:ring-red-500/15'
                        : 'border-border focus:border-brand-700 focus:ring-2 focus:ring-brand-500/20',
                    ].join(' ')}
                  />
                </FormField>
              </div>

              {/* Section 3: Credit Info & Submit */}
              <div className="space-y-4">
                <div className="rounded-md bg-brand-50/70 border border-brand-100 p-3.5 flex items-start gap-3">
                  <Clock
                    size={18}
                    className="text-brand-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-body-sm text-ink leading-snug">
                    Publishing lists your skill at{' '}
                    <strong className="text-brand-800">1.0 Credit / hr</strong>{' '}
                    and awards{' '}
                    <strong className="text-brand-800">+1.0 Time Credit</strong>{' '}
                    to your wallet right away.
                  </p>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth={true}
                  loading={isSubmitting}
                >
                  <PlusCircle size={18} aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? 'Publishing...'
                      : 'Publish Skill & Earn +1 Credit'}
                  </span>
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>

        {/* D. Lightweight Live Listing Preview */}
        <motion.aside
          variants={fadeUpVariants}
          initial="initial"
          animate="animate"
          aria-label="Live skill listing preview"
          className="lg:col-span-5 lg:sticky lg:top-24 space-y-3"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Listing preview
          </p>

          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="brand" className="uppercase tracking-wider text-[0.7rem]">
                {formData.category}
              </Badge>
              <span className="text-caption font-semibold text-ink-muted">
                {formData.level}
              </span>
            </div>

            <h3 className="text-h3 text-ink-dark leading-snug">
              {formData.name.trim() || 'Your skill title'}
            </h3>

            <p className="text-body-sm text-ink-muted leading-relaxed line-clamp-3">
              {formData.description.trim() ||
                'Your description will appear here as you write.'}
            </p>

            {formData.availability.trim() && (
              <div className="inline-flex items-center gap-2 rounded-sm bg-surface-subtle border border-border-subtle px-3 py-1.5 text-xs font-semibold text-ink-muted">
                <Calendar size={13} className="text-brand-700 shrink-0" aria-hidden="true" />
                <span>{formData.availability.trim()}</span>
              </div>
            )}

            <div className="pt-4 border-t border-border-subtle flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {teacherAvatar ? (
                  <img
                    src={teacherAvatar}
                    alt={teacherName || 'Skill teacher'}
                    className="w-8 h-8 rounded-full object-cover border border-border shrink-0"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="w-8 h-8 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-xs shrink-0"
                  >
                    {teacherInitials}
                  </div>
                )}
                <span className="text-body-sm font-semibold text-ink-muted truncate">
                  {teacherName || 'Authenticated member'}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 shrink-0">
                <Clock size={15} aria-hidden="true" />
                <span>1 Credit / hr</span>
              </span>
            </div>
          </Card>
        </motion.aside>
      </div>
    </div>
  );
}
