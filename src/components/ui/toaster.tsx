import { Toaster as Sonner } from 'sonner';

/**
 * Toasts, replacing rhythm's `toast` + `ToastPlaceholder`.
 *
 * sonner is imperative in the same way (`toast.success(...)` from anywhere, no
 * context threading), so the call sites port across unchanged. Styling is via
 * `classNames` because sonner ships its own CSS variables; pointing them at our
 * semantic tokens would mean two sources of truth for the same colours.
 */
export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      // Long enough to read a validation message, which is the main use here.
      duration={4000}
      toastOptions={{
        classNames: {
          toast:
            'group flex items-center gap-3 border border-white/10 bg-rail p-4 text-sm font-semibold tracking-pop text-rail-foreground shadow-[4px_4px_0_0_hsl(var(--rail-muted)/0.4)]',
          description: 'text-rail-muted',
          actionButton: 'bg-white px-2.5 py-1 text-xs font-bold text-foreground',
          cancelButton: 'bg-rail-accent px-2.5 py-1 text-xs font-bold text-rail-foreground',
          success: '[&_[data-icon]]:text-success',
          error: '[&_[data-icon]]:text-destructive',
          warning: '[&_[data-icon]]:text-warning',
        },
      }}
    />
  );
}
