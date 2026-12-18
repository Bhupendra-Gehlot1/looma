import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

import TryLooma from '@/components/TryLooma';
import { Spinner } from '@/components/ui/spinner';
import { renderMarkdown } from '@/lib/markdown';
import { getPublicPage, getUserPage, type PublicPage } from '@/services/public';

import LayoutView from './LayoutView';
import PublicLayout from './PublicLayout';

/**
 * /p/<slug> or /<username>/<slug>: one live page. Anyone with the link can read it, whoever published it; only its owner can change it. A page you publish in the editor gets
 * its address here on its own: the name you gave it, under /p/.
 */
export default function PublishedPage() {
  const { username: owner = '' } = useParams();
  const { slug = '' } = useParams();
  const [state, setState] = useState<
    | { kind: 'loading' }
    | { kind: 'missing' }
    | { kind: 'error' }
    | { kind: 'ready'; page: PublicPage }
  >({ kind: 'loading' });

  useEffect(() => {
    setState({ kind: 'loading' });
    (owner ? getUserPage(owner, slug) : getPublicPage(slug)).then(
      (page) => setState(page ? { kind: 'ready', page } : { kind: 'missing' }),
      () => setState({ kind: 'error' }),
    );
  }, [slug, owner]);

  const html = useMemo(
    () => (state.kind === 'ready' ? renderMarkdown(state.page.data.body ?? '') : ''),
    [state],
  );

  return (
    <PublicLayout>
      {state.kind === 'loading' && (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      )}
      {state.kind === 'error' && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
          Could not load this page. Try again in a moment.
        </p>
      )}
      {state.kind === 'missing' && (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <h1 className="font-display text-2xl font-bold tracking-pop">page not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">Nothing is published as “{slug}”.</p>
        </div>
      )}
      {state.kind === 'ready' && (
        <article className="rounded-xl border bg-card p-8 shadow-sm">
          <h1 className="font-display text-[34px] font-bold leading-[1.1] tracking-pop text-foreground">
            {state.page.data.title}
          </h1>
          {(state.page.updatedBy || state.page.updatedAt) && (
            <p className="mt-2 text-[13px] font-medium text-muted-foreground">
              {state.page.updatedBy && <>Last edited by {state.page.updatedBy}</>}
              {state.page.updatedAt && (
                <time dateTime={state.page.updatedAt} title={state.page.updatedAt}>
                  {state.page.updatedBy ? ' · ' : 'Last edited '}
                  {new Date(state.page.updatedAt).toLocaleDateString(undefined, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </time>
              )}
            </p>
          )}
          <LayoutView data={state.page.data} html={html} />
        </article>
      )}
      {state.kind === 'ready' && <TryLooma />}
    </PublicLayout>
  );
}
