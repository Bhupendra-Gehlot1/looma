import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge class names, last-wins on conflicts.
 *
 * `clsx` flattens conditionals; `twMerge` then resolves Tailwind collisions, so
 * `cn('px-4', 'px-2')` is `px-2` rather than both. That is what lets a caller
 * override a component's own padding via `className` — without it, which class
 * wins depends on stylesheet order, which no caller can see.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
