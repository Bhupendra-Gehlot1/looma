import type { ComponentProps, ReactNode } from 'react';

import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * The one layout for every screen shown outside the app: sign in, register, guest, session
 * errors. Light like the rest of Looma: a white card on the paper background, the wordmark
 * on top, and a quiet sky glow behind it so the page is not a blank sheet.
 */
export function AuthScreen({
  title,
  subtitle,
  children,
  tabs,
  contentKey,
}: {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  /** Optional segmented switch shown above the title (sign in / create account / guest). */
  tabs?: ReactNode;
  /** Changes when the content below the tabs swaps, so it fades in again. */
  contentKey?: string;
}) {
  return (
    <div className="relative flex min-h-[calc(100vh-6rem)] items-start justify-center pt-[10vh]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,hsl(var(--info)/0.10),transparent_70%)]"
      />
      <div className="w-full max-w-[26rem]">
        <div className="mb-8 flex justify-center">
          <Logo size="lg" animated className="text-foreground" />
        </div>
        <div className="animate-rise-in rounded-2xl border bg-card p-7 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.12)]">
          {tabs}
          <div key={contentKey} className="animate-rise-in">
            <h1 className="mt-6 text-center font-display text-2xl font-bold leading-tight tracking-pop text-foreground">
              {title}
            </h1>
            <p className="mx-auto mt-2 max-w-xs text-center text-sm font-medium leading-6 text-muted-foreground">
              {subtitle}
            </p>
            <div className="mt-6 flex w-full flex-col gap-3">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * A segmented switch: one white pill slides under the active option, and the label colours fade.
 * Respects reduced motion (the transition is simply instant).
 */
export function AuthTabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  return (
    <div
      role="tablist"
      className="relative grid auto-cols-fr grid-flow-col rounded-xl bg-secondary p-1"
    >
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 rounded-lg bg-card shadow-[0_1px_3px_rgb(0_0_0/0.12)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none"
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {options.map((option) => (
        <button
          key={option.value}
          role="tab"
          type="button"
          aria-selected={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'relative z-10 h-9 rounded-lg text-[13px] font-bold tracking-pop transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            value === option.value
              ? 'text-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** The main call to action. */
export function PrimaryAction(props: ComponentProps<typeof Button>) {
  return <Button size="lg" {...props} className={cn('w-full', props.className)} />;
}

/** A quieter action beside it. */
export function SecondaryAction(props: ComponentProps<typeof Button>) {
  return (
    <Button variant="outline" size="lg" {...props} className={cn('w-full', props.className)} />
  );
}

/** A labelled text field: white face, hairline that darkens on hover, sky ring on focus. */
export function AuthField({
  label,
  id,
  trailing,
  className,
  ...props
}: ComponentProps<'input'> & { label: string; id: string; trailing?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 text-left">
      <label htmlFor={id} className="text-xs font-bold tracking-pop text-foreground/80">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          {...props}
          className={cn(
            'h-11 w-full rounded-lg border border-input bg-card px-3.5 text-[15px] font-medium text-foreground transition-[border-color,box-shadow] duration-150',
            'placeholder:font-normal placeholder:text-muted-foreground/60 hover:border-foreground/40',
            'focus-visible:border-info focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-info/20',
            'aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/20',
            trailing && 'pr-11',
            className,
          )}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">{trailing}</div>
        )}
      </div>
    </div>
  );
}

/** What went wrong: destructive spine, quiet body. */
export function AuthError({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-lg border-l-[3px] border-l-destructive bg-destructive/5 px-3.5 py-3 text-left text-[13px] font-medium leading-5 text-foreground/80"
    >
      {children}
    </div>
  );
}
