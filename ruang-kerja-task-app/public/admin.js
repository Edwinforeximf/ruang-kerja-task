/* Dashboard admin (khusus pemilik): kelola email yang boleh login.
   Disisipkan ke halaman "Tim & anggota". Server memeriksa pemilik di /api/admin/*. */
(function () {
  'use strict';
  var A = { chips: [], teams: [], last: [], list: null, loading: false, err: '', email: '', pw: '', role: 'member', busy: false };
  var ROLE = { owner: 'Pemilik', editor: 'Editor', member: 'Member' };
  var owner = null; // null = belum tahu, true/false setelah dicek

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(msg) {
    var el = document.getElementById('toast'); if (!el) return;
    el.textContent = msg; el.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3800);
  }
  function api(path, body) {
    var o = { credentials: 'same-origin', cache: 'no-store' };
    if (body) { o.method = 'POST'; o.headers = { 'content-type': 'application/json' }; o.body = JSON.stringify(body); }
    return fetch('/api/admin' + path, o).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var e = new Error(j.error || ('HTTP ' + r.status)); e.status = r.status; throw e; }
        return j;
      });
    });
  }
  function done(j) { A.list = j.users || []; A.busy = false; A.loading = false; A.err = ''; paint(); }
  function fail(e) { A.busy = false; A.loading = false; A.err = String((e && e.message) || e); paint(); toast(A.err); }

  function html() {
    var h = '<h2 class="sec-h">Akses login<small>siapa yang boleh membuka app ini</small></h2>' +
      '<div class="inv-form"><textarea class="input keepfocus" id="acc-email" rows="3" placeholder="Tempel email di sini (boleh banyak, pisah dengan enter atau koma)" autocomplete="off" style="width:100%" aria-label="Email yang diberi akses">' + esc(A.email) + '</textarea>' +
      (A.chips.length ? '<div class="r-sub" style="margin-top:6px">Masuk tim mana?</div><div class="chips">' + A.chips.map(function (c) { var on = A.teams.indexOf(c.id) >= 0; return '<button type="button" class="chip-tog c-' + esc(c.color) + (on ? ' on' : '') + '" data-acc="team" data-oid="' + esc(c.id) + '" aria-pressed="' + on + '">' + esc(c.label) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="r-sub" style="margin-top:6px">Sebagai apa?</div>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><select class="input keepfocus" id="acc-role" style="width:210px" aria-label="Peran"><option value="member"' + (A.role === 'member' ? ' selected' : '') + '>Member (mengerjakan task)</option><option value="editor"' + (A.role === 'editor' ? ' selected' : '') + '>Editor (juga atur tim)</option></select>' +
      '<button class="btn-primary" data-acc="add"' + (A.busy ? ' disabled' : '') + '>' + (A.busy ? 'Memproses…' : '+ Beri akses') + '</button>' +
      (A.last && A.last.length ? '<button class="btn" data-acc="copyall">Salin pesan untuk ' + A.last.length + ' orang</button>' : '') + '</div>' +
      '<span class="r-sub">Password dibuat otomatis. Tim dan peran bisa diubah nanti.</span></div>';
    if (A.err && !(A.list && A.list.length)) h += '<div class="banner" style="margin-top:12px">' + esc(A.err) + '</div>';
    if (A.list === null) return h + '<div class="empty-line">Memuat daftar…</div>';
    h += A.list.map(function (u) {
      var fixed = u.source === 'env';
      var act = fixed
        ? '<span class="r-sub" style="text-align:right;max-width:110px">' + (u.role === 'owner' ? '' : 'Diatur di Cloudflare') + '</span>'
        : '<select class="input" data-acc-role="' + esc(u.email) + '" style="width:110px" aria-label="Peran ' + esc(u.email) + '"><option value="member"' + (u.role === 'member' ? ' selected' : '') + '>Member</option><option value="editor"' + (u.role === 'editor' ? ' selected' : '') + '>Editor</option></select>' +
          '<button class="btn" data-acc="del" data-email="' + esc(u.email) + '" aria-label="Cabut akses ' + esc(u.email) + '">Cabut</button>';
      return '<div style="display:flex;align-items:center;gap:10px;padding:10px 2px;border-bottom:1px solid var(--line,#ececec)">' +
        '<span class="avatar lg">' + esc((u.email[0] || '?').toUpperCase()) + '</span>' +
        '<div style="min-width:0;flex:1"><div style="font-weight:500;overflow:hidden;text-overflow:ellipsis">' + esc(u.email) + '</div><div class="r-sub">' + esc(ROLE[u.role] || u.role) + (u.pw ? ' · Password: <b style=\"user-select:all\">' + esc(u.pw) + '</b> <a href=\"#team\" data-acc=\"copy\" data-email=\"' + esc(u.email) + '\" data-pw=\"' + esc(u.pw) + '\">salin</a> <a href=\"#team\" data-acc=\"regen\" data-email=\"' + esc(u.email) + '\">ganti</a>' : '') + '</div></div>' +
        '<div style="display:flex;gap:6px;align-items:center;flex:none">' + act + '</div></div>';
    }).join('');
    return h;
  }

  function root() { return document.getElementById('acc-root'); }
  function paint() { var r = root(); if (r) r.innerHTML = html(); }

  function load() {
    if (A.loading) return;
    A.loading = true;
    api('/users').then(function (j) { owner = true; done(j); mount(); }, function (e) {
      A.loading = false;
      if (e.status === 403 || e.status === 401) { owner = false; return; }
      owner = true; A.list = A.list || []; A.err = String(e.message || e); mount(); paint();
    });
  }

  function mount() {
    if (location.hash !== '#team') return;
    var v = document.getElementById('view'); if (!v) return;
    var sum = v.querySelector('.team-sum');
    if (!sum) return;
    if (owner === false) return;
    if (owner === null && A.list === null) { load(); }
    if (owner !== true) return;
    if (root()) return;
    A.chips = [].slice.call(v.querySelectorAll('[data-act="inv-role"]')).map(function (b) { var m = /c-([\w-]+)/.exec(b.className); return { id: b.dataset.oid, label: b.textContent.trim(), color: m ? m[1] : 'gray' }; });
    A.teams = A.teams.filter(function (id) { return A.chips.some(function (c) { return c.id === id; }); });
    var old = v.querySelector('#inv-email'); old = old && old.closest('.inv-form');
    if (old) { old.style.display = 'none'; var oh = old.previousElementSibling; if (oh && /sec-h/.test(oh.className)) oh.style.display = 'none'; }
    var d = document.createElement('div'); d.id = 'acc-root'; d.innerHTML = html();
    sum.insertAdjacentElement('afterend', d);
    // teks lama yang menyebut Cloudflare Access
    var hint = null;
    v.querySelectorAll('.inv-form .r-sub').forEach(function (x) { if (!d.contains(x) && /Cloudflare/.test(x.textContent)) hint = x; });
    if (hint) hint.textContent = 'Beri juga akses login di bagian Akses login di atas. Saat mereka login, undangan dikenali dan diterima otomatis dengan tim ini.';
    var li = v.querySelector('.howto li');
    if (li && /Cloudflare/.test(li.textContent)) li.innerHTML = 'Beri akses login di bagian <b>Akses login</b> (pilih Member atau Editor).';
  }

  function logoutBtn() {
  var t = document.querySelector('.topbar'); if (!t || document.getElementById('logout-btn')) return;
  var b = document.createElement('button'); b.id = 'logout-btn'; b.className = 'btn'; b.textContent = 'Keluar';
  b.setAttribute('aria-label', 'Keluar dari akun'); b.style.cssText = 'margin-left:8px;flex:none';
  b.onclick = function () { if (confirm('Keluar dari akun ini?')) location.href = '/logout'; };
  t.appendChild(b);
}

function rename() {
  var n = document.querySelector('#side .ws-name'); if (n && n.textContent === 'Ruang Kerja') n.textContent = 'QuickPro Marketing Task';
  if (/Ruang Kerja Task/.test(document.title)) document.title = document.title.replace('Ruang Kerja Task', 'QuickPro Marketing Task');
}

function start() {
  logoutBtn();
  rename(); new MutationObserver(rename).observe(document.body, { childList: true, subtree: true });
    var v = document.getElementById('view'); if (!v) return;
    new MutationObserver(mount).observe(v, { childList: true });
    window.addEventListener('hashchange', function () { setTimeout(mount, 50); });
    mount();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-acc]'); if (!b || !root() || !root().contains(b)) return;
    if (b.dataset.acc === 'add') {
      var seen = {}, ems = (String(A.email || '').toLowerCase().match(/[^\s,;<>]+@[^\s,;<>]+\.[^\s,;<>]+/g) || []).filter(function (x) { return seen[x] ? false : (seen[x] = 1); });
      if (!ems.length) { toast('Tempel minimal satu email yang benar, mis. nama@gmail.com.'); return; }
      A.busy = true; paint();
      var ok = [], bad = [], chain = Promise.resolve(null);
      var tm = A.teams.slice(), inviteKey = function (e) { return e.replace(/[^a-z0-9_.~:@+-]/g, '_').slice(0, 190); };
      ems.forEach(function (em) { chain = chain.then(function () { return api('/users', { email: em, role: A.role }).then(function (j) { ok.push(em); return fetch('/api/write', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ops: [{ c: 'invites', id: inviteKey(em), op: 'set', data: { email: em, name: '', roles: tm, by: '', at: Date.now() } }] }) }).then(function () { return j; }, function () { return j; }); }, function (er) { bad.push(em + ' (' + er.message + ')'); return null; }); }); });
      chain.then(function () { return api('/users'); }).then(function (j) {
        A.last = (j.users || []).filter(function (u) { return ok.indexOf(u.email) >= 0 && u.pw; });
        A.email = bad.length ? bad.join('\n') : ''; A.teams = []; done(j);
        toast(ok.length + ' email diberi akses.' + (bad.length ? ' Gagal: ' + bad.length + '.' : ''));
      }, fail);
    } else if (b.dataset.acc === 'team') {
      var k = b.dataset.oid, ix = A.teams.indexOf(k); if (ix >= 0) A.teams.splice(ix, 1); else A.teams.push(k); paint();
    } else if (b.dataset.acc === 'copyall') {
      var msg = (A.last || []).map(function (u) { return 'Akses QuickPro Marketing Task\nLink: ' + location.origin + '\nEmail: ' + u.email + '\nPassword: ' + u.pw; }).join('\n\n');
      if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { toast('Pesan disalin. Tinggal tempel ke WhatsApp.'); }, function () { toast(msg); }); else toast(msg);
    } else if (b.dataset.acc === 'copy') {
    e.preventDefault();
    var line = 'Akses QuickPro Marketing Task\nLink: ' + location.origin + '\nEmail: ' + b.dataset.email + '\nPassword: ' + b.dataset.pw;
    if (navigator.clipboard) navigator.clipboard.writeText(line).then(function () { toast('Pesan disalin.'); }, function () { toast(line); }); else toast(line);
  } else if (b.dataset.acc === 'regen') {
    e.preventDefault();
    var u0 = (A.list || []).filter(function (q) { return q.email === b.dataset.email; })[0];
    api('/users', { email: b.dataset.email, role: u0 ? u0.role : 'member', regen: true }).then(function (j) { done(j); toast('Password baru dibuat.'); }, fail);
  } else if (b.dataset.acc === 'del') {
      var x = b.dataset.email;
      if (!confirm('Cabut akses login ' + x + '? Orangnya langsung tidak bisa membuka app.')) return;
      api('/users/delete', { email: x }).then(function (j) { done(j); toast('Akses dicabut.'); }, fail);
    }
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'acc-email') A.email = e.target.value; });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'acc-role') { A.role = t.value === 'editor' ? 'editor' : 'member'; return; }
    if (t.dataset && t.dataset.accRole) api('/users', { email: t.dataset.accRole, role: t.value }).then(function (j) { done(j); toast('Peran diubah.'); }, fail);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
