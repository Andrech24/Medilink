export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export async function api(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Error HTTP ${res.status}`);
  }
  return res.json();
}

export async function post(path: string, body: unknown = {}) {
  return api(path, { method: 'POST', body: JSON.stringify(body) });
}
export async function patch(path: string, body: unknown = {}) {
  return api(path, { method: 'PATCH', body: JSON.stringify(body) });
}
