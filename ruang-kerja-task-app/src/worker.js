/* Ruang Kerja Task - Cloudflare Worker
   - Menyajikan file statis (public/) lewat binding ASSETS.
   - API di /api/*: login lewat Cloudflare Access, data disimpan di Google Sheets
     melalui Google Apps Script (apps-script/Code.gs). */

const COLLS = ['tasks', 'projects', 'options', 'members', 'requests', 'columns', 'comments', 'meta', 'invites', 'notifs', 'profiles'];
const CLIENT_BLOCKED = ['profiles'];                 // hanya server yang menulis
const ADMIN_ONLY = ['members', 'columns', 'meta', 'invites'];
const CACHE_MS = 3000;
const MAX_BODY = 300 * 1024;
const MAX_OPS = 60;

let memo = { t: 0, v: -1, data: null };
let jwksMemo = { t: 0, keys: null };

const J = (obj, status) => new Response(JSON.stringify(obj), {
  status: status || 200,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

/* ---------- Identitas (Cloudflare Access) ---------- */
const b64uBytes = (s) => {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const b64uJson = (s) => JSON.parse(new TextDecoder().decode(b64uBytes(s)));

async function getJwks(env) {
  if (jwksMemo.keys && Date.now() - jwksMemo.t < 3600e3) return jwksMemo.keys;
  const r = await fetch('https://' + env.ACCESS_TEAM_DOMAIN + '/cdn-cgi/access/certs');
  if (!r.ok) throw new Error('jwks');
  jwksMemo = { t: Date.now(), keys: (await r.json()).keys || [] };
  return jwksMemo.keys;
}

async function emailFromAccess(request, env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const header = b64uJson(parts[0]), payload = b64uJson(parts[1]);
    if (!payload.exp || payload.exp < Date.now() / 1000) return null;
    if (payload.iss !== 'https://' + env.ACCESS_TEAM_DOMAIN) return null;
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (aud.indexOf(env.ACCESS_AUD) < 0) return null;
    const jwk = (await getJwks(env)).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
    return ok && payload.email ? String(payload.email).toLowerCase() : null;
  } catch (e) { return null; }
}

async function sha256Hex(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const list = (s) => String(s || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);

async function getUser(request, env) {
  let email = null;
  const host = new URL(request.url).hostname;
  if (env.DEV_EMAIL && (host === 'localhost' || host === '127.0.0.1')) email = String(env.DEV_EMAIL).toLowerCase();
  else email = await emailFromAccess(request, env);
  if (!email) return null;
  const isOwner = email === String(env.OWNER_EMAIL || '').trim().toLowerCase();
  return {
    id: 'u' + (await sha256Hex(email)).slice(0, 20),
    email: email,
    isOwner: isOwner,
    canEdit: isOwner || list(env.EDITOR_EMAILS).indexOf(email) >= 0
  };
}

/* ---------- Apps Script (Google Sheets) ---------- */
async function script(env, payload) {
  if (!env.APPS_SCRIPT_URL || !env.APPS_SCRIPT_SECRET) throw new Error('Apps Script belum dikonfigurasi');
  const r = await fetch(env.APPS_SCRIPT_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'content-type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.assign({ secret: env.APPS_SCRIPT_SECRET }, payload))
  });
  const text = await r.text();
  let out;
  try { out = JSON.parse(text); } catch (e) { throw new Error('Balasan Apps Script tidak valid'); }
  if (out.error) throw new Error(out.error);
  return out;
}

async function getData(env, force) {
  if (!force && memo.data && Date.now() - memo.t < CACHE_MS) return memo;
  const r = await script(env, { action: 'read' });
  memo = { t: Date.now(), v: r.v, data: r.data || {} };
  return memo;
}

function viewFor(data, me) {
  const out = {};
  COLLS.forEach((c) => { out[c] = data[c] || {}; });
  const pick = (coll, fn) => {
    const o = {};
    Object.keys(out[coll]).forEach((id) => { if (fn(out[coll][id], id)) o[id] = out[coll][id]; });
    out[coll] = o;
  };
  pick('notifs', (d) => d && d.to === me.id);
  if (!me.canEdit) {
    pick('requests', (d, id) => id === me.id);
    pick('invites', (d) => d && String(d.email || '').toLowerCase() === me.email);
  }
  return out;
}

/* ---------- Validasi tulisan ---------- */
function allowed(op, me) {
  if (!op || COLLS.indexOf(op.c) < 0 || typeof op.id !== 'string' || !op.id || op.id.length > 200) return false;
  if (['set', 'update', 'delete'].indexOf(op.op) < 0) return false;
  if (op.op !== 'delete' && (!op.data || typeof op.data !== 'object' || Array.isArray(op.data))) return false;
  if (CLIENT_BLOCKED.indexOf(op.c) >= 0) return false;
  if (me.canEdit) return true;
  if (ADMIN_ONLY.indexOf(op.c) >= 0) return false;
  if (op.c === 'requests') return op.id === me.id;
  if (op.c === 'options' && op.op === 'set' && op.data.group === 'team') return false;
  return true;
}

/* ---------- Rute API ---------- */
async function handleApi(request, env, url) {
  const me = await getUser(request, env);
  if (!me) return J({ error: 'Belum login atau Cloudflare Access belum dikonfigurasi' }, 401);
  const path = url.pathname;

  try {
    if (path === '/api/me' && request.method === 'GET') {
      const d = await getData(env, false);
      let prof = (d.data.profiles || {})[me.id];
      if (!prof) {
        const nm = me.email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
        prof = { id: me.id, email: me.email, name: nm };
        await script(env, { action: 'write', ops: [{ c: 'profiles', id: me.id, op: 'set', data: prof }] });
        memo.t = 0;
      }
      return J({ id: me.id, name: prof.name || '', avatarUrl: '', isOwner: me.isOwner, canEdit: me.canEdit, email: me.email, canWrite: true });
    }

    if (path === '/api/data' && request.method === 'GET') {
      const d = await getData(env, false);
      const since = Number(url.searchParams.get('v'));
      if (since === d.v) return J({ v: d.v, unchanged: true });
      return J({ v: d.v, data: viewFor(d.data, me) });
    }

    if (path === '/api/profiles' && request.method === 'GET') {
      const d = await getData(env, false);
      const ids = String(url.searchParams.get('ids') || '').split(',').filter(Boolean).slice(0, 200);
      const out = {};
      ids.forEach((id) => {
        const p = (d.data.profiles || {})[id];
        if (p) out[id] = { name: p.name || '', avatarUrl: '', email: p.email || '' };
      });
      return J(out);
    }

    if (path === '/api/write' && request.method === 'POST') {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return J({ error: 'Terlalu besar' }, 413);
      let body;
      try { body = JSON.parse(raw); } catch (e) { return J({ error: 'JSON tidak valid' }, 400); }
      const ops = Array.isArray(body.ops) ? body.ops : [];
      if (!ops.length || ops.length > MAX_OPS) return J({ error: 'Jumlah operasi tidak valid' }, 400);
      for (const op of ops) if (!allowed(op, me)) return J({ error: 'Tidak diizinkan' }, 403);
      const clean = ops.map((o) => ({ c: o.c, id: o.id, op: o.op, data: o.data }));
      const r = await script(env, { action: 'write', ops: clean });
      memo.t = 0;
      return J({ ok: true, v: r.v });
    }

    return J({ error: 'Tidak ditemukan' }, 404);
  } catch (e) {
    return J({ error: String(e && e.message || e) }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return handleApi(request, env, url);
    return env.ASSETS.fetch(request);
  }
};
