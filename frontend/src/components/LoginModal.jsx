import React, { useState } from 'react';
import { Lock, ShieldCheck, Eye } from 'lucide-react';
import { loginCommittee, seedUsers } from '../services/api';

export default function LoginModal({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSeedDemoAccounts = async () => {
    setError('');
    setInfo('');
    try {
      const { data } = await seedUsers();
      setInfo(
        data.credentials
          ? `Demo ready — Admin: ${data.credentials.admin} | Viewer: ${data.credentials.viewer}`
          : data.message
      );
    } catch (err) {
      setError('Could not initialize demo users. Ensure backend & MongoDB are running.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await loginCommittee({ email, password });
      localStorage.setItem('masjid_token', data.token);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-7 shadow-xl border border-stone-200">
        <div className="flex items-center gap-3 pb-4 border-b border-stone-200">
          <div className="p-2.5 rounded-xl bg-emerald-950 text-amber-400">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-stone-900">Committee Sign In</h2>
            <p className="text-xs text-stone-500">Masjid Extension Fund Portal</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-sm">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}
          {info && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
              {info}
            </div>
          )}

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Committee Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@masjidfund.org"
              className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-950 text-white font-semibold shadow transition disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Sign In to Portal'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-700" /> Admin: Full Edit
          </span>
          <span className="flex items-center gap-1">
            <Eye className="w-4 h-4 text-stone-600" /> Viewer: Read-Only
          </span>
          <button
            type="button"
            onClick={handleSeedDemoAccounts}
            className="text-emerald-800 font-semibold hover:underline"
          >
            Create Demo Users
          </button>
        </div>
      </div>
    </div>
  );
}