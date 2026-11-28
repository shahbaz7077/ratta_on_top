'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import type { AdminUser, Page } from '@/lib/types';

export default function Users() {
  const qc = useQueryClient();
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  const list = useQuery({
    queryKey: ['users', q, status, page],
    queryFn: async () =>
      (await api.get<Page<AdminUser>>('/admin/users', { params: { q: q || undefined, status: status || undefined, page, limit: 20 } })).data,
  });

  const setUserStatus = useMutation({
    mutationFn: (v: { id: string; status: 'active' | 'suspended' | 'banned'; reason?: string }) =>
      api.patch(`/admin/users/${v.id}/status`, { status: v.status, reason: v.reason }),
    onSuccess: () => {
      setError('');
      qc.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (e) => setError(errorMessage(e)),
  });

  const totalPages = list.data ? Math.max(1, Math.ceil(list.data.total / list.data.limit)) : 1;

  return (
    <div>
      <form
        className="mb-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setQ(text.trim());
        }}
      >
        <input className="flex-1 rounded border p-2" placeholder="Naam ya phone search karein" value={text} onChange={(e) => setText(e.target.value)} />
        <select className="rounded border p-2" value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
          <option value="">Sab</option>
          <option value="active">active</option>
          <option value="suspended">suspended</option>
          <option value="banned">banned</option>
        </select>
        <button className="rounded bg-teal-700 px-4 text-white">Search</button>
      </form>

      {error && <p className="mb-2 text-red-600">{error}</p>}
      {list.isLoading ? (
        <p>Loading...</p>
      ) : list.isError ? (
        <p className="text-red-600">{errorMessage(list.error)}</p>
      ) : (
        <>
          <table className="w-full rounded border bg-white text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2">Naam</th>
                <th className="p-2">Phone</th>
                <th className="p-2">Role</th>
                <th className="p-2">Status</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {list.data?.items.map((u) => {
                const locked = u.role === 'admin' || u.status === 'banned';
                return (
                  <tr key={u.id} className="border-t">
                    <td className="p-2">{u.name}</td>
                    <td className="p-2">{u.phone}</td>
                    <td className="p-2">{u.role}</td>
                    <td className="p-2">{u.status}</td>
                    <td className="p-2">
                      {!locked && (
                        <div className="flex gap-2">
                          {u.status === 'active' ? (
                            <button className="rounded border px-2 py-1" onClick={() => setUserStatus.mutate({ id: u.id, status: 'suspended' })}>
                              Suspend
                            </button>
                          ) : (
                            <button className="rounded border px-2 py-1" onClick={() => setUserStatus.mutate({ id: u.id, status: 'active' })}>
                              Activate
                            </button>
                          )}
                          <button
                            className="rounded bg-red-600 px-2 py-1 text-white"
                            onClick={() => {
                              const reason = window.prompt(`${u.name} ko BAN karein? Ye wapis nahi hota. Wajah likhein:`);
                              if (reason) setUserStatus.mutate({ id: u.id, status: 'banned', reason });
                            }}
                          >
                            Ban
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span>Total: {list.data?.total}</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded border px-3 py-1 disabled:opacity-40">Prev</button>
              <span>{page} / {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="rounded border px-3 py-1 disabled:opacity-40">Next</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}