

import { useEffect, useState } from 'react';
import { AlertCircle, Plane, X } from 'lucide-react';

import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';

import Overview from './pages/Overview';
import ManagementPage from './pages/ManagementPage';
import SettingsPage from './pages/SettingsPage';

import {
  isSupabaseConfigured,
  supabase,
} from './lib/supabase';

export default function App() {
  const [active, setActive] = useState('Overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [loginOpen, setLoginOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [loginLoading, setLoginLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setUser(data.session?.user || null);
        setAuthLoading(false);
      }
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user || null);
        setAuthLoading(false);
      });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const navigate = (section) => {
    setActive(section);
    setMobileOpen(false);
  };

  const page =
    active === 'Overview'
      ? <Overview onNavigate={navigate} user={user} />
      : active === 'Settings'
        ? <SettingsPage user={user} />
        : <ManagementPage
            key={active}
            section={active}
            user={user}
          />;

  async function signIn(event) {
    event.preventDefault();
    setAuthError('');

    if (!isSupabaseConfigured) {
      setAuthError(
        'Add your Supabase project URL and publishable key to the .env file, then restart the development server.'
      );
      return;
    }

    setLoginLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoginLoading(false);

    if (error) {
      setAuthError(error.message);
    } else {
      setLoginOpen(false);
      setPassword('');
    }
  }

  async function signOut() {
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      setAuthError(error.message);
    } else {
      setUser(null);
      setActive('Overview');
    }
  }

  return (
    <div className="app-shell">
      <div className={`sidebar-wrap ${mobileOpen ? 'open' : ''}`}>
        <Sidebar
          active={active}
          onNavigate={navigate}
          onClose={() => setMobileOpen(false)}
        />
      </div>

      {mobileOpen && (
        <button
          className="mobile-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-area">
        <Topbar
          title={
            active === 'Overview'
              ? 'Dashboard Overview'
              : active
          }
          onMenu={() => setMobileOpen(true)}
          user={user}
          onSignIn={() => {
            setAuthError('');
            setLoginOpen(true);
          }}
          onSignOut={signOut}
        />

        {isSupabaseConfigured && !user && !authLoading && (
          <div className="setup-banner">
            <span className="setup-banner-dot" />
            <strong>Administrator access required</strong>
            <span>
              Sign in to manage live airport records.
              Preview information remains available.
            </span>
            <button onClick={() => setLoginOpen(true)}>
              Sign in
            </button>
          </div>
        )}

        {!isSupabaseConfigured && (
          <div className="setup-banner preview-banner">
            <span className="setup-banner-dot" />
            <strong>Preview environment</strong>
            <span>
              Connect Supabase in your .env file to enable
              authentication and live database operations.
            </span>
            <button onClick={() => navigate('Settings')}>
              Setup guide
            </button>
          </div>
        )}

        {page}

        <footer className="app-footer">
          <span>
            © {new Date().getFullYear()} Mansoura Airport
            Management System
          </span>
          <span>
            <i />
            {isSupabaseConfigured && user
              ? 'Database workspace connected'
              : 'Preview workspace'}
          </span>
        </footer>
      </main>

      {loginOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setLoginOpen(false)}
        >
          <div
            className="login-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-x"
              onClick={() => setLoginOpen(false)}
              aria-label="Close sign in"
            >
              <X size={18} />
            </button>

            <div className="login-logo">
              <Plane size={22} />
            </div>

            <p className="eyebrow">SECURE WORKSPACE</p>
            <h2>Administrator sign in</h2>
            <p className="login-description">
              Access your airport database and operational records.
            </p>

            <form onSubmit={signIn}>
              <label>
                Email address
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@example.com"
                  autoComplete="username"
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
              </label>

              {authError && (
                <div className="auth-error">
                  <AlertCircle size={15} />
                  {authError}
                </div>
              )}

              <button
                className="primary-button login-submit"
                type="submit"
                disabled={loginLoading}
              >
                {loginLoading
                  ? 'Signing in...'
                  : 'Sign in to workspace'}
              </button>
            </form>

            <button
              className="modal-close"
              onClick={() => setLoginOpen(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
