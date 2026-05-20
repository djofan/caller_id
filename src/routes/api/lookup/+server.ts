import type { RequestHandler } from '@sveltejs/kit';
import { json, error } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ url }) => {
  const phone = url.searchParams.get('phone');
  const apiKey = url.searchParams.get('apiKey');

  if (!phone || !apiKey) {
    throw error(400, 'Parameter phone dan apiKey diperlukan');
  }

  const clean = phone.replace(/\D/g, '');

  try {
    const res = await fetch(`https://callerapi.com/api/phone/${clean}`, {
      headers: {
        'X-Auth': apiKey,
        'Accept': 'application/json'
      }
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
