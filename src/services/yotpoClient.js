import fetch from 'node-fetch';

const base = 'https://api.yotpo.com/core/v3';

export async function sendCustomEvent({ storeId, token, customer, eventName, properties, occurredAt }) {
  const url = `${base}/stores/${storeId}/customer_events?access_token=${token}`;

  const body = {
    customer,
    events: [
      {
        name: eventName,
        occurred_at: occurredAt || new Date().toISOString(),
        properties
      }
    ]
  };

  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`Yotpo error ${res.status}: ${text}`);
    err.status = res.status;
    err.body = text;
    throw err;
  }
  return text ? JSON.parse(text) : { ok: true };
}
