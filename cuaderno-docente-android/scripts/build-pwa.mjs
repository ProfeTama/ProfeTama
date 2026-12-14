// Arma la versión iPhone (app web instalable) en ../docs para GitHub Pages.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, '..', 'docs');
execFileSync(process.execPath, [join(root, 'scripts/build-web.mjs')], { stdio: 'inherit' });
execFileSync('python3', [join(root, 'scripts/make-pwa-icons.py'), join(root, 'www')], { stdio: 'inherit' });

const www = join(root, 'www');
let html = readFileSync(join(www, 'index.html'), 'utf8');
html = html.replace('<script src="native.js"></script>', '<script src="pwa.js"></script>');
html = html.replace('<title>Cuaderno Docente</title>', `<title>Cuaderno Docente</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" href="icons/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Cuaderno">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="#F2F5F4">`);
writeFileSync(join(www, 'index.html'), html);
rmSync(join(www, 'native.js'));
cpSync(join(root, 'web/pwa.js'), join(www, 'pwa.js'));
writeFileSync(join(www, 'manifest.webmanifest'), JSON.stringify({
  name: 'Cuaderno Docente', short_name: 'Cuaderno', lang: 'es',
  start_url: './', scope: './', display: 'standalone',
  background_color: '#F2F5F4', theme_color: '#F2F5F4',
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));

// Service worker: guarda todo para usar sin internet
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(relative(www, p)); } })(www);
const hash = createHash('sha256');
for (const f of files.sort()) hash.update(f).update(readFileSync(join(www, f)));
const version = hash.digest('hex').slice(0, 12);
writeFileSync(join(www, 'sw.js'), `const CACHE='cuaderno-${version}';
const FILES=${JSON.stringify(['./', ...files.filter(f => f !== 'index.html')])};
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
`);

rmSync(docs, { recursive: true, force: true });
cpSync(www, docs, { recursive: true });
writeFileSync(join(docs, '.nojekyll'), '');
console.log('docs/ listo (versión ' + version + ')');
