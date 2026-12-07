// usage: node carousel.mjs [post-id ...]   -> out/<id>/NN.png (1080x1350, Instagram 4:5)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const D = path.dirname(fileURLToPath(import.meta.url));
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(D, 'fonts', f)).toString('base64');
const PAL = { sleep: { a: '#4a52b8', d: '#1a1f5e', pill: '#e9e8fb' }, feeding: { a: '#d9522b', d: '#8f2d17', pill: '#fde4da' } };
const b = s => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function stars(n, seed) { let x = seed, o = ''; const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) o += `<i style="left:${r() * 100}%;top:${r() * 70}%;width:${2 + r() * 4}px;height:${2 + r() * 4}px;opacity:${0.4 + r() * 0.6}"></i>`; return o; }
const css = (k) => `
@font-face{font-family:Bitter;font-weight:700;src:url(${font('bitter-latin-700-normal.woff2')})}
@font-face{font-family:Bitter;font-weight:600;font-style:italic;src:url(${font('bitter-latin-600-italic.woff2')})}
@font-face{font-family:DM;font-weight:400;src:url(${font('dm-sans-latin-400-normal.woff2')})}
@font-face{font-family:DM;font-weight:700;src:url(${font('dm-sans-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:DM}
.night{background:linear-gradient(180deg,#141a52,${PAL[k].d} 0%,${PAL[k].a});color:#fff}
.night.c{background:linear-gradient(180deg,${PAL[k].d},${PAL[k].a})}
.cream{background:#fff8ee;color:#1c2160}
i{position:absolute;background:#fff;border-radius:50%}
.moon{position:absolute;right:110px;top:150px;width:210px;height:210px;border-radius:50%;box-shadow:inset -60px 0 0 0 #f9e08c;filter:drop-shadow(0 0 50px #f9e08c88)}
.bub{position:absolute;border-radius:50%;background:#ffffff1c}
.pill{position:absolute;left:80px;top:90px;border:2px solid #ffffffaa;border-radius:40px;padding:12px 28px;font-weight:700;letter-spacing:4px;font-size:26px;color:#fff}
.cream .pill{border-color:${PAL[k].a};color:${PAL[k].a};background:${PAL[k].pill}}
.big{position:absolute;right:60px;bottom:20px;font:700 360px/1 Bitter;color:#ffffff1f}
h1{position:absolute;left:80px;right:80px;top:520px;font:700 98px/1.08 Bitter}
.sub{position:absolute;left:80px;right:120px;top:880px;font:italic 600 46px/1.3 Bitter;color:#fff3dc}
.brand{position:absolute;right:80px;bottom:96px;font:italic 600 34px Bitter;color:#fff3dc}.swipe{position:absolute;left:80px;bottom:90px;font-weight:700;font-size:34px;letter-spacing:3px;color:#fff3dc}
.wave{position:absolute;left:-10%;width:120%;border-radius:50%}
.num{position:absolute;left:80px;top:210px;width:130px;height:130px;border-radius:50%;background:${PAL[k].a};color:#fff;font:700 70px/130px DM;text-align:center}
.head{position:absolute;left:80px;right:80px;top:390px;font:700 88px/1.1 Bitter;color:#1c2160}
.body{position:absolute;left:80px;right:90px;top:690px;font:400 56px/1.42 DM;color:#2c3070}.body b{color:${PAL[k].a}}
.src{position:absolute;left:80px;bottom:120px;font-size:30px;color:#6b6fa8;font-style:italic}.dots{position:absolute;left:0;right:0;bottom:60px;text-align:center}.dots s{display:inline-block;width:16px;height:16px;border-radius:50%;background:#1c216033;margin:0 8px}.dots s.on{background:${PAL[k].a}}
.mid1{position:absolute;left:80px;right:330px;top:430px;font:700 96px/1.1 Bitter}.mid2{position:absolute;left:80px;right:100px;top:800px;font:400 54px/1.4 DM;color:#fff3dc}.mid3{position:absolute;left:80px;top:1000px;background:#f9e08c;color:#1c2160;font-weight:700;font-size:56px;padding:30px 60px;border-radius:70px}.stack{position:absolute;left:70px;right:70px;top:200px;display:flex;flex-direction:column;gap:40px}.warn{background:#fff0c2;border:4px solid #e5b92e;border-radius:40px;padding:60px 60px 70px}
.warn .ex{width:90px;height:90px;border-radius:50%;background:#e5a700;color:#fff;font:700 62px/90px DM;text-align:center;margin-bottom:30px}
.warn .lab{font-weight:700;letter-spacing:5px;font-size:28px;color:#7a5a00;margin-bottom:26px}
.warn .t{font:700 58px/1.25 Bitter;color:#3a2a00}.warn .t2{font:400 44px/1.4 DM;color:#5a4200;margin-top:34px}
.call{background:#e3f3f1;border:3px solid #8ccfc7;border-radius:30px;padding:34px 40px;font:400 38px/1.4 DM;color:#0f4640}
.end1{position:absolute;left:80px;right:80px;top:430px;font:700 82px/1.12 Bitter}
.end2{position:absolute;left:80px;right:100px;top:760px;font:italic 600 46px/1.35 Bitter;color:#fff3dc}
.cta{position:absolute;left:80px;top:1010px;background:#f9e08c;color:#1c2160;font-weight:700;font-size:38px;padding:26px 44px;border-radius:60px}
.disc{position:absolute;left:80px;right:80px;bottom:70px;font-size:30px;line-height:1.45;color:#ffffffcc}`;
function slide(p, s, i, n) {
  const k = p.kind, pill = `<div class="pill">${k.toUpperCase()} · CHAPTER ${String(p.chapter).padStart(2, '0')}</div>`;
  const dots = `<div class="dots">${Array.from({ length: n }, (_, j) => `<s class="${j === i ? 'on' : ''}"></s>`).join('')}</div>`;
  const deco = k === 'sleep' ? `<div class="moon"></div>${stars(60, 7 + i)}` : Array.from({ length: 9 }, (_, j) => `<div class="bub" style="left:${(j * 137) % 90}%;top:${(j * 211) % 75}%;width:${90 + (j * 53) % 150}px;height:${90 + (j * 53) % 150}px"></div>`).join('');
  if (s.t === 'cover') return `<body class="night c">${deco}${pill}<div class="big">${String(p.chapter).padStart(2, '0')}</div><h1>${b(s.title)}</h1><div class="sub">${b(s.sub)}</div><div class="swipe">SWIPE →</div><div class="brand">🌙 LittleNest.Studio</div></body>`;
  if (s.t === 'step') return `<body class="cream">${pill}<div class="num">${s.n}</div><div class="head">${b(s.head)}</div><div class="body">${b(s.body)}</div>${s.src?`<div class="src">Source: ${s.src}</div>`:''}${dots}</body>`;
  if (s.t === 'mistake') return `<body class="cream">${pill}<div class="stack"><div class="warn"><div class="ex">!</div><div class="lab">THE #1 MISTAKE TO AVOID</div><div class="t">${b(s.title)}</div><div class="t2">${b(s.body)}</div></div>${s.call ? `<div class="call">📞 ${b(s.call)}</div>` : ''}</div>${dots}</body>`;
  if (s.t === 'mid') return `<body class="night c">${deco}<div class="mid1">${b(s.title)}</div><div class="mid2">${b(s.body)}</div><div class="mid3">Comment NIGHT 🌙</div></body>`;
  if (s.t === 'follow') return `<body class="night c">${deco}<div class="moon"></div><div style="position:absolute;left:80px;right:80px;top:360px;font:700 100px/1.1 Bitter;color:#fff">Follow us for more free guides like this.</div><div style="position:absolute;left:80px;right:80px;top:720px;font:italic 600 48px/1.4 Bitter;color:#f9e08c">Every week — one new thing that makes nights easier. Don't miss it.</div><div style="position:absolute;left:80px;top:1020px;background:#f9e08c;color:#1c2160;font-weight:700;font-size:44px;padding:28px 54px;border-radius:60px">👉 @littlenest.studioo</div></body>`;
  return `<body class="night c">${deco}<div class="end1">${b(s.title)}</div><div class="end2">${b(s.body)}</div><div class="cta">${s.cta}</div><div class="disc">${s.disc}</div></body>`;
}
const ids = process.argv.slice(2), files = fs.readdirSync(path.join(D, 'posts')).filter(f => f.endsWith('.json') && (!ids.length || ids.some(x => f.includes(x))));
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1080, height: 1350 } });
for (const f of files) {
  const p = JSON.parse(fs.readFileSync(path.join(D, 'posts', f)));
  if (!p.slides.some(x => x.t === 'mid')) p.slides.splice(Math.ceil(p.slides.length / 2), 0, { t: 'mid', title: 'Want the full guide?', body: 'Comment **NIGHT** and we\'ll send you the free guide.' });
  if (!p.slides.some(x => x.t === 'follow')) p.slides.push({ t: 'follow' });
  const dir = path.join(D, 'out', p.id); fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < p.slides.length; i++) {
    await pg.setContent(`<html><head><style>${css(p.kind)}</style></head>${slide(p, p.slides[i], i, p.slides.length)}</html>`);
    const bad = await pg.evaluate(() => [...document.querySelectorAll('.body,.warn,.head,h1,.sub,.disc,.end2,.cta,.call')].filter(e => e.getBoundingClientRect().bottom > 1290 || e.scrollWidth > e.clientWidth + 2).map(e => e.className || e.tagName));
    if (bad.length) console.log('OVERFLOW', p.id, i + 1, bad.join(','));
    await pg.screenshot({ path: path.join(dir, String(i + 1).padStart(2, '0') + '.png') });
  }
  fs.writeFileSync(path.join(dir, 'caption.txt'), p.caption + '\n\n' + p.tags + '\n'); console.log('done', p.id, p.slides.length, 'slides');
}
await br.close();
