import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, Heart, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import StarlightBackdrop from '../components/StarlightBackdrop';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const { isAuthenticated, isConfigured, signIn } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const destination = location.state?.from?.pathname || '/studio';

  if (isAuthenticated) {
    return <Navigate to={destination} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setError(
        err?.message || 'Unable to sign in. Please verify your invited email and password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-obsidian px-4 py-12">
      <StarlightBackdrop />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65 }}
        className="glass-burgundy relative z-10 w-full max-w-md rounded-3xl p-7 sm:p-10"
      >
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-rosegold-300/40 bg-burgundy-900/80 shadow-glow">
            <Heart className="h-6 w-6 fill-blush-200 text-blush-200" />
          </div>
          <p className="mt-4 font-script text-3xl text-rosegold-300">
            Memory Studio Admin
          </p>
          <h1 className="mt-1 font-serif text-4xl font-semibold text-rose-gradient">
            Our Little Universe
          </h1>
          <p className="mt-2 text-xs uppercase tracking-[0.22em] text-cream-200/70">
            Admin Access • Public Signups Disabled
          </p>
        </div>

        {!isConfigured ? (
          <div className="mt-7 rounded-2xl border border-rosegold-400/30 bg-obsidian/80 p-5 text-sm text-cream-200/85">
            <div className="flex items-start gap-2.5 text-blush-200">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <h2 className="font-semibold">
                  New Supabase Project Setup Required
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-cream-200/75">
                  This independent app is intentionally unconfigured until you
                  connect your brand-new{' '}
                  <code className="text-rosegold-200">our-little-universe</code>{' '}
                  Supabase project in <code className="text-rosegold-200">.env</code>.
                </p>
              </div>
            </div>
            <ol className="mt-4 list-decimal space-y-1.5 pl-4 text-xs text-cream-200/75">
              <li>Create a new Supabase project named <strong>our-little-universe</strong>.</li>
              <li>Run <code className="text-rosegold-200">supabase/001_schema.sql</code> and <code className="text-rosegold-200">002_rls_and_storage.sql</code>.</li>
              <li>Disable public signups &amp; invite your 2 email accounts.</li>
              <li>Add <code className="text-rosegold-200">VITE_SUPABASE_URL</code> and <code className="text-rosegold-200">VITE_SUPABASE_ANON_KEY</code> to <code className="text-rosegold-200">.env</code> and restart Vite.</li>
            </ol>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-950/50 px-3.5 py-3 text-xs text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-rosegold-200"
              >
                Admin Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-romance"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-rosegold-200"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="input-romance"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-romance mt-2 w-full justify-center py-3.5"
            >
              <Lock className="h-4 w-4" />
              {submitting ? 'Signing In...' : 'Enter Memory Studio'}
            </button>

            <div className="flex items-center justify-center gap-2 pt-3 text-[11px] text-rosegold-300/75">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Public registration is disabled. Protected by Supabase RLS.</span>
            </div>
          </form>
        )}

        <div className="mt-6 border-t border-rosegold-400/15 pt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-cream-200/75 transition-colors hover:text-blush-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Anniversary Website
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
