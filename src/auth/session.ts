import { createContext, useContext } from 'react';

import type { SignedInUser } from '@/services/auth';

export type Session =
  | { status: 'loading' }
  | { status: 'ready'; user: SignedInUser | null }
  | { status: 'error'; error: unknown };

/** Who is signed in (null: a guest), provided once by the Shell for every screen. */
export const SessionContext = createContext<Session>({ status: 'loading' });

export function useSession(): Session {
  return useContext(SessionContext);
}

/** The signed-in person, or null while loading or for a guest. */
export function useCurrentUser(): SignedInUser | null {
  const session = useSession();
  return session.status === 'ready' ? session.user : null;
}

/**
 * `next` from the query string, if it is somewhere inside this app. Anything
 * else (another site, `//host`, the sign-in page itself) is dropped, so a crafted
 * link cannot send someone elsewhere after they sign in.
 */
export function safeNextPath(next: string | null): string | null {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\'))
    return null;
  if (next === '/login' || next.startsWith('/login?')) return null;
  return next;
}
