/* Tombol "Aktifkan notifikasi" (Web Push). Android: setelah app dipasang ke layar utama.
   iPhone: hanya dari layar utama, iOS 16.4 ke atas. */
(function () {
  'use strict';
  function toast(msg) {
    var el = document.getElementById('toast'); if (!el) return;
    el.textContent = msg; el.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 5000);
  }
  function unb64u(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var b = atob(s), a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function post(path, body) {
    return fetch(path, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }).then(function (r) { return r.json(); });
  }
  var supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  function subscribe(ask) {
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        if (s) return s;
        if (!ask && Notification.permission !== 'granted') return null;
        return Notification.requestPermission().then(function (perm) {
          if (perm !== 'granted') throw new Error('Izin notifikasi ditolak. Aktifkan lewat pengaturan browser.');
          return fetch('/api/push/key', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (k) {
            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64u(k.key) });
          });
        });
      }).then(function (s) { return s ? post('/api/push/sub', { sub: s.toJSON() }).then(function () { return s; }) : null; });
    });
  }

  function button() {
    if (!document.body) return null;
    var b = document.getElementById('push-btn');
    if (b) return b;
    b = document.createElement('button'); b.id = 'push-btn'; b.textContent = '🔔 Aktifkan notifikasi';
    b.style.cssText = 'position:fixed;left:10px;bottom:34px;z-index:9998;padding:9px 14px;border-radius:20px;background:#6b8cff;color:#fff;border:0;font:600 14px system-ui;box-shadow:0 2px 10px #0006';
    b.setAttribute('aria-label', 'Aktifkan notifikasi');
    document.body.appendChild(b);
    b.onclick = function () {
      if (!supported) { toast('Di iPhone: ketuk Bagikan lalu Tambah ke Layar Utama, buka dari ikon itu, lalu tekan tombol ini lagi.'); return; }
      b.disabled = true;
      subscribe(true).then(function (s) {
        if (!s) throw new Error('Gagal mengaktifkan.');
        b.remove();
        return post('/api/push/test').then(function (r) { toast(r.ok ? 'Notifikasi aktif. Cek tes yang baru dikirim.' : 'Aktif, tapi tes belum terkirim.'); });
      }).catch(function (e) { b.disabled = false; toast(String((e && e.message) || e)); });
    };
    return b;
  }

  function start() {
    if (supported && Notification.permission === 'granted') {
      subscribe(false).then(function (s) { if (!s) button(); }).catch(function () { button(); });
      return;
    }
    var n = 0, iv = setInterval(function () { n++; if (button() || n > 40) clearInterval(iv); }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
