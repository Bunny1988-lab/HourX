import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Clock,
  Compass,
  PlusCircle,
  Wallet,
  User,
  BookOpen,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import CreditBalance from './CreditBalance';
import Button from './Button';
import { useAuth } from '../features/auth';
import { drawerVariants, navIndicatorTransition } from '../motion/variants';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: BookOpen },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/teach', label: 'Teach', icon: PlusCircle },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Navbar() {
  const credits = useSelector((state) => state.wallet.credits);

  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname === path || location.pathname.startsWith(`${path}/`);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  function handleLogout() {
    setMobileMenuOpen(false);
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-50 bg-surface-canvas border-b border-border">
      <nav
        aria-label="Main navigation"
        className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 h-[68px] flex items-center justify-between gap-4"
      >
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="group inline-flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight text-brand-800 select-none shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas"
        >
          <span className="w-9 h-9 rounded-sm bg-brand-800 text-surface flex items-center justify-center shadow-xs transition-transform duration-base group-hover:-rotate-6 group-hover:scale-105">
            <Clock size={18} aria-hidden="true" />
          </span>
          <span>HourX</span>
        </Link>

        {/* Desktop Navigation Links */}
        {isAuthenticated && (
          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? 'page' : undefined}
                  className={[
                    'relative inline-flex items-center gap-2 px-3.5 py-2 rounded-sm text-sm font-semibold transition-colors duration-fast',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas',
                    active
                      ? 'text-brand-700'
                      : 'text-ink-muted hover:text-brand-700 hover:bg-brand-50',
                  ].join(' ')}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={navIndicatorTransition}
                      className="absolute inset-0 rounded-sm bg-brand-100 -z-10"
                      aria-hidden="true"
                    />
                  )}
                  <Icon size={16} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {isAuthenticated ? (
            <>
              <div className="hidden xs:block">
                <CreditBalance credits={credits} variant="badge" />
              </div>

              <div className="hidden md:block">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  title="Log out of HourX"
                  aria-label="Log out of HourX"
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Log out</span>
                </Button>
              </div>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-menu"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm border border-border bg-surface text-ink-dark hover:bg-surface-muted transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                Log in
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/signup')}>
                Sign up
              </Button>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isAuthenticated && mobileMenuOpen && (
          <motion.div
            id="mobile-nav-menu"
            variants={drawerVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="md:hidden border-t border-border bg-surface px-5 py-3.5 shadow-md"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                const active = isActive(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    aria-current={active ? 'page' : undefined}
                    className={[
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-[0.95rem] font-semibold min-h-[44px]',
                      'transition-colors duration-fast',
                      active
                        ? 'bg-brand-100 text-brand-700'
                        : 'text-ink-muted hover:bg-surface-muted hover:text-ink-dark',
                    ].join(' ')}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 pt-3 border-t border-border-subtle flex items-center justify-between gap-3">
              <CreditBalance credits={credits} variant="badge" />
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
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
