import { ArrowRight, BookOpen, FileCode2, Globe, LogOut, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

import { SessionContext, type Session } from '@/auth/session';
import { currentUser, logout } from '@/services/auth';
import { Logo } from '@/components/Logo';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

/**
 * App shell: a pop-black rail beside a light workspace.
 *
 * The rail is NeoPOP's dark surface stack (#0D0D0D, #121212 discs, #161616 for
 * the active row) and the workspace stays light — editors spend all day
 * reading and writing prose in it, and long-form text is easier on white.
 *
 * Nav rows are a round icon
 * disc, a bold title over a 50% hint, and an arrow that only the active row
 * shows. The active row also gets a sky spine, the one accent the rail spends.
 */

interface NavItem {
  to: string;
  label: string;
  hint: string;
  icon: typeof BookOpen;
}

/** What the rail links to: the person's own space, or for a guest the public pages and a way in. */
function navFor(username: string | null, guestSession: boolean): NavItem[] {
  if (!username) {
    return [
      { to: '/guest', label: 'guest pages', hint: 'open to everyone', icon: Globe },
      guestSession
        ? { to: '/pages', label: 'editor', hint: 'add a guest page', icon: FileCode2 }
        : { to: '/write', label: 'try looma', hint: 'write a page, no account', icon: FileCode2 },
      {
        to: '/login?mode=register',
        label: 'create account',
        hint: 'keep your own pages',
        icon: UserPlus,
      },
    ];
  }
  return [
    // Markdown pages kept in GitHub, edited in Decap.
    { to: '/pages', label: 'editor', hint: 'write and publish', icon: FileCode2 },
    { to: `/${username}/pages`, label: 'my pages', hint: 'read what is live', icon: BookOpen },
  ];
}

/** A single deployed page: /p/<name> (guest) or /<username>/<name> (own), but not /<username>/pages. */
function isPageView(pathname: string): boolean {
  const parts = pathname.split('/').filter(Boolean);
  return parts.length === 2 && parts[1] !== 'pages';
}

/**
 * The frame of every screen. The rail is on the left once someone is inside (signed in, or browsing as
 * guest); the login page itself is a plain page.
 * It also asks who is signed in (once, trying a refresh) and shares the answer with every screen.
 */
export default function AppLayout() {
  const [session, setSession] = useState<Session>({ status: 'loading' });
  const { pathname } = useLocation();

  useEffect(() => {
    let cancelled = false;
    currentUser().then(
      (user) => !cancelled && setSession({ status: 'ready', user }),
      (error: unknown) => !cancelled && setSession({ status: 'error', error }),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const user = session.status === 'ready' ? session.user : null;
  // A guest session is not a signed-in person: no account, no folder of their own.
  const member = user && !user.guest ? user : null;
  if (session.status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Spinner />
      </div>
    );
  }

  // The login page is the way in, and a deployed page is for reading: neither has a rail.
  if ((!member && pathname === '/login') || isPageView(pathname)) {
    return (
      <SessionContext.Provider value={session}>
        <main className="min-h-screen bg-background px-6 py-12">
          <Outlet />
        </main>
      </SessionContext.Provider>
    );
  }

  const nav = navFor(member?.username ?? null, Boolean(user?.guest));

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="scroll-slim fixed inset-y-0 left-0 flex w-[264px] flex-col overflow-y-auto bg-rail shadow-rail">
        <div className="px-6 pb-9 pt-8">
          <Logo />
          <div className="mt-2 text-[11px] font-bold uppercase tracking-label text-rail-muted">
            Content studio
          </div>
        </div>

        <div className="px-6 pb-3 text-[11px] font-bold uppercase tracking-label text-white/40">
          workspace
        </div>

        <nav className="flex flex-col">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3.5 px-6 py-3.5 transition-colors',
                  'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-white/40',
                  isActive
                    ? 'bg-rail-accent shadow-[inset_3px_0_0_0_hsl(var(--info))]'
                    : 'hover:bg-rail-accent/60',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors',
                      isActive
                        ? 'border-info/40 bg-rail-raised text-info'
                        : 'border-white/10 bg-rail-raised text-rail-muted group-hover:text-rail-foreground',
                    )}
                  >
                    <item.icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={cn(
                        'text-sm font-bold tracking-pop transition-colors',
                        isActive ? 'text-white/90' : 'text-white/70 group-hover:text-white/90',
                      )}
                    >
                      {item.label}
                    </div>
                    <div className="mt-0.5 text-[13px] font-medium text-white/50">{item.hint}</div>
                  </div>
                  <ArrowRight
                    className={cn(
                      'size-4 shrink-0 transition-all',
                      isActive
                        ? 'translate-x-0 text-white/90 opacity-100'
                        : '-translate-x-1 text-white/50 opacity-0 group-hover:translate-x-0 group-hover:opacity-100',
                    )}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto px-6 pb-6">
          {member ? (
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold tracking-pop text-white/90">
                  {member.name ?? member.username}
                </div>
                <div className="truncate text-[13px] font-medium text-white/50">
                  {member.admin ? 'admin' : `@${member.username}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void logout()}
                aria-label="Sign out"
                title="Sign out"
                className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-rail-raised text-rail-muted transition-colors hover:text-rail-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="text-sm font-bold tracking-pop text-white/90">browsing as guest</div>
              <Link
                to="/login"
                className="flex h-10 items-center justify-center bg-white text-sm font-bold tracking-pop text-black transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                sign in
              </Link>
            </div>
          )}
        </div>
      </aside>

      <main className="ml-[264px] min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[1160px] animate-rise-in px-10 py-10">
          <SessionContext.Provider value={session}>
            <Outlet />
          </SessionContext.Provider>
        </div>
      </main>
    </div>
  );
}
