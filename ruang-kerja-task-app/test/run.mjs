// Tes ujung ke ujung tanpa jaringan: Code.gs (Sheets palsu) <- worker.js <- backend.js
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

const root = new URL('..', import.meta.url).pathname;

/* ---------- Google Apps Script palsu ---------- */
function makeSheet(name) {
  const cells = {};
  const sh = {
    name, cells, maxRows: 1000,
    getLastRow() { let m = 0; for (const k of Object.keys(cells)) { const [r] = k.split(',').map(Number); if (cells[k] !== '' && cells[k] != null && r > m) m = r; } return m; },
    getMaxRows() { return sh.maxRows; },
    insertRowsAfter(_, n) { sh.maxRows += n; },
    setFrozenRows() {},
    getRange(r, c, nr = 1, nc = 1) {
      const rg = {
        getValues() { const o = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) { const v = cells[(r + i) + ',' + (c + j)]; row.push(v == null ? '' : v); } o.push(row); } return o; },
        setValues(vals) { vals.forEach((row, i) => row.forEach((v, j) => { cells[(r + i) + ',' + (c + j)] = v; })); return rg; },
        clearContent() { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) delete cells[(r + i) + ',' + (c + j)]; return rg; },
        setNumberFormat() { return rg; },
        setFontWeight() { return rg; }
      };
      return rg;
    }
  };
  return sh;
}
const sheets = {};
const propsStore = { SECRET: 's3cret' };
const ctx = {
  console, JSON, Object, Array, String, Number, Date, Error,
  SpreadsheetApp: { getActive: () => ({ getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => (sheets[n] = makeSheet(n)) }), openById() { throw new Error('x'); } },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => propsStore[k] ?? null, setProperty: (k, v) => { propsStore[k] = v; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ t, setMimeType() { return this; }, getContent() { return this.t; } }) },
  Utilities: { getUuid: () => 'aaaa-bbbb' },
  Logger: { log() {} }
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(root + 'apps-script/Code.gs', 'utf8'), ctx);

const APPS = 'https://script.example/exec';
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith(APPS)) {
    const out = ctx.doPost({ postData: { contents: init.body } }).getContent();
    return new Response(out, { status: 200 });
  }
  throw new Error('fetch tak terduga: ' + url);
};

const env = (email) => ({
  APPS_SCRIPT_URL: APPS, APPS_SCRIPT_SECRET: 's3cret', OWNER_EMAIL: 'owner@x.com', EDITOR_EMAILS: 'ed@x.com',
  DEV_EMAIL: email, ASSETS: { fetch: async () => new Response('asset') }
});
const call = async (email, path, body) => {
  const req = new Request('http://localhost' + path, body ? { method: 'POST', body: JSON.stringify(body) } : {});
  const res = await worker.fetch(req, env(email));
  return { status: res.status, json: await res.json().catch(() => null) };
};

let n = 0;
const ok = (name) => console.log('ok', ++n, name);

/* ---------- Worker + Apps Script ---------- */
const owner = (await call('owner@x.com', '/api/me')).json;
assert.equal(owner.isOwner, true); assert.equal(owner.canEdit, true); assert.match(owner.id, /^u[0-9a-f]{20}$/);
ok('me owner + profil dibuat');

const memberUser = (await call('rina@x.com', '/api/me')).json;
assert.equal(memberUser.canEdit, false); assert.equal(memberUser.name, 'Rina');
ok('me anggota biasa');

let r = await call('owner@x.com', '/api/write', { ops: [
  { c: 'tasks', id: 't1', op: 'set', data: { title: '=HYPERLINK("x")', status: 'script', due: '2026-12-10', stages: { script: { enteredAt: 1 } } } },
  { c: 'tasks', id: 't2', op: 'set', data: { title: 'Dua', status: 'script' } }
] });
assert.equal(r.status, 200);
r = await call('owner@x.com', '/api/write', { ops: [{ c: 'tasks', id: 't1', op: 'update', data: { stages: { script: { acc: { u1: { at: 1 } } } } } }] });
r = await call('owner@x.com', '/api/write', { ops: [{ c: 'tasks', id: 't1', op: 'update', data: { stages: { script: { acc: { u1: { start: 5 } } } }, priority: 'high' } }] });
let d = await call('owner@x.com', '/api/data?v=-1');
assert.deepEqual(d.json.data.tasks.t1.stages.script, { enteredAt: 1, acc: { u1: { at: 1, start: 5 } } });
assert.equal(d.json.data.tasks.t1.priority, 'high'); assert.equal(d.json.data.tasks.t1.id, 't1');
ok('set + update deep-merge');

const same = await call('owner@x.com', '/api/data?v=' + d.json.v);
assert.equal(same.json.unchanged, true);
ok('data unchanged saat versi sama');

assert.equal(sheets.tasks.cells['2,4'], "'=HYPERLINK(\"x\")");
assert.equal(sheets.tasks.cells['1,3'], 'json'); assert.equal(sheets.tasks.cells['2,5'], 'script');
ok('kolom pratinjau + proteksi formula');

await call('owner@x.com', '/api/write', { ops: [{ c: 'tasks', id: 't2', op: 'delete' }, { c: 'tasks', id: 'ghost', op: 'update', data: { x: 1 } }] });
d = await call('owner@x.com', '/api/data?v=-1');
assert.deepEqual(Object.keys(d.json.data.tasks), ['t1']);
ok('delete + update dokumen hilang diabaikan');

assert.equal((await call('rina@x.com', '/api/write', { ops: [{ c: 'members', id: 'x', op: 'set', data: { roles: [] } }] })).status, 403);
assert.equal((await call('rina@x.com', '/api/write', { ops: [{ c: 'requests', id: 'orang-lain', op: 'set', data: { name: 'x' } }] })).status, 403);
assert.equal((await call('rina@x.com', '/api/write', { ops: [{ c: 'profiles', id: memberUser.id, op: 'set', data: { name: 'Hack' } }] })).status, 403);
assert.equal((await call('rina@x.com', '/api/write', { ops: [{ c: 'options', id: 'o1', op: 'set', data: { group: 'team', label: 'x' } }] })).status, 403);
assert.equal((await call('rina@x.com', '/api/write', { ops: [{ c: 'requests', id: memberUser.id, op: 'set', data: { name: 'Rina' } }] })).status, 200);
assert.equal((await call('rina@x.com', '/api/write', { ops: [{ c: 'tasks', id: 't3', op: 'set', data: { title: 'Tugas Rina' } }] })).status, 200);
assert.equal((await call('ed@x.com', '/api/write', { ops: [{ c: 'members', id: 'm1', op: 'set', data: { roles: [] } }] })).status, 200);
ok('aturan izin anggota vs editor');

await call('owner@x.com', '/api/write', { ops: [
  { c: 'notifs', id: 'n1', op: 'set', data: { to: memberUser.id, text: 'untuk Rina' } },
  { c: 'notifs', id: 'n2', op: 'set', data: { to: owner.id, text: 'untuk owner' } },
  { c: 'requests', id: 'zzz', op: 'set', data: { name: 'Orang lain' } }
] });
const rv = (await call('rina@x.com', '/api/data?v=-1')).json.data;
assert.deepEqual(Object.keys(rv.notifs), ['n1']);
assert.deepEqual(Object.keys(rv.requests), [memberUser.id]);
const ov = (await call('owner@x.com', '/api/data?v=-1')).json.data;
assert.ok(ov.requests.zzz && ov.notifs.n2 && !ov.notifs.n1);
ok('notifikasi dan permintaan difilter per orang');

const prof = (await call('owner@x.com', '/api/profiles?ids=' + memberUser.id)).json;
assert.equal(prof[memberUser.id].email, 'rina@x.com');
ok('profiles');

const noAuth = await worker.fetch(new Request('https://app.example/api/data'), env(undefined));
assert.equal(noAuth.status, 401);
const forged = await worker.fetch(new Request('https://app.example/api/data', { headers: { 'Cf-Access-Authenticated-User-Email': 'owner@x.com' } }), env(undefined));
assert.equal(forged.status, 401);
const asset = await worker.fetch(new Request('https://app.example/'), env(undefined));
assert.equal(await asset.text(), 'asset');
ok('tanpa login ditolak, header palsu ditolak, aset lolos');

const bad = await worker.fetch(new Request('http://localhost/api/write', { method: 'POST', body: JSON.stringify({ ops: [{ c: 'tasks', id: 'a', op: 'set', data: { title: 'x'.repeat(60000) } }] }) }), env('owner@x.com'));
assert.equal(bad.status, 502);
ok('dokumen terlalu besar ditolak');

/* ---------- backend.js (penyambung browser) ---------- */
const listeners = {};
const win = {};
const fakeDoc = { visibilityState: 'visible', addEventListener() {} };
const shimCtx = {
  window: win, document: fakeDoc, console, JSON, Object, Array, Promise, Date, Error, Math, setTimeout, clearTimeout, encodeURIComponent,
  fetch: async (path, init = {}) => {
    const res = await worker.fetch(new Request('http://localhost' + path, init), env('owner@x.com'));
    return { ok: res.ok, status: res.status, json: () => res.json() };
  }
};
vm.createContext(shimCtx);
vm.runInContext(fs.readFileSync(root + 'public/backend.js', 'utf8'), shimCtx);

const db = await win.claude.use('db');
const usr = await win.claude.use('user');
const me = await usr.me();
assert.equal(me.isOwner, true); assert.equal(await usr.can('data.write'), true);

const snaps = [];
db.collection('tasks').onSnapshot((s) => snaps.push(s));
const notifSnaps = [];
db.collection('notifs').where('to', '==', me.id).onSnapshot((s) => notifSnaps.push(s));
await new Promise((r) => setTimeout(r, 300));
assert.ok(snaps.length >= 1);
const first = snaps.at(-1);
assert.equal(first.metadata.fromCache, false);
assert.deepEqual(first.docs.map((x) => x.id).sort(), ['t1', 't3']);
assert.equal(first.docs.find((x) => x.id === 't1').exists, true);
assert.equal(notifSnaps.at(-1).docs.length, 1);
ok('shim: snapshot awal + where');

await db.collection('tasks').doc('t9').set({ title: 'Baru', status: 'script', stages: { script: { acc: {} } } });
await db.collection('tasks').doc('t9').update({ stages: { script: { acc: { me: { at: 2 } } } } });
const after = snaps.at(-1).docs.find((x) => x.id === 't9').data();
assert.deepEqual(after.stages.script.acc, { me: { at: 2 } });
await new Promise((r) => setTimeout(r, 400));
const server = (await call('owner@x.com', '/api/data?v=-1')).json.data.tasks.t9;
assert.deepEqual(server.stages.script.acc, { me: { at: 2 } });
ok('shim: tulis optimistis lalu tersimpan di Sheets');

await db.collection('tasks').doc('t9').delete();
await new Promise((r) => setTimeout(r, 400));
assert.equal(snaps.at(-1).docs.some((x) => x.id === 't9'), false);
ok('shim: hapus');

let err = null;
await db.collection('members').doc('zz').set({ roles: [] }).catch((e) => { err = e; });
assert.equal(err, null);              // owner boleh
ok('shim: izin owner');

console.log('\nSemua ' + n + ' tes lulus');
process.exit(0);
