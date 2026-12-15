
import {
  CheckCircle2,
  Circle,
  Database,
  ExternalLink,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';

import { isSupabaseConfigured } from '../lib/supabase';

export default function SettingsPage({ user }) {
  const configured = isSupabaseConfigured;

  return (
    <div className="page-content settings-page">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">WORKSPACE CONFIGURATION</p>
          <h2>System Settings</h2>
          <p className="muted">
            Configure the database connection, user access
            and deployment workflow.
          </p>
        </div>
      </div>

      <section className="panel settings-card">
        <div className="settings-icon">
          <Database size={21} />
        </div>

        <div className="settings-copy">
          <h3>Supabase Database</h3>
          <p>
            Live database connection status for this airport
            management workspace.
          </p>

          <span className={`connection-state ${
            configured ? 'connected' : 'disconnected'
          }`}>
            <i />
            {configured
              ? 'Environment keys detected'
              : 'Not configured'}
          </span>
        </div>
      </section>

      <section className="panel settings-card">
        <div className="settings-icon">
          <ShieldCheck size={21} />
        </div>

        <div className="settings-copy">
          <h3>Authentication & Access</h3>

          <p>
            {user
              ? `Signed in as ${user.email}.`
              : 'No administrator is currently signed in.'}
            {' '}
            Authentication uses Supabase email and password
            sign-in. Create accounts from the Supabase
            Dashboard, then sign in here.
          </p>

          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noreferrer"
          >
            Open Supabase Dashboard
            <ExternalLink size={13} />
          </a>
        </div>
      </section>

      <section className="panel setup-checklist">
        <div className="panel-heading">
          <div>
            <h3>Project Setup Checklist</h3>
            <p>
              Follow these steps to connect the website
              to your own database.
            </p>
          </div>

          <span className="checklist-icon">
            <KeyRound size={18} />
          </span>
        </div>

        <div className="checklist-item">
          <CheckCircle2 size={17} />
          <span>
            <strong>1. Create a Supabase project</strong>
            <small>
              Open Supabase and create a new project for
              Mansoura Airport.
            </small>
          </span>
        </div>

        <div className="checklist-item">
          <CheckCircle2 size={17} />
          <span>
            <strong>2. Create the database schema</strong>
            <small>
              Open SQL Editor and run the complete script in
              <code> supabase/schema.sql</code>.
            </small>
          </span>
        </div>

        <div className="checklist-item">
          <Circle size={17} />
          <span>
            <strong>3. Configure environment variables</strong>
            <small>
              Copy <code>.env.example</code> to <code>.env</code>
              {' '}and paste the Project URL and publishable key.
            </small>
          </span>
        </div>

        <div className="checklist-item">
          <Circle size={17} />
          <span>
            <strong>4. Create an administrator account</strong>
            <small>
              In Supabase Authentication, add a user with
              an email and password.
            </small>
          </span>
        </div>

        <div className="checklist-item">
          <Circle size={17} />
          <span>
            <strong>5. Run and deploy</strong>
            <small>
              Install dependencies, run the app locally,
              then push to GitHub and import it into Vercel.
            </small>
          </span>
        </div>
      </section>

      <div className="settings-note">
        <strong>Security note</strong>
        <p>
          Only use the Supabase Project URL and publishable
          key in the frontend. Never add the secret key or
          database password to the website or GitHub repository.
        </p>
      </div>
    </div>
  );
}
