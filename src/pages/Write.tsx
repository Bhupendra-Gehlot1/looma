import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { currentUser, startGuest } from '@/services/auth';

/**
 * /write: "try Looma". Signed in already? Straight to the editor. Otherwise a guest session
 * starts (no account, no password) and the editor opens with the guest collections. A full
 * reload follows, so the left bar picks the session up.
 */
export default function WritePage() {
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!(await currentUser())) await startGuest();
        if (!cancelled) setDone(true);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (done) window.location.replace('/pages');
  }, [done]);

  if (failed) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <h1 className="font-display text-2xl font-bold tracking-pop">could not start the editor</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Too many sessions from this address, or Looma is unreachable. Try again in a moment, or
          create an account.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Button asChild variant="outline">
            <Link to="/guest">back</Link>
          </Button>
          <Button asChild>
            <Link to="/login?mode=register">create account</Link>
          </Button>
        </div>
      </div>
    );
  }
  if (done) return <Navigate to="/pages" replace />;
  return (
    <div className="flex flex-col items-center gap-3 py-32">
      <Spinner />
      <p className="text-sm font-medium text-muted-foreground">setting up your editor…</p>
    </div>
  );
}
