import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

import { AuthError, AuthField, AuthScreen, AuthTabs, PrimaryAction } from '@/auth/AuthScreen';
import { safeNextPath } from '@/auth/session';
import { Spinner } from '@/components/ui/spinner';
import { authErrorMessage, currentUser, register, registrationOpen, signIn } from '@/services/auth';

/**
 * Sign in or create an account: a username and a password, nothing else (no email). The
 * username is also the name of the folder the person's own pages live in. Prefer not to
 * register? Continue as guest and read the public pages.
 */
export default function LoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'sign-in' | 'register' | 'guest'>(
    params.get('mode') === 'register' ? 'register' : 'sign-in',
  );
  const [canRegister, setCanRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [reveal, setReveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = safeNextPath(params.get('next'));
  const signedOut = params.get('signed_out') === '1';

  useEffect(() => {
    // A fixed id, so React StrictMode's second effect run in dev replaces the toast.
    if (params.get('expired') === '1') toast('Your session ended. Sign in again.', { id: 'ended' });
  }, [params]);

  useEffect(() => {
    void registrationOpen().then(setCanRegister);
    // Already signed in: nothing to do here.
    if (!signedOut) {
      void currentUser().then(
        (user) =>
          user && !user.guest && navigate(next ?? `/${user.username}/pages`, { replace: true }),
        () => undefined,
      );
    }
  }, [navigate, next, signedOut]);

  const registering = mode === 'register';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const me = await (registering ? register : signIn)(username.trim().toLowerCase(), password);
      // Reload so the rail picks up the new session.
      window.location.replace(next ?? `/${me.username}/pages`);
    } catch (cause) {
      setError(authErrorMessage(cause));
      setPassword('');
      setBusy(false);
    }
  };

  const copy = {
    'sign-in': {
      title: signedOut ? 'you have signed out' : 'welcome back',
      subtitle: 'Sign in to write and publish your own pages.',
    },
    register: {
      title: 'create your account',
      subtitle: 'Pick a username and a password. Your pages live under your username.',
    },
    guest: {
      title: 'just looking?',
      subtitle: 'Read everything that is published. No account, nothing to remember.',
    },
  }[mode];

  return (
    <AuthScreen
      contentKey={mode}
      title={copy.title}
      subtitle={copy.subtitle}
      tabs={
        <AuthTabs
          value={mode}
          onChange={(value) => {
            setMode(value);
            setError(null);
          }}
          options={[
            { value: 'sign-in', label: 'Sign in' },
            ...(canRegister ? [{ value: 'register' as const, label: 'Create account' }] : []),
            { value: 'guest', label: 'Guest' },
          ]}
        />
      }
    >
      {mode === 'guest' ? (
        <>
          <PrimaryAction asChild>
            <Link to="/guest">
              browse as guest
              <ArrowRight />
            </Link>
          </PrimaryAction>
          <p className="text-center text-xs font-medium text-muted-foreground">
            You can create an account any time to write your own pages.
          </p>
        </>
      ) : (
        <form onSubmit={(event) => void submit(event)} className="flex w-full flex-col gap-4">
          <AuthField
            id="username"
            label="Username"
            name="username"
            autoComplete="username"
            autoFocus
            required
            placeholder="your-name"
            pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*"
            value={username}
            onChange={(event) => setUsername(event.currentTarget.value)}
            aria-invalid={error ? true : undefined}
          />
          <AuthField
            id="password"
            label="Password"
            type={reveal ? 'text' : 'password'}
            name="password"
            autoComplete={registering ? 'new-password' : 'current-password'}
            required
            minLength={registering ? 10 : undefined}
            placeholder={registering ? 'at least 10 characters' : undefined}
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
            aria-invalid={error ? true : undefined}
            trailing={
              <button
                type="button"
                onClick={() => setReveal((shown) => !shown)}
                aria-label={reveal ? 'Hide password' : 'Show password'}
                aria-pressed={reveal}
                className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {reveal ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            }
          />
          {error && <AuthError>{error}</AuthError>}
          <PrimaryAction type="submit" disabled={busy || !username.trim() || !password}>
            {busy && <Spinner className="size-4 text-current" label="Working" />}
            {registering ? 'create account' : 'sign in'}
          </PrimaryAction>
        </form>
      )}
    </AuthScreen>
  );
}
