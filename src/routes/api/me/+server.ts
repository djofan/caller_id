import type { RequestHandler } from '@sveltejs/kit';
import { json, error } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ url }) => {
  const apiKey = url.searchParams.get('apiKey');

  if (!apiKey) {
    throw error(400, 'Parameter apiKey diperlukan');
  }

  try {
    const res = await fetch('https://callerapi.com/api/me', {
      headers: { 'X-Auth': apiKey, 'Accept': 'application/json' }
    });

    if (!res.ok) {
      throw error(res.status, `CallerAPI error: ${res.statusText}`);
    }

    const data = await res.json();
    return json(data);
  } catch (e: any) {
    if (e.status) throw e;
    throw error(500, e.message || 'Gagal menghubungi CallerAPI');
  }
};
