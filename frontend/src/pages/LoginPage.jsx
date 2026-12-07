import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Lock } from 'lucide-react';
import { Logo } from '../components/ui/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { extractErrorMessage } from '../api/client.js';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      showToast('Signed in to BriefReady.', 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F6F4] flex flex-col justify-between p-6">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link to="/">
          <Logo size="md" />
        </Link>
        <Link
          to="/signup"
          className="text-sm font-medium text-[#525252] hover:text-[#111111]"
        >
          Need an account? <span className="text-[#7357FF]">Sign Up</span>
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto bg-white border border-[#E7E7E5] rounded-3xl p-8 shadow-sm my-10">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono-meta text-[#737373] mb-3">
          <Lock className="w-3.5 h-3.5 text-[#7357FF]" />
          <span>WORKSPACE ACCESS</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#111111]">
          Welcome back
        </h1>
        <p className="text-sm text-[#737373] mt-1.5">
          Sign in to access your projects, clarification sessions, and
          specifications.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 p-3.5 rounded-xl bg-[#D95757]/10 border border-[#D95757]/25 text-xs text-[#D95757] font-medium"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-medium text-[#111111] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@studio.dev"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] bg-white text-sm focus:outline-none focus:border-[#7357FF] focus:ring-2 focus:ring-[#7357FF]/15"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-[#111111]"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-[#7357FF] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] bg-white text-sm focus:outline-none focus:border-[#7357FF] focus:ring-2 focus:ring-[#7357FF]/15"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 py-3 rounded-xl bg-[#7357FF] hover:bg-[#5f43eb] text-white font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-[#737373]">
        Protected by bcrypt password hashing & JWT session isolation.
      </p>
    </div>
  );
}
