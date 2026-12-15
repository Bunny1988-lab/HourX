import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, Clock, ArrowRight } from 'lucide-react';
import Button from '../../components/Button';
import Badge from '../../components/ui/Badge';
import { cardHoverTransition } from '../../motion/variants';

export default function SkillCard({ skill }) {
  const {
    id,
    name,
    description,
    category,
    teacher,
    teacherAvatar,
    rating,
    creditsPerHour,
    level,
  } = skill;

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={cardHoverTransition}
      className="group bg-surface rounded-lg border border-border p-5 sm:p-6 shadow-sm hover:shadow-hover hover:border-border-strong transition-colors duration-base flex flex-col justify-between h-full"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          {category && <Badge variant="brand">{category}</Badge>}
          {level && (
            <span className="text-caption font-medium text-ink-muted">{level}</span>
          )}
        </div>

        <h3 className="font-display text-[1.2rem] font-semibold text-ink-dark mb-2 leading-snug group-hover:text-brand-700 transition-colors duration-fast">
          {name}
        </h3>

        {description && (
          <p className="text-body-sm text-ink-muted line-clamp-2 mb-4 leading-relaxed">
            {description}
          </p>
        )}

        <div className="flex items-center gap-2.5 mb-5">
          {teacherAvatar && (
            <img
              src={teacherAvatar}
              alt={teacher || 'Skill teacher'}
              className="w-8 h-8 rounded-full object-cover border border-border shrink-0"
              loading="lazy"
            />
          )}
          {teacher && (
            <span className="text-body-sm font-semibold text-ink truncate">
              {teacher}
            </span>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between pt-3.5 border-t border-border-subtle mb-4 tabular-nums">
          {rating !== undefined ? (
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-600">
              <Star
                size={15}
                className="fill-terracotta-500 text-terracotta-500 shrink-0"
                aria-hidden="true"
              />
              <span>{rating}</span>
            </div>
          ) : (
            <span />
          )}

          {creditsPerHour !== undefined && (
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
              <Clock size={15} className="shrink-0" aria-hidden="true" />
              <span>{creditsPerHour} Credit / hr</span>
            </div>
          )}
        </div>

        <Link to={`/skill/${id}`} className="block w-full">
          <Button variant="outline" fullWidth={true} size="sm">
            <span>View Details</span>
            <ArrowRight
              size={15}
              className="transition-transform duration-fast group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Button>
        </Link>
      </div>
    </motion.article>
  );
}
