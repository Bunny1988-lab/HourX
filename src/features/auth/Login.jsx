import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Clock, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Button, Card, ErrorMessage, FormField, Input } from '../../components/ui';
import { useAuth } from './AuthContext';
import { fadeUpVariants } from '../../motion/variants';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  function validateForm() {
    const validationErrors = {};

    if (!email.trim()) {
      validationErrors.email = 'Please enter your email address.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      validationErrors.email =
        'Please enter a valid email address (e.g. name@college.edu).';
    }

    if (!password) {
      validationErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      validationErrors.password = 'Password must be at least 6 characters.';
    }

    return validationErrors;
  }

  function handleEmailChange(event) {
    setEmail(event.target.value);
    if (errors.email || errors.general) {
      setErrors((prev) => ({ ...prev, email: '', general: '' }));
    }
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value);
    if (errors.password || errors.general) {
      setErrors((prev) => ({ ...prev, password: '', general: '' }));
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
    const result = await login(email.trim(), password);
    setIsSubmitting(false);

    if (result.success) {
      setErrors({});
      navigate('/');
      return;
    }

    setErrors({
      general:
        result.message || "That email and password don't match. Try again.",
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
            Skill exchange, measured in time
          </p>
          <h1 className="text-display text-ink-dark max-w-md">
            Give an hour. Gain a skill.
          </h1>
          <p className="text-body sm:text-[1.05rem] text-ink-muted max-w-md leading-relaxed">
            Teach what you know, learn from your peers, and use Time Credits to
            make every hour count.
          </p>
        </div>
      </motion.section>

      {/* Sign In Card */}
      <motion.section
        variants={fadeUpVariants}
        initial="initial"
        animate="animate"
        aria-labelledby="login-heading"
        className="lg:col-span-6 w-full max-w-md mx-auto lg:max-w-none"
      >
        <Card padding="lg" className="shadow-lg">
          <div className="mb-6">
            <h2 id="login-heading" className="text-h2 text-ink-dark mb-1.5">
              Welcome back to HourX.
            </h2>
            <p className="text-body-sm text-ink-muted">
              Sign in to return to your community of learners and teachers.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {errors.general && (
              <ErrorMessage message={errors.general} className="mb-5" />
            )}

            <FormField id="email" label="Email" error={errors.email}>
              <Input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={handleEmailChange}
                error={Boolean(errors.email)}
                placeholder="e.g. aarav@college.edu"
                aria-describedby={errors.email ? 'email-error' : undefined}
                autoComplete="email"
                leftIcon={<Mail size={16} />}
              />
            </FormField>

            <FormField id="password" label="Password" error={errors.password}>
              <Input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={password}
                onChange={handlePasswordChange}
                error={Boolean(errors.password)}
                placeholder="Enter your password"
                aria-describedby={errors.password ? 'password-error' : undefined}
                autoComplete="current-password"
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

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth={true}
              loading={isSubmitting}
              className="mt-2"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          <p className="text-center text-body-sm text-ink-muted mt-6">
            New to HourX?{' '}
            <Link
              to="/signup"
              className="font-bold text-brand-700 hover:text-brand-800 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </Card>
      </motion.section>
    </div>
  );
}
