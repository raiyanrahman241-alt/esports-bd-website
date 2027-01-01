const fs = require('fs');
const path = require('path');

const root = process.cwd();
const filesToSync = [
  'index.html',
  'admin.html',
  'newsroom.html',
  'shop.html',
  'portfolio.html',
  'partners.html',
  'campus.html',
  'terms.html',
  'privacy.html',
  'rules.html',
  'player.html',
  'robots.txt',
  'sitemap.xml',
];

function copyFileSafe(rel) {
  const src = path.join(root, rel);
  const dst = path.join(root, 'public', rel);
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

const skipFiles = new Set(['esbd-tactical-ui.css', 'esbd-tactical-ui.js', 'esbd-tactical-globe.js']);
function copyDirRecursive(srcDir, dstDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const ent of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (skipFiles.has(ent.name)) continue;
    const src = path.join(srcDir, ent.name);
    const dst = path.join(dstDir, ent.name);
    if (ent.isDirectory()) copyDirRecursive(src, dst);
    else fs.copyFileSync(src, dst);
  }
}

for (const f of filesToSync) copyFileSafe(f);
copyDirRecursive(path.join(root, 'assets'), path.join(root, 'public', 'assets'));
console.log('Synced root HTML, SEO files, and assets/ -> public/');
