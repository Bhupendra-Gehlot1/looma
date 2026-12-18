import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

const WORD = 'looma';

/**
 * The one looma wordmark. Every screen draws it through here.
 *
 * `animated` types it out one letter at a time, then lights the green square.
 * The untyped letters stay in the layout, invisible, so nothing shifts while it
 * types, and it is shown whole at once for anyone who prefers reduced motion.
 */
export function Logo({
  size = 'md',
  animated = false,
  className,
}: {
  size?: 'md' | 'lg';
  animated?: boolean;
  className?: string;
}) {
  const [count, setCount] = useState(() =>
    !animated || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? WORD.length : 0,
  );

  useEffect(() => {
    if (count >= WORD.length) return;
    const timer = setTimeout(() => setCount(count + 1), count === 0 ? 350 : 140);
    return () => clearTimeout(timer);
  }, [count]);

  const done = count >= WORD.length;

  return (
    <div
      className={cn(
        'flex items-baseline font-display leading-none text-rail-foreground',
        size === 'lg' ? 'gap-1 text-[48px] font-extrabold' : 'gap-1 text-[28px] font-bold',
        className,
      )}
      role="img"
      aria-label={WORD}
    >
      <span aria-hidden>
        {WORD.slice(0, count)}
        <span className="invisible">{WORD.slice(count)}</span>
      </span>
      <span
        className={cn(
          'bg-success transition-opacity duration-300',
          size === 'lg' ? 'size-2.5' : 'size-1.5',
          done ? 'opacity-100' : 'opacity-0',
        )}
        aria-hidden
      />
    </div>
  );
}
