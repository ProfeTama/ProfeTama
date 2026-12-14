// Convierte src/cuaderno.html (la app tal como está en Claude) en una
// versión que funciona sin internet dentro de la app Android:
//  - estilos Tailwind compilados (en lugar del CDN)
//  - fuentes Inter y Fraunces incluidas (en lugar de Google Fonts)
//  - native.js para descargar y compartir archivos desde el teléfono
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'www');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'fonts'), { recursive: true });

let html = readFileSync(join(root, 'src/cuaderno.html'), 'utf8');

function replaceOnce(re, by, what) {
  const n = (html.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')) || []).length;
  if (n !== 1) throw new Error(`No se encontró exactamente una vez: ${what} (encontrado ${n})`);
  html = html.replace(re, by);
}

replaceOnce(/<script src="https:\/\/cdn\.tailwindcss\.com[^"]*"><\/script>/, '<link rel="stylesheet" href="app.css">', 'script de Tailwind CDN');
replaceOnce(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^"]*">/, '<link rel="stylesheet" href="fonts.css">', 'Google Fonts');
replaceOnce(/<div id="root"><\/div>/, '<script src="native.js"></script>\n<div id="root"></div>', 'div root');
if (/https?:\/\/(cdn|fonts)\./.test(html.replace(/schemas\.openxmlformats|www\.w3\.org|reactjs\.org/g, ''))) {
  console.warn('Aviso: quedan recursos externos en el HTML.');
}
writeFileSync(join(out, 'index.html'), html);
copyFileSync(join(root, 'web/native.js'), join(out, 'native.js'));

// Fuentes
const fonts = [
  ['Inter', 'inter', [400, 500, 600, 700]],
  ['Fraunces', 'fraunces', [500, 700]],
];
let css = '';
for (const [family, pkg, weights] of fonts) {
  for (const w of weights) {
    const f = `${pkg}-latin-${w}-normal.woff2`;
    copyFileSync(join(root, 'node_modules/@fontsource', pkg, 'files', f), join(out, 'fonts', f));
    css += `@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${w};src:url(fonts/${f}) format('woff2')}\n`;
  }
}
writeFileSync(join(out, 'fonts.css'), css);

// Tailwind: genera sólo las clases que usa la app
writeFileSync(join(root, 'tailwind.input.css'), '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
execFileSync(process.execPath, [
  join(root, 'node_modules/tailwindcss/lib/cli.js'),
  '-i', join(root, 'tailwind.input.css'),
  '-o', join(out, 'app.css'),
  '--content', join(out, 'index.html'),
  '--minify',
], { stdio: 'inherit' });
rmSync(join(root, 'tailwind.input.css'));
console.log('www/ listo');
