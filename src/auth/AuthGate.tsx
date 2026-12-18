import { LogOut, RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { Spinner } from '@/components/ui/spinner';
import { logout } from '@/services/auth';
import { errorMessage } from '@/services/content';

import { AuthScreen, PrimaryAction, SecondaryAction } from './AuthScreen';
import { useSession } from './session';

/**
 * Renders its children only for a signed-in person; a guest is sent to /login. The Shell has
 * already asked /admin/me (trying one refresh), so this only reads the answer.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const location = useLocation();
  const session = useSession();

  if (session.status === 'loading') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (session.status === 'error') {
    return (
      <AuthScreen title="cannot reach looma" subtitle={errorMessage(session.error)}>
        <PrimaryAction onClick={() => window.location.reload()}>
          <RotateCw />
          retry
        </PrimaryAction>
        <SecondaryAction onClick={() => void logout()}>
          <LogOut />
          sign out
        </SecondaryAction>
      </AuthScreen>
    );
  }
  if (!session.user) {
    const next = location.pathname + location.search;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }
  return <>{children}</>;
}
