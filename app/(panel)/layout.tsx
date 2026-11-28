'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, tokens } from '@/lib/api';
const links = [
  { href: '/applications', label: 'Seller applications' },
  { href: '/users', label: 'Users' },
  { href: '/categories', label: 'Categories' },
];

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      if (!tokens.get()) return router.replace('/login');
      try {
        const { data } = await api.get<{ role: string }>('/users/me');
        if (data.role !== 'admin') throw new Error('not admin');
        setReady(true);
      } catch {
        tokens.clear();
        router.replace('/login');
      }
    })();
  }, [router]);

  if (!ready) return <p className="p-8">Loading...</p>;

  return (
    <div className="mx-auto max-w-5xl p-4">
      <header className="mb-6 flex items-center justify-between border-b pb-3">
        <nav className="flex gap-4">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={pathname.startsWith(l.href) ? 'font-bold text-teal-700' : 'text-gray-600'}>
              {l.label}
            </Link>
          ))}
        </nav>
        <button
          className="text-sm text-gray-600 underline"
          onClick={async () => {
            const t = tokens.get();
            try {
              if (t) await api.post('/auth/logout', { refreshToken: t.refreshToken });
            } catch {}
            tokens.clear();
            router.replace('/login');
          }}
        >
          Logout
        </button>
      </header>
      {children}
    </div>
  );
}