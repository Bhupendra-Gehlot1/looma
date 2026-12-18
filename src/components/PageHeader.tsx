import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Crumb {
  label: string;
  to?: string;
}

export default function PageHeader({
  title,
  subtitle,
  crumbs,
  action,
  meta,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  crumbs?: Crumb[];
  action?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <header className="mb-8 border-b pb-7">
      {crumbs && crumbs.length > 0 && (
        <nav className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[1.5px] text-muted-foreground">
          {crumbs.map((crumb, index) => (
            <span key={index} className="flex items-center gap-1">
              {index > 0 && <ChevronRight className="size-3 text-muted-foreground/40" />}
              {crumb.to ? (
                <Link className="transition-colors hover:text-foreground" to={crumb.to}>
                  {crumb.label}
                </Link>
              ) : (
                <span className="normal-case tracking-pop text-foreground">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-[34px] font-bold leading-[1.1] tracking-pop text-foreground">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 max-w-[62ch] text-sm font-medium leading-6 text-muted-foreground">
              {subtitle}
            </p>
          )}
          {meta && <div className="mt-3">{meta}</div>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </div>
    </header>
  );
}
