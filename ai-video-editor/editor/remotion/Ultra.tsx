import React from "react";
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

// ============================================================================================================
// srk-ultra: universal, data-driven motion engine (style Brand Kit/styles/srk-ultra.json, timing from editor/ultra.py).
// Every event comes from plan data: plan.shots (treat depth | window), plan.beats (cut / emph / drift / slam / hook),
// plan.bg_words (keyword -> giant word), plan.modules (HUD cards fired by spoken keywords), plan.phrases (1-3 word captions),
// plan.cutouts (isolated jewellery PNGs), plan.ultra (palette, hook, end card). No timestamp is written here.
// Planes: z-10 giant metallic word (parallax 0.4x) -> z-30 speaker cut-out (person.webm) -> z-40 floating glass cards (1.3x).
// ============================================================================================================

const t2f = (t: number, fps: number) => Math.round(t * fps);
const cl = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};
const SANS = "'Montserrat','Archivo Black','Inter',sans-serif";
const SERIF = "'Playfair Display',Georgia,serif";
const CINZEL = "'Cinzel','Playfair Display',serif";
const MONO = "'JetBrains Mono','Inter',monospace";
const GOLD_GRAD = "linear-gradient(180deg,#FFF8DA 0%,#F7D774 26%,#C8962E 50%,#FFE7A0 66%,#A87B1E 100%)";
const RIM = "linear-gradient(135deg,#7A5A12,#F7DE8A 28%,#B8872B 52%,#FFF1B5 74%,#9C7420)";

const useT = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); return {f, fps, t: f / fps}; };
const shotAt = (plan: any, t: number) => (plan.shots || []).find((s: any) => t >= s.os && t < s.oe) || null;
const DEVA = "'Noto Sans Devanagari','Inter',sans-serif";
const EXP = (plan: any) => (plan.ultra && plan.ultra.exp) || {};

// ---------------- face safe zone (face boxes from ultra.faces, camera applied): text / cards / x-ray words never cover the face ----------------
export const faceAt = (plan: any, t: number, c?: any) => {
  const fs = plan.faces || []; let best: any = null, bd = 0.3;
  for (const x of fs) { const d = Math.abs(x.t - t); if (x.w && d < bd) { best = x; bd = d; } }
  if (!best) return null;
  const s = c ? c.s : 1, ox = 540, oy = 1920 * 0.32, tx = c ? c.x : 0, ty = c ? c.y : 0;
  const X = (v: number) => (v * 1080 - ox) * s + ox + tx, Y = (v: number) => (v * 1920 - oy) * s + oy + ty;
  return {left: X(best.x), right: X(best.x + best.w), top: Y(best.y), bottom: Y(best.y + best.h)};
};
// top y for a band of height h that wants to start at `want`: pushed below the face if they meet; k < 1 = shrink to stay above the Reels UI
export const clearY = (plan: any, t: number, c: any, want: number, h: number, pad = 34, maxBottom = 1536) => {
  const fb = faceAt(plan, t, c); let y = want;
  if (fb && y < fb.bottom + pad && y + h > fb.top - pad) y = fb.bottom + pad;
  const k = Math.max(0.7, Math.min(1, (maxBottom - y) / h)); if (y + h * k > maxBottom) y = maxBottom - h * k;
  return {y, k};
};

// ---------------- camera: hook punch-in, beat-driven micro punches / drift, whips at cuts, slam shake ----------------
const FRAMES = [{s: 1.0, x: 0, y: 0, r: 0}, {s: 1.065, x: -22, y: -12, r: -0.5}, {s: 1.03, x: 20, y: 8, r: 0.4}, {s: 1.085, x: 6, y: -18, r: 0}];
export const camera = (plan: any, f: number, fps: number) => {
  const U = plan.ultra; const t = f / fps; const beats = plan.beats || [];
  const hp = U.hook.punch || [1, 1.16, 1.07];
  let s = 1, x = 0, y = 0, r = 0, blurX = 0, blurY = 0, blur = 0, streak = 0;
  if (U.pace === "calm") {                     // calm commercial pace (owner 16 Dec): no punches / whips / reframes, a slow 0 -> 2.5 % push per shot, light slam shake
    const sh = (plan.shots || []).find((q: any) => q.os <= t && t < q.oe);
    if (sh) s = 1 + 0.025 * Math.min(1, (t - sh.os) / Math.max(1, sh.oe - sh.os));
    for (const b of beats) {
      if (b.kind !== "slam") continue; const d = f - t2f(b.t, fps); if (d < 0 || d > 12) continue;
      const a = 6 * Math.exp(-d / 4); x += Math.sin(d * 2.9) * a; y += Math.cos(d * 3.7) * a * 0.7;
    }
    return {s, x, y, r, blurX, blurY, blur, streak};
  }
  // hook: spring 100% -> 116% overshoot -> settle
  const hk = spring({frame: f, fps, config: {damping: 7, stiffness: 170, mass: 0.7}});
  const hookS = interpolate(hk, [0, 1], [hp[0], hp[2]]) + (hp[1] - hp[2]) * Math.max(0, Math.sin(Math.min(1, f / (0.32 * fps)) * Math.PI)) * (f < 0.32 * fps ? 1 : 0);
  if (t < U.hook.dur) s = hookS * (1 + 0.025 * t / U.hook.dur);
  else {
    // framing walk: every emph / drift / cut beat moves to the next framing (snappy spring for emphasis, eased glide for drift)
    const past = beats.filter((b: any) => b.t <= t && b.kind !== "hook" && b.kind !== "slam");
    const k = past.length; const cur = FRAMES[k % FRAMES.length]; const prev = FRAMES[(k + FRAMES.length - 1) % FRAMES.length];
    const b = past[k - 1]; const df = b ? f - t2f(b.t, fps) : 99;
    const p = !b ? 1 : b.kind === "drift" ? interpolate(df, [0, 22], [0, 1], {...cl, easing: Easing.inOut(Easing.sin)})
      : spring({frame: df, fps, config: {damping: 9, stiffness: 210, mass: 0.6}});
    s = prev.s + (cur.s - prev.s) * p; x = prev.x + (cur.x - prev.x) * p; y = prev.y + (cur.y - prev.y) * p; r = prev.r + (cur.r - prev.r) * p;
    if (b && b.kind === "emph") s += 0.03 * Math.exp(-df / 4) * Math.sin(Math.min(df, 8) / 8 * Math.PI);    // vocal hit
    s *= 1.05;                                                                                      // overscan: micro moves never show an edge
    const hb = interpolate(t, [U.hook.dur, U.hook.dur + 0.35], [1, 0], {...cl, easing: Easing.inOut(Easing.cubic)});   // glide out of the hook framing
    const he = hp[2] * 1.025; s = s * (1 - hb) + he * hb; x *= 1 - hb; y *= 1 - hb; r *= 1 - hb;
  }
  // whips at picture cuts (directional motion blur, zoom or pan)
  const W = U.whip_frames || 7;
  for (const b of beats) {
    if (b.kind !== "cut") continue; const d = f - t2f(b.t, fps); if (d < -W / 2 || d > W / 2) continue;
    const pp = (d + W / 2) / W; const e = 1 - Math.abs(2 * pp - 1);                 // 0 -> 1 at the cut -> 0
    if (b.dir === "zoom") { s *= 1 + 0.32 * e; blur = Math.max(blur, 16 * e); }
    else {
      const sg = b.dir === "left" ? -1 : b.dir === "right" ? 1 : 0; const sv = b.dir === "up" ? -1 : 0;
      const off = pp < 0.5 ? pp * 2 * 520 : -(1 - pp) * 2 * 520;                     // out toward the whip direction, in from the other side
      x += sg * off; y += sv * off;
      s *= 1 + 0.18 * e; if (sg) blurX = Math.max(blurX, 46 * e); if (sv) blurY = Math.max(blurY, 46 * e);
    }
    streak = Math.max(streak, e);
  }
  // stamp slam / impacts: decaying shake
  for (const b of beats) {
    if (b.kind !== "slam" && b.kind !== "hook") continue; const d = f - t2f(b.t, fps); if (d < 0 || d > 14) continue;
    const a = (b.kind === "slam" ? 16 : 9) * Math.exp(-d / 4);
    x += Math.sin(d * 2.9) * a; y += Math.cos(d * 3.7) * a * 0.7; r += Math.sin(d * 2.3) * a * 0.04;
  }
  return {s, x, y, r, blurX, blurY, blur, streak};
};

const camStyle = (c: any, k = 1): React.CSSProperties => ({
  transform: `translate(${c.x * k}px, ${c.y * k}px) scale(${1 + (c.s - 1) * k}) rotate(${c.r * k}deg)`, transformOrigin: "50% 32%",
});

// directional motion blur (real, SVG) for whip pans
const MotionBlur: React.FC<{c: any}> = ({c}) => (
  <svg width={0} height={0} style={{position: "absolute"}}><defs><filter id="mblur" x="-10%" y="-10%" width="120%" height="120%">
    <feGaussianBlur stdDeviation={`${c.blurX.toFixed(1)} ${c.blurY.toFixed(1)}`} /></filter></defs></svg>);
const blurFilter = (c: any) => (c.blurX > 0.5 || c.blurY > 0.5 ? "url(#mblur)" : "") + (c.blur > 0.5 ? ` blur(${c.blur.toFixed(1)}px)` : "") || undefined;

// ---------------- metallic, 3D-extruded type ----------------
const Metal: React.FC<{text: string; size: number; font?: string; italic?: boolean; sweep?: number; depth?: number; glow?: number; outline?: boolean}> = ({text, size, font = SANS, italic, sweep = 0, depth = 14, glow = 1, outline}) => {
  const ext = Array.from({length: depth}).map((_, i) => `${(i + 1) * 0.55}px ${(i + 1) * 0.95}px 0 rgb(${Math.round(110 - i * 5)},${Math.round(74 - i * 4)},${Math.round(12 - i * 0.5)})`).join(",");
  const base: React.CSSProperties = {fontFamily: font, fontSize: size, fontWeight: 900, fontStyle: italic ? "italic" : "normal", lineHeight: 0.92, letterSpacing: -size * 0.02, whiteSpace: "nowrap"};
  if (outline) return (                                     // experiment "outline": hollow gold stroke + glow, a light band fills it as it passes
    <div style={{position: "relative", display: "inline-block"}}>
      <div style={{...base, color: "transparent", WebkitTextStroke: `${Math.max(3, size * 0.012)}px #F7DE8A`, filter: `drop-shadow(0 0 ${size * 0.05}px rgba(245,197,66,.9)) drop-shadow(0 10px 20px rgba(0,0,0,.6))`}}>{text}</div>
      <div style={{...base, position: "absolute", left: 0, top: 0, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
        WebkitMaskImage: `linear-gradient(105deg, transparent ${sweep * 140 - 40}%, #000 ${sweep * 140 - 20}%, #000 ${sweep * 140 + 10}%, transparent ${sweep * 140 + 30}%)`,
        maskImage: `linear-gradient(105deg, transparent ${sweep * 140 - 40}%, #000 ${sweep * 140 - 20}%, #000 ${sweep * 140 + 10}%, transparent ${sweep * 140 + 30}%)`}}>{text}</div>
    </div>);
  return (
    <div style={{position: "relative", display: "inline-block"}}>
      <div style={{...base, color: "#6E4A0C", textShadow: `${ext}, 0 ${depth * 1.3}px ${size * 0.12}px rgba(0,0,0,.65), 0 0 ${size * 0.35}px rgba(245,197,66,${0.35 * glow})`}}>{text}</div>
      <div style={{...base, position: "absolute", left: 0, top: 0, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextStroke: "1.5px rgba(255,244,210,.55)"}}>{text}</div>
      <div style={{...base, position: "absolute", left: 0, top: 0, backgroundImage: `linear-gradient(105deg, transparent ${sweep * 140 - 30}%, rgba(255,255,255,.95) ${sweep * 140 - 18}%, transparent ${sweep * 140 - 6}%)`,
        WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", mixBlendMode: "screen"}}>{text}</div>
    </div>);
};

// smooth counter inside a word (50 YEARS, 50%, ₹250): the number rolls up from 0 as the word lands (numbers >= 10 only)
const countText = (txt: string, p: number) => txt.replace(/\d+/, (m) => (parseInt(m) >= 10 ? String(Math.round(parseInt(m) * p)) : m));
// ---------------- z-10: giant word behind the speaker + decor ----------------
const BgWord: React.FC<{plan: any; c: any}> = ({plan, c}) => {
  const {f, fps, t} = useT(); const W = 1080;
  const bwm = (plan.modules || []).find((m: any) => m.type === "bigword" && t >= m.os && t < m.oe);           // a spoken climax word takes over the wall
  const bw = (plan.bg_words || []).filter((b: any) => b.t <= t + 0.05); const b = bwm ? {t: bwm.os, word: bwm.text, sub: bwm.sub || ""} : bw[bw.length - 1]; if (!b || !b.word) return null;
  const sh = shotAt(plan, t); const df = f - t2f(Math.max(b.t, sh ? sh.os : 0), fps) + (b.t === 0 && (!sh || sh.os === 0) ? 7 : 0);   // frame 1 already shows the hook word
  const inn = spring({frame: df, fps, config: {damping: 12, stiffness: 150, mass: 0.8}});
  const lines = String(b.word).split("|"); const size = Math.min(520, ...lines.map((l: string) => 1000 / (l.length * 0.68)));
  const sweep = ((t * 0.45) % 1.6) / 1.6 * 1.2;
  const decor = sh ? sh.decor : "rings";
  return (
    <AbsoluteFill style={{...camStyle(c, 0.4)}}>
      {decor === "rings" ? <svg width={1080} height={1920} style={{position: "absolute", opacity: 0.55 * inn}}>
        {[300, 420, 540].map((rr, i) => <circle key={i} cx={540} cy={560} r={rr} fill="none" stroke="url(#gr)" strokeWidth={i === 1 ? 3 : 1.5}
          strokeDasharray={i === 2 ? "4 18" : undefined} transform={`rotate(${t * (i % 2 ? -14 : 10)} 540 560)`} />)}
        <defs><linearGradient id="gr" x1="0" x2="1"><stop offset="0" stopColor="#9C7420" /><stop offset=".5" stopColor="#FFF1B5" /><stop offset="1" stopColor="#9C7420" /></linearGradient></defs></svg>
        : <AbsoluteFill style={{opacity: 0.5 * inn, backgroundImage: "radial-gradient(circle, rgba(245,197,66,.9) 2.2px, transparent 2.6px)", backgroundSize: "26px 26px",
          backgroundPosition: `${t * 8}px ${t * 4}px`, WebkitMaskImage: "radial-gradient(ellipse 60% 34% at 50% 30%, #000 20%, transparent 75%)", maskImage: "radial-gradient(ellipse 60% 34% at 50% 30%, #000 20%, transparent 75%)"}} />}
      <div style={{position: "absolute", left: 0, right: 0, top: 260, display: "flex", flexDirection: "column", alignItems: "center",
        opacity: Math.min(1, inn * 1.4), transform: `scale(${interpolate(inn, [0, 1], [1.35, 1])})`, filter: `blur(${interpolate(inn, [0, 1], [14, 0])}px)`}}>
        {b.sub ? <div style={{fontFamily: SERIF, fontStyle: "italic", fontWeight: 900, fontSize: 74, color: "#F7DE8A", letterSpacing: 6, marginBottom: 6,
          textShadow: "0 4px 18px rgba(0,0,0,.7)"}}>{b.sub}</div> : null}
        {lines.map((l: string, i: number) => <Metal key={i} text={b.t > 0 ? countText(l, interpolate(f - t2f(b.t, fps), [0, 16], [0, 1], {...cl, easing: Easing.out(Easing.cubic)})) : l} size={Math.min(lines.length > 1 ? 330 : 520, 1000 / (l.length * 0.68))}
          sweep={sweep} outline={EXP(plan).bg_style === "outline"} />)}
      </div>
    </AbsoluteFill>);
};

// ---------------- depth shot base: graded A-roll (ffmpeg luxe) + navy dim + vignette ----------------
const DepthBase: React.FC<{plan: any}> = ({plan}) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile("cut_aroll.mp4")} muted style={{width: "100%", height: "100%", objectFit: "cover"}} />
    <AbsoluteFill style={{background: "linear-gradient(180deg, rgba(7,13,25,.55) 0%, rgba(7,13,25,.25) 45%, rgba(7,13,25,.55) 100%)"}} />
    <AbsoluteFill style={{background: "radial-gradient(ellipse 75% 60% at 50% 40%, transparent 40%, rgba(4,6,12,.7) 100%)"}} />
  </AbsoluteFill>);

// ---------------- window shot: framed floating B-roll canvas ----------------
const imgAspect = (plan: any, src: string) => (plan.asset_dims || {})[src] || 0.5625;
const Ribbons: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920} style={{position: "absolute"}}>
    <defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stopColor="#F5C542" stopOpacity="0" /><stop offset=".5" stopColor="#FFF1B5" /><stop offset="1" stopColor="#F5C542" stopOpacity="0" /></linearGradient>
      <linearGradient id="rc" x1="0" x2="1"><stop offset="0" stopColor="#B3121E" stopOpacity="0" /><stop offset=".5" stopColor="#E0303C" /><stop offset="1" stopColor="#B3121E" stopOpacity="0" /></linearGradient></defs>
    {[0, 1, 2].map((i) => <path key={i} d={`M -200 ${520 + i * 380} C 300 ${300 + i * 300 + Math.sin(t + i) * 120}, 700 ${900 + i * 200 - Math.cos(t * 0.8 + i) * 140}, 1300 ${640 + i * 360}`}
      fill="none" stroke={i === 1 ? "url(#rc)" : "url(#rg)"} strokeWidth={i === 1 ? 10 : 5} strokeLinecap="round" strokeDasharray="900 2400" strokeDashoffset={-((t * 900 + i * 700) % 3300)} opacity={0.85} />)}
  </svg>);

// a HUD card in the lower half (exchange / legacy / price) squeezes the window card into the upper half, animated (no overlap, no crop)
const LOWER = ["exchange", "legacy", "price"];
const KW: any = {exchange: 1, legacy: 1, price: 1, scanner: 0.5, guarantee: 1};                                  // the scanner panel needs only half the squeeze
export const compactness = (plan: any, t: number) => Math.max(0, ...(plan.modules || []).filter((m: any) => KW[m.type]).map((m: any) => KW[m.type] *
  Math.min(interpolate(t, [m.os - 0.25, m.os + 0.1], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)}), interpolate(t, [m.oe - 0.1, m.oe + 0.25], [1, 0], {...cl, easing: Easing.inOut(Easing.cubic)}))));
export const frameBox = (plan: any, sh: any, k = 0) => {
  const a = imgAspect(plan, sh.src);                                                                  // h / w of the asset itself
  const bleed = EXP(plan).window === "bleed";                                                        // experiment: near full-bleed window
  const bw = 1080 * (bleed ? 0.94 : 0.82), bh = 1920 * ((bleed ? 0.56 : 0.44) - 0.16 * k); let w = bw, h = bw * a; if (h > bh) { h = bh; w = bh / a; }
  return {w, h, cx: 540, cy: 1920 * ((bleed ? 0.4 : 0.405) - 0.095 * k)};
};

const WindowScene: React.FC<{plan: any; sh: any; c: any}> = ({plan, sh, c}) => {
  const {f, fps, t} = useT(); const lf = f - t2f(sh.os, fps); const dur = sh.oe - sh.os;
  const inn = spring({frame: lf, fps, config: {damping: 13, stiffness: 160, mass: 0.8}});
  const own = sh.src === "@aroll";                                    // a close-up from the speaker's own footage (multi-clip / talking projects)
  const src = own ? staticFile("cut_aroll.mp4") : staticFile(`assets/${sh.src}`); const isVid = sh.kind === "broll";
  const {w, h, cx, cy} = frameBox(plan, sh, compactness(plan, t));
  const kb = interpolate(lf, [0, dur * fps], [0.97, 1.025], cl);       // Ken Burns on the whole card: nothing inside is ever cropped
  const media = (st: React.CSSProperties, fit: "contain" | "cover" = "contain") => own
    ? <OffthreadVideo src={src} muted style={{...st, objectFit: fit}} />
    : isVid ? <Sequence from={t2f(sh.os, fps)} layout="none"><OffthreadVideo src={src} startFrom={t2f(sh.ss || 0, fps)} muted style={{...st, objectFit: fit}} /></Sequence>
    : <Img src={src} style={{...st, objectFit: fit}} />;
  const bwm = (plan.modules || []).find((m: any) => m.type === "bigword" && t >= m.os && t < m.oe);
  const cuts = (plan.cutouts || []).filter((x: any) => x.src !== sh.src);
  const sat = (k: number) => cuts.length ? cuts[(plan.shots.indexOf(sh) + k) % cuts.length] : null;
  const hl = (plan.modules || []).some((m: any) => m.type === "highlight" && t >= m.os - 0.2 && t < m.oe + 0.2);     // loupe needs the side space
  const satO = (1 - compactness(plan, t)) * (EXP(plan).window === "bleed" || hl ? 0 : 1);                                  // floating satellites step aside while a HUD card needs the space
  return (
    <AbsoluteFill style={{background: "#070D19"}}>
      {own ? null : <AbsoluteFill style={{opacity: 0.5, filter: "blur(38px) saturate(1.3) brightness(.55)", transform: "scale(1.2)"}}>{media({width: "100%", height: "100%"}, "cover")}</AbsoluteFill>}
      <AbsoluteFill style={{background: "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(14,26,58,.35), rgba(7,13,25,.92) 80%)"}} />
      <Ribbons t={t} />
      {bwm ? <BigBehind m={bwm} t={t} fps={fps} f={f} /> : null}
      <div style={{position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `scale(${kb * interpolate(inn, [0, 1], [0.86, 1])}) rotate(${Math.sin(t * 1.3) * 0.6}deg)`,
        opacity: Math.min(1, inn * 1.6), padding: 6, boxSizing: "border-box", borderRadius: 40, background: RIM,
        boxShadow: "0 40px 90px rgba(0,0,0,.75), 0 0 60px rgba(245,197,66,.25)"}}>
        <div style={{width: "100%", height: "100%", borderRadius: 34, overflow: "hidden", background: "#05070C", position: "relative"}}>
          <div style={{position: "absolute", inset: 0, transform: `scale(${isVid || own ? 1 : interpolate(lf, [0, dur * fps], [1, 1.09], cl)})`, transformOrigin: `${(((plan.asset_focus || {})[sh.src] || [0.5, 0.5])[0]) * 100}% ${(((plan.asset_focus || {})[sh.src] || [0.5, 0.5])[1]) * 100}%`}}>
            {media({width: "100%", height: "100%", filter: "contrast(1.07) saturate(1.14) brightness(1.03)"} as any)}</div>
          <AbsoluteFill style={{background: `linear-gradient(115deg, transparent ${lf * 2.2 - 40}%, rgba(255,240,200,.28) ${lf * 2.2 - 30}%, transparent ${lf * 2.2 - 20}%)`}} />
        </div>
      </div>
      {[0, 1].map((k) => { const s = sat(k + 1); if (!s) return null; const sw = 230, shh = sw * s.h / s.w > 300 ? 300 : sw * s.h / s.w;
        const left = k ? cx + w / 2 - sw * 0.55 : cx - w / 2 - sw * 0.45; const top = k ? cy - h / 2 - shh * 0.25 : cy + h / 2 - shh * 0.75;
        const si = spring({frame: lf - 5 - k * 4, fps, config: {damping: 12, stiffness: 170}});
        return <div key={k} style={{position: "absolute", left: Math.max(18, Math.min(1080 - sw - 18, left)) + c.x * 0.3, top: top + Math.sin(t * 2 + k) * 12, width: sw, height: shh + 30,
          padding: 3, boxSizing: "border-box", borderRadius: 26, background: RIM, opacity: Math.min(1, si * 1.5) * 0.98 * satO,
          transform: `scale(${interpolate(si, [0, 1], [0.6, 1])}) rotate(${(k ? 5 : -6) + Math.sin(t * 1.7 + k) * 2}deg)`, boxShadow: "0 24px 50px rgba(0,0,0,.6)"}}>
          <div style={{width: "100%", height: "100%", borderRadius: 23, background: "linear-gradient(160deg, rgba(30,42,80,.85), rgba(7,13,25,.92))", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden"}}>
            <Img src={staticFile(`assets/${s.file}`)} style={{width: "86%", height: "86%", objectFit: "contain", filter: "drop-shadow(0 8px 14px rgba(0,0,0,.6))"}} /></div></div>; })}
    </AbsoluteFill>);
};

// ---------------- z-30: speaker cut-out ----------------
const Person: React.FC<{c: any}> = ({c}) => (
  <AbsoluteFill style={{...camStyle(c)}}><OffthreadVideo src={staticFile("person.webm")} muted transparent style={{width: "100%", height: "100%", objectFit: "cover"}} /></AbsoluteFill>);

// ---------------- z-40: hook front cards (glassmorphic, gold-rimmed, isolated jewellery) ----------------
const FrontCards: React.FC<{plan: any; c: any}> = ({plan, c}) => {
  const {f, fps, t} = useT(); const U = plan.ultra; const cuts = plan.cutouts || []; if (!cuts.length || t > U.hook.dur + 0.3) return null;
  const out = interpolate(t, [U.hook.dur - 0.25, U.hook.dur + 0.1], [1, 0], cl);
  const spots = [{x: 28, y: 770, w: 260, rot: -8, d: 0.12, side: -1}, {x: 790, y: 850, w: 250, rot: 7, d: 0.3, side: 1}];
  return <AbsoluteFill>{spots.map((sp, k) => { const cu = cuts[k % cuts.length]; const si = spring({frame: f - t2f(sp.d, fps), fps, config: {damping: 11, stiffness: 150, mass: 0.7}});
    const hh = Math.min(300, sp.w * cu.h / cu.w) + 36;
    const fb = faceAt(plan, t, c); const cx0 = sp.x + c.x * 1.3; const cy0 = sp.y + c.y * 1.3;
    const hitsFace = fb && cx0 < fb.right + 20 && cx0 + sp.w > fb.left - 20 && cy0 < fb.bottom + 20 && cy0 + hh > fb.top - 20;
    const top = hitsFace ? Math.max(cy0, fb.bottom + 26) : cy0;                                         // never in front of the face
    return <div key={k} style={{position: "absolute", left: cx0 + sp.side * (1 - si) * 300, top: top + Math.sin(t * 2.2 + k * 1.7) * 16, width: sp.w, height: hh,
      transform: `rotate(${sp.rot + Math.sin(t * 1.6 + k) * 2.5}deg) scale(${interpolate(si, [0, 1], [0.7, 1])})`, opacity: Math.min(1, si * 1.6) * out,
      padding: 3, boxSizing: "border-box", borderRadius: 30, background: RIM, boxShadow: "0 30px 60px rgba(0,0,0,.6)"}}>
      <div style={{width: "100%", height: "100%", borderRadius: 27, background: "linear-gradient(150deg, rgba(255,255,255,.22), rgba(14,26,58,.55))", backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden"}}>
        <Img src={staticFile(`assets/${cu.file}`)} style={{width: "88%", height: "88%", objectFit: "contain", filter: "drop-shadow(0 10px 16px rgba(0,0,0,.55))"}} /></div></div>; })}</AbsoluteFill>;
};

// ---------------- hook glint: speed-ramped macro light burst + sparkle ----------------
const Star: React.FC<{x: number; y: number; s: number; o: number}> = ({x, y, s, o}) => (
  <svg width={260} height={260} style={{position: "absolute", left: x - 130, top: y - 130, opacity: o, transform: `scale(${s}) rotate(${s * 40}deg)`}}>
    <defs><radialGradient id="sg"><stop offset="0" stopColor="#fff" /><stop offset=".3" stopColor="#FFF1B5" /><stop offset="1" stopColor="#F5C542" stopOpacity="0" /></radialGradient></defs>
    <path d="M130 0 L140 120 L260 130 L140 140 L130 260 L120 140 L0 130 L120 120 Z" fill="url(#sg)" /><circle cx={130} cy={130} r={26} fill="url(#sg)" /></svg>);
const Glint: React.FC<{plan: any}> = ({plan}) => {
  const {f, fps, t} = useT(); if (t > 1.3) return null;
  const ramp = interpolate(f, [2, 0.95 * fps], [0, 1], {...cl, easing: Easing.bezier(0.1, 0.9, 0.9, 0.1)});    // fast-slow-fast speed ramp
  const x = interpolate(ramp, [0, 1], [-60, 160]);
  const g = EXP(plan).glint || 1; const flash = interpolate(f, [0, 2, 6], [0.22, 0.3, 0], cl) * Math.min(1.6, g);
  const sp = spring({frame: f - 4, fps, config: {damping: 9, stiffness: 160}}); const so = interpolate(t, [0.1, 0.35, 1.0], [0, 1, 0], cl);
  return <AbsoluteFill style={{pointerEvents: "none"}}>
    <AbsoluteFill style={{background: "#FFE7A8", opacity: flash, mixBlendMode: "screen"}} />
    <AbsoluteFill style={{background: `linear-gradient(118deg, transparent ${x - 14}%, rgba(255,236,170,.0) ${x - 10}%, rgba(255,246,214,.85) ${x}%, rgba(255,236,170,.0) ${x + 8}%, transparent ${x + 12}%)`, mixBlendMode: "screen", opacity: interpolate(t, [0, 0.9, 1.25], [1, 1, 0], cl)}} />
    <Star x={900} y={430} s={sp * 1.1 * g} o={so} /><Star x={170} y={760} s={sp * 0.65 * g} o={so * 0.8} />
  </AbsoluteFill>;
};

// whip streak (gold light smear across the cut)
const Streak: React.FC<{c: any}> = ({c}) => c.streak < 0.05 ? null :
  <AbsoluteFill style={{background: "linear-gradient(90deg, transparent, rgba(255,226,150,.55), transparent)", opacity: c.streak * 0.55, mixBlendMode: "screen"}} />;

// ---------------- HUD modules ----------------
const glassCard: React.CSSProperties = {padding: 4, borderRadius: 38, background: RIM, boxShadow: "0 40px 80px rgba(0,0,0,.7), 0 0 50px rgba(245,197,66,.2)"};
const cardRim = (plan: any, fr: number): React.CSSProperties => EXP(plan).hud === "glow"
  ? {...glassCard, padding: 5, background: `conic-gradient(from ${fr * 9}deg, #9C7420, #FFF1B5, #B3121E, #F5C542, #9C7420)`, boxShadow: "0 40px 80px rgba(0,0,0,.7), 0 0 70px rgba(245,197,66,.4)"} : glassCard;
// global time + camera inside a module Sequence (for the face safe zone)
const useGlobal = (plan: any, m: any) => { const fr = useCurrentFrame(); const gf = t2f(m.os, 30) + fr; return {fr, gt: gf / 30, c: camera(plan, gf, 30)}; };
const glassIn: React.CSSProperties = {borderRadius: 34, background: "linear-gradient(160deg, rgba(14,26,58,.94), rgba(7,13,25,.97))", padding: "34px 40px", boxSizing: "border-box", color: "#fff", position: "relative", overflow: "hidden"};
const Label: React.FC<{children: any; c?: string}> = ({children, c = "#C9A75A"}) => <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: c}}>{children}</div>;

const Scanner: React.FC<{m: any; plan: any}> = ({m, plan}) => {
  const fr = useCurrentFrame(); const dur = (m.oe - m.os) * 30;
  const sh = plan.shots[m.shot ?? 0] || plan.shots[0]; const {w, h, cx, cy} = frameBox(plan, sh, compactness(plan, m.os + fr / 30));
  const inn = spring({frame: fr, fps: 30, config: {damping: 14, stiffness: 180}}); const out = interpolate(fr, [dur - 6, dur], [1, 0], cl);
  const beam = interpolate(fr, [6, 6 + 34], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const ret = interpolate(fr, [0, 18], [0, 1], {...cl, easing: Easing.out(Easing.back(1.6))});
  const bx = (k: number) => ({position: "absolute" as const, width: 70, height: 70, borderColor: "#F5C542", borderStyle: "solid", borderWidth: 0,
    ...(k === 0 ? {left: -14, top: -14, borderLeftWidth: 6, borderTopWidth: 6} : k === 1 ? {right: -14, top: -14, borderRightWidth: 6, borderTopWidth: 6}
      : k === 2 ? {left: -14, bottom: -14, borderLeftWidth: 6, borderBottomWidth: 6} : {right: -14, bottom: -14, borderRightWidth: 6, borderBottomWidth: 6}), filter: "drop-shadow(0 0 8px rgba(245,197,66,.8))"});
  const pad = interpolate(inn, [0, 1], [80, 0]);
  return <AbsoluteFill style={{opacity: out}}>
    <div style={{position: "absolute", left: cx - w / 2 - pad, top: cy - h / 2 - pad, width: w + 2 * pad, height: h + 2 * pad}}>{[0, 1, 2, 3].map((k) => <div key={k} style={bx(k)} />)}</div>
    <div style={{position: "absolute", left: cx - w / 2, top: cy - h / 2 + h * beam - 3, width: w, height: 6, background: "linear-gradient(90deg, transparent, #FFF1B5, transparent)",
      boxShadow: "0 0 28px 10px rgba(245,197,66,.55)", opacity: beam > 0 && beam < 1 ? 1 : 0}} />
    <div style={{position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h * beam, background: "linear-gradient(180deg, rgba(245,197,66,0), rgba(245,197,66,.10))", borderRadius: 34}} />
    <svg width={200} height={200} style={{position: "absolute", left: cx - 100, top: cy - 100, transform: `scale(${ret}) rotate(${fr * 3}deg)`, filter: "drop-shadow(0 0 10px rgba(245,197,66,.9))"}}>
      <circle cx={100} cy={100} r={70} fill="none" stroke="#F5C542" strokeWidth={4} strokeDasharray="30 14" /><circle cx={100} cy={100} r={44} fill="none" stroke="#FFF1B5" strokeWidth={2} />
      {[0, 90, 180, 270].map((a) => <line key={a} x1={100} y1={6} x2={100} y2={38} stroke="#FFF1B5" strokeWidth={4} transform={`rotate(${a} 100 100)`} />)}</svg>
    <div style={{position: "absolute", left: 80, right: 80, top: 1920 * 0.6, ...cardRim(plan, fr), transform: `translateY(${interpolate(inn, [0, 1], [60, 0])}px)`, opacity: Math.min(1, inn * 1.5)}}>
      <div style={{...glassIn, padding: "26px 42px 28px"}}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12}}><Label c="#F5C542">{m.title}</Label>
          <div style={{width: 16, height: 16, borderRadius: 8, background: fr % 14 < 7 ? "#3BE07A" : "#1C6B3B", boxShadow: "0 0 10px #3BE07A"}} /></div>
        {(m.rows || []).map((r: any, i: number) => { const a0 = 14 + i * 10; const n = Math.floor(interpolate(fr, [a0, a0 + r[1].length * 0.8], [0, r[1].length], cl));
          const on = fr >= a0;
          return <div key={i} style={{padding: "8px 8px 10px", borderTop: "1px solid rgba(245,197,66,.22)", opacity: on ? 1 : 0.15}}>
            <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#9FB0D6", letterSpacing: 3}}>{r[0]}</div>
            <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 40, lineHeight: 1.1, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", wordBreak: "break-word"}}>{r[1].slice(0, n)}</div></div>; })}
        {m.note ? <div style={{fontFamily: MONO, fontSize: 20, color: "rgba(255,255,255,.55)", marginTop: 8, letterSpacing: 2}}>{m.note}</div> : null}
      </div></div>
  </AbsoluteFill>;
};

const count = (fr: number, a: number, b: number, v: number) => Math.round(interpolate(fr, [a, b], [0, v], {...cl, easing: Easing.out(Easing.cubic)}));
const fmt = (n: number) => n.toLocaleString("en-IN");
const Stamp: React.FC<{text: string; fr: number; at: number}> = ({text, fr, at}) => {
  const d = fr - at; if (d < 0) return null;
  const s = interpolate(d, [0, 5, 8, 11], [2.6, 0.92, 1.04, 1], cl); const o = interpolate(d, [0, 3], [0, 1], cl);
  return <div style={{position: "absolute", left: 10, top: 0, width: 220, height: 220, borderRadius: 110, transform: `scale(${s}) rotate(-14deg)`, opacity: o,
    border: "7px double #E3404B", boxShadow: "0 0 0 4px rgba(227,64,75,.25), 0 16px 34px rgba(0,0,0,.6)", background: "radial-gradient(circle, rgba(179,18,30,.35), rgba(120,8,16,.7))",
    display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 30, lineHeight: 1.1, color: "#FFE3E3", padding: 24, boxSizing: "border-box",
    textShadow: "0 2px 6px rgba(0,0,0,.6)"}}>{text}</div>;
};
const Exchange: React.FC<{m: any; plan: any}> = ({m, plan}) => {
  const {fr, gt, c} = useGlobal(plan, m); const sz = clearY(plan, gt, c, 1920 * 0.46, 660); const dur = (m.oe - m.os) * 30; const inn = spring({frame: fr, fps: 30, config: {damping: 13, stiffness: 190}}); const out = interpolate(fr, [dur - 6, dur], [1, 0], cl);
  const slam = Math.round(Math.min(2.2, (m.oe - m.os) * 0.62) * 30);
  const fill = interpolate(fr, [8, 22], [0, 1], {...cl, easing: Easing.out(Easing.cubic)}); const drain = interpolate(fr, [30, 46], [1, (m.pct || 50) / 100], {...cl, easing: Easing.inOut(Easing.cubic)});
  const buy = parseInt(String(m.buy).replace(/\D/g, "")) || 1000; const back = parseInt(String(m.back).replace(/\D/g, "")) || 500;
  return <AbsoluteFill style={{opacity: out}}>
    <div style={{position: "absolute", left: 60, right: 60, top: sz.y, ...cardRim(plan, fr), transformOrigin: "50% 0", transform: `translateY(${interpolate(inn, [0, 1], [120, 0])}px) scale(${interpolate(inn, [0, 1], [0.9, 1]) * sz.k})`, opacity: Math.min(1, inn * 1.4)}}>
      <div style={{...glassIn}}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}><Label c="#F5C542">50% EXCHANGE · VALUE ENGINE</Label>
          {m.label ? <span style={{fontFamily: MONO, fontSize: 22, color: "#0E1A3A", background: "#F7DE8A", borderRadius: 10, padding: "4px 12px"}}>{m.label}</span> : null}</div>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 26}}>
          <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#9FB0D6"}}>BUY</span>
          <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 84, color: "#fff"}}>₹{fmt(count(fr, 2, 16, buy))}</span></div>
        <div style={{height: 26, borderRadius: 13, background: "rgba(255,255,255,.1)", marginTop: 14, overflow: "hidden", border: "1px solid rgba(245,197,66,.35)"}}>
          <div style={{width: `${fill * drain * 100}%`, height: "100%", background: "linear-gradient(90deg,#9C7420,#F7DE8A,#C8962E)", boxShadow: "0 0 20px rgba(245,197,66,.6)"}} /></div>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, color: fr > 28 ? "#F7DE8A" : "rgba(255,255,255,.25)", letterSpacing: 5, marginTop: 18, textAlign: "center"}}>&#8635; {m.mid || "BRING IT BACK"}</div>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 12, opacity: interpolate(fr, [34, 42], [0, 1], cl)}}>
          <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#9FB0D6"}}>INSTANT VALUE</span>
          <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 104, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent"}}>₹{fmt(count(fr, 34, 50, back))}</span></div>
        <div style={{position: "relative", height: 230, marginTop: 10}}>
          <Stamp text={m.seal} fr={fr} at={slam} />
          <div style={{position: "absolute", right: 0, top: 90, fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: fr >= slam + 4 ? "#3BE07A" : "rgba(255,255,255,.2)"}}>VALUE LOCKED &#10003;</div></div>
      </div></div></AbsoluteFill>;
};
const Legacy: React.FC<{m: any; plan: any}> = ({m, plan}) => {
  const {fr, gt, c} = useGlobal(plan, m); const dur = (m.oe - m.os) * 30; const inn = spring({frame: fr - 6, fps: 30, config: {damping: 10, stiffness: 220}}); const out = interpolate(fr, [dur - 6, dur], [1, 0], cl);
  const sz = clearY(plan, gt, c, 1920 * 0.55, 470); const n = count(fr, 10, 26, m.count || 50);                // smooth counter 0 -> 50 (no year anywhere)
  return <AbsoluteFill style={{opacity: out}}>
    <div style={{position: "absolute", left: 90, right: 90, top: sz.y, ...cardRim(plan, fr), transformOrigin: "50% 0", transform: `scale(${interpolate(inn, [0, 1], [1.6, 1]) * sz.k})`, opacity: Math.min(1, inn * 2)}}>
      <div style={{...glassIn, textAlign: "center", padding: "26px 30px 30px"}}>
        <div style={{fontFamily: CINZEL, fontWeight: 700, fontSize: 160, lineHeight: 1, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.6))",
          transform: `scale(${1 + 0.08 * Math.sin(Math.PI * interpolate(fr, [24, 34], [0, 1], cl))})`}}>{n}{fr >= 26 ? (m.suffix || "") : ""}</div>
        <Label c="#F5C542">{m.label}</Label>
        <div style={{height: 3, background: RIM, margin: "14px auto", width: `${interpolate(fr, [16, 30], [0, 100], cl)}%`}} />
        <div style={{fontFamily: SERIF, fontStyle: "italic", fontWeight: 900, fontSize: 46, color: "#FFF1B5"}}>{m.line1}</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "#9FB0D6", letterSpacing: 3, marginTop: 6}}>{m.line2}</div>
        {m.hindi ? <div style={{fontFamily: DEVA, fontWeight: 700, fontSize: 40, color: "#F7DE8A", marginTop: 10, opacity: interpolate(fr, [30, 40], [0, 1], cl)}}>{m.hindi}</div> : null}
      </div></div></AbsoluteFill>;
};
const Price: React.FC<{m: any; plan: any}> = ({m, plan}) => {
  const {fr, gt, c} = useGlobal(plan, m); const sz = clearY(plan, gt, c, 1920 * 0.6, 420); const dur = (m.oe - m.os) * 30; const inn = spring({frame: fr, fps: 30, config: {damping: 11, stiffness: 220}}); const out = interpolate(fr, [dur - 6, dur], [1, 0], cl);
  const v = parseInt(String(m.value).replace(/\D/g, "")) || 0; const bar = interpolate(fr, [6, 14], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: out}}>
    <div style={{position: "absolute", left: 0, right: 0, top: sz.y, display: "flex", flexDirection: "column", alignItems: "center", transformOrigin: "50% 0", transform: `scale(${interpolate(inn, [0, 1], [0.6, 1]) * sz.k})`, opacity: Math.min(1, inn * 1.5)}}>
      <div style={{position: "relative", padding: "6px 26px"}}>
        <div style={{position: "absolute", inset: 0, background: "#B3121E", transform: `scaleX(${bar})`, transformOrigin: "0 50%", borderRadius: 8, boxShadow: "0 10px 30px rgba(0,0,0,.5)"}} />
        <span style={{position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 48, color: "#fff", letterSpacing: 6}}>{m.lead}</span></div>
      <Metal text={`₹${count(fr, 4, 20, v)}`} size={230} sweep={interpolate(fr, [10, 40], [0, 1.2], cl)} depth={12} />
      {m.sub ? <div style={{fontFamily: SERIF, fontStyle: "italic", fontWeight: 900, fontSize: 50, color: "#FFF1B5", textShadow: "0 4px 14px rgba(0,0,0,.8)", marginTop: 10}}>{m.sub}</div> : null}
    </div></AbsoluteFill>;
};
// X-ray negative punch word (Square Explainer kit SqCenterWord, restyled): white word blended "difference" = inverted picture inside the letters,
// below the face, one short beat; the whole scene flashes negative for 2 frames as it lands (UltraEdit)
const XRay: React.FC<{m: any; plan: any}> = ({m, plan}) => {
  const {fr, gt, c} = useGlobal(plan, m); const dur = (m.oe - m.os) * 30;
  const p = interpolate(fr, [0, 9], [0, 1], {...cl, easing: Easing.bezier(0.23, 1, 0.32, 1)}); const out = interpolate(fr, [dur - 4, dur], [1, 0], cl);
  const size = Math.min(300, 980 / (m.text.length * 0.62)); const sz = clearY(plan, gt, c, 1920 * 0.6, size);
  const layer = (blend: any, key: string) => <div key={key} style={{position: "absolute", left: 0, right: 0, top: sz.y, height: size * 1.05, display: "flex", justifyContent: "center", alignItems: "center",
    mixBlendMode: blend, opacity: p * out, transform: `scale(${(1.18 - 0.18 * p) * sz.k})`, filter: `blur(${(1 - p) * 8}px)`}}>
    <div style={{fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1, color: "#FFFFFF", letterSpacing: -size * 0.03, whiteSpace: "nowrap"}}>{m.text}</div></div>;
  return <>{layer("saturation", "mono")}{layer("difference", "invert")}</>;
};
// detail highlighter (kit SqUIInsert marks + zoom, restyled): gold loupe magnifies the densest gold detail of the window asset, a highlighter
// bar wipes under its label
const Highlight: React.FC<{m: any; plan: any}> = ({m, plan}) => {
  const {fr, gt} = useGlobal(plan, m); const dur = (m.oe - m.os) * 30; const sh = plan.shots[m.shot ?? 0];
  const {w, h, cx, cy} = frameBox(plan, sh, compactness(plan, gt)); const fx = cx - w / 2 + (m.focus || [0.5, 0.5])[0] * w, fy = cy - h / 2 + (m.focus || [0.5, 0.5])[1] * h;
  const R = 150, Z = 2.4;                                                  // loupe sits beside the card (outside the jewellery), on the side nearer the detail
  const lx = Math.min(1080 - R - 14, Math.max(R + 14, fx < cx ? cx - w / 2 - R + 30 : cx + w / 2 + R - 30)); const ly = Math.min(Math.max(fy, 430), 1060);
  const inn = spring({frame: fr - 3, fps: 30, config: {damping: 12, stiffness: 170}}); const out = interpolate(fr, [dur - 5, dur], [1, 0], cl);
  const wipe = interpolate(fr, [12, 20], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const src = staticFile(`assets/${sh.src}`);
  return <AbsoluteFill style={{opacity: out}}>
    <svg width={1080} height={1920} style={{position: "absolute"}}><line x1={fx} y1={fy} x2={fx + (lx - fx) * inn} y2={fy + (ly - fy) * inn} stroke="#F7DE8A" strokeWidth={3} strokeDasharray="10 8" />
      <circle cx={fx} cy={fy} r={18 * inn} fill="none" stroke="#FFF1B5" strokeWidth={4} /></svg>
    <div style={{position: "absolute", left: lx - R, top: ly - R, width: 2 * R, height: 2 * R, borderRadius: "50%", padding: 6, background: RIM, transform: `scale(${inn})`, boxShadow: "0 24px 60px rgba(0,0,0,.7), 0 0 40px rgba(245,197,66,.45)"}}>
      <div style={{width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", backgroundColor: "#05070C", backgroundImage: `url(${src})`, backgroundRepeat: "no-repeat",
        backgroundSize: `${w * Z}px ${h * Z}px`, backgroundPosition: `${R - 6 - (fx - (cx - w / 2)) * Z}px ${R - 6 - (fy - (cy - h / 2)) * Z}px`}} /></div>
    <div style={{position: "absolute", left: lx - 200, width: 400, top: ly + R + 18, display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.min(1, inn * 1.5)}}>
      <div style={{position: "relative", padding: "6px 22px"}}>
        <div style={{position: "absolute", inset: 0, background: "#F5C542", transform: `scaleX(${wipe}) skewX(-8deg)`, transformOrigin: "0 50%", borderRadius: 6}} />
        <span style={{position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#070D19", letterSpacing: 3}}>{m.label}</span></div>
      {m.sub ? <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#C9A75A", marginTop: 8, letterSpacing: 2}}>{m.sub}</div> : null}</div>
  </AbsoluteFill>;
};
// giant climax word BEHIND a floating window (SONA BHI FAIL): slams in, gold particles rise
const BigBehind: React.FC<{m: any; t: number; fps: number; f: number}> = ({m, t, fps, f}) => {
  const df = f - t2f(m.os, fps); const inn = spring({frame: df, fps, config: {damping: 9, stiffness: 200, mass: 0.7}});
  const lines = String(m.text).split("|"); const size = Math.min(300, ...lines.map((l: string) => 1000 / (l.length * 0.62)));
  return <AbsoluteFill>
    {Array.from({length: 26}).map((_, i) => { const x = (i * 397) % 1080, sp = 60 + (i * 37) % 90, y = 1500 - ((df * sp / 30 + i * 61) % 1300);
      return <div key={i} style={{position: "absolute", left: x, top: y, width: 6 + (i % 4) * 3, height: 6 + (i % 4) * 3, borderRadius: "50%", background: "radial-gradient(circle,#FFF6CF,#F5C542 60%,transparent)",
        opacity: Math.min(1, df / 8) * (0.5 + 0.5 * Math.sin(t * 6 + i)), boxShadow: "0 0 12px rgba(245,197,66,.9)"}} />; })}
    <div style={{position: "absolute", left: 0, right: 0, top: 230, display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.min(1, inn * 1.5),
      transform: `scale(${interpolate(inn, [0, 1], [1.8, 1])})`, filter: `blur(${interpolate(inn, [0, 1], [10, 0])}px)`}}>
      {lines.map((l: string, i: number) => <Metal key={i} text={l} size={size} sweep={((t * 0.6) % 1.4) / 1.4 * 1.2} glow={1.6} />)}</div></AbsoluteFill>;
};
// callout: a short line with a crimson / gold highlighter wiping behind it (ASLI YA NAKLI?, spec badge, BRIDAL SETS & DAILY WEAR)
const Callout: React.FC<{m: any; plan: any}> = ({m, plan}) => {
  const {fr, gt, c} = useGlobal(plan, m); const dur = (m.oe - m.os) * 30; const sh = shotAt(plan, gt);
  const inn = spring({frame: fr, fps: 30, config: {damping: 12, stiffness: 210}}); const out = interpolate(fr, [dur - 5, dur], [1, 0], cl);
  const wipe = interpolate(fr, [3, 11], [0, 1], {...cl, easing: Easing.out(Easing.cubic)}); const spec = m.style === "spec";
  let y = 1920 * 0.72;
  if (sh && sh.treat === "window") { const b = frameBox(plan, sh, compactness(plan, gt)); y = Math.min(1440, b.cy + b.h / 2 + 40); }
  else y = clearY(plan, gt, c, y, 120).y;
  const bar = m.bar || (spec ? "#0E1A3A" : "#B3121E");
  return <AbsoluteFill style={{opacity: out}}>
    <div style={{position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `translateY(${(1 - inn) * 40}px) scale(${interpolate(inn, [0, 1], [0.8, 1])})`, opacity: Math.min(1, inn * 1.5)}}>
      <div style={{position: "relative", padding: spec ? "16px 30px" : "10px 30px", maxWidth: 980}}>
        <div style={{position: "absolute", inset: 0, background: bar, transform: `scaleX(${wipe}) skewX(-8deg)`, transformOrigin: "0 50%", borderRadius: spec ? 22 : 10,
          border: spec ? "3px solid #E9C46A" : "none", boxShadow: "0 16px 40px rgba(0,0,0,.6)"}} />
        <span style={{position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: m.size || (spec ? 40 : 64), letterSpacing: spec ? 3 : 1, whiteSpace: "nowrap",
          ...(spec ? {background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent"} : {color: "#fff"}),
          filter: `drop-shadow(${-interpolate(fr, [0, 8], [4, 1], cl)}px 0 0 rgba(255,0,70,.5)) drop-shadow(${interpolate(fr, [0, 8], [4, 1], cl)}px 0 0 rgba(0,220,255,.45))`}}>{m.text}</span></div></div></AbsoluteFill>;
};
// 6-month guarantee card: 3 steps light up in turn along a gold progress line, then a metallic seal slams (50% WAPSI PAKKA)
const Guarantee: React.FC<{m: any; plan: any}> = ({m, plan}) => {
  const {fr, gt, c} = useGlobal(plan, m); const dur = (m.oe - m.os) * 30; const sz = clearY(plan, gt, c, 1920 * 0.475, 700);
  const inn = spring({frame: fr, fps: 30, config: {damping: 13, stiffness: 180}}); const out = interpolate(fr, [dur - 6, dur], [1, 0], cl);
  const steps: string[] = m.steps || []; const st = Math.round((m.stamp_at || 2.4) * 30);
  const sp = (i: number) => spring({frame: fr - 18 - i * 16, fps: 30, config: {damping: 12, stiffness: 220}});
  const prog = interpolate(fr, [18, 18 + 16 * (steps.length - 1) + 8], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const d = fr - st; const ss = d < 0 ? 0 : interpolate(d, [0, 5, 8, 11], [1.6, 0.94, 1.03, 1], cl);
  return <AbsoluteFill style={{opacity: out}}>
    <div style={{position: "absolute", left: 60, right: 60, top: sz.y, ...cardRim(plan, fr), transformOrigin: "50% 0", transform: `translateX(${(1 - inn) * 700}px) scale(${sz.k})`}}>
      <div style={{...glassIn, padding: "30px 36px 34px"}}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}><Label c="#F5C542">{m.title}</Label>
          <div style={{width: 16, height: 16, borderRadius: 8, background: "#3BE07A", boxShadow: "0 0 10px #3BE07A"}} /></div>
        <div style={{position: "relative", marginTop: 26, paddingLeft: 48}}>
          <div style={{position: "absolute", left: 17, top: 16, bottom: 16, width: 4, background: "rgba(255,255,255,.12)", borderRadius: 2}} />
          <div style={{position: "absolute", left: 17, top: 16, height: `calc(${prog * 100}% - ${prog * 32}px)`, width: 4, background: "linear-gradient(#F7DE8A,#C8962E)", borderRadius: 2, boxShadow: "0 0 12px rgba(245,197,66,.7)"}} />
          {steps.map((x: string, i: number) => { const q = sp(i); const last = i === steps.length - 1;
            return <div key={i} style={{position: "relative", display: "flex", alignItems: "center", margin: "0 0 22px", opacity: 0.25 + 0.75 * Math.min(1, q * 1.4), transform: `translateX(${(1 - q) * 40}px)`}}>
              <div style={{position: "absolute", left: -44, width: 30, height: 30, borderRadius: 15, background: q > 0.5 ? (last ? "#F5C542" : "#B3121E") : "rgba(255,255,255,.15)", border: "3px solid #F7DE8A"}} />
              <span style={{fontFamily: SANS, fontWeight: 900, fontSize: last ? 58 : 40, ...(last ? {background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent"} : {color: "#fff"})}}>{x}</span></div>; })}
        </div>
        <div style={{position: "relative", height: 210, marginTop: 6}}>
          {d >= 0 ? <div style={{position: "absolute", left: "50%", top: 0, width: 210, height: 210, marginLeft: -105, borderRadius: "50%", transform: `scale(${ss}) rotate(-10deg)`, opacity: Math.min(1, d / 3),
            background: "radial-gradient(circle at 35% 30%, #FFF6CF, #F5C542 40%, #9C7420 85%)", boxShadow: "0 0 0 6px #7A5A12, 0 0 0 10px #F7DE8A, 0 18px 40px rgba(0,0,0,.6)",
            display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 34, lineHeight: 1.05, color: "#3A2606", padding: 20, boxSizing: "border-box"}}>{m.seal}</div> : null}
        </div></div></div></AbsoluteFill>;
};
// location pin card (lower third), synced to the address being spoken
const Location: React.FC<{m: any; plan: any}> = ({m, plan}) => {
  const {fr, gt, c} = useGlobal(plan, m); const dur = (m.oe - m.os) * 30; const sz = clearY(plan, gt, c, 1920 * 0.7, 190);
  const inn = spring({frame: fr, fps: 30, config: {damping: 13, stiffness: 190}}); const pin = spring({frame: fr - 4, fps: 30, config: {damping: 7, stiffness: 180}});
  const out = interpolate(fr, [dur - 4, dur], [1, 0], cl); const txt = m.text || ""; const n = Math.floor(interpolate(fr, [8, 8 + txt.length * 0.6], [0, txt.length], cl));
  return <AbsoluteFill style={{opacity: out}}>
    <div style={{position: "absolute", left: 50, right: 50, top: sz.y, padding: 3, borderRadius: 30, background: RIM, transform: `translateY(${(1 - inn) * 80}px) scale(${sz.k})`, opacity: Math.min(1, inn * 1.5), boxShadow: "0 24px 60px rgba(0,0,0,.65)"}}>
      <div style={{borderRadius: 27, background: "linear-gradient(160deg,#0E1A3A,#070D19)", padding: "20px 26px", display: "flex", gap: 20, alignItems: "center"}}>
        <div style={{width: 56, height: 56, flex: "none", borderRadius: "50% 50% 50% 0", background: "linear-gradient(135deg,#FF5A64,#B3121E)", transform: `rotate(-45deg) translate(${(1 - pin) * 40}px, ${-(1 - pin) * 40}px)`, position: "relative", boxShadow: "0 6px 14px rgba(0,0,0,.5)"}}>
          <div style={{position: "absolute", left: 18, top: 18, width: 20, height: 20, borderRadius: 10, background: "#fff"}} /></div>
        <div><div style={{fontFamily: SANS, fontWeight: 900, fontSize: 38, color: "#fff"}}>{txt.slice(0, n)}</div>
          {m.sub ? <div style={{fontFamily: SERIF, fontStyle: "italic", fontWeight: 900, fontSize: 32, color: "#F7DE8A", marginTop: 4, opacity: interpolate(fr, [20, 28], [0, 1], cl)}}>{m.sub}</div> : null}</div></div></div></AbsoluteFill>;
};
const Module: React.FC<{m: any; plan: any}> = ({m, plan}) =>
  m.type === "callout" ? <Callout m={m} plan={plan} /> : m.type === "guarantee" ? <Guarantee m={m} plan={plan} /> : m.type === "location" ? <Location m={m} plan={plan} /> : m.type === "bigword" ? null :
  m.type === "scanner" ? <Scanner m={m} plan={plan} /> : m.type === "exchange" ? <Exchange m={m} plan={plan} /> : m.type === "legacy" ? <Legacy m={m} plan={plan} />
    : m.type === "price" ? <Price m={m} plan={plan} /> : m.type === "xray" ? <XRay m={m} plan={plan} /> : m.type === "highlight" ? <Highlight m={m} plan={plan} /> : null;

// ---------------- kinetic captions: 1-3 words, heavy sans + italic serif power words on a wiping bar ----------------
const Punch: React.FC<{plan: any}> = ({plan}) => {
  const {f, fps, t} = useT(); const c = plan.kit.captions;
  if (t >= plan.cut_dur) return null;
  if ((plan.modules || []).some((m: any) => t >= m.os - 0.05 && t < m.oe)) return null;           // the HUD card carries the message
  const ph = plan.phrases.find((x: any) => t >= x.os && t < x.oe); if (!ph) return null;
  const k = plan.phrases.indexOf(ph); const lf = f - t2f(ph.os, fps);
  const pop = spring({frame: lf, fps, config: {damping: 10, stiffness: 260, mass: 0.55}});
  const sh = shotAt(plan, t); const cam = camera(plan, f, fps); const y0 = (sh && sh.treat === "window" ? 74 : c.center_y_pct) * 19.2;
  const y = clearY(plan, t, cam, y0 - 70, 140, 30, 1536).y / 19.2 + 70 / 19.2;                       // below the face, above the Reels UI
  const boxed = EXP(plan).caption === "box";
  const bar = c.bar_colors[k % c.bar_colors.length]; const onGold = bar === "#C8962E";
  const est = ph.words.reduce((a: number, w: any) => a + (w.hl ? w.t.length * c.serif_size_px * 0.74 + 48 : w.t.length * c.size_px * 0.8) + 22, 0);
  const fit = Math.min(1, (1080 * c.max_width_pct / 100) / est);
  const ca = interpolate(lf, [0, 8], [5, 1.2], cl);
  return (
    <AbsoluteFill>
      <div style={{position: "absolute", left: 0, right: 0, top: `${y}%`, display: "flex", justifyContent: "center", alignItems: "center", gap: 22,
        transform: `translateY(-50%) scale(${fit * interpolate(pop, [0, 1], [0.55, 1])}) rotate(${interpolate(pop, [0, 1], [k % 2 ? 3 : -3, 0])}deg)`, opacity: Math.min(1, pop * 2)}}>
        {boxed ? <div style={{position: "absolute", left: "50%", top: "50%", width: `${Math.min(est, 1000) + 40}px`, height: 150, transform: "translate(-50%,-50%)", borderRadius: 26, padding: 3, background: RIM, boxShadow: "0 20px 50px rgba(0,0,0,.6)"}}>
          <div style={{width: "100%", height: "100%", borderRadius: 23, background: "linear-gradient(160deg, rgba(14,26,58,.92), rgba(7,13,25,.95))"}} /></div> : null}
        {ph.words.map((w: any, i: number) => {
          const on = boxed || t >= w.os - 0.06; const wf = f - t2f(w.os - 0.06, fps); const wp = spring({frame: wf, fps, config: {damping: 11, stiffness: 300, mass: 0.5}});
          if (w.hl) {
            const wipe = interpolate(wf, [0, 6], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
            return <span key={i} style={{position: "relative", display: "inline-block", padding: "2px 22px 10px", opacity: on ? 1 : 0.0, transform: `scale(${interpolate(wp, [0, 1], [1.35, 1])})`}}>
              <span style={{position: "absolute", left: 0, right: 0, top: "12%", bottom: "4%", background: bar, transform: `scaleX(${wipe}) skewX(-8deg)`, transformOrigin: "0 50%", borderRadius: 8, boxShadow: "0 12px 30px rgba(0,0,0,.5)"}} />
              <span style={{position: "relative", fontFamily: SERIF, fontStyle: "italic", fontWeight: 900, fontSize: c.serif_size_px, lineHeight: 1, whiteSpace: "nowrap",
                ...(onGold ? {color: "#070D19"} : {background: "linear-gradient(180deg,#FFFFFF,#FFF1B5 40%,#F5C542 75%,#FFF8DA)", backgroundSize: "100% 200%", backgroundPosition: `0 ${(t * 60) % 200}%`,
                  WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent"}),
                filter: `drop-shadow(${-ca}px 0 0 rgba(255,0,70,.55)) drop-shadow(${ca}px 0 0 rgba(0,220,255,.5)) drop-shadow(0 4px 6px rgba(0,0,0,.6))`}}>{w.t}</span></span>;
          }
          return <span key={i} style={{fontFamily: SANS, fontWeight: 900, fontSize: c.size_px, lineHeight: 1, color: "#fff", whiteSpace: "nowrap", textShadow: c.shadow,
            opacity: on ? 1 : 0.0, display: "inline-block", transform: `translateY(${interpolate(wp, [0, 1], [26, 0])}px)`, letterSpacing: -1}}>{w.t}</span>;
        })}
      </div>
    </AbsoluteFill>);
};

// ---------------- crest (logo) top corner on depth shots only (per-shot side chosen by visuals.logo_sides) ----------------
const Crest: React.FC<{plan: any}> = ({plan}) => {
  const {t} = useT(); const sh = shotAt(plan, t); if (!plan.logo || !sh || sh.treat !== "depth" || sh.logo === "none" || t < 0.6 || t >= plan.cut_dur) return null;
  const c = plan.kit.captions; const sz = c.logo_main_px ?? 108, top = c.logo_main_top ?? 180; const fb = faceAt(plan, t, camera(plan, Math.round(t * 30), 30));
  const hit = (x0: number) => fb && x0 < fb.right + 40 && x0 + sz > fb.left - 40 && top < fb.bottom + 40 && top + sz > fb.top - 40;     // never on the head
  const side = !hit(1080 - 44 - sz) ? "right" : !hit(44) ? "left" : null; if (!side) return null;
  return <Img src={staticFile(`assets/${plan.logo}`)} style={{position: "absolute", ...(side === "left" ? {left: 44} : {right: 44}), top, height: sz,
    objectFit: "contain", filter: "drop-shadow(0 6px 14px rgba(0,0,0,.6))"}} />;
};

// comment-to-DM CTA (kit SqDMPack, restyled navy + gold): the viewer's comment types itself, the catalogue DM lands, "Sent" ticks
const DMCard: React.FC<{dm: any; f: number}> = ({dm, f}) => {
  if (f < -6) return <div style={{height: 250, marginTop: 30}} />;
  const card = spring({frame: f + 6, fps: 30, config: {damping: 14, stiffness: 190}}); const word = dm.comment || "GOLD";
  const n = Math.floor(interpolate(f, [3, 3 + word.length * 2.4], [0, word.length], cl)); const msg = spring({frame: f - 22, fps: 30, config: {damping: 11, stiffness: 200}});
  return <div style={{marginTop: 30, width: 900, padding: 3, borderRadius: 32, background: RIM, opacity: Math.min(1, card * 1.5), transform: `translateY(${(1 - card) * 60}px)`, boxShadow: "0 30px 60px rgba(0,0,0,.6)"}}>
    <div style={{borderRadius: 29, background: "linear-gradient(160deg,#0E1A3A,#070D19)", padding: "22px 28px", textAlign: "left"}}>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff"}}>{dm.prompt}</div>
      <div style={{display: "flex", gap: 16, alignItems: "center", marginTop: 14}}>
        <div style={{flex: 1, borderRadius: 999, background: "rgba(255,255,255,.08)", border: "1px solid rgba(245,197,66,.35)", padding: "12px 22px", fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#F7DE8A"}}>
          {word.slice(0, n)}<span style={{opacity: f % 16 < 8 && n < word.length ? 1 : 0, color: "#fff"}}>|</span><span style={{opacity: n ? 0 : 0.4, color: "#fff", fontWeight: 600, fontSize: 30}}>{n ? "" : "Add a comment..."}</span></div>
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 30, color: "#070D19", background: "#F5C542", borderRadius: 999, padding: "12px 22px"}}>POST</div></div>
      <div style={{marginTop: 14, display: "flex", alignItems: "center", gap: 14, opacity: Math.min(1, msg * 1.5), transform: `translateX(${(1 - msg) * -60}px)`}}>
        <div style={{width: 54, height: 54, borderRadius: 27, background: RIM, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: CINZEL, fontWeight: 700, fontSize: 22, color: "#070D19"}}>SRK</div>
        <div style={{borderRadius: 22, background: "#fff", color: "#0E1A3A", padding: "12px 20px", fontFamily: SANS, fontWeight: 800, fontSize: 30}}>{dm.reply} &#128206;</div></div>
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 22, color: f > 34 ? "#3BE07A" : "rgba(255,255,255,.2)", marginTop: 8, marginLeft: 68, letterSpacing: 2}}>{dm.sent} &#10003;</div>
    </div></div>;
};
// ---------------- 50+ years legacy & location end card ----------------
const EndCard: React.FC<{plan: any}> = ({plan}) => {
  const f = useCurrentFrame(); const fps = 30; const E = plan.ultra.endcard; const t = f / fps;
  const crest = spring({frame: f, fps, config: {damping: 11, stiffness: 120, mass: 0.9}});
  const st = (d: number) => spring({frame: f - d, fps, config: {damping: 14, stiffness: 200}});
  const pin = spring({frame: f - 30, fps, config: {damping: 7, stiffness: 180}});
  const addr = E.address || ""; const n = Math.floor(interpolate(f, [36, 36 + addr.length * 0.7], [0, addr.length], cl));
  const txt = (d: number): React.CSSProperties => ({opacity: Math.min(1, st(d) * 1.5), transform: `translateY(${interpolate(st(d), [0, 1], [30, 0])}px)`});
  return <AbsoluteFill style={{background: "radial-gradient(ellipse 90% 60% at 50% 36%, #16244D, #070D19 70%)", overflow: "hidden"}}>
    <AbsoluteFill style={{opacity: 0.22, background: `repeating-conic-gradient(from ${t * 12}deg at 50% 34%, rgba(245,197,66,.9) 0deg 3deg, transparent 3deg 14deg)`,
      WebkitMaskImage: "radial-gradient(circle at 50% 34%, #000 10%, transparent 62%)", maskImage: "radial-gradient(circle at 50% 34%, #000 10%, transparent 62%)"}} />
    <Ribbons t={t + 3} />
    <div style={{position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center"}}>
      <div style={{position: "relative", width: 380, height: 380, transform: `scale(${interpolate(crest, [0, 1], [0.4, 1])}) rotate(${interpolate(crest, [0, 1], [-25, 0])}deg)`, opacity: Math.min(1, crest * 2)}}>
        <div style={{position: "absolute", inset: -18, borderRadius: "50%", background: RIM, boxShadow: "0 0 80px rgba(245,197,66,.45)"}} />
        <Img src={staticFile(`assets/${plan.logo}`)} style={{position: "absolute", inset: 0, width: 380, height: 380, borderRadius: "50%", objectFit: "cover"}} />
        <div style={{position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(115deg, transparent ${f * 4 - 60}%, rgba(255,250,225,.75) ${f * 4 - 48}%, transparent ${f * 4 - 36}%)`, mixBlendMode: "screen"}} />
      </div>
      <div style={{...txt(10), marginTop: 40, fontFamily: CINZEL, fontWeight: 700, fontSize: 78, lineHeight: 1.05, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent"}}>{E.name1}<br />{E.name2}</div>
      <div style={{...txt(16), fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: "#9FB0D6", marginTop: 12}}>{(E.tag || "").toUpperCase()}</div>
      <div style={{...txt(20), fontFamily: SERIF, fontStyle: "italic", fontWeight: 900, fontSize: 46, color: "#FFF1B5", marginTop: 18}}>{E.house}</div>
      <div style={{...txt(28), marginTop: 34, display: "flex", alignItems: "center", gap: 18, padding: 3, borderRadius: 30, background: RIM}}>
        <div style={{display: "flex", alignItems: "center", gap: 18, background: "#0B1430", borderRadius: 27, padding: "18px 30px"}}>
          <div style={{width: 44, height: 44, flex: "none", borderRadius: "50% 50% 50% 0", background: "linear-gradient(135deg,#FF5A64,#B3121E)", transform: `rotate(-45deg) translate(${(1 - pin) * 40}px, ${-(1 - pin) * 40}px)`, position: "relative", boxShadow: "0 6px 14px rgba(0,0,0,.5)"}}>
            <div style={{position: "absolute", left: 14, top: 14, width: 16, height: 16, borderRadius: 8, background: "#fff"}} /></div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", whiteSpace: "nowrap"}}>{addr.slice(0, n)}<span style={{opacity: f % 16 < 8 && n < addr.length ? 1 : 0}}>|</span></div></div></div>
      {E.dm ? <DMCard dm={E.dm} f={f - Math.round((E.dm.at || 1.7) * fps)} /> : null}
      {E.chip && !E.dm ? <div style={{...txt(44), marginTop: 26, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#fff", background: "#B3121E", borderRadius: 12, padding: "10px 26px", letterSpacing: 3}}>{E.chip.toUpperCase()}</div> : null}
    </div></AbsoluteFill>;
};

// ============================================================================================================
export const UltraEdit: React.FC<{plan: any}> = ({plan}) => {
  const {f, fps, t} = useT(); const c = camera(plan, f, fps); const sh = shotAt(plan, t);
  const cutF = t2f(plan.cut_dur, fps);
  const nearCut = (plan.beats || []).some((b: any) => b.kind === "cut" && Math.abs(f - t2f(b.t, fps)) <= 4);          // a whip already hits here
  const xr = !nearCut && (plan.modules || []).find((m: any) => m.type === "xray" && f >= t2f(m.os, fps) && f < t2f(m.os, fps) + 2);
  const filt = [blurFilter(c), xr ? "invert(1) grayscale(1) contrast(1.3)" : ""].filter(Boolean).join(" ") || undefined;    // x-ray negative flash
  return (
    <AbsoluteFill style={{background: "#070D19"}}>
      <MotionBlur c={c} />
      <Sequence durationInFrames={cutF}>
        <AbsoluteFill style={{filter: filt}}>
          <AbsoluteFill style={{...camStyle(c)}}><DepthBase plan={plan} /></AbsoluteFill>
          {sh && sh.treat === "depth" ? <BgWord plan={plan} c={c} /> : null}
          {sh && sh.treat === "depth" ? <Person c={c} /> : null}
          {sh && sh.treat === "window" ? <AbsoluteFill style={{...camStyle(c, 0.6)}}><WindowScene plan={plan} sh={sh} c={c} /></AbsoluteFill> : null}
        </AbsoluteFill>
        <FrontCards plan={plan} c={c} />
        {(plan.modules || []).map((m: any, i: number) => <Sequence key={"m" + i} from={t2f(m.os, fps)} durationInFrames={Math.max(8, t2f(m.oe, fps) - t2f(m.os, fps))}><Module m={m} plan={plan} /></Sequence>)}
        <Streak c={c} />
        <Glint plan={plan} />
      </Sequence>
      <Punch plan={plan} />
      <Crest plan={plan} />
      {plan.duration > plan.cut_dur ? <Sequence from={cutF}><EndCard plan={plan} /></Sequence> : null}
    </AbsoluteFill>);
};
