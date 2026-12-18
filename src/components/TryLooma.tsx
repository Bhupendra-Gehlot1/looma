import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useCurrentUser } from '@/auth/session';
import { Button } from '@/components/ui/button';

/**
 * The call to action under a shared page. Someone signed in gets a "let's go" straight to their
 * pages; anyone else is invited to try Looma, which opens the editor as a guest (no account).
 */
export default function TryLooma() {
  const user = useCurrentUser();
  const member = user && !user.guest ? user : null;

  return (
    <aside className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5">
      <div>
        <div className="font-display text-lg font-bold tracking-pop">
          {member ? `welcome back, ${member.username}` : 'make a page like this'}
        </div>
        <p className="mt-0.5 text-sm font-medium text-muted-foreground">
          {member
            ? 'Your pages are one click away.'
            : 'Write in Markdown and share a link. No account needed.'}
        </p>
      </div>
      <Button asChild size="lg">
        <Link to={member ? `/${member.username}/pages` : '/write'}>
          {member ? "let's go" : 'try looma'}
          <ArrowRight />
        </Link>
      </Button>
    </aside>
  );
}
