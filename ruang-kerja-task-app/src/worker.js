import { handlePwa } from './pwa.js';
import { pushApi, pushNotify, pushSw } from './push.js';
/* QuickPro Marketing Task - Cloudflare Worker
   - Menyajikan file statis (public/) lewat binding ASSETS.
   - API di /api/*: login email + password, data disimpan di Google Sheets
     melalui Google Apps Script (apps-script/Code.gs). */

const COLLS = ['tasks', 'projects', 'options', 'members', 'requests', 'columns', 'comments', 'meta', 'invites', 'notifs', 'profiles'];
const CLIENT_BLOCKED = ['profiles'];                 // hanya server yang menulis
const ADMIN_ONLY = ['members', 'columns', 'meta', 'invites'];
const CACHE_MS = 3000;
const MAX_BODY = 300 * 1024;
const MAX_OPS = 60;

let memo = { t: 0, v: -1, data: null };

const J = (obj, status) => new Response(JSON.stringify(obj), {
  status: status || 200,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

/* ---------- Identitas (login email + password, cookie bertanda tangan) ---------- */
const COOKIE = 'rkt_session';
const SESSION_DAYS = 14;
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function sha256Hex(s) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const list = (s) => String(s || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
const same = async (a, b) => (await sha256Hex('x' + a)) === (await sha256Hex('x' + b));

async function hmac(env, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}
async function makeCookie(env, email) {
  const body = b64u(enc.encode(JSON.stringify({ e: email, x: Date.now() + SESSION_DAYS * 864e5 })));
  return COOKIE + '=' + body + '.' + (await hmac(env, body)) + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + SESSION_DAYS * 86400;
}
async function emailFromCookie(request, env) {
  if (!env.SESSION_SECRET) return null;
  const m = (request.headers.get('cookie') || '').match(new RegExp('(?:^|; )' + COOKIE + '=([^;]+)'));
  if (!m) return null;
  const parts = m[1].split('.');
  if (parts.length !== 2 || !(await same(await hmac(env, parts[0]), parts[1]))) return null;
  try {
    const p = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
    return p.x > Date.now() ? String(p.e).toLowerCase() : null;
  } catch (e) { return null; }
}
const roleOf = (env, email) => {
  const owner = email === String(env.OWNER_EMAIL || '').trim().toLowerCase();
  if (owner) return 'owner';
  if (list(env.EDITOR_EMAILS).indexOf(email) >= 0) return 'editor';
  if (list(env.MEMBER_EMAILS).indexOf(email) >= 0) return 'member';
  return null;
};

/* Akses login yang diatur owner dari dashboard admin: disimpan di tab profiles
   dengan id 'acc:<email>' (tidak dikirim ke browser anggota). */
const ACC = 'acc:';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function accessMap(data) {
  const m = {};
  const pr = (data && data.profiles) || {};
  Object.keys(pr).forEach((id) => {
    const d = pr[id];
    if (id.indexOf(ACC) === 0 && d && d.email) m[String(d.email).toLowerCase()] = d.role === 'editor' ? 'editor' : 'member';
  });
  return m;
}
function genPw() {
  const A = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = crypto.getRandomValues(new Uint8Array(12));
  let o = '';
  for (let i = 0; i < 12; i++) o += A[b[i] % A.length];
  return o;
}
async function accEntry(env, email) {
  try { const x = ((await getData(env, false)).data.profiles || {})[ACC + email]; return x && x.email ? x : null; } catch (e) { return null; }
}
async function roleFor(env, email) {
  const r = roleOf(env, email);
  if (r) return r;
  try { return accessMap((await getData(env, false)).data)[email] || null; } catch (e) { return null; }
}

async function getUser(request, env) {
  let email = null;
  const host = new URL(request.url).hostname;
  if (env.DEV_EMAIL && (host === 'localhost' || host === '127.0.0.1')) email = String(env.DEV_EMAIL).toLowerCase();
  else email = await emailFromCookie(request, env);
  if (!email) return null;
  const role = await roleFor(env, email);
  if (!role) return null;
  const isOwner = role === 'owner';
  return {
    id: 'u' + (await sha256Hex(email)).slice(0, 20),
    email: email,
    isOwner: isOwner,
    canEdit: isOwner || role === 'editor'
  };
}

async function doLogin(request, env) {
  let b = {};
  try { b = await request.json(); } catch (e) { /* kosong */ }
  const email = String(b.email || '').trim().toLowerCase();
  const pw = String(b.password || '');
  const role = await roleFor(env, email);
  let need = role === 'owner' ? env.OWNER_PASSWORD : env.TEAM_PASSWORD;
  if (role && !roleOf(env, email)) { const ent = await accEntry(env, email); if (ent && ent.pw) need = ent.pw; }
  await new Promise((r) => setTimeout(r, 400));
  if (!env.SESSION_SECRET || !role || !need || !(await same(pw, need))) return J({ error: 'Email atau password salah' }, 401);
  const r = J({ ok: true });
  r.headers.append('set-cookie', await makeCookie(env, email));
  return r;
}

const LOGIN_HTML = '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Masuk - QuickPro Marketing Task</title><link rel="icon" href="/icons/qp.png"><meta name="theme-color" content="#1d1850"><style>body{font-family:system-ui,sans-serif;background:#f7f7f5;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0}form{background:#fff;padding:28px;border-radius:12px;box-shadow:0 2px 16px #0001;width:min(340px,90vw)}h1{font-size:20px;margin:0 0 16px}input,button{width:100%;box-sizing:border-box;padding:11px;margin:6px 0;border-radius:8px;font-size:15px}input{border:1px solid #ccc}button{background:#1d1850;color:#fff;border:0;cursor:pointer}p{color:#c0392b;font-size:14px;min-height:18px;margin:4px 0}</style></head><body><form id="f"><img src="/icons/qp.png" width="64" height="64" alt="" style="width:64px;border-radius:14px;margin:0 0 12px"><h1>QuickPro Marketing Task</h1><input id="e" type="email" placeholder="Email" autocomplete="username" required><input id="p" type="password" placeholder="Password" autocomplete="current-password" required><p id="m"></p><button>Masuk</button></form><script>document.getElementById("f").onsubmit=function(ev){ev.preventDefault();var m=document.getElementById("m");m.textContent="";fetch("/api/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:document.getElementById("e").value,password:document.getElementById("p").value})}).then(function(r){if(r.ok)location.href="/";else m.textContent="Email atau password salah"}).catch(function(){m.textContent="Gagal terhubung"})}</script></body></html>';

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
  pick('profiles', (d, id) => id.indexOf(ACC) !== 0 && id.indexOf('push:') !== 0 && id.indexOf('sys:') !== 0);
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

async function adminList(env) {
  const d = await getData(env, true);
  const out = [];
  const seen = {};
  const add = (email, role, source, at, pw) => { if (!email || seen[email]) return; seen[email] = 1; out.push({ email: email, role: role, source: source, at: at || 0, pw: pw || '' }); };
  add(String(env.OWNER_EMAIL || '').trim().toLowerCase(), 'owner', 'env');
  list(env.EDITOR_EMAILS).forEach((e) => add(e, 'editor', 'env'));
  list(env.MEMBER_EMAILS).forEach((e) => add(e, 'member', 'env'));
  const pr = d.data.profiles || {};
  Object.keys(pr).forEach((id) => {
    const x = pr[id];
    if (id.indexOf(ACC) === 0 && x && x.email) add(String(x.email).toLowerCase(), x.role === 'editor' ? 'editor' : 'member', 'sheet', x.at, x.pw);
  });
  return { users: out };
}

/* ---------- Rute API ---------- */
const HELP = { J, script, getData, resetMemo: () => { memo.t = 0; } };
async function handleApi(request, env, url, ctx) {
  const me = await getUser(request, env);
  if (!me) return J({ error: 'Belum login' }, 401);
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

    if (path.indexOf('/api/push/') === 0) return pushApi(path, request, me, env, HELP);
    if (path === '/api/data' && request.method === 'GET') {
      const d = await getData(env, false);
      const since = Number(url.searchParams.get('v'));
      if (since === d.v) return J({ v: d.v, unchanged: true });
      return J({ v: d.v, data: viewFor(d.data, me) });
    }

    if (path === '/api/profiles' && request.method === 'GET') {
      const d = await getData(env, false);
      const ids = String(url.searchParams.get('ids') || '').split(',').filter((x) => x && x.indexOf(ACC) !== 0 && x.indexOf('push:') !== 0 && x.indexOf('sys:') !== 0).slice(0, 200);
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
      if (ctx && ctx.waitUntil) ctx.waitUntil(pushNotify(clean, me, env, HELP).catch(() => {}));
      return J({ ok: true, v: r.v });
    }

    if (path.indexOf('/api/admin/') === 0) {
      if (!me.isOwner) return J({ error: 'Hanya pemilik' }, 403);
      if (path === '/api/admin/users' && request.method === 'GET') return J(await adminList(env));
      if (request.method === 'POST' && (path === '/api/admin/users' || path === '/api/admin/users/delete')) {
        let b = {};
        try { b = JSON.parse(await request.text()); } catch (e) { return J({ error: 'JSON tidak valid' }, 400); }
        const email = String(b.email || '').trim().toLowerCase();
        if (!EMAIL_RE.test(email) || email.length > 120) return J({ error: 'Email tidak valid' }, 400);
        if (roleOf(env, email)) return J({ error: 'Email ini diatur di Cloudflare (pemilik atau daftar bawaan).' }, 400);
        if (path === '/api/admin/users') {
          const role = b.role === 'editor' ? 'editor' : 'member';
          const cur = accessMap((await getData(env, true)).data);
          if (!cur[email] && Object.keys(cur).length >= 200) return J({ error: 'Maksimal 200 email' }, 400);
          const old = (await getData(env, true)).data.profiles || {};
          const prev = old[ACC + email] || {};
          let pw = String(b.password || '').trim();
          if (pw && pw.length < 6) return J({ error: 'Password minimal 6 karakter' }, 400);
          if (!pw) pw = (b.regen || !prev.pw) ? genPw() : prev.pw;
          await script(env, { action: 'write', ops: [{ c: 'profiles', id: ACC + email, op: 'set', data: { email: email, role: role, pw: pw, at: prev.at || Date.now(), by: me.email } }] });
        } else {
          await script(env, { action: 'write', ops: [{ c: 'profiles', id: ACC + email, op: 'delete' }] });
        }
        memo.t = 0;
        return J(await adminList(env));
      }
    }

    return J({ error: 'Tidak ditemukan' }, 404);
  } catch (e) {
    return J({ error: String(e && e.message || e) }, 502);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname;
    const pw = pushSw(p) || handlePwa(p);
    if (pw) return pw;
    if (p === '/api/login' && request.method === 'POST') return doLogin(request, env);
    if (p === '/logout') return new Response(null, { status: 302, headers: { location: '/login', 'set-cookie': COOKIE + '=; Path=/; HttpOnly; Secure; Max-Age=0' } });
    if (p === '/login') return new Response(LOGIN_HTML, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
    if (p.startsWith('/api/')) return handleApi(request, env, url, ctx);
    if (!(await getUser(request, env))) return new Response(null, { status: 302, headers: { location: '/login' } });
    return env.ASSETS.fetch(request);
  }
};
