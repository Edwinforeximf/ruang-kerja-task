/**
 * Ruang Kerja Task - penyimpanan di Google Sheets.
 * Pasang script ini di Spreadsheet (Extensions > Apps Script), set properti
 * SECRET, lalu Deploy > Web app (Execute as: Me, Who has access: Anyone).
 * Satu tab per koleksi: kolom id, updatedAt, json (isi lengkap), plus kolom
 * pratinjau supaya enak dibaca manusia.
 */
var COLLS = ['tasks', 'projects', 'options', 'members', 'requests', 'columns', 'comments', 'meta', 'invites', 'notifs', 'profiles'];
var PREVIEW = {
  tasks: ['title', 'status', 'due'],
  projects: ['name'],
  options: ['group', 'label'],
  members: ['nickname'],
  comments: ['taskId', 'text'],
  profiles: ['email', 'name']
};
var MAX_CELL = 48000;

function props_() { return PropertiesService.getScriptProperties(); }

function book_() {
  var id = props_().getProperty('SPREADSHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActive();
}

function doGet() {
  return ContentService.createTextOutput('Ruang Kerja Task API OK');
}

function doPost(e) {
  var out;
  try {
    var req = JSON.parse(e.postData.contents);
    var secret = props_().getProperty('SECRET');
    if (!secret || req.secret !== secret) throw new Error('forbidden');
    if (req.action === 'read') out = readAll_();
    else if (req.action === 'write') out = write_(req.ops || []);
    else throw new Error('aksi tidak dikenal');
  } catch (err) {
    out = { error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function isObj_(x) { return x && typeof x === 'object' && !Array.isArray(x); }

function deepMerge_(a, b) {
  var o = {};
  Object.keys(a || {}).forEach(function (k) { o[k] = a[k]; });
  Object.keys(b || {}).forEach(function (k) {
    var v = b[k];
    if (isObj_(v) && isObj_(o[k])) o[k] = deepMerge_(o[k], v); else o[k] = v;
  });
  return o;
}

function sheet_(name) {
  var bk = book_();
  var sh = bk.getSheetByName(name);
  var header = ['id', 'updatedAt', 'json'].concat(PREVIEW[name] || []);
  if (!sh) {
    sh = bk.insertSheet(name);
    sh.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), header.length).setNumberFormat('@');
  }
  return sh;
}

function version_() { return Number(props_().getProperty('ver') || 0); }

function load_(name) {
  var sh = sheet_(name);
  var n = sh.getLastRow() - 1;
  var docs = [];
  var index = {};
  if (n > 0) {
    var vals = sh.getRange(2, 1, n, 3).getValues();
    vals.forEach(function (r) {
      var id = String(r[0]);
      if (!id) return;
      var obj;
      try { obj = JSON.parse(r[2]); } catch (e) { return; }
      index[id] = docs.length;
      docs.push({ id: id, doc: obj });
    });
  }
  return { name: name, sh: sh, docs: docs, index: index, changed: false };
}

function readAll_() {
  var data = {};
  COLLS.forEach(function (c) {
    var st = load_(c);
    var m = {};
    st.docs.forEach(function (d) { m[d.id] = d.doc; });
    data[c] = m;
  });
  return { v: version_(), data: data };
}

function apply_(st, op) {
  var i = st.index[op.id];
  if (op.op === 'set') {
    var doc = {};
    Object.keys(op.data || {}).forEach(function (k) { doc[k] = op.data[k]; });
    doc.id = op.id;
    if (i === undefined) { st.index[op.id] = st.docs.length; st.docs.push({ id: op.id, doc: doc }); }
    else st.docs[i].doc = doc;
    st.changed = true;
  } else if (op.op === 'update') {
    if (i === undefined) return;                      // dokumen sudah dihapus: abaikan
    var merged = deepMerge_(st.docs[i].doc, op.data || {});
    merged.id = op.id;
    st.docs[i].doc = merged;
    st.changed = true;
  } else if (op.op === 'delete') {
    if (i === undefined) return;
    st.docs.splice(i, 1);
    st.index = {};
    st.docs.forEach(function (d, k) { st.index[d.id] = k; });
    st.changed = true;
  } else {
    throw new Error('operasi tidak dikenal');
  }
}

function safeCell_(v) {
  var s = String(v == null ? '' : v).slice(0, 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function flush_(st) {
  if (!st.changed) return;
  var cols = (PREVIEW[st.name] || []);
  var width = 3 + cols.length;
  var rows = st.docs.map(function (d) {
    var json = JSON.stringify(d.doc);
    if (json.length > MAX_CELL) throw new Error('dokumen terlalu besar: ' + d.id);
    var row = [d.id, d.doc.updatedAt || Date.now(), json];
    cols.forEach(function (k) { row.push(safeCell_(d.doc[k])); });
    return row;
  });
  var sh = st.sh;
  var old = sh.getLastRow() - 1;
  if (old > 0) sh.getRange(2, 1, old, width).clearContent();
  if (rows.length) {
    if (sh.getMaxRows() < rows.length + 1) sh.insertRowsAfter(sh.getMaxRows(), rows.length + 1 - sh.getMaxRows());
    sh.getRange(2, 1, rows.length, width).setNumberFormat('@').setValues(rows);
  }
}

function write_(ops) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var cache = {};
    ops.forEach(function (op) {
      if (COLLS.indexOf(op.c) < 0) throw new Error('koleksi tidak dikenal');
      var st = cache[op.c] || (cache[op.c] = load_(op.c));
      apply_(st, op);
    });
    Object.keys(cache).forEach(function (c) { flush_(cache[c]); });
    var v = version_() + 1;
    props_().setProperty('ver', String(v));
    return { ok: true, v: v };
  } finally {
    lock.releaseLock();
  }
}

/** Jalankan sekali dari editor untuk membuat semua tab dan membuat SECRET acak. */
function setup() {
  COLLS.forEach(function (c) { sheet_(c); });
  if (!props_().getProperty('SECRET')) {
    props_().setProperty('SECRET', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''));
  }
  Logger.log('SECRET = ' + props_().getProperty('SECRET'));
}
