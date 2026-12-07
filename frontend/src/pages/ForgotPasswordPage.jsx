import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { Logo } from '../components/ui/Logo.jsx';
import { api } from '../api/client.js';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setNotice(data.message);
    } catch (err) {
      setNotice(
        err?.response?.data?.message ||
          'Automated email reset is not configured in this environment. No email was sent.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F6F4] flex flex-col justify-between p-6">
      <div className="max-w-7xl w-full mx-auto">
        <Link to="/">
          <Logo size="md" />
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto bg-white border border-[#E7E7E5] rounded-3xl p-8 shadow-sm my-10">
        <h1 className="font-display text-2xl font-extrabold text-[#111111]">
          Reset Password
        </h1>
        <p className="text-sm text-[#737373] mt-1.5">
          Check password recovery availability for this BriefReady deployment.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reset-email"
              className="block text-xs font-medium text-[#111111] mb-1.5"
            >
              Account Email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.dev"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] bg-white text-sm focus:outline-none focus:border-[#7357FF]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#111111] hover:bg-[#2a2a2a] text-white text-sm font-medium transition-colors"
          >
            {loading ? 'Checking...' : 'Check Recovery Options'}
          </button>
        </form>

        {notice && (
          <div className="mt-5 p-4 rounded-xl bg-[#E7A23B]/10 border border-[#E7A23B]/30 text-xs text-[#111111] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#B87714] shrink-0 mt-0.5" />
            <p className="leading-relaxed">{notice}</p>
          </div>
        )}

        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#7357FF] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </div>

      <div />
    </div>
  );
}
