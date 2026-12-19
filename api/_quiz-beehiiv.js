import { fetchWithTimeout } from './_signup-security.js';

export function subscriptions(path, body) {
  const publication = process.env.BEEHIIV_PUBLICATION_ID || 'pub_493c9454-ead1-40c6-b28b-81d4d81a63aa';
  return fetchWithTimeout(`https://api.beehiiv.com/v2/publications/${publication}/subscriptions${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${process.env.BEEHIIV_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    redirect: 'error',
  });
}

export function fieldsOf(subscription) {
  return Object.fromEntries((subscription.custom_fields || []).map(({ name, value }) => [name, value]));
}
