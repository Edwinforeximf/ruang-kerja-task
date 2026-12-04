import vm from 'node:vm';
import fs from 'node:fs';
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


export { ctx, sheets };
