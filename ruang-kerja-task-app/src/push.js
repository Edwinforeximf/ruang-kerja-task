/* Web Push (VAPID + enkripsi aes128gcm, RFC 8291) tanpa pustaka. Kunci VAPID dibuat otomatis
   dan disimpan di Sheet (profiles/sys:vapid, tidak pernah dikirim ke browser). */
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function unb64u(s) {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const b = atob(s), a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a;
}
function cat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  parts.forEach((p) => { out.set(p, o); o += p.length; });
  return out;
}
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}

let vapidCache = null;
async function getVapid(env, H) {
  if (vapidCache) return vapidCache;
  const d = await H.getData(env, true);
  let rec = (d.data.profiles || {})['sys:vapid'];
  if (!rec || !rec.priv) {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    rec = { priv: JSON.stringify(await crypto.subtle.exportKey('jwk', kp.privateKey)), pub: b64u(await crypto.subtle.exportKey('raw', kp.publicKey)) };
    await H.script(env, { action: 'write', ops: [{ c: 'profiles', id: 'sys:vapid', op: 'set', data: rec }] });
    H.resetMemo();
  }
  const key = await crypto.subtle.importKey('jwk', JSON.parse(rec.priv), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  vapidCache = { key: key, pub: rec.pub };
  return vapidCache;
}

async function vapidHeader(endpoint, env, H) {
  const v = await getVapid(env, H);
  const head = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64u(enc.encode(JSON.stringify({
    aud: new URL(endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: 'mailto:' + (String(env.OWNER_EMAIL || '').trim() || 'admin@example.com')
  })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, v.key, enc.encode(head + '.' + claims));
  return 'vapid t=' + head + '.' + claims + '.' + b64u(sig) + ', k=' + v.pub;
}

export async function encryptPayload(sub, payload) {
  const uaPub = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
  const prk = await hkdf(auth, shared, cat(enc.encode('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, prk, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, prk, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, cat(enc.encode(payload), new Uint8Array([2]))));
  const hdr = new Uint8Array(21);
  hdr.set(salt, 0);
  new DataView(hdr.buffer).setUint32(16, 4096);
  hdr[20] = 65;
  return cat(hdr, asPub, ct);
}

async function sendOne(sub, payload, env, H) {
  const body = await encryptPayload(sub, payload);
  const r = await fetch(sub.endpoint, {
    method: 'POST',
    headers: { 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '86400', urgency: 'high', authorization: await vapidHeader(sub.endpoint, env, H) },
    body: body
  });
  return r.status;
}

const PID = 'push:';
async function sendTo(env, H, userId, text, d) {
  const profiles = (d || (await H.getData(env, false))).data.profiles || {};
  const rec = profiles[PID + userId];
  const subs = (rec && rec.subs) || [];
  if (!subs.length) return [];
  const payload = JSON.stringify({ title: 'QuickPro Marketing Task', body: text, url: '/' });
  const codes = [], dead = [];
  for (const s of subs) {
    let code = 0;
    try { code = await sendOne(s, payload, env, H); } catch (e) { code = 0; }
    codes.push(code);
    if (code === 404 || code === 410) dead.push(s.endpoint);
  }
  if (dead.length) {
    await H.script(env, { action: 'write', ops: [{ c: 'profiles', id: PID + userId, op: 'set', data: { subs: subs.filter((s) => dead.indexOf(s.endpoint) < 0) } }] });
    H.resetMemo();
  }
  return codes;
}

/* Dipanggil setelah /api/write: kirim push untuk notifikasi baru. */
export async function pushNotify(ops, me, env, H) {
  const by = {};
  ops.forEach((o) => {
    if (o.c === 'notifs' && o.op === 'set' && o.data && o.data.to && o.data.to !== me.id && !o.data.read) {
      (by[o.data.to] = by[o.data.to] || []).push(String(o.data.text || 'Ada pembaruan').slice(0, 140));
    }
  });
  const ids = Object.keys(by).slice(0, 20);
  if (!ids.length) return;
  const d = await H.getData(env, false);
  for (const id of ids) {
    const t = by[id];
    await sendTo(env, H, id, t.length > 1 ? t[0] + ' (+' + (t.length - 1) + ' lagi)' : t[0], d);
  }
}

/* Rute /api/push/* untuk pengguna yang sudah login. */
export async function pushApi(path, request, me, env, H) {
  const J = H.J;
  if (path === '/api/push/key' && request.method === 'GET') return J({ key: (await getVapid(env, H)).pub });
  if (request.method !== 'POST') return J({ error: 'Tidak ditemukan' }, 404);
  let b = {};
  try { b = JSON.parse(await request.text()); } catch (e) { return J({ error: 'JSON tidak valid' }, 400); }
  const prof = (await H.getData(env, true)).data.profiles || {};
  const cur = ((prof[PID + me.id] || {}).subs || []).slice();
  const write = async (subs) => {
    await H.script(env, { action: 'write', ops: [{ c: 'profiles', id: PID + me.id, op: 'set', data: { subs: subs } }] });
    H.resetMemo();
  };
  if (path === '/api/push/sub') {
    const s = b.sub || {};
    const k = s.keys || {};
    if (typeof s.endpoint !== 'string' || s.endpoint.indexOf('https://') !== 0 || s.endpoint.length > 700 || typeof k.p256dh !== 'string' || typeof k.auth !== 'string' || k.p256dh.length > 200 || k.auth.length > 100) return J({ error: 'Langganan tidak valid' }, 400);
    const subs = [{ endpoint: s.endpoint, keys: { p256dh: k.p256dh, auth: k.auth } }].concat(cur.filter((x) => x.endpoint !== s.endpoint)).slice(0, 5);
    await write(subs);
    return J({ ok: true });
  }
  if (path === '/api/push/unsub') {
    await write(cur.filter((x) => x.endpoint !== (b.endpoint || '')));
    return J({ ok: true });
  }
  if (path === '/api/push/test') {
    const codes = await sendTo(env, H, me.id, 'Notifikasi aktif. Kamu akan dikabari di sini.', { data: { profiles: Object.assign({}, prof, { [PID + me.id]: { subs: cur } }) } });
    return J({ ok: codes.some((c) => c >= 200 && c < 300), codes: codes });
  }
  return J({ error: 'Tidak ditemukan' }, 404);
}

/* Service worker (menggantikan versi di pwa.js): cache statis + tampilkan push. */
const SW = `
const V = 'rkt-v3';
const STATIC = ['/styles.css', '/app.js', '/backend.js'];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || STATIC.indexOf(u.pathname) < 0) return;
  e.respondWith(fetch(r).then((res) => {
    if (res.ok) { const c = res.clone(); caches.open(V).then((ca) => ca.put(r, c)); }
    return res;
  }).catch(() => caches.match(r)));
});
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch (x) { d = {}; }
  e.waitUntil(self.registration.showNotification(d.title || 'QuickPro Marketing Task', { body: d.body || '', icon: '/icons/qp.png', badge: '/icons/qp.png', data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
`;

export function pushSw(p) {
  if (p !== '/sw.js') return null;
  return new Response(SW, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache', 'service-worker-allowed': '/' } });
}
