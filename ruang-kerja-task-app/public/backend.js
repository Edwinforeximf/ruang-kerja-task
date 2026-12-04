/* Penyambung app ke Worker (/api/*).
   Menyediakan window.claude.use('db') dan use('user') dengan bentuk yang sama
   seperti saat app berjalan di Claude, jadi kode app tidak perlu diubah.
   Kalau /api/me gagal (mis. file dibuka langsung tanpa server), use('db')
   ditolak dan app otomatis jatuh ke mode lokal (localStorage). */
(function () {
  'use strict';
  var POLL_MS = 4000;
  var COLLS = ['tasks', 'projects', 'options', 'members', 'requests', 'columns', 'comments', 'meta', 'invites', 'notifs', 'profiles'];

  function isObj(x) { return x && typeof x === 'object' && !Array.isArray(x); }
  function deepMerge(a, b) {
    var o = Object.assign({}, a || {});
    Object.keys(b || {}).forEach(function (k) {
      var v = b[k];
      if (isObj(v) && isObj(o[k])) o[k] = deepMerge(o[k], v); else o[k] = v;
    });
    return o;
  }
  function codeFor(status) {
    if (status === 401) return 'permission_denied';
    if (status === 403) return 'invalid_argument';
    if (status === 413) return 'quota_exceeded';
    if (status === 429) return 'resource_exhausted';
    return 'unavailable';
  }
  function api(path, body) {
    var opt = { credentials: 'same-origin', cache: 'no-store' };
    if (body) { opt.method = 'POST'; opt.headers = { 'content-type': 'application/json' }; opt.body = JSON.stringify(body); }
    return fetch('/api' + path, opt).then(function (r) {
      if (!r.ok) { var e = new Error('HTTP ' + r.status); e.code = codeFor(r.status); e.status = r.status; throw e; }
      return r.json();
    }, function () { var e = new Error('offline'); e.code = 'unavailable'; throw e; });
  }

  var store = { v: -1, colls: {}, loaded: false };
  var listeners = [];            // {c, cb, err, where, last}
  var inflight = 0, queue = [], flushTimer = null, polling = false, failStreak = 0, started = false;

  function snapFor(L) {
    var docs = store.colls[L.c] || {};
    var ids = Object.keys(docs).filter(function (id) {
      if (!L.where) return true;
      return docs[id] && docs[id][L.where.field] === L.where.value;
    });
    return {
      metadata: { fromCache: false },
      docs: ids.map(function (id) {
        var d = docs[id];
        return { id: id, exists: true, data: function () { return JSON.parse(JSON.stringify(d)); } };
      })
    };
  }
  function notifyAll(force) {
    listeners.forEach(function (L) {
      var docs = store.colls[L.c] || {};
      var sig = JSON.stringify(docs);
      if (!force && L.last === sig) return;
      L.last = sig;
      try { L.cb(snapFor(L)); } catch (e) { if (window.console) console.error(e); }
    });
  }

  function poll() {
    if (polling || inflight > 0 || queue.length) return Promise.resolve();
    polling = true;
    return api('/data?v=' + store.v).then(function (r) {
      failStreak = 0;
      if (inflight > 0 || queue.length) return;      // ada tulisan berjalan: abaikan hasil lama
      var first = !store.loaded;
      if (!r.unchanged) {
        COLLS.forEach(function (c) { store.colls[c] = r.data[c] || {}; });
        store.v = r.v;
      }
      store.loaded = true;
      notifyAll(first);
    }).catch(function (e) {
      failStreak++;
      if (!store.loaded && (failStreak >= 3 || e.code === 'permission_denied')) {
        listeners.slice().forEach(function (L) { if (L.err) L.err({ code: e.code || 'unavailable' }); });
      }
    }).then(function () { polling = false; });
  }
  function loop() {
    if (document.visibilityState !== 'hidden') poll();
    setTimeout(loop, store.loaded ? POLL_MS : 1500);
  }
  function start() {
    if (started) return; started = true;
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') poll(); });
    loop();
  }

  function applyLocal(op) {
    var m = store.colls[op.c] || (store.colls[op.c] = {});
    if (op.op === 'set') m[op.id] = Object.assign({}, op.data, { id: op.id });
    else if (op.op === 'update') { if (m[op.id]) m[op.id] = deepMerge(m[op.id], op.data); }
    else if (op.op === 'delete') delete m[op.id];
  }
  function flushQueue() {
    flushTimer = null;
    var batch = queue.splice(0, 50);
    if (!batch.length) return;
    inflight++;
    api('/write', { ops: batch.map(function (b) { return { c: b.c, id: b.id, op: b.op, data: b.data }; }) })
      .then(function (r) { if (r && r.v != null) store.v = -1; batch.forEach(function (b) { b.ok(); }); },
            function (e) { batch.forEach(function (b) { b.fail(e); }); })
      .then(function () {
        inflight--;
        if (queue.length) { flushTimer = setTimeout(flushQueue, 0); }
        else { store.v = -1; poll(); }
      });
  }
  function write(c, id, op, data) {
    return new Promise(function (ok, fail) {
      var o = { c: c, id: id, op: op, data: data ? JSON.parse(JSON.stringify(data)) : undefined, ok: ok, fail: fail };
      applyLocal(o);
      queue.push(o);
      notifyAll(false);
      if (!flushTimer) flushTimer = setTimeout(flushQueue, 40);
    });
  }

  function collection(c) {
    function listen(where) {
      return {
        onSnapshot: function (cb, err) {
          var L = { c: c, cb: cb, err: err, where: where, last: null };
          listeners.push(L);
          start();
          if (store.loaded) { L.last = JSON.stringify(store.colls[c] || {}); setTimeout(function () { cb(snapFor(L)); }, 0); }
          return function () { var i = listeners.indexOf(L); if (i >= 0) listeners.splice(i, 1); };
        }
      };
    }
    var base = listen(null);
    base.where = function (field, op, value) { return listen({ field: field, value: value }); };
    base.doc = function (id) {
      return {
        set: function (data) { return write(c, id, 'set', data); },
        update: function (data) { return write(c, id, 'update', data); },
        delete: function () { return write(c, id, 'delete'); }
      };
    };
    return base;
  }

  var meCache = null;
  var user = {
    me: function () { return meCache || (meCache = api('/me')); },
    can: function () { return user.me().then(function (m) { return !!m.canWrite; }); },
    profiles: function (ids) {
      return api('/profiles?ids=' + encodeURIComponent(ids.slice(0, 200).join(',')));
    }
  };
  var db = { collection: collection };

  window.claude = {
    use: function (name) {
      if (name === 'user') return Promise.resolve(user);
      if (name === 'db') return user.me().then(function () { return db; });
      return Promise.reject(new Error('unknown module'));
    }
  };
})();
