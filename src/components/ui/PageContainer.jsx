import React from 'react';
import { motion } from 'motion/react';
import { pageVariants } from '../../motion/variants';

/**
 * Consistent PageContainer with responsive max-width, optional header,
 * and subtle Motion entrance animation.
 */
export default function PageContainer({
  title = '',
  subtitle = '',
  actions = null,
  children,
  animate = true,
  className = '',
}) {
  const Wrapper = animate ? motion.div : 'div';
  const motionProps = animate
    ? {
        variants: pageVariants,
        initial: 'initial',
        animate: 'animate',
      }
    : {};

  return (
    <Wrapper
      {...motionProps}
      className={`w-full max-w-[1200px] mx-auto ${className}`.trim()}
    >
      {(title || subtitle || actions) && (
        <header className="mb-6 sm:mb-9 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            {title && (
              <h1 className="text-h1 text-ink-dark tracking-tight mb-1.5">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-body text-ink-muted max-w-2xl">{subtitle}</p>
            )}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </header>
      )}
      {children}
    </Wrapper>
  );
}
