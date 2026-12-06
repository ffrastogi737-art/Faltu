import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const D = path.dirname(fileURLToPath(import.meta.url));
const f = x => 'data:font/woff2;base64,' + fs.readFileSync(path.join(D, 'fonts', x)).toString('base64');
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1080, height: 1080 } });
await pg.setContent(`<style>@font-face{font-family:B;font-weight:700;src:url(${f('bitter-latin-700-normal.woff2')})}*{margin:0}body{width:1080px;height:1080px;background:linear-gradient(180deg,#141a52,#4a52b8);position:relative;overflow:hidden}
.m{position:absolute;left:290px;top:190px;width:500px;height:500px;border-radius:50%;box-shadow:inset -140px 0 0 0 #f9e08c;filter:drop-shadow(0 0 70px #f9e08c88)}
.t{position:absolute;left:0;right:0;top:760px;text-align:center;font:700 96px B;color:#fff3dc}</style><div class="m"></div><div class="t">Nightlight</div>`);
await pg.screenshot({ path: path.join(D, 'profile-pic.png') }); await br.close();
