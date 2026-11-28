'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import type { Category } from '@/lib/types';

export default function Categories() {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const list = useQuery({
    queryKey: ['categories-admin'],
    queryFn: async () => (await api.get<Category[]>('/categories/all')).data,
  });

  const done = () => {
    setError('');
    qc.invalidateQueries({ queryKey: ['categories-admin'] });
  };

  const create = useMutation({
    mutationFn: (n: string) => api.post('/categories', { name: n }),
    onSuccess: () => {
      setName('');
      done();
    },
    onError: (e) => setError(errorMessage(e)),
  });

  const update = useMutation({
    mutationFn: (v: { id: string; name?: string; isActive?: boolean }) =>
      api.patch(`/categories/${v.id}`, { name: v.name, isActive: v.isActive }),
    onSuccess: done,
    onError: (e) => setError(errorMessage(e)),
  });

  return (
    <div>
      <form
        className="mb-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim().length >= 2) create.mutate(name.trim());
        }}
      >
        <input
          className="flex-1 rounded border bg-white p-2 text-gray-900"
          placeholder="New category name (e.g. Clothes)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="rounded bg-teal-700 px-4 text-white disabled:opacity-50" disabled={create.isPending}>
          Add
        </button>
      </form>

      {error && <p className="mb-2 text-red-600">{error}</p>}

      {list.isLoading ? (
        <p>Loading...</p>
      ) : list.isError ? (
        <p className="text-red-600">{errorMessage(list.error)}</p>
      ) : (
        <table className="w-full rounded border bg-white text-left text-sm text-gray-900">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2">Name</th>
              <th className="p-2">Slug</th>
              <th className="p-2">Status</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {list.data?.length === 0 && (
              <tr>
                <td className="p-4 text-center text-gray-500" colSpan={4}>
                  No categories yet. Add one above.
                </td>
              </tr>
            )}
            {list.data?.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-2">{c.name}</td>
                <td className="p-2 text-gray-500">{c.slug}</td>
                <td className="p-2">{c.isActive ? 'active' : 'hidden'}</td>
                <td className="p-2">
                  <div className="flex gap-2">
                    <button
                      className="rounded border px-2 py-1"
                      onClick={() => {
                        const n = window.prompt('New name:', c.name);
                        if (n && n.trim().length >= 2 && n.trim() !== c.name) update.mutate({ id: c.id, name: n.trim() });
                      }}
                    >
                      Rename
                    </button>
                    <button className="rounded border px-2 py-1" onClick={() => update.mutate({ id: c.id, isActive: !c.isActive })}>
                      {c.isActive ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}