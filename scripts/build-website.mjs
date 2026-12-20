import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const root = process.cwd();
execFileSync('node', [join(root, 'scripts/generate-assets.mjs')], { stdio: 'inherit' });
const dist = join(root, 'dist');
const artifacts = join(root, 'artifacts');
const zipPath = join(artifacts, 'playable-learning-activities-website.zip');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
mkdirSync(artifacts, { recursive: true });
cpSync(join(root, 'www'), dist, { recursive: true });
// GitHub Pages: serve files as-is, no Jekyll processing.
execFileSync('touch', [join(dist, '.nojekyll')]);
console.log('Website built in dist/');

if (existsSync(zipPath)) rmSync(zipPath);
try {
  execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: dist });
} catch {
  // Fallback for systems without Info-ZIP (e.g. some Windows setups).
  execFileSync('python3', ['-m', 'zipfile', '-c', zipPath, '.'], { cwd: dist });
}
console.log('Website zip:', zipPath);
