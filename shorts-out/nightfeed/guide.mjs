// Generates free-guide PDF: out/free-guide.pdf
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const D = path.dirname(fileURLToPath(import.meta.url));
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(D, 'fonts', f)).toString('base64');

const PAGES = [
  // 0: Cover
  { type: 'cover' },
  // 1: Intro
  { type: 'intro',
    body: `You're not doing it wrong.\n\nNight feeds are genuinely hard — the dark, the exhaustion, the wondering if this is normal.\n\nIt is. And small changes in <b>how</b> you feed can make a big difference in how much rest you both get.\n\nThis guide has 7 things that actually work — backed by research from the NHS, AAP, and Lullaby Trust.` },
  // Tips 2–8
  { type: 'tip', n: 1, head: 'Use amber light — not white', body: `White and blue light suppresses melatonin in both you and your baby. A cheap amber night-light (or red light) keeps melatonin levels up after the feed, so you both fall back to sleep faster.\n\n<b>Quick fix:</b> Cover your phone screen with a red screen-protector, or buy a £5 amber plug-in light.\n\n<small>Source: American Academy of Sleep Medicine · NHS Sleep Advice</small>` },
  { type: 'tip', n: 2, head: 'Feed before the crying starts', body: `Crying is a <i>late</i> hunger cue. By then, baby is already stressed and harder to latch.\n\n<b>Early cues to watch for:</b> rooting (turning head, opening mouth), sucking hands or fingers, smacking lips, stirring in sleep.\n\nCatch these cues and feeds are calmer, shorter, and easier for everyone.\n\n<small>Source: NHS Start4Life · American Academy of Pediatrics (AAP)</small>` },
  { type: 'tip', n: 3, head: 'Try laid-back feeding position', body: `Instead of sitting upright, recline at 45° and let baby lie tummy-down on your chest. Gravity does the work — baby latches deeper and you don't have to hold their head up.\n\nThis position reduces back strain and many parents find they can safely doze during longer feeds.\n\n<small>Source: UNICEF UK Baby Friendly Initiative · Biological Nurturing research (Colson, 2019)</small>` },
  { type: 'tip', n: 4, head: 'Let smell guide the latch', body: `Newborns find the breast by scent, not sight. In the dark, you don't need to guide them precisely — hold them close, skin-to-skin if possible, and their instinct takes over.\n\nSkin-to-skin contact also releases oxytocin in both of you, which helps you both calm and return to sleep.\n\n<small>Source: NCT (National Childbirth Trust) · NHS feeding guidance</small>` },
  { type: 'tip', n: 5, head: 'One side is often enough', body: `A baby who fully drains one breast gets the richer hindmilk — more fat, more satisfying, longer sleep stretch after.\n\nOffering the second side every time can cause oversupply and more night waking, not less.\n\n<b>Try:</b> Always start with one side and only offer the second if baby still shows hunger cues after a burp.\n\n<small>Source: La Leche League International · NHS Breastfeeding support</small>` },
  { type: 'tip', n: 6, head: 'The "drowsy but awake" rule is for daytime', body: `At night, you <i>want</i> to keep the room boring and feed while baby is still half-asleep if possible.\n\nDream feeds (feeding at 10–11 pm before you go to sleep, without fully waking baby) can shift the longest sleep stretch to match yours.\n\n<b>Important:</b> Never sleep-share unless you've checked the Safe Sleep 7 guidelines (Lullaby Trust).\n\n<small>Source: Lullaby Trust · BASIS (Infant Sleep Information Source)</small>` },
  { type: 'tip', n: 7, head: 'Wait for the full swallow before lying down', body: `After a feed, hold baby upright for 10–15 minutes before putting them down. This lets air bubbles rise and reduces discomfort that wakes them again.\n\nYou don't need to do this forever — typically until 3–4 months, once reflux risk decreases.\n\n<b>Safe sleep reminder:</b> Baby always goes back on their back, in their own sleep space.\n\n<small>Source: NHS Reflux Guidance · Lullaby Trust Safe Sleep Guidelines</small>` },
  // Final
  { type: 'close' },
];

const INDIGO = '#1a1f5e'; const BLUE = '#4a52b8'; const CREAM = '#fff8ee'; const GOLD = '#f9e08c';

function stars(n, seed) {
  let x = seed, o = '';
  const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) o += `<div style="position:absolute;left:${r()*100}%;top:${r()*80}%;width:${2+r()*4}px;height:${2+r()*4}px;border-radius:50%;background:#fff;opacity:${0.3+r()*0.5}"></div>`;
  return o;
}

function css() {
  return `
@font-face{font-family:Bitter;font-weight:700;src:url(${font('bitter-latin-700-normal.woff2')})}
@font-face{font-family:Bitter;font-weight:600;font-style:italic;src:url(${font('bitter-latin-600-italic.woff2')})}
@font-face{font-family:DM;font-weight:400;src:url(${font('dm-sans-latin-400-normal.woff2')})}
@font-face{font-family:DM;font-weight:700;src:url(${font('dm-sans-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:DM,sans-serif;background:#f5f5f5}
.page{width:794px;height:1123px;position:relative;overflow:hidden;page-break-after:always}
.dark{background:linear-gradient(160deg,${INDIGO},${BLUE})}
.light{background:${CREAM}}
.moon{position:absolute;right:80px;top:120px;width:180px;height:180px;border-radius:50%;box-shadow:inset -50px 0 0 0 ${GOLD};filter:drop-shadow(0 0 40px #f9e08c66)}
.brand{font:italic 600 26px/1 Bitter;color:rgba(255,255,255,0.7);position:absolute}
.tip-num{width:80px;height:80px;border-radius:50%;background:${BLUE};color:#fff;font:700 36px/80px DM;text-align:center;position:absolute}
small{font-size:0.75em;opacity:0.6;display:block;margin-top:12px}
b{font-weight:700}
i{font-style:italic}
@media print{.page{page-break-after:always}}
`;
}

function coverPage() {
  return `<div class="page dark">
  ${stars(60, 42)}
  <div class="moon"></div>
  <div style="position:absolute;left:60px;top:60px;border:2px solid rgba(255,255,255,0.4);border-radius:30px;padding:10px 24px;font:700 20px/1 DM;letter-spacing:3px;color:#fff">LITTLENEST.STUDIO</div>
  <div style="position:absolute;left:60px;right:60px;top:340px">
    <div style="font:400 28px/1 DM;color:rgba(255,255,255,0.65);margin-bottom:28px;letter-spacing:1px">FREE NIGHT FEED GUIDE</div>
    <div style="font:700 72px/1.05 Bitter;color:#fff">7 Things That Actually Make Night Feeds Easier</div>
    <div style="font:italic 600 30px/1.4 Bitter;color:${GOLD};margin-top:36px">For tired first-time parents who want real, evidence-based answers</div>
  </div>
  <div class="brand" style="left:60px;bottom:60px">LittleNest.Studio</div>
  <div style="position:absolute;right:60px;bottom:60px;font:400 22px DM;color:rgba(255,255,255,0.5)">instagram.com/littlenest.studioo</div>
</div>`;
}

function introPage(p) {
  const lines = p.body.split('\n\n');
  return `<div class="page dark">
  ${stars(40, 99)}
  <div class="moon" style="width:120px;height:120px;right:60px;top:80px;box-shadow:inset -35px 0 0 0 ${GOLD}"></div>
  <div style="position:absolute;left:60px;right:60px;top:220px">
    <div style="font:700 54px/1.1 Bitter;color:#fff;margin-bottom:40px">First — a quick word.</div>
    ${lines.map(l => `<p style="font:400 28px/1.6 DM;color:rgba(255,255,255,0.88);margin-bottom:22px">${l}</p>`).join('')}
  </div>
  <div class="brand" style="left:60px;bottom:60px">LittleNest.Studio</div>
</div>`;
}

function tipPage(p) {
  const paras = p.body.split('\n\n');
  return `<div class="page light">
  <div class="tip-num" style="left:60px;top:60px">${p.n}</div>
  <div style="position:absolute;left:60px;right:60px;top:180px">
    <div style="font:700 56px/1.1 Bitter;color:${INDIGO};margin-bottom:36px">${p.head}</div>
    ${paras.map(para => `<p style="font:400 27px/1.65 DM;color:#2a2a4a;margin-bottom:20px">${para}</p>`).join('')}
  </div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:8px;background:linear-gradient(90deg,${INDIGO},${BLUE})"></div>
  <div style="position:absolute;right:60px;bottom:28px;font:italic 600 22px Bitter;color:${BLUE}">LittleNest.Studio</div>
</div>`;
}

function closePage() {
  return `<div class="page dark">
  ${stars(50, 77)}
  <div class="moon" style="width:160px;height:160px;right:60px;top:100px;box-shadow:inset -45px 0 0 0 ${GOLD}"></div>
  <div style="position:absolute;left:60px;right:60px;top:300px">
    <div style="font:700 58px/1.1 Bitter;color:#fff;margin-bottom:32px">Night feeds don't last forever.</div>
    <p style="font:italic 600 32px/1.5 Bitter;color:${GOLD};margin-bottom:40px">But they can feel a lot less endless.</p>
    <p style="font:400 27px/1.6 DM;color:rgba(255,255,255,0.85);margin-bottom:16px">These 7 tips cover the basics. If you want to go deeper — cluster feeding, sleep regressions, pumping at night, going back to work — the full <b>Night Feed Handbook</b> covers all 15 topics.</p>
    <p style="font:400 24px/1.5 DM;color:rgba(255,255,255,0.65)">Follow <b>@littlenest.studioo</b> on Instagram for more free guides like this one.</p>
  </div>
  <div class="brand" style="left:60px;bottom:60px">LittleNest.Studio · instagram.com/littlenest.studioo</div>
</div>`;
}

function buildHTML() {
  const pages = PAGES.map(p => {
    if (p.type === 'cover') return coverPage();
    if (p.type === 'intro') return introPage(p);
    if (p.type === 'tip') return tipPage(p);
    if (p.type === 'close') return closePage();
  }).join('\n');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css()}</style></head><body>${pages}</body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 794, height: 1123 });
await page.setContent(buildHTML(), { waitUntil: 'networkidle' });
const outDir = path.join(D, 'out');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'free-guide.pdf');
await page.pdf({ path: outPath, width: '794px', height: '1123px', printBackground: true });
await browser.close();
console.log('Done:', outPath);
