import React from 'react';
import { Calendar, Clock, Video } from 'lucide-react';

export default function SessionCard({ session }) {
  const { skillName, teacher, teacherAvatar, date, time, meetLink } = session;

  return (
    <article className="bg-surface rounded-lg border border-border px-5 py-4 shadow-xs hover:shadow-md hover:border-border-strong transition-all duration-base flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 min-w-0">
        <img
          src={teacherAvatar}
          alt={teacher}
          className="w-11 h-11 rounded-full object-cover border border-border shrink-0"
          loading="lazy"
        />

        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold text-ink-dark truncate">
            {skillName}
          </h3>
          <p className="text-body-sm text-ink-muted truncate">with {teacher}</p>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-border-subtle shrink-0">
        <div className="sm:text-right">
          <div className="inline-flex sm:flex items-center sm:justify-end gap-1.5 text-sm font-semibold text-ink-dark">
            <Calendar size={14} className="text-brand-700 shrink-0" aria-hidden="true" />
            <span>{date}</span>
          </div>
          <div className="flex items-center sm:justify-end gap-1.5 text-xs text-ink-muted mt-0.5">
            <Clock size={13} className="shrink-0" aria-hidden="true" />
            <span>{time}</span>
          </div>
        </div>

        <a
          href={meetLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Join class session for ${skillName}`}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-brand-800 text-surface text-xs sm:text-sm font-semibold shadow-xs hover:bg-brand-700 hover:shadow-sm active:scale-[0.98] transition-all duration-base whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2"
        >
          <Video size={15} aria-hidden="true" />
          <span>Join Class</span>
        </a>
      </div>
    </article>
  );
}
