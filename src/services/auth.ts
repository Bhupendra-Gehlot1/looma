import axios from 'axios';

/**
 * Sign-in is Looma's own: a username and password go to looma-service, which answers with
 * HttpOnly cookies (a short-lived access token and a long-lived refresh token). Script on
 * this page never sees a token, so there is nothing to store. looma-service lives on a
 * sibling host, so every call sends credentials.
 */

export interface SignedInUser {
  username: string;
  name: string | null;
  /** Admins may also edit the guest pages. */
  admin: boolean;
  /** A guest session: no account; can add guest pages only. */
  guest?: boolean;
}

const gateway = (import.meta.env.VITE_API_GATEWAY_HOST ?? '').replace(/\/+$/, '');

/** No interceptors: a failed sign-in must not trigger the refresh-and-redirect of the app client. */
export const authClient = axios.create({
  baseURL: gateway,
  withCredentials: true,
  headers: { 'content-type': 'application/json' },
});

export async function signIn(username: string, password: string): Promise<SignedInUser> {
  const { data } = await authClient.post<{ user: SignedInUser }>('/auth/login', {
    username,
    password,
  });
  return data.user;
}

export async function register(username: string, password: string): Promise<SignedInUser> {
  const { data } = await authClient.post<{ user: SignedInUser }>('/auth/register', {
    username,
    password,
  });
  return data.user;
}

/** Starts a guest session (no account) so a visitor can add a guest page. */
export async function startGuest(): Promise<SignedInUser> {
  const { data } = await authClient.post<{ user: SignedInUser }>('/auth/guest', {});
  return data.user;
}

export async function registrationOpen(): Promise<boolean> {
  try {
    const { data } = await authClient.get<{ registration: boolean }>('/auth/options');
    return data.registration;
  } catch {
    return false;
  }
}

let refreshing: Promise<boolean> | null = null;

/** Trades the refresh cookie for fresh cookies. One call at a time, shared by whoever asks. */
export function refreshSession(): Promise<boolean> {
  refreshing ??= authClient.post('/auth/refresh').then(
    () => true,
    () => false,
  );
  void refreshing.finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** Who is signed in, or null for a guest. Tries one refresh before giving up. Other failures throw. */
export async function currentUser(): Promise<SignedInUser | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { data } = await authClient.get<SignedInUser>('/admin/me');
      return data;
    } catch (error) {
      if (!isUnauthorized(error)) throw error;
      if (attempt === 0 && (await refreshSession())) continue;
      return null;
    }
  }
  return null;
}

/** Clears the cookies and shows the sign-in page. */
export async function logout(): Promise<void> {
  try {
    await authClient.post('/auth/logout');
  } finally {
    window.location.replace('/login?signed_out=1');
  }
}

/** No session, or it ended: signing in again fixes it. */
export function isUnauthorized(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

/** What to tell someone whose sign-in or registration failed. */
export function authErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return 'That did not complete. Try again.';
  if (!error.response) {
    return `Could not reach Looma at ${gateway || window.location.origin}. Check your connection, or ask the web team if the service is down.`;
  }
  const body = error.response.data as { error?: string; message?: string } | undefined;
  if (body?.error === 'invalid_credentials') {
    return 'That username and password do not match. Check them and try again.';
  }
  return body?.message ?? 'That did not complete. Try again.';
}
