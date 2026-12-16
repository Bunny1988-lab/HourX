import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, X, RotateCcw } from 'lucide-react';
import SkillCard from './SkillCard';
import { BotanicalAccent } from '../../components/illustrations/EditorialArt';
import {
  Badge,
  Button,
  EmptyState,
  ErrorMessage,
  Input,
  LoadingIndicator,
} from '../../components/ui';
import { get } from '../../services/api';
import {
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from '../../motion/variants';

const CATEGORIES = ['All', 'Programming', 'Design', 'Music', 'Soft Skills', 'Business'];

export default function Discover() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    let isMounted = true;

    async function loadSkills() {
      try {
        setLoading(true);
        setError('');
        const data = await get('/skills');
        if (isMounted) {
          setSkills(Array.isArray(data) ? [...data].reverse() : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Could not load skills from the server.');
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

  function handleSearchChange(event) {
    setSearchTerm(event.target.value);
  }

  function handleClearFilters() {
    setSearchTerm('');
    setSelectedCategory('All');
  }

  const normalizedQuery = searchTerm.trim().toLowerCase();

  const filteredSkills = skills.filter((skill) => {
    const matchesSearch =
      normalizedQuery === '' ||
      (skill.name || '').toLowerCase().includes(normalizedQuery) ||
      (skill.teacher || '').toLowerCase().includes(normalizedQuery) ||
      (skill.description || '').toLowerCase().includes(normalizedQuery);

    const matchesCategory =
      selectedCategory === 'All' || skill.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const hasActiveFilters = normalizedQuery !== '' || selectedCategory !== 'All';

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* A. Editorial Page Introduction + B. Search & C. Category Filters */}
      <motion.section
        variants={fadeUpVariants}
        initial="initial"
        animate="animate"
        className="space-y-8 pt-2 sm:pt-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta-600">
              THE HOURX COMMUNITY
            </p>
            <h1 className="font-display text-display text-ink-dark">
              Find something worth learning.
            </h1>
            <p className="text-base sm:text-[1.08rem] text-ink-muted leading-relaxed">
              Explore skills shared by students, discover new interests, and
              learn from people around you.
            </p>
          </div>

          <BotanicalAccent className="hidden lg:block w-28 h-28 shrink-0 pointer-events-none select-none" />
        </div>

        {/* Search & Filter Surface */}
        <div className="bg-surface rounded-xl border border-border p-5 sm:p-7 shadow-sm space-y-5">
          <div className="max-w-2xl">
            <Input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search skills, topics, or people..."
              aria-label="Search skills, topics, or people"
              leftIcon={<Search size={18} />}
              rightElement={
                searchTerm ? (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search text"
                    className="p-1.5 rounded-full text-ink-muted hover:text-ink-dark hover:bg-surface-muted transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
                  >
                    <X size={16} />
                  </button>
                ) : null
              }
              className="py-3 text-base rounded-md shadow-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Skill categories"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={[
                      'px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-fast select-none',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                      active
                        ? 'bg-brand-100 text-brand-800 border-brand-700 shadow-xs'
                        : 'bg-surface text-ink-muted border-border hover:bg-surface-muted hover:text-ink-dark hover:border-border-strong',
                    ].join(' ')}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="text-brand-700 hover:bg-brand-100/60"
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Reset filters</span>
              </Button>
            )}
          </div>
        </div>
      </motion.section>

      {/* D. Results Area / E. Empty State */}
      <section aria-labelledby="discover-results-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2
                id="discover-results-heading"
                className="font-display text-h1 text-ink-dark"
              >
                Explore skills
              </h2>
              <Badge variant="brand" className="tabular-nums">
                {filteredSkills.length}{' '}
                {filteredSkills.length === 1 ? 'skill' : 'skills'}
              </Badge>
            </div>
            <p className="text-body-sm sm:text-base text-ink-muted mt-1">
              Browse skills currently offered by peers across the community.
            </p>
          </div>

          {(selectedCategory !== 'All' || normalizedQuery !== '') && (
            <div className="flex flex-wrap items-center gap-2">
              {selectedCategory !== 'All' && (
                <Badge variant="terracotta">{selectedCategory}</Badge>
              )}
              {normalizedQuery !== '' && (
                <Badge variant="neutral">"{searchTerm.trim()}"</Badge>
              )}
            </div>
          )}
        </div>

        {loading ? (
          <LoadingIndicator label="Loading skills directory..." centered />
        ) : error ? (
          <ErrorMessage title="Could not load skills" message={error} />
        ) : filteredSkills.length > 0 ? (
          <motion.div
            key={selectedCategory}
            variants={staggerContainerVariants}
            initial="initial"
            animate="animate"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          >
            {filteredSkills.map((skill) => (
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
            icon={<Search size={24} />}
            title="No matches just yet."
            description="Try another search or choose a different category to explore more skills shared by the community."
            action={
              hasActiveFilters ? (
                <Button variant="secondary" onClick={handleClearFilters}>
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Clear Filters</span>
                </Button>
              ) : null
            }
          />
        )}
      </section>
    </div>
  );
}
