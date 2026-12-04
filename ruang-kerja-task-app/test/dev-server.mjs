// Server lokal untuk uji coba: file statis + Worker, Sheets palsu di memori.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import worker from '../src/worker.js';
import { ctx } from './fake-gas.mjs';

const root = new URL('../public/', import.meta.url).pathname;
const APPS = 'https://script.example/exec';
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith(APPS)) return new Response(ctx.doPost({ postData: { contents: init.body } }).getContent());
  return realFetch(url, init);
};
const env = {
  APPS_SCRIPT_URL: APPS, APPS_SCRIPT_SECRET: 's3cret', OWNER_EMAIL: 'owner@x.com', DEV_EMAIL: process.env.DEV_EMAIL || 'owner@x.com',
  ASSETS: { fetch: async (req) => {
    let p = new URL(req.url).pathname; if (p === '/') p = '/index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f)) return new Response('nf', { status: 404 });
    const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream';
    return new Response(fs.readFileSync(f), { headers: { 'content-type': type } });
  } }
};
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const r = await worker.fetch(new Request('http://localhost:8787' + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }), env);
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(8787, () => console.log('http://localhost:8787'));
