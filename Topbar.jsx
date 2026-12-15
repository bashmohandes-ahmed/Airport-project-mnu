
import {
  CalendarDays,
  Menu,
} from 'lucide-react';

export default function Topbar({
  title,
  onMenu,
  user,
  onSignIn,
  onSignOut,
}) {
  const date = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu"
          onClick={onMenu}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div>
          <div className="breadcrumb">
            MANSOURA AIRPORT <span>/</span> {title.toUpperCase()}
          </div>
          <h1>{title}</h1>
        </div>
      </div>

      <div className="topbar-right">
        <div className="date-label">
          <CalendarDays size={15} />
          {date}
        </div>

        <span className={`connection-chip ${
          user ? 'signed-in' : ''
        }`}>
          <i />
          {user ? 'Signed in' : 'Guest mode'}
        </span>

        {user ? (
          <button
            className="account-button"
            onClick={onSignOut}
          >
            Sign out
          </button>
        ) : (
          <button
            className="account-button primary-small"
            onClick={onSignIn}
          >
            Administrator sign in
          </button>
        )}
      </div>
    </header>
  );
}

