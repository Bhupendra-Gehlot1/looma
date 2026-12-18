import { ArrowRight, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useCurrentUser } from '@/auth/session';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { listMyPages, listPublicPages, type PublicPageSummary } from '@/services/public';

import PublicLayout from './PublicLayout';

/**
 * /guest: everything that is live, for people who have not signed in (each page at /p/<name>).
 * /<username>/pages (`own`): the signed-in person's own live pages (each at /<username>/<name>).
 */
export default function GuestPage({ own = false }: { own?: boolean }) {
  const user = useCurrentUser();
  const [pages, setPages] = useState<PublicPageSummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setPages(null);
    setFailed(false);
    (own ? listMyPages : listPublicPages)().then(setPages, () => setFailed(true));
  }, [own]);

  const base = own ? `/${user?.username ?? ''}` : '/p';

  return (
    <PublicLayout>
      <PageHeader
        title={own ? 'my pages' : 'pages'}
        subtitle={
          own
            ? 'Everything you have published. Only you can read these.'
            : 'Everything published in Looma. Sign in to write your own.'
        }
        action={
          own ? (
            <Button asChild>
              <Link to="/pages">
                open editor
                <ArrowRight />
              </Link>
            </Button>
          ) : undefined
        }
      />

      {failed ? (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
          Could not load the pages. Try again in a moment.
        </p>
      ) : !pages ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : pages.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <FileText className="size-8 text-muted-foreground/60" />
          <p className="text-sm font-medium text-muted-foreground">
            {own ? 'You have not published a page yet.' : 'Nothing is published yet.'}
          </p>
          {own && (
            <Button asChild size="sm">
              <Link to="/pages">write your first page</Link>
            </Button>
          )}
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {pages.map((page) => (
            <li key={page.slug}>
              <Link
                to={`${base}/${page.slug}`}
                className="group flex h-full flex-col gap-1 rounded-xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="font-bold tracking-pop group-hover:underline">{page.title}</span>
                <span className="text-[13px] text-muted-foreground">
                  {base}/{page.slug}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PublicLayout>
  );
}
