'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api, errorMessage, tokens } from '@/lib/api';

export default function Login() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post('/auth/login', { phone, password });
      if (data.user.role !== 'admin') {
        setError('Ye panel sirf admin ke liye hai.');
        return;
      }
      tokens.set({ accessToken: data.accessToken, refreshToken: data.refreshToken });
      router.replace('/applications');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-3 p-6">
      <h1 className="text-2xl font-bold">Local Market Admin</h1>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className="rounded border p-2" placeholder="Phone (03XXXXXXXXX)" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <input className="rounded border p-2" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={busy} className="rounded bg-teal-700 p-2 font-semibold text-white disabled:opacity-60">
          {busy ? 'Wait...' : 'Login'}
        </button>
      </form>
    </main>
  );
}