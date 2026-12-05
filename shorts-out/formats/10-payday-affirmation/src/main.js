// Boot: fonts → script + scenes + timing → 3D stage → draw(t) (a pure function of film time t). window.OP is the API tools/capture.mjs drives.
import { W, H, setCtx, ctx, clamp, seg } from './core/lib.js';
import { T, loadTiming, L as Lstart } from './core/timing.js';
import { makeEngine, RES, AA } from './core/engine.js';
import { makeStage } from './lux.js';
import { drawPanel, drawScene, drawChrome, drawCounter, drawHook, buildCaptions, drawCaption, captionList, when } from './ui.js';

const cv = document.getElementById('cv'), GL = document.getElementById('gl');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });
let stage, scenes = [], script, plan, firstFrame = null, inFirst = false, windowed = false;
const WIN = { y: 560, h: 1180 };       // layout 'window' (story videos): panel above, 3D window below, nothing overlaps a person or a prop
const LOOP_FADE = 0.5;

function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  let i = scenes.length - 1; while (i > 0 && scenes[i].t0 > t) i--;
  const sc = scenes[i], lt = t - sc.t0, k = clamp(lt / Math.max(0.01, sc.t1 - sc.t0));
  stage.show(sc, sc.born); stage.update(lt, k, t, { exposure: sc.exposure, g: t / T.dur });
  if (windowed) { ctx.fillStyle = '#05070D'; ctx.fillRect(0, 0, W, H); ctx.drawImage(GL, 0, WIN.y, W, WIN.h); const fg = ctx.createLinearGradient(0, WIN.y + WIN.h - 120, 0, WIN.y + WIN.h + 40); fg.addColorStop(0, 'rgba(5,7,13,0)'); fg.addColorStop(1, 'rgba(5,7,13,1)'); ctx.fillStyle = fg; ctx.fillRect(0, WIN.y + WIN.h - 120, W, 160); } else ctx.drawImage(GL, 0, 0, W, H);
  // hero-linked labels (3D coin-column chart values, projected to the screen)
  const hero = stage.hero();
  if (hero && hero.labels && sc.hero.labels) sc.hero.labels.forEach((lb, j) => { const tp = hero.tops && hero.tops[j]; if (!tp) return; const a = seg(t, sc.t0 + (sc.hero.at || 0.3) + j * 0.3 + 0.9, sc.t0 + (sc.hero.at || 0.3) + j * 0.3 + 1.5); if (a <= 0) return; const [x, y] = stage.project(tp.clone().setY(tp.y + 0.35)); ctx.save(); ctx.globalAlpha = a; ctx.font = '800 46px Playfair, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#F3D98B'; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 16; ctx.fillText(lb, x, y); ctx.restore(); });
  if (windowed && sc.ui && sc.ui.length) drawPanel(t, sc);
  drawScene(sc, t);
  drawChrome(t, T.dur);
  if (plan.counter) drawCounter(t, { ...plan.counter, from: plan.counter.from ?? Lstart(plan.counter.line || 1) - 0.2 }, T.dur);
  if (plan.hook) drawHook(t, plan.hook, T.dur);
  if (!plan.noCaptions) drawCaption(t, plan.captionY);
}

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  render(t);
  // looping last line: the final half second dissolves back into the first frame (no fade to black), so the Short repeats seamlessly
  if (plan.loop !== false && t > T.dur - LOOP_FADE && !inFirst) {
    if (!firstFrame) { inFirst = true; render(0); firstFrame = document.createElement('canvas'); firstFrame.width = W; firstFrame.height = H; firstFrame.getContext('2d').drawImage(cv, 0, 0); inFirst = false; render(t); }
    ctx.save(); ctx.globalAlpha = seg(t, T.dur - LOOP_FADE, T.dur); ctx.drawImage(firstFrame, 0, 0); ctx.restore();
  }
}

(async () => {
  try {
    for (const f of ['700 80px Playfair', '800 80px Playfair', 'italic 700 80px Playfair', '500 40px Manrope', '700 40px Manrope', '800 40px Manrope']) await document.fonts.load(f);
    await document.fonts.ready;
    script = await (await fetch('script.json', { cache: 'no-store' })).json(); plan = await (await fetch('scenes.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script, !plan.noCaptions);
    windowed = plan.layout === 'window'; GL.width = Math.round(1080 * RES); GL.height = Math.round((windowed ? WIN.h : 1920) * RES);
    const E = makeEngine(GL, { w: GL.width, h: GL.height, samples: AA });
    stage = makeStage(E, GL.width, GL.height);
    scenes = plan.scenes.map((s) => ({ ...s, window: windowed, t0: s.time != null ? s.time : Lstart(s.line) }));
    scenes.sort((a, b) => a.t0 - b.t0); scenes.forEach((s, i) => { s.t1 = i < scenes.length - 1 ? scenes[i + 1].t0 : T.dur; });
    scenes[0].t0 = 0; scenes.forEach((s, i) => { const key = (x) => JSON.stringify([x.set, x.hero]); s.born = i && key(scenes[i - 1]) === key(s) ? scenes[i - 1].born : s.t0; });
    OP.duration = () => T.dur; OP.draw = draw; OP.script = script;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => scenes.map((s, i) => ({ id: 's' + i, at: +s.t0.toFixed(3), end: +s.t1.toFixed(3), note: `${s.set || 'vault'} · ${(s.hero && s.hero.kind) || 'none'} · ${(s.ui || []).map((u) => u.kind).join('+')}` }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.text }));
    OP.cues = () => {
      const cues = [];
      scenes.forEach((s, i) => {
        if (i > 0 && plan.mode !== 'manifest') cues.push({ t: +s.t0.toFixed(3), type: 'whoosh', gain: 0.35 });
        if (plan.mode === 'manifest' && s.ui && s.ui.some((u) => u.kind === 'affirm')) cues.push({ t: +(s.t0 + 0.1).toFixed(3), type: 'sparkle', gain: 0.55 });
        (s.ui || []).forEach((u) => { if (u.kind === 'count') cues.push({ t: +when(u.at, s, 0.2).toFixed(3), type: 'coin', gain: 0.7 }); if (u.kind === 'bars' || u.kind === 'line') cues.push({ t: +when(u.at, s, 0.3).toFixed(3), type: 'sparkle', gain: 0.5 }); });
        (s.sfx || []).forEach((c) => cues.push({ t: +when(c.at, s, 0).toFixed(3), type: c.type, gain: c.gain ?? 0.6 }));
      });
      return cues.sort((a, b) => a.t - b.t);
    };
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
