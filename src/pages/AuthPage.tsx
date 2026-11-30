import React, { useState } from 'react';
import { Wallet } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export const AuthPage: React.FC = () => {
  const { login, register, resetPassword } = useFinance();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else if (mode === 'register') {
        await register(name, email, password);
      } else {
        await resetPassword(email);
        setInfo('Password reset link sent to your email.');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">FINORA</h1>
            <p className="text-xs text-slate-400">Personal Finance Platform</p>
          </div>
        </div>

        {error && <div className="mb-4 p-3 rounded-xl bg-rose-500/10 text-rose-400 text-xs">{error}</div>}
        {info && <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 text-emerald-400 text-xs">{info}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
          />
          {mode !== 'reset' && (
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          )}

          <button
            disabled={busy}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition disabled:opacity-50"
          >
            {busy
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 flex justify-between text-xs text-slate-400">
          {mode === 'login' ? (
            <>
              <button onClick={() => setMode('register')} className="hover:text-white">
                Create account
              </button>
              <button onClick={() => setMode('reset')} className="hover:text-white">
                Forgot password?
              </button>
            </>
          ) : (
            <button onClick={() => setMode('login')} className="hover:text-white">
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
};