import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Logo } from '../components/ui/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { extractErrorMessage } from '../api/client.js';

export function SignupPage() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await signup(name.trim(), email.trim(), password);
      showToast('Account created! Welcome to BriefReady.', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not create account.'));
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
          to="/login"
          className="text-sm font-medium text-[#525252] hover:text-[#111111]"
        >
          Already registered? <span className="text-[#7357FF]">Sign In</span>
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto bg-white border border-[#E7E7E5] rounded-3xl p-8 shadow-sm my-10">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono-meta text-[#238B64] mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>CREATE WORKSPACE</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#111111]">
          Start clarifying briefs
        </h1>
        <p className="text-sm text-[#737373] mt-1.5">
          Every project is private to your account and persisted securely in
          MongoDB.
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
              htmlFor="signup-name"
              className="block text-xs font-medium text-[#111111] mb-1.5"
            >
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Maya Lin"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] bg-white text-sm focus:outline-none focus:border-[#7357FF] focus:ring-2 focus:ring-[#7357FF]/15"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-medium text-[#111111] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maya@studio.dev"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] bg-white text-sm focus:outline-none focus:border-[#7357FF] focus:ring-2 focus:ring-[#7357FF]/15"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-xs font-medium text-[#111111] mb-1.5"
            >
              Password (minimum 8 characters)
            </label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] bg-white text-sm focus:outline-none focus:border-[#7357FF] focus:ring-2 focus:ring-[#7357FF]/15"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 py-3 rounded-xl bg-[#7357FF] hover:bg-[#5f43eb] text-white font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-[#737373]">
        Only essential account fields are collected.
      </p>
    </div>
  );
}
