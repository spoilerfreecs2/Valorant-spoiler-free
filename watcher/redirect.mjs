// Builds the page the old github.io address shows once the site lives on its own domain: every old
// address (a page, an event, a match, a #/ link) is sent to the same place on the new site.
// Usage: node watcher/redirect.mjs <out dir> <old address> <new address> [site name]
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const [out, oldUrl, newUrl, name = 'This site'] = process.argv.slice(2);
if (!out || !oldUrl || !newUrl) {
  console.error('Usage: node watcher/redirect.mjs <out dir> <old address> <new address> [site name]');
  process.exit(1);
}
const oldRoot = new URL(oldUrl).pathname.replace(/\/?$/, '/');
const target = newUrl.replace(/\/?$/, '/');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(name)} has moved</title>
<link rel="canonical" href="${esc(target)}">
<noscript><meta http-equiv="refresh" content="0; url=${esc(target)}"></noscript>
<script>
(function () {
  var root = ${JSON.stringify(oldRoot)}, p = location.pathname;
  p = p.indexOf(root) === 0 ? p.slice(root.length) : '';
  location.replace(${JSON.stringify(target)} + p + location.search + location.hash);
})();
</script>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#0f1115;color:#e8e8ea;display:grid;place-items:center;min-height:100vh;margin:0;padding:0 16px}a{color:#7cc4ff}</style>
</head>
<body>
<p>${esc(name)} has moved to <a href="${esc(target)}">${esc(target.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>.</p>
</body>
</html>
`;
await mkdir(out, { recursive: true });
await writeFile(path.join(out, 'index.html'), html);
await writeFile(path.join(out, '404.html'), html);
console.log(`Redirect pages written to ${out}: ${oldRoot} -> ${target}`);
