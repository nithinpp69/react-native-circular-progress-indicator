// Builds the documentation site into site/:
//   site/index.html  <- website/index.html
//   site/app/        <- web export of the example app (docs embeds use ?view=)
// DOCS_BASE_PATH is the URL prefix the site is served under, e.g.
// "/react-native-circular-progress-indicator" on GitHub Pages ('' locally).
import { cpSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';

const base = process.env.DOCS_BASE_PATH ?? '';

rmSync('site', { recursive: true, force: true });
execSync('npx expo export --platform web --output-dir ../site/app', {
  cwd: 'example',
  stdio: 'inherit',
  env: { ...process.env, EXPO_BASE_URL: `${base}/app` },
});
cpSync('website', 'site', { recursive: true });
console.log(`Docs built into site/ (base path: "${base || '/'}")`);
