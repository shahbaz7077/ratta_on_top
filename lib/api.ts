import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

const BASE = process.env.NEXT_PUBLIC_API_URL;
type Tokens = { accessToken: string; refreshToken: string };
const KEY = 'admin_tokens';

export const tokens = {
  get(): Tokens | null {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as Tokens) : null;
    } catch {
      return null;
    }
  },
  set: (t: Tokens) => localStorage.setItem(KEY, JSON.stringify(t)),
  clear: () => localStorage.removeItem(KEY),
};

export const api = axios.create({ baseURL: BASE, timeout: 15000 });

export function errorMessage(e: unknown): string {
  const err = e as AxiosError<{ message?: string | string[] }>;
  if (!err.response) return 'Server se connection nahi ho raha. Backend chalu hai?';
  const m = err.response.data?.message;
  return Array.isArray(m) ? m.join(', ') : (m ?? 'Kuch ghalat ho gaya');
}

api.interceptors.request.use((config) => {
  const t = tokens.get();
  if (t) config.headers.Authorization = `Bearer ${t.accessToken}`;
  return config;
});

// Access token 15 minute ka hai; 401 par ek dafa refresh try hota hai.
let refreshing: Promise<string | null> | null = null;
async function refresh(): Promise<string | null> {
  const t = tokens.get();
  if (!t) return null;
  try {
    const { data } = await axios.post<Tokens>(`${BASE}/auth/refresh`, { refreshToken: t.refreshToken });
    tokens.set({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    return data.accessToken;
  } catch {
    tokens.clear();
    window.location.href = '/login';
    return null;
  }
}

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (error.response?.status === 401 && original && !original._retry && !original.url?.includes('/auth/')) {
      original._retry = true;
      refreshing ??= refresh().finally(() => {
        refreshing = null;
      });
      const token = await refreshing;
      if (token) {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  },
);