import { put, head } from '@vercel/blob';
import { randomUUID } from 'node:crypto';

export async function POST(request) {
  const body = await request.text();
  if (Buffer.byteLength(body) > 4e6) return new Response('too large', { status: 413 });
  try { if (!JSON.parse(body).name) throw 0; } catch { return new Response('bad data', { status: 400 }); }
  const id = randomUUID().replaceAll('-', '').slice(0, 16);
  await put(`gifts/${id}.json`, body, { access: 'public', addRandomSuffix: false, contentType: 'application/json' });
  return Response.json({ id });
}

export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[a-f0-9]{16}$/.test(id)) return new Response('not found', { status: 404 });
  try {
    const file = await head(`gifts/${id}.json`);
    const r = await fetch(file.url);
    if (!r.ok) throw 0;
    return new Response(r.body, { headers: { 'Content-Type': 'application/json' } });
  } catch { return new Response('not found', { status: 404 }); }
}
