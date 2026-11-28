'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import type { Application, Page } from '@/lib/types';

const STATUSES = ['pending', 'approved', 'rejected'] as const;

export default function Applications() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('pending');
  const [error, setError] = useState('');

  const list = useQuery({
    queryKey: ['apps', status],
    queryFn: async () =>
      (await api.get<Page<Application>>('/admin/seller-applications', { params: { status, limit: 50 } })).data,
  });

  const review = useMutation({
    mutationFn: (v: { id: string; decision: 'approved' | 'rejected'; reason?: string }) =>
      api.patch(`/admin/seller-applications/${v.id}`, { decision: v.decision, reason: v.reason }),
    onSuccess: () => {
      setError('');
      qc.invalidateQueries({ queryKey: ['apps'] });
    },
    onError: (e) => setError(errorMessage(e)),
  });

  return (
    <div>
      <div className="mb-4 flex gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`rounded-full border px-4 py-1 text-sm ${status === s ? 'bg-teal-700 text-white' : 'bg-white'}`}
          >
            {s}
          </button>
        ))}
      </div>
      {error && <p className="mb-2 text-red-600">{error}</p>}
      {list.isLoading ? (
        <p>Loading...</p>
      ) : list.isError ? (
        <p className="text-red-600">{errorMessage(list.error)}</p>
      ) : list.data?.items.length === 0 ? (
        <p className="text-gray-500">Koi application nahi.</p>
      ) : (
        <table className="w-full rounded border bg-white text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2">Dukan</th>
              <th className="p-2">User</th>
              <th className="p-2">Date</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {list.data?.items.map((a) => (
              <tr key={a.id} className="border-t align-top">
                <td className="p-2">
                  <div className="font-semibold">{a.shopName}</div>
                  <div className="text-gray-500">{a.description}</div>
                </td>
                <td className="p-2">
                  {a.user.name}
                  <div className="text-gray-500">{a.user.phone}</div>
                </td>
                <td className="p-2">{new Date(a.createdAt).toLocaleDateString()}</td>
                <td className="p-2">
                  {a.approvalStatus === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        className="rounded bg-teal-700 px-3 py-1 text-white"
                        onClick={() => review.mutate({ id: a.id, decision: 'approved' })}
                      >
                        Approve
                      </button>
                      <button
                        className="rounded bg-red-600 px-3 py-1 text-white"
                        onClick={() => {
                          const reason = window.prompt('Reject ki wajah (kam az kam 3 characters):');
                          if (reason) review.mutate({ id: a.id, decision: 'rejected', reason });
                        }}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}