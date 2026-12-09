import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs'; import path from 'path';
const D = '/home/user/Faltu/shorts-out/nightfeed/out';
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1080, height: 1350 } });
for (const post of fs.readdirSync(D).sort()) {
  const dir = path.join(D, post);
  if (!fs.statSync(dir).isDirectory()) continue;
  const pngs = fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort();
  for (const png of pngs) {
    const jpgPath = path.join(dir, png.replace('.png', '.jpg'));
    if (fs.existsSync(jpgPath)) continue;
    const src = 'data:image/png;base64,' + fs.readFileSync(path.join(dir, png)).toString('base64');
    await pg.setContent(`<html><body style="margin:0"><img src="${src}" width="1080" height="1350"></body></html>`);
    await pg.screenshot({ path: jpgPath, type: 'jpeg', quality: 92 });
  }
  console.log('done', post, pngs.length, 'slides');
}
await br.close();
