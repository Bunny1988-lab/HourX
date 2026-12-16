import React from 'react';

/**
 * Hand-drawn-inspired organic editorial SVG illustrations
 * in the HourX Plum, Terracotta, Sage, and Ivory palette.
 */

export function BotanicalAccent({ className = '' }) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Warm blush organic backdrop shape */}
      <path
        d="M36 96C28 54 62 20 102 26C142 32 162 74 148 112C134 150 86 164 56 144C38 132 40 118 36 96Z"
        fill="#F2E3DA"
      />
      {/* Sage stem and leaves */}
      <path
        d="M84 148C84 114 90 80 112 50"
        stroke="#51283F"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M90 114C68 110 56 94 62 78C78 80 90 94 90 114Z"
        fill="#A8B69B"
        stroke="#51283F"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M98 86C118 82 132 68 128 52C112 54 98 68 98 86Z"
        fill="#D98566"
        stroke="#51283F"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="114" cy="46" r="5" fill="#51283F" />
    </svg>
  );
}

export function ShareSkillIllustration({ className = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="4" width="48" height="48" rx="14" fill="#F2E3DA" />
      <path
        d="M16 20C16 17.7909 17.7909 16 20 16H27V38H20C17.7909 38 16 36.2091 16 34V20Z"
        fill="#FFFDF9"
        stroke="#51283F"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M40 20C40 17.7909 38.2091 16 36 16H29V38H36C38.2091 38 40 36.2091 40 34V20Z"
        fill="#FFFDF9"
        stroke="#51283F"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M20 22H24M20 27H24M32 22H36M32 27H36" stroke="#D98566" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function EarnCreditsIllustration({ className = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="4" width="48" height="48" rx="14" fill="#EEF2EA" />
      <circle cx="28" cy="28" r="12" fill="#FFFDF9" stroke="#51283F" strokeWidth="2" />
      <path
        d="M28 21V28L33 31"
        stroke="#D98566"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="17" r="3" fill="#A8B69B" stroke="#51283F" strokeWidth="1.6" />
    </svg>
  );
}

export function LearnNewIllustration({ className = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="4" width="48" height="48" rx="14" fill="#EEE6EB" />
      <path
        d="M28 15L31.5 23.5L40 27L31.5 30.5L28 39L24.5 30.5L16 27L24.5 23.5L28 15Z"
        fill="#FFFDF9"
        stroke="#51283F"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="38" cy="37" r="2.5" fill="#D98566" />
    </svg>
  );
}
