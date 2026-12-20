import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const fail = (msg) => { console.error('FAIL:', msg); process.exitCode = 1; };
const ok = (msg) => console.log('OK:', msg);

const required = [
  'www/index.html', 'www/manifest.webmanifest', 'www/sw.js',
  'www/icons/icon-192.png', 'www/icons/icon-512.png', 'www/icons/maskable-512.png',
  'capacitor.config.json', 'package.json'
];
for (const f of required) existsSync(join(root, f)) ? ok(f) : fail(`missing ${f}`);

const html = readFileSync(join(root, 'www/index.html'), 'utf8');
if (html.length < 100000) fail('www/index.html looks too small to contain the full app');
else ok(`www/index.html ${(html.length / 1024).toFixed(0)} KB`);

for (const needle of ['manifest.webmanifest', 'serviceWorker', 'Playable Learning Activities']) {
  html.includes(needle) ? ok(`index.html contains ${needle}`) : fail(`index.html missing ${needle}`);
}

// The app must work offline: no external resources except licence/namespace links.
const external = [...html.matchAll(/https?:\/\/[^\s"'<>)]+/g)].map((m) => m[0])
  .filter((u) => !u.startsWith('http://www.w3.org/2000/svg')
    && !u.startsWith('https://creativecommons.org/licenses/by/4.0'));
external.length === 0 ? ok('no external network dependencies') : fail(`external URLs found: ${[...new Set(external)].join(', ')}`);

const manifest = JSON.parse(readFileSync(join(root, 'www/manifest.webmanifest'), 'utf8'));
for (const k of ['name', 'short_name', 'start_url', 'display', 'icons']) {
  manifest[k] ? ok(`manifest.${k}`) : fail(`manifest missing ${k}`);
}
if (manifest.start_url !== '.' || manifest.scope !== '.') {
  fail('manifest start_url/scope must be "." so GitHub Pages sub-paths work');
} else ok('manifest uses relative start_url/scope (GitHub Pages safe)');

const cap = JSON.parse(readFileSync(join(root, 'capacitor.config.json'), 'utf8'));
cap.webDir === 'www' ? ok('capacitor webDir is www') : fail('capacitor webDir must be www');
if (cap.appId.includes('example')) console.log('NOTE: change capacitor appId from the example placeholder before store release.');

for (const wf of ['ci.yml', 'pages.yml', 'android.yml', 'ios.yml']) {
  const p = join(root, '.github/workflows', wf);
  existsSync(p) && statSync(p).size > 200 ? ok(`workflow ${wf}`) : fail(`missing/short workflow ${wf}`);
}

if (process.exitCode) { console.error('\nValidation failed.'); process.exit(1); }
console.log('\nAll validation checks passed.');
