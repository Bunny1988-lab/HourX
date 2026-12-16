import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Clock, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { Button, Card, ErrorMessage, FormField, Input } from '../../components/ui';
import { useAuth } from './AuthContext';
import { fadeUpVariants } from '../../motion/variants';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const { signup } = useAuth();

  function validateForm() {
    const validationErrors = {};

    if (!name.trim()) {
      validationErrors.name = 'Please enter your full name.';
    } else if (name.trim().length < 2) {
      validationErrors.name = 'Name must be at least 2 characters long.';
    }

    if (!email.trim()) {
      validationErrors.email = 'Please enter your email address.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      validationErrors.email =
        'Please enter a valid email address (e.g. name@college.edu).';
    }

    if (!password) {
      validationErrors.password = 'Please create a password.';
    } else if (password.length < 6) {
      validationErrors.password =
        'Password must be at least 6 characters long.';
    }

    if (!confirmPassword) {
      validationErrors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      validationErrors.confirmPassword = 'Those passwords do not match.';
    }

    return validationErrors;
  }

  function handleNameChange(event) {
    setName(event.target.value);
    if (errors.name || errors.general) {
      setErrors((prev) => ({ ...prev, name: '', general: '' }));
    }
  }

  function handleEmailChange(event) {
    setEmail(event.target.value);
    if (errors.email || errors.general) {
      setErrors((prev) => ({ ...prev, email: '', general: '' }));
    }
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value);
    if (errors.password || errors.confirmPassword || errors.general) {
      setErrors((prev) => ({
        ...prev,
        password: '',
        confirmPassword: '',
        general: '',
      }));
    }
  }

  function handleConfirmPasswordChange(event) {
    setConfirmPassword(event.target.value);
    if (errors.confirmPassword || errors.general) {
      setErrors((prev) => ({ ...prev, confirmPassword: '', general: '' }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const result = await signup({
      name: name.trim(),
      email: email.trim(),
      password,
    });
    setIsSubmitting(false);

    if (result.success) {
      setErrors({});
      navigate('/login');
      return;
    }

    if (result.field === 'email') {
      setErrors({ email: result.message });
      return;
    }

    setErrors({
      general:
        result.message || "We couldn't save your account details. Try again.",
    });
  }

  return (
    <div className="min-h-[calc(100vh-84px)] max-w-5xl mx-auto py-6 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      {/* Editorial Brand Intro */}
      <motion.section
        variants={fadeUpVariants}
        initial="initial"
        animate="animate"
        className="lg:col-span-6 space-y-6 sm:space-y-10"
      >
        <div className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-brand-700 select-none">
          <span className="w-10 h-10 rounded-sm bg-brand-800 text-surface flex items-center justify-center shadow-sm">
            <Clock size={21} aria-hidden="true" />
          </span>
          <span>HourX</span>
        </div>

        <div className="space-y-4">
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand-700">
            Make time work both ways
          </p>
          <h1 className="text-display text-ink-dark max-w-md">
            Start sharing what you know.
          </h1>
          <p className="text-body sm:text-[1.05rem] text-ink-muted max-w-md leading-relaxed">
            Teach skills you enjoy, discover new ones from peers, and exchange
            time credits across your community.
          </p>
        </div>
      </motion.section>

      {/* Create Account Card */}
      <motion.section
        variants={fadeUpVariants}
        initial="initial"
        animate="animate"
        aria-labelledby="signup-heading"
        className="lg:col-span-6 w-full max-w-md mx-auto lg:max-w-none"
      >
        <Card padding="lg" className="shadow-lg">
          <div className="mb-6">
            <h2 id="signup-heading" className="text-h2 text-ink-dark mb-1.5">
              Create your account
            </h2>
            <p className="text-body-sm text-ink-muted">
              Join HourX to start learning and sharing with your peers.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {errors.general && (
              <ErrorMessage message={errors.general} className="mb-5" />
            )}

            <FormField id="name" label="Full Name" error={errors.name}>
              <Input
                type="text"
                id="name"
                name="name"
                value={name}
                onChange={handleNameChange}
                error={Boolean(errors.name)}
                placeholder="e.g. Aarav Sharma"
                aria-describedby={errors.name ? 'name-error' : undefined}
                autoComplete="name"
                leftIcon={<User size={16} />}
              />
            </FormField>

            <FormField id="signup-email" label="Email" error={errors.email}>
              <Input
                type="email"
                id="signup-email"
                name="email"
                value={email}
                onChange={handleEmailChange}
                error={Boolean(errors.email)}
                placeholder="e.g. aarav@college.edu"
                aria-describedby={
                  errors.email ? 'signup-email-error' : undefined
                }
                autoComplete="email"
                leftIcon={<Mail size={16} />}
              />
            </FormField>

            <FormField
              id="signup-password"
              label="Password"
              error={errors.password}
              helperText="At least 6 characters."
            >
              <Input
                type={showPassword ? 'text' : 'password'}
                id="signup-password"
                name="password"
                value={password}
                onChange={handlePasswordChange}
                error={Boolean(errors.password)}
                placeholder="Create a password"
                aria-describedby={
                  errors.password ? 'signup-password-error' : undefined
                }
                autoComplete="new-password"
                leftIcon={<Lock size={16} />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="p-1.5 rounded-xs text-ink-muted hover:text-ink-dark hover:bg-surface-muted transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                }
              />
            </FormField>

            <FormField
              id="confirm-password"
              label="Confirm Password"
              error={errors.confirmPassword}
            >
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirm-password"
                name="confirmPassword"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                error={Boolean(errors.confirmPassword)}
                placeholder="Re-enter your password"
                aria-describedby={
                  errors.confirmPassword ? 'confirm-password-error' : undefined
                }
                autoComplete="new-password"
                leftIcon={<Lock size={16} />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    aria-pressed={showConfirmPassword}
                    className="p-1.5 rounded-xs text-ink-muted hover:text-ink-dark hover:bg-surface-muted transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                }
              />
            </FormField>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth={true}
              loading={isSubmitting}
              className="mt-2"
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-body-sm text-ink-muted mt-6">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-brand-700 hover:text-brand-800 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </Card>
      </motion.section>
    </div>
  );
}
