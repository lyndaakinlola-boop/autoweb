import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { AutoWebLogo } from '../../components/AutoWebLogo';
import { useAutoWeb } from '../../context/AutoWebContext';
import { useToast } from '../../context/ToastContext';
import { isSupabaseConfigured, signInAdmin } from '../../lib/api';

export const AdminLoginPage: React.FC = () => {
  const { admin, setAdminLocal } = useAutoWeb();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (admin) return <Navigate to="/admin" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await signInAdmin(email, password);
      setAdminLocal(session);
      showToast('Signed in to AutoWeb Admin Console.');
      navigate('/admin');
    } catch (err) {
      const m = err instanceof Error ? err.message : 'Login failed.';
      setError(m);
      showToast(m, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <AutoWebLogo variant="dark" size="md" />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0B1120] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>AutoWeb Admin Console</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold text-[#0B1120]">Administrator Login</h1>
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-5 rounded-lg border border-sky-200 bg-sky-50 p-3 text-[11px] leading-relaxed text-[#0B1120]">
            <strong>Local Preview Mode:</strong> Supabase <code>.env</code> is not configured yet.
            Preview login: <code>admin@autoweb.studio</code> / <code>AutoWebAdmin2026!</code>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#0B1120] py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};
