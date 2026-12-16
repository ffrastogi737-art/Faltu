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

// ---------------- camera: hook punch-in, beat-driven micro punches / drift, whips at cuts, slam shake ----------------
const FRAMES = [{s: 1.0, x: 0, y: 0, r: 0}, {s: 1.065, x: -22, y: -12, r: -0.5}, {s: 1.03, x: 20, y: 8, r: 0.4}, {s: 1.085, x: 6, y: -18, r: 0}];
export const camera = (plan: any, f: number, fps: number) => {
  const U = plan.ultra; const t = f / fps; const beats = plan.beats || [];
  const hp = U.hook.punch || [1, 1.16, 1.07];
  let s = 1, x = 0, y = 0, r = 0, blurX = 0, blurY = 0, blur = 0, streak = 0;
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
const Metal: React.FC<{text: string; size: number; font?: string; italic?: boolean; sweep?: number; depth?: number; glow?: number}> = ({text, size, font = SANS, italic, sweep = 0, depth = 14, glow = 1}) => {
  const ext = Array.from({length: depth}).map((_, i) => `${(i + 1) * 0.55}px ${(i + 1) * 0.95}px 0 rgb(${Math.round(110 - i * 5)},${Math.round(74 - i * 4)},${Math.round(12 - i * 0.5)})`).join(",");
  const base: React.CSSProperties = {fontFamily: font, fontSize: size, fontWeight: 900, fontStyle: italic ? "italic" : "normal", lineHeight: 0.92, letterSpacing: -size * 0.02, whiteSpace: "nowrap"};
  return (
    <div style={{position: "relative", display: "inline-block"}}>
      <div style={{...base, color: "#6E4A0C", textShadow: `${ext}, 0 ${depth * 1.3}px ${size * 0.12}px rgba(0,0,0,.65), 0 0 ${size * 0.35}px rgba(245,197,66,${0.35 * glow})`}}>{text}</div>
      <div style={{...base, position: "absolute", left: 0, top: 0, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextStroke: "1.5px rgba(255,244,210,.55)"}}>{text}</div>
      <div style={{...base, position: "absolute", left: 0, top: 0, backgroundImage: `linear-gradient(105deg, transparent ${sweep * 140 - 30}%, rgba(255,255,255,.95) ${sweep * 140 - 18}%, transparent ${sweep * 140 - 6}%)`,
        WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", mixBlendMode: "screen"}}>{text}</div>
    </div>);
};

// ---------------- z-10: giant word behind the speaker + decor ----------------
const BgWord: React.FC<{plan: any; c: any}> = ({plan, c}) => {
  const {f, fps, t} = useT(); const W = 1080;
  const bw = (plan.bg_words || []).filter((b: any) => b.t <= t + 0.05); const b = bw[bw.length - 1]; if (!b || !b.word) return null;
  const sh = shotAt(plan, t); const df = f - t2f(Math.max(b.t, sh ? sh.os : 0), fps) + (b.t === 0 && (!sh || sh.os === 0) ? 7 : 0);   // frame 1 already shows the hook word
  const inn = spring({frame: df, fps, config: {damping: 12, stiffness: 150, mass: 0.8}});
  const len = b.word.length; const size = Math.min(520, 1000 / (len * 0.68));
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
        <Metal text={b.word} size={size} sweep={sweep} />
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
export const compactness = (plan: any, t: number) => Math.max(0, ...(plan.modules || []).filter((m: any) => LOWER.includes(m.type)).map((m: any) =>
  Math.min(interpolate(t, [m.os - 0.25, m.os + 0.1], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)}), interpolate(t, [m.oe - 0.1, m.oe + 0.25], [1, 0], {...cl, easing: Easing.inOut(Easing.cubic)}))));
export const frameBox = (plan: any, sh: any, k = 0) => {
  const a = imgAspect(plan, sh.src);                                                                  // h / w of the asset itself
  const bw = 1080 * 0.82, bh = 1920 * (0.44 - 0.16 * k); let w = bw, h = bw * a; if (h > bh) { h = bh; w = bh / a; }
  return {w, h, cx: 540, cy: 1920 * (0.405 - 0.095 * k)};
};

const WindowScene: React.FC<{plan: any; sh: any; c: any}> = ({plan, sh, c}) => {
  const {f, fps, t} = useT(); const lf = f - t2f(sh.os, fps); const dur = sh.oe - sh.os;
  const inn = spring({frame: lf, fps, config: {damping: 13, stiffness: 160, mass: 0.8}});
  const src = staticFile(`assets/${sh.src}`); const isVid = sh.kind === "broll";
  const {w, h, cx, cy} = frameBox(plan, sh, compactness(plan, t));
  const kb = interpolate(lf, [0, dur * fps], [0.97, 1.025], cl);       // Ken Burns on the whole card: nothing inside is ever cropped
  const media = (st: React.CSSProperties, fit: "contain" | "cover" = "contain") => isVid
    ? <OffthreadVideo src={src} startFrom={t2f(sh.ss || 0, fps)} muted style={{...st, objectFit: fit}} />
    : <Img src={src} style={{...st, objectFit: fit}} />;
  const cuts = (plan.cutouts || []).filter((x: any) => x.src !== sh.src);
  const sat = (k: number) => cuts.length ? cuts[(plan.shots.indexOf(sh) + k) % cuts.length] : null;
  const satO = 1 - compactness(plan, t);                                  // floating satellites step aside while a HUD card needs the space
  return (
    <AbsoluteFill style={{background: "#070D19"}}>
      <AbsoluteFill style={{opacity: 0.5, filter: "blur(38px) saturate(1.3) brightness(.55)", transform: "scale(1.2)"}}>{media({width: "100%", height: "100%"}, "cover")}</AbsoluteFill>
      <AbsoluteFill style={{background: "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(14,26,58,.35), rgba(7,13,25,.92) 80%)"}} />
      <Ribbons t={t} />
      <div style={{position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `scale(${kb * interpolate(inn, [0, 1], [0.86, 1])}) rotate(${Math.sin(t * 1.3) * 0.6}deg)`,
        opacity: Math.min(1, inn * 1.6), padding: 6, boxSizing: "border-box", borderRadius: 40, background: RIM,
        boxShadow: "0 40px 90px rgba(0,0,0,.75), 0 0 60px rgba(245,197,66,.25)"}}>
        <div style={{width: "100%", height: "100%", borderRadius: 34, overflow: "hidden", background: "#05070C", position: "relative"}}>
          {media({width: "100%", height: "100%", filter: "contrast(1.07) saturate(1.12) brightness(1.03)"} as any)}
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
    return <div key={k} style={{position: "absolute", left: sp.x + c.x * 1.3 + sp.side * (1 - si) * 300, top: sp.y + c.y * 1.3 + Math.sin(t * 2.2 + k * 1.7) * 16, width: sp.w, height: hh,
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
  const flash = interpolate(f, [0, 2, 6], [0.22, 0.3, 0], cl);
  const sp = spring({frame: f - 4, fps, config: {damping: 9, stiffness: 160}}); const so = interpolate(t, [0.1, 0.35, 1.0], [0, 1, 0], cl);
  return <AbsoluteFill style={{pointerEvents: "none"}}>
    <AbsoluteFill style={{background: "#FFE7A8", opacity: flash, mixBlendMode: "screen"}} />
    <AbsoluteFill style={{background: `linear-gradient(118deg, transparent ${x - 14}%, rgba(255,236,170,.0) ${x - 10}%, rgba(255,246,214,.85) ${x}%, rgba(255,236,170,.0) ${x + 8}%, transparent ${x + 12}%)`, mixBlendMode: "screen", opacity: interpolate(t, [0, 0.9, 1.25], [1, 1, 0], cl)}} />
    <Star x={900} y={430} s={sp * 1.1} o={so} /><Star x={170} y={760} s={sp * 0.65} o={so * 0.8} />
  </AbsoluteFill>;
};

// whip streak (gold light smear across the cut)
const Streak: React.FC<{c: any}> = ({c}) => c.streak < 0.05 ? null :
  <AbsoluteFill style={{background: "linear-gradient(90deg, transparent, rgba(255,226,150,.55), transparent)", opacity: c.streak * 0.55, mixBlendMode: "screen"}} />;

// ---------------- HUD modules ----------------
const glassCard: React.CSSProperties = {padding: 4, borderRadius: 38, background: RIM, boxShadow: "0 40px 80px rgba(0,0,0,.7), 0 0 50px rgba(245,197,66,.2)"};
const glassIn: React.CSSProperties = {borderRadius: 34, background: "linear-gradient(160deg, rgba(14,26,58,.94), rgba(7,13,25,.97))", padding: "34px 40px", boxSizing: "border-box", color: "#fff", position: "relative", overflow: "hidden"};
const Label: React.FC<{children: any; c?: string}> = ({children, c = "#C9A75A"}) => <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: c}}>{children}</div>;

const Scanner: React.FC<{m: any; plan: any}> = ({m, plan}) => {
  const fr = useCurrentFrame(); const dur = (m.oe - m.os) * 30;
  const sh = plan.shots[m.shot ?? 0] || plan.shots[0]; const {w, h, cx, cy} = frameBox(plan, sh);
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
    <div style={{position: "absolute", left: 70, right: 70, top: 1920 * 0.632, ...glassCard, transform: `translateY(${interpolate(inn, [0, 1], [60, 0])}px)`, opacity: Math.min(1, inn * 1.5)}}>
      <div style={{...glassIn, padding: "24px 34px"}}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10}}><Label c="#F5C542">{m.title}</Label>
          <div style={{width: 16, height: 16, borderRadius: 8, background: fr % 14 < 7 ? "#3BE07A" : "#1C6B3B", boxShadow: "0 0 10px #3BE07A"}} /></div>
        {(m.rows || []).map((r: any, i: number) => { const a0 = 14 + i * 10; const n = Math.floor(interpolate(fr, [a0, a0 + r[1].length * 0.8], [0, r[1].length], cl));
          const on = fr >= a0;
          return <div key={i} style={{display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "6px 0", borderTop: "1px solid rgba(245,197,66,.22)", opacity: on ? 1 : 0.15}}>
            <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#9FB0D6", letterSpacing: 3}}>{r[0]}</span>
            <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 38, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent"}}>{r[1].slice(0, n)}</span></div>; })}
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
const Exchange: React.FC<{m: any}> = ({m}) => {
  const fr = useCurrentFrame(); const dur = (m.oe - m.os) * 30; const inn = spring({frame: fr, fps: 30, config: {damping: 13, stiffness: 190}}); const out = interpolate(fr, [dur - 6, dur], [1, 0], cl);
  const slam = Math.round(Math.min(2.2, (m.oe - m.os) * 0.62) * 30);
  const fill = interpolate(fr, [8, 22], [0, 1], {...cl, easing: Easing.out(Easing.cubic)}); const drain = interpolate(fr, [30, 46], [1, (m.pct || 50) / 100], {...cl, easing: Easing.inOut(Easing.cubic)});
  const buy = parseInt(String(m.buy).replace(/\D/g, "")) || 1000; const back = parseInt(String(m.back).replace(/\D/g, "")) || 500;
  return <AbsoluteFill style={{opacity: out}}>
    <div style={{position: "absolute", left: 60, right: 60, top: 1920 * 0.46, ...glassCard, transform: `translateY(${interpolate(inn, [0, 1], [120, 0])}px) scale(${interpolate(inn, [0, 1], [0.9, 1])})`, opacity: Math.min(1, inn * 1.4)}}>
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
  const fr = useCurrentFrame(); const dur = (m.oe - m.os) * 30; const inn = spring({frame: fr - 12, fps: 30, config: {damping: 10, stiffness: 220}}); const out = interpolate(fr, [dur - 6, dur], [1, 0], cl);
  return <AbsoluteFill style={{opacity: out}}>
    <div style={{position: "absolute", left: 90, right: 90, top: 1920 * 0.56, ...glassCard, transform: `scale(${interpolate(inn, [0, 1], [1.6, 1])})`, opacity: Math.min(1, inn * 2)}}>
      <div style={{...glassIn, textAlign: "center", padding: "30px 30px 34px"}}>
        <Label c="#C9A75A">ESTD.</Label>
        <div style={{fontFamily: CINZEL, fontWeight: 700, fontSize: 150, lineHeight: 1, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.6))"}}>{m.year}</div>
        <div style={{height: 3, background: RIM, margin: "12px 60px", width: `${interpolate(fr, [16, 30], [0, 100], cl)}%`, marginLeft: "auto", marginRight: "auto"}} />
        <div style={{fontFamily: SERIF, fontStyle: "italic", fontWeight: 900, fontSize: 46, color: "#FFF1B5"}}>{m.line1}</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#9FB0D6", letterSpacing: 3, marginTop: 6}}>{m.line2}</div>
      </div></div></AbsoluteFill>;
};
const Price: React.FC<{m: any}> = ({m}) => {
  const fr = useCurrentFrame(); const dur = (m.oe - m.os) * 30; const inn = spring({frame: fr, fps: 30, config: {damping: 11, stiffness: 220}}); const out = interpolate(fr, [dur - 6, dur], [1, 0], cl);
  const v = parseInt(String(m.value).replace(/\D/g, "")) || 0; const bar = interpolate(fr, [6, 14], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: out}}>
    <div style={{position: "absolute", left: 0, right: 0, top: 1920 * 0.6, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${interpolate(inn, [0, 1], [0.6, 1])})`, opacity: Math.min(1, inn * 1.5)}}>
      <div style={{position: "relative", padding: "6px 26px"}}>
        <div style={{position: "absolute", inset: 0, background: "#B3121E", transform: `scaleX(${bar})`, transformOrigin: "0 50%", borderRadius: 8, boxShadow: "0 10px 30px rgba(0,0,0,.5)"}} />
        <span style={{position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: 48, color: "#fff", letterSpacing: 6}}>{m.lead}</span></div>
      <Metal text={`₹${count(fr, 4, 20, v)}`} size={230} sweep={interpolate(fr, [10, 40], [0, 1.2], cl)} depth={12} />
      {m.sub ? <div style={{fontFamily: SERIF, fontStyle: "italic", fontWeight: 900, fontSize: 50, color: "#FFF1B5", textShadow: "0 4px 14px rgba(0,0,0,.8)", marginTop: 10}}>{m.sub}</div> : null}
    </div></AbsoluteFill>;
};
const Module: React.FC<{m: any; plan: any}> = ({m, plan}) =>
  m.type === "scanner" ? <Scanner m={m} plan={plan} /> : m.type === "exchange" ? <Exchange m={m} /> : m.type === "legacy" ? <Legacy m={m} plan={plan} /> : m.type === "price" ? <Price m={m} /> : null;

// ---------------- kinetic captions: 1-3 words, heavy sans + italic serif power words on a wiping bar ----------------
const Punch: React.FC<{plan: any}> = ({plan}) => {
  const {f, fps, t} = useT(); const c = plan.kit.captions;
  if (t >= plan.cut_dur) return null;
  if ((plan.modules || []).some((m: any) => t >= m.os - 0.05 && t < m.oe)) return null;           // the HUD card carries the message
  const ph = plan.phrases.find((x: any) => t >= x.os && t < x.oe); if (!ph) return null;
  const k = plan.phrases.indexOf(ph); const lf = f - t2f(ph.os, fps);
  const pop = spring({frame: lf, fps, config: {damping: 10, stiffness: 260, mass: 0.55}});
  const sh = shotAt(plan, t); const y = (sh && sh.treat === "window" ? 74 : c.center_y_pct);
  const bar = c.bar_colors[k % c.bar_colors.length]; const onGold = bar === "#C8962E";
  const est = ph.words.reduce((a: number, w: any) => a + (w.hl ? w.t.length * c.serif_size_px * 0.74 + 48 : w.t.length * c.size_px * 0.8) + 22, 0);
  const fit = Math.min(1, (1080 * c.max_width_pct / 100) / est);
  const ca = interpolate(lf, [0, 8], [5, 1.2], cl);
  return (
    <AbsoluteFill>
      <div style={{position: "absolute", left: 0, right: 0, top: `${y}%`, display: "flex", justifyContent: "center", alignItems: "center", gap: 22,
        transform: `translateY(-50%) scale(${fit * interpolate(pop, [0, 1], [0.55, 1])}) rotate(${interpolate(pop, [0, 1], [k % 2 ? 3 : -3, 0])}deg)`, opacity: Math.min(1, pop * 2)}}>
        {ph.words.map((w: any, i: number) => {
          const on = t >= w.os - 0.06; const wf = f - t2f(w.os - 0.06, fps); const wp = spring({frame: wf, fps, config: {damping: 11, stiffness: 300, mass: 0.5}});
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
  const c = plan.kit.captions;
  return <Img src={staticFile(`assets/${plan.logo}`)} style={{position: "absolute", ...(sh.logo === "left" ? {left: 44} : {right: 44}), top: c.logo_main_top ?? 180, height: c.logo_main_px ?? 108,
    objectFit: "contain", filter: "drop-shadow(0 6px 14px rgba(0,0,0,.6))"}} />;
};

// ---------------- 1976 legacy & location end card ----------------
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
    <div style={{position: "absolute", left: 0, right: 0, top: 300, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center"}}>
      <div style={{position: "relative", width: 470, height: 470, transform: `scale(${interpolate(crest, [0, 1], [0.4, 1])}) rotate(${interpolate(crest, [0, 1], [-25, 0])}deg)`, opacity: Math.min(1, crest * 2)}}>
        <div style={{position: "absolute", inset: -18, borderRadius: "50%", background: RIM, boxShadow: "0 0 80px rgba(245,197,66,.45)"}} />
        <Img src={staticFile(`assets/${plan.logo}`)} style={{position: "absolute", inset: 0, width: 470, height: 470, borderRadius: "50%", objectFit: "cover"}} />
        <div style={{position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(115deg, transparent ${f * 4 - 60}%, rgba(255,250,225,.75) ${f * 4 - 48}%, transparent ${f * 4 - 36}%)`, mixBlendMode: "screen"}} />
      </div>
      <div style={{...txt(10), marginTop: 46, fontFamily: CINZEL, fontWeight: 700, fontSize: 86, lineHeight: 1.05, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent"}}>{E.name1}<br />{E.name2}</div>
      <div style={{...txt(16), fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: "#9FB0D6", marginTop: 12}}>{(E.tag || "").toUpperCase()}</div>
      <div style={{...txt(20), fontFamily: SERIF, fontStyle: "italic", fontWeight: 900, fontSize: 46, color: "#FFF1B5", marginTop: 18}}>{E.house}</div>
      <div style={{...txt(28), marginTop: 34, display: "flex", alignItems: "center", gap: 18, padding: 3, borderRadius: 30, background: RIM}}>
        <div style={{display: "flex", alignItems: "center", gap: 18, background: "#0B1430", borderRadius: 27, padding: "18px 30px"}}>
          <div style={{width: 44, height: 44, flex: "none", borderRadius: "50% 50% 50% 0", background: "linear-gradient(135deg,#FF5A64,#B3121E)", transform: `rotate(-45deg) translate(${(1 - pin) * 40}px, ${-(1 - pin) * 40}px)`, position: "relative", boxShadow: "0 6px 14px rgba(0,0,0,.5)"}}>
            <div style={{position: "absolute", left: 14, top: 14, width: 16, height: 16, borderRadius: 8, background: "#fff"}} /></div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", whiteSpace: "nowrap"}}>{addr.slice(0, n)}<span style={{opacity: f % 16 < 8 && n < addr.length ? 1 : 0}}>|</span></div></div></div>
      {E.chip ? <div style={{...txt(44), marginTop: 26, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#fff", background: "#B3121E", borderRadius: 12, padding: "10px 26px", letterSpacing: 3}}>{E.chip.toUpperCase()}</div> : null}
    </div></AbsoluteFill>;
};

// ============================================================================================================
export const UltraEdit: React.FC<{plan: any}> = ({plan}) => {
  const {f, fps, t} = useT(); const c = camera(plan, f, fps); const sh = shotAt(plan, t);
  const cutF = t2f(plan.cut_dur, fps);
  const filt = blurFilter(c);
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
