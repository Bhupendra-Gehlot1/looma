import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';

import { useCurrentUser } from './auth/session';

import { AuthGate } from './auth/AuthGate';
import { Toaster } from './components/ui/toaster';
import AppLayout from './layouts/AppLayout';
import DecapFrame from './pages/Pages/DecapFrame';
import LoginPage from './pages/Login';
import WritePage from './pages/Write';
import GuestPage from './pages/Public/GuestPage';
import PublishedPage from './pages/Public/PublishedPage';

/**
 * /login, /guest and /p/<name> are public (guests). /<username>/pages and /<username>/<name> are
 * the signed-in person's own pages; /pages is the editor. Both sit behind AuthGate, which sends
 * someone without a session to /login. Every screen is inside the same frame, with the rail.
 */
export default function App() {
  return (
    <>
      <Toaster />
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/write" element={<WritePage />} />
          {/* For guests: what is published, and each page under /p/<name>. */}
          <Route
            path="/guest"
            element={
              <GuestOnly>
                <GuestPage />
              </GuestOnly>
            }
          />
          <Route path="/p/:slug" element={<PublishedPage />} />
          {/* The editor: Markdown pages kept in GitHub, edited in Decap. */}
          <Route
            path="/pages"
            element={
              <AuthGate>
                <DecapFrame />
              </AuthGate>
            }
          />
          {/* A person's own pages: /<username>/pages lists them, /<username>/<name> reads one. */}
          <Route path="/:username" element={<OwnerGate to="pages" />} />
          <Route
            path="/:username/pages"
            element={
              <OwnerGate>
                <GuestPage own />
              </OwnerGate>
            }
          />
          <Route path="/:username/:slug" element={<PublishedPage />} />
          <Route path="/" element={<Navigate to="/guest" replace />} />
          <Route path="*" element={<Navigate to="/guest" replace />} />
        </Route>
      </Routes>
    </>
  );
}

/** The guest pages are for guests: someone signed in goes to their own pages instead. */
function GuestOnly({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  return user && !user.guest ? <Navigate to={`/${user.username}/pages`} replace /> : children;
}

/**
 * /<username>/pages: only that person sees their own list. A guest is sent to sign in; someone
 * signed in as somebody else lands on their own list instead.
 */
function OwnerGate({ children, to }: { children?: ReactNode; to?: string }) {
  const { username = '' } = useParams();
  const user = useCurrentUser();
  return (
    <AuthGate>
      {user?.guest ? (
        <Navigate to="/guest" replace />
      ) : user && user.username !== username ? (
        <Navigate to={`/${user.username}/pages`} replace />
      ) : to ? (
        <Navigate to={`/${username}/${to}`} replace />
      ) : (
        children
      )}
    </AuthGate>
  );
}
