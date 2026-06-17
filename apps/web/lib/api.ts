const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register'];

async function parseErrorBody(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (typeof body?.error === 'string') return body.error;
    if (typeof body?.message === 'string') return body.message;
  } catch {
    // risposta non JSON
  }
  return `Errore ${response.status}`;
}

export async function apiFetch<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const headers = new Headers({ 'Content-Type': 'application/json' });
  if (options.headers) {
    new Headers(options.headers as HeadersInit).forEach((v, k) => headers.set(k, v));
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Impossibile contattare il server API. Verifica che api-gateway sia avviato su http://localhost:4000'
    );
  }

  if (!response.ok) {
    const errorMessage = await parseErrorBody(response);

    if (response.status === 401) {
      const isAuthRequest = AUTH_ENDPOINTS.some((path) => endpoint.startsWith(path));
      if (!isAuthRequest && token) {
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
        throw new Error('Sessione scaduta');
      }
      throw new Error(errorMessage);
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
