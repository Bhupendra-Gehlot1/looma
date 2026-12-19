import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Replaces the previous Loader. `aria-label` rather than a visually-hidden span
 * so a screen reader announces the wait without the label reflowing layout.
 */
export function Spinner({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <Loader2
      role="status"
      aria-label={label}
      className={cn('size-5 animate-spin text-muted-foreground', className)}
    />
  );
}
