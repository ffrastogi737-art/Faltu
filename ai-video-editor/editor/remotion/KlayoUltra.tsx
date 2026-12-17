import React, {useEffect, useState} from "react";
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

// klayo-ultra (Brand 2: klayo). Universal data-driven motion engine: everything below reads plan.ku (editor/klayo_ultra.py):
// segs (hook / depth / hud / windows / scrapbook / poll), beats (1-3 word kinetic typography), trans (whips + wipes at cuts),
// shakes (audio transients on vocal emphasis), micro (zero-boredom micro-motion), bands (face-free text band), end (CTA card).
// Planes: z0 picture -> z10 monumental gradient word (0.4x parallax) -> z30 speaker / product cut-out -> z40 floating cards -> text / HUD / wipes.

const W = 1080, H = 1920;
const ci = (x: number, a: number[], b: number[], e?: (t: number) => number) => interpolate(x, a, b, {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e});
const t2f = (t: number, fps: number) => Math.round(t * fps);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SANS = "'Montserrat','Archivo Black','Inter',sans-serif", SERIF = "'DM Serif Display','Playfair Display',Georgia,serif", HAND = "'Caveat','DM Serif Display',cursive", MONO = "'JetBrains Mono',monospace";

const useKuFonts = () => {
  const [h] = useState(() => delayRender("ku-fonts"));
  useEffect(() => {
    const L = (fam: string, file: string, o: any = {}) => new FontFace(fam, `url(${staticFile("fonts/" + file)})`, o).load();
    Promise.all([L("Montserrat", "montserrat-latin-900-normal.woff2", {weight: "900"}), L("DM Serif Display", "dm-serif-display-latin-400-italic.woff2", {style: "italic"}),
      L("Caveat", "caveat-latin-700-normal.woff2", {weight: "700"}), L("JetBrains Mono", "jetbrains-mono-latin-700-normal.woff2", {weight: "700"}),
      L("Archivo Black", "archivo-black-latin-400-normal.woff2"), L("Playfair Display", "playfair-display-latin-700-italic.woff2", {style: "italic", weight: "700"})])
      .then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const segAt = (ku: any, t: number) => ku.segs.find((s: any) => t >= s.os && t < s.oe) || ku.segs[ku.segs.length - 1];
const fit = (text: string, size: number, maxW: number, k = 0.7) => Math.min(size, maxW / Math.max(1, text.length * k));

// ---------------- camera: hook spring punch, slow push, whips, shake, micro-motion ----------------
const camera = (ku: any, t: number, fps: number) => {
  const f = t * fps; const P = ku.hook.punch; let s = 1, x = 0, y = 0, rot = 0, blurX = 0, blur = 0;
  if (t < ku.hook.oe) {                                                     // 100% -> 116% overshoot -> settle
    s = f <= 5 ? 1 + (P.peak - 1) * Easing.out(Easing.cubic)(f / 5) : P.settle + (P.peak - P.settle) * Math.exp(-(f - 5) / 4) * Math.cos((f - 5) * 0.45);
    s *= ci(f, [0, t2f(ku.hook.oe, fps)], [1, 1.03]);
    s *= ci(f, [t2f(ku.hook.oe, fps) - 8, t2f(ku.hook.oe, fps)], [1, 1 / P.settle], Easing.inOut(Easing.cubic));
  } else { const sg = segAt(ku, t); s = 1 + 0.05 * ci(t, [sg.os, sg.oe], [0, 1]); }
  for (const tr of ku.trans) {
    const d = f - t2f(tr.t, fps); if (d < -6 || d > 7) continue;
    const bump = d < 0 ? Easing.in(Easing.cubic)((d + 6) / 6) : 1 - Easing.out(Easing.cubic)(d / 7);
    if (tr.type === "whip-zoom") { s *= 1 + 0.32 * bump; blur = Math.max(blur, 16 * bump); }
    if (tr.type === "whip-pan") { x += (d < 0 ? -1 : 1) * tr.dir * W * 0.42 * bump * (d < 0 ? 1 : 1); blurX = Math.max(blurX, 46 * bump); }
    if (tr.type === "spring-match" && d >= 0) s *= 1 + 0.16 * (1 - spring({frame: d, fps, config: {damping: 11, stiffness: 240}}));
    if (tr.type === "halftone" || tr.type === "pixel") s *= 1 + 0.08 * bump;
  }
  for (const sh of ku.shakes) {
    const d = f - t2f(sh.t, fps); if (d < 0 || d > 9) continue; const a = sh.amp * Math.exp(-d / 3);
    x += a * Math.sin(d * 2.3 + sh.t); y += a * 0.7 * Math.cos(d * 2.9 + sh.t); rot += a * 0.04 * Math.sin(d * 1.7);
  }
  for (const m of ku.micro) {
    const d = t - m.t; if (d < 0 || d > 0.9) continue; const b = Math.sin(Math.PI * d / 0.9);
    if (m.kind === "push") s *= 1 + 0.035 * b; if (m.kind === "nudge") x += 14 * b; if (m.kind === "tilt") rot += 0.7 * b;
  }
  return {s, x, y, rot, blurX, blur};
};

const camStyle = (c: any, k = 1): React.CSSProperties => ({
  transform: `translate(${c.x * k}px, ${c.y * k}px) scale(${1 + (c.s - 1) * k}) rotate(${c.rot * k}deg)`, transformOrigin: "50% 40%",
  filter: [c.blurX > 0.5 ? "url(#ku-whip)" : "", c.blur > 0.5 ? `blur(${(c.blur * k).toFixed(1)}px)` : ""].join(" ").trim() || undefined,
});

// ---------------- planes ----------------
const BaseVideo: React.FC<{style?: React.CSSProperties; pos?: string}> = ({style, pos}) => (
  <OffthreadVideo src={staticFile("cut_aroll.mp4")} muted style={{width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, ...style}} />);

const Asset: React.FC<{a: any; from: number; style?: React.CSSProperties; fps: number}> = ({a, from, style, fps}) => a.video
  ? <Sequence from={from} layout="none"><OffthreadVideo src={staticFile("assets/" + a.file)} muted style={{width: "100%", height: "100%", objectFit: "cover", ...style}} /></Sequence>
  : <Img src={staticFile("assets/" + a.file)} style={{width: "100%", height: "100%", objectFit: a.cutout ? "contain" : "cover", ...style}} />;

const GRAD = ["linear-gradient(180deg,#FFB27A 0%,#FF6B2B 45%,#D90429 100%)", "linear-gradient(180deg,#F3E6FF 0%,#C8A2E8 50%,#FF6B2B 100%)", "linear-gradient(180deg,#FFF6E9 0%,#FFE66D 45%,#FF6B2B 100%)"];

const BgWord: React.FC<{text: string; t0: number; idx: number; cam: any; k: number; y?: number}> = ({text, t0, idx, cam, k, y = 30}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const d = f - t2f(t0, fps);
  const slam = spring({frame: d, fps, config: {damping: 13, stiffness: 210, mass: 0.8}});
  const lines = text.length > 7 && text.includes(" ") ? text.split(" ") : [text];
  const drift = Math.sin((f / fps) * 0.6 + idx) * 26;
  return <AbsoluteFill style={{...camStyle(cam, k), filter: undefined}}>
    <div style={{position: "absolute", left: 0, right: 0, top: `${y}%`, transform: `translate(${drift}px,-50%) scale(${ci(slam, [0, 1], [1.45, 1])})`, opacity: ci(d, [0, 3], [0, 1]),
      display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 0.86}}>
      {lines.map((ln, i) => <div key={i} style={{fontFamily: SANS, fontWeight: 900, fontSize: fit(ln, 400, W * 0.96, 0.74), letterSpacing: -6, whiteSpace: "nowrap",
        backgroundImage: GRAD[idx % GRAD.length], WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
        filter: "drop-shadow(0 14px 0 rgba(20,33,61,.38)) drop-shadow(0 30px 40px rgba(0,0,0,.35))"}}>{ln}</div>)}
    </div></AbsoluteFill>;
};

const Person: React.FC<{cam: any; outline?: boolean}> = ({cam, outline}) => <AbsoluteFill style={camStyle(cam)}>
  <OffthreadVideo src={staticFile("person.webm")} muted transparent style={{width: "100%", height: "100%", objectFit: "cover",
    filter: outline ? "drop-shadow(7px 0 0 #fff) drop-shadow(-7px 0 0 #fff) drop-shadow(0 7px 0 #fff) drop-shadow(0 -7px 0 #fff) drop-shadow(0 22px 26px rgba(0,0,0,.35))" : undefined}} /></AbsoluteFill>;

const FloatCards: React.FC<{ku: any; cam: any; cards: string[]; t0: number; cutout?: string | null}> = ({ku, cam, cards, t0, cutout}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const P = ku.parallax;
  const spots = [[64, 560, -7], [690, 760, 6], [96, 1130, 4]];
  return <AbsoluteFill style={{...camStyle(cam, P.front_cards), filter: undefined}}>
    {cards.slice(0, 3).map((c, i) => {
      const d = f - t2f(t0 + 0.18 + i * 0.2, fps); const inn = spring({frame: d, fps, config: {damping: 10, stiffness: 230}});
      const fl = Math.sin(t * 2 * Math.PI * P.float_hz + i * 1.7) * P.float_px; const [x, y, r] = spots[i];
      return <div key={i} style={{position: "absolute", left: x, top: y + fl, transform: `rotate(${r + Math.sin(t * 1.3 + i) * 1.5}deg) scale(${ci(inn, [0, 1], [0.4, 1])})`, opacity: ci(d, [0, 3], [0, 1]),
        padding: "18px 30px", borderRadius: 26, background: "rgba(255,246,233,.16)", backdropFilter: "blur(18px) saturate(1.5)", WebkitBackdropFilter: "blur(18px) saturate(1.5)",
        border: `3px solid ${ku.pal.lilac}`, boxShadow: `0 0 0 1px rgba(255,255,255,.35) inset, 0 18px 40px rgba(20,33,61,.35), 0 0 30px ${ku.pal.lilac}66`,
        fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: 1, textShadow: "0 3px 10px rgba(20,33,61,.6)"}}>
        <span style={{display: "inline-block", width: 16, height: 16, borderRadius: 8, background: ku.pal.orange, marginRight: 14, boxShadow: `0 0 14px ${ku.pal.orange}`}} />{c}</div>;
    })}
    {cutout ? (() => { const d = f - t2f(t0 + 0.05, fps); const inn = spring({frame: d, fps, config: {damping: 9, stiffness: 200}});
      return <Img src={staticFile("assets/" + cutout)} style={{position: "absolute", right: 40, top: 1050 + Math.sin(t * 2.4) * 16, width: 360, height: 460, objectFit: "contain",
        transform: `rotate(${-8 + Math.sin(t * 1.7) * 3}deg) scale(${inn})`, filter: "drop-shadow(0 26px 30px rgba(20,33,61,.45))"}} />; })() : null}
  </AbsoluteFill>;
};

// ---------------- textures / canvases ----------------
const texture = (kind: string): React.CSSProperties => {
  if (kind === "graph-blue") return {background: "#EEF4FF", backgroundImage: "linear-gradient(#1E6BFF33 2px,transparent 2px),linear-gradient(90deg,#1E6BFF33 2px,transparent 2px),linear-gradient(#1E6BFF18 1px,transparent 1px),linear-gradient(90deg,#1E6BFF18 1px,transparent 1px)", backgroundSize: "200px 200px,200px 200px,40px 40px,40px 40px"};
  if (kind === "denim-stars") return {background: "#2C4A7A", backgroundImage: "repeating-linear-gradient(45deg,rgba(255,255,255,.06) 0 2px,transparent 2px 7px),repeating-linear-gradient(-45deg,rgba(0,0,0,.12) 0 2px,transparent 2px 9px)"};
  if (kind === "check-yellow") return {background: "#FFE66D", backgroundImage: "linear-gradient(90deg,rgba(255,255,255,.45) 50%,transparent 50%),linear-gradient(rgba(255,255,255,.45) 50%,transparent 50%)", backgroundSize: "120px 120px"};
  return {background: "#FFF6E9", backgroundImage: "linear-gradient(90deg,transparent 118px,#D9042966 118px,#D9042966 122px,transparent 122px),repeating-linear-gradient(transparent 0 54px,#1E6BFF40 54px 56px)"};
};

const Stars: React.FC<{n: number; seed: number}> = ({n, seed}) => { const f = useCurrentFrame();
  return <>{Array.from({length: n}).map((_, i) => <div key={i} style={{position: "absolute", left: rnd(seed + i) * W, top: rnd(seed + i * 3.1) * H, fontSize: 30 + rnd(i + seed * 2) * 40,
    color: i % 3 ? "#fff" : "#FFE66D", opacity: 0.5 + 0.5 * Math.sin(f / 6 + i), transform: `rotate(${rnd(i) * 40}deg)`}}>★</div>)}</>; };

const Ribbons: React.FC<{pal: any}> = ({pal}) => { const f = useCurrentFrame(); const t = f / 30;
  const path = (k: number) => { const a = 300 + k * 520, w = 140 * Math.sin(t * 0.9 + k); return `M -200 ${a} C 300 ${a - 380 + w}, 700 ${a + 380 - w}, 1300 ${a - 120}`; };
  return <svg width={W} height={H} style={{position: "absolute", inset: 0}}>
    {[0, 1, 2].map((k) => <path key={k} d={path(k)} stroke={k % 2 ? pal.lilac : pal.orange} strokeWidth={k === 1 ? 34 : 22} fill="none" strokeLinecap="round" opacity={0.85}
      strokeDasharray="1800" strokeDashoffset={1800 - ((f * 38 + k * 400) % 3600)} style={{filter: `drop-shadow(0 0 18px ${k % 2 ? pal.lilac : pal.orange})`}} />)}</svg>; };

const NavyCanvas: React.FC<{pal: any; blurSrc?: boolean}> = ({pal, blurSrc}) => <AbsoluteFill style={{background: pal.navy}}>
  {blurSrc ? <AbsoluteFill style={{opacity: 0.42, filter: "blur(38px) saturate(1.3)", transform: "scale(1.2)"}}><BaseVideo /></AbsoluteFill> : null}
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, ${pal.navy}22, ${pal.navy}EE 80%)`}} /><Ribbons pal={pal} /></AbsoluteFill>;

// ---------------- segment modes ----------------
const Depth: React.FC<{ku: any; sg: any; cam: any; idx: number}> = ({ku, sg, cam, idx}) => (<>
  <AbsoluteFill style={camStyle(cam)}><BaseVideo /></AbsoluteFill>
  <AbsoluteFill style={{background: "linear-gradient(180deg, rgba(20,33,61,.18), rgba(20,33,61,0) 40%, rgba(20,33,61,.35))"}} />
  <BgWord text={sg.bg_word} t0={sg.os} idx={idx} cam={cam} k={ku.parallax.bg_word} />
  {ku.person ? <Person cam={cam} /> : null}
  {sg.hook ? <FloatCards ku={ku} cam={cam} cards={ku.hook.cards} t0={sg.os} cutout={ku.hook.cutout} /> : null}
</>);

const Hud: React.FC<{ku: any; sg: any; cam: any}> = ({ku, sg, cam}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const d = t - sg.os; const P = ku.pal; const a = sg.assets[0];
  const bx = 160, by = 560, bw = 760, bh = 640; const sweep = ((d * 0.9) % 1); const rows = ku.hud.rows;
  const C = (x: number, y: number, r: number, col: string) => <div style={{position: "absolute", left: x, top: y, width: 84, height: 84, borderLeft: `8px solid ${col}`, borderTop: `8px solid ${col}`,
    transform: `rotate(${r}deg)`, filter: `drop-shadow(0 0 10px ${col})`}} />;
  const open = spring({frame: f - t2f(sg.os, fps), fps, config: {damping: 12, stiffness: 200}});
  return <>
    <AbsoluteFill style={camStyle(cam)}>{a ? <Asset a={a} from={t2f(sg.os, fps)} fps={fps} style={{transform: `scale(${1.04 + 0.06 * ci(d, [0, sg.oe - sg.os], [0, 1])})`}} /> : <BaseVideo />}</AbsoluteFill>
    <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(20,33,61,.55))"}} />
    <div style={{position: "absolute", left: bx, top: by, width: bw, height: bh, transform: `scale(${ci(open, [0, 1], [1.25, 1])})`, opacity: ci(open, [0, 0.4], [0, 1])}}>
      {C(-6, -6, 0, P.orange)}{C(bw - 78, -6, 90, P.lilac)}{C(bw - 78, bh - 78, 180, P.orange)}{C(-6, bh - 78, 270, P.lilac)}
      <svg width={bw} height={bh} style={{position: "absolute", inset: 0}}>
        <circle cx={bw / 2} cy={bh / 2} r={150} stroke={P.lilac} strokeWidth={5} fill="none" strokeDasharray="22 16" transform={`rotate(${f * 4} ${bw / 2} ${bh / 2})`} />
        <circle cx={bw / 2} cy={bh / 2} r={96} stroke={P.orange} strokeWidth={4} fill="none" strokeDasharray="8 10" transform={`rotate(${-f * 6} ${bw / 2} ${bh / 2})`} />
        <line x1={bw / 2 - 40} y1={bh / 2} x2={bw / 2 + 40} y2={bh / 2} stroke="#fff" strokeWidth={3} /><line x1={bw / 2} y1={bh / 2 - 40} x2={bw / 2} y2={bh / 2 + 40} stroke="#fff" strokeWidth={3} /></svg>
      <div style={{position: "absolute", left: 0, right: 0, top: sweep * bh, height: 10, background: `linear-gradient(90deg, transparent, ${P.lilac}, ${P.orange}, transparent)`, boxShadow: `0 0 30px 10px ${P.orange}66`}} />
      <div style={{position: "absolute", left: 0, right: 0, top: sweep * bh - 120, height: 120, background: `linear-gradient(180deg, transparent, ${P.orange}33)`}} />
      <div style={{position: "absolute", left: 10, top: -56, fontFamily: MONO, fontSize: 28, color: P.yellow, letterSpacing: 3, textShadow: "0 2px 8px #000"}}>{f % 20 < 12 ? "● " : "○ "}SCANNING KLAYO STICK</div>
    </div>
    <div style={{position: "absolute", left: 60, right: 60, top: 1240, padding: "22px 28px", borderRadius: 26, background: "rgba(20,33,61,.82)", border: `3px solid ${P.lilac}`,
      boxShadow: `0 20px 50px rgba(0,0,0,.4), 0 0 24px ${P.lilac}55`, transform: `translateY(${ci(open, [0, 1], [80, 0])}px)`}}>
      {rows.map((r: string, i: number) => { const s0 = 0.35 + 0.28 * i; const n = Math.floor(ci(d - s0, [0, r.length / 42], [0, r.length]));
        return <div key={i} style={{fontFamily: MONO, fontSize: 31, color: "#fff", height: 46, display: "flex", alignItems: "center", gap: 14, opacity: d >= s0 ? 1 : 0}}>
          <span style={{width: 12, height: 12, borderRadius: 6, background: i % 2 ? P.lilac : P.orange}} />{r.slice(0, n)}{n < r.length && d >= s0 ? <span style={{color: P.orange}}>▌</span> : null}</div>; })}
    </div>
    {(() => { const s0 = sg.os + 0.35 + 0.28 * rows.length; const sd = f - t2f(s0, fps); if (sd < 0) return null; const sl = spring({frame: sd, fps, config: {damping: 9, stiffness: 260}});
      return <div style={{position: "absolute", right: 70, top: 1080, padding: "10px 26px", border: `7px solid ${P.crimson}`, borderRadius: 14, color: P.crimson, background: "rgba(255,246,233,.92)",
        fontFamily: SANS, fontWeight: 900, fontSize: 56, transform: `rotate(-9deg) scale(${ci(sl, [0, 1], [2.2, 1])})`, opacity: ci(sd, [0, 2], [0, 1]), boxShadow: "0 12px 30px rgba(0,0,0,.3)"}}>{ku.hud.stamp}</div>; })()}
  </>;
};

const LABELS = ["macro.mov", "katori-chaos.mp4", "bts.cam", "day-1.raw"];
const Windows: React.FC<{ku: any; sg: any; cam: any}> = ({ku, sg, cam}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const P = ku.pal;
  const L = [{x: 60, y: 330, w: 640, h: 780, r: -2.5}, {x: 470, y: 820, w: 550, h: 520, r: 3}, {x: 110, y: 1150, w: 420, h: 300, r: -1.5}];
  const items = sg.assets.length ? sg.assets : [null, null, null];
  return <>
    <NavyCanvas pal={P} blurSrc />
    <div style={{position: "absolute", inset: 0, ...camStyle(cam, 0.6)}}>
      {items.slice(0, 3).map((a: any, i: number) => { const l = L[i]; const d = f - t2f(sg.os + 0.12 + 0.18 * i, fps); const inn = spring({frame: d, fps, config: {damping: 11, stiffness: 210}});
        const fl = Math.sin(t * 2.2 + i * 2) * 10; const col = i % 2 ? P.lilac : P.orange;
        return <div key={i} style={{position: "absolute", left: l.x, top: l.y + fl, width: l.w, height: l.h, borderRadius: 34, overflow: "hidden", border: `6px solid ${col}`, background: P.navy,
          boxShadow: `0 30px 60px rgba(0,0,0,.5), 0 0 34px ${col}55`, transform: `rotate(${l.r}deg) scale(${ci(inn, [0, 1], [0.5, 1])}) translateY(${ci(inn, [0, 1], [120, 0])}px)`, opacity: ci(d, [0, 3], [0, 1])}}>
          <div style={{height: 52, background: "rgba(255,246,233,.95)", display: "flex", alignItems: "center", gap: 10, padding: "0 18px"}}>
            {["#D90429", "#FFE66D", "#1E6BFF"].map((c) => <span key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />)}
            <span style={{fontFamily: MONO, fontSize: 22, color: P.navy, marginLeft: 12}}>{a ? a.file.replace(/\.[^.]+$/, "") : LABELS[i]}</span></div>
          <div style={{position: "absolute", top: 52, left: 0, right: 0, bottom: 0, overflow: "hidden"}}>
            {a ? <Asset a={a} from={t2f(sg.os, fps)} fps={fps} /> : <BaseVideo pos={["50% 30%", "50% 60%", "40% 80%"][i]} style={{transform: `scale(${[1.0, 1.5, 2.1][i]})`}} />}</div>
        </div>; })}
    </div></>;
};

const Scrapbook: React.FC<{ku: any; sg: any; cam: any; bi: number}> = ({ku, sg, cam, bi}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const q = Math.floor(t * ku.sticker.wiggle_fps);
  const tex = ku.timing && ["graph-blue", "denim-stars", "check-yellow", "notebook-cream"][(bi + ku.segs.indexOf(sg)) % 4];
  const wig = (i: number) => `translate(${(rnd(q * 7 + i) - 0.5) * 10}px, ${(rnd(q * 13 + i) - 0.5) * 10}px) rotate(${(rnd(q * 3 + i) - 0.5) * 6}deg)`;
  const st = sg.assets.filter((a: any) => !a.video);
  return <>
    <AbsoluteFill style={texture(tex)}>{tex === "denim-stars" ? <Stars n={14} seed={bi} /> : null}</AbsoluteFill>
    <BgWord text={sg.bg_word} t0={sg.os} idx={bi} cam={cam} k={0.4} y={24} />
    {st.length ? st.slice(0, 2).map((a: any, i: number) => { const d = f - t2f(sg.os + 0.2 + 0.3 * i, fps); const inn = spring({frame: d, fps, config: {damping: 8, stiffness: 220}});
      return <Img key={i} src={staticFile("assets/" + a.file)} style={{position: "absolute", left: i ? 470 : 70, top: i ? 760 : 640, width: 560, height: 820, objectFit: "contain",
        transform: `${wig(i)} scale(${inn})`, filter: "drop-shadow(0 22px 24px rgba(0,0,0,.35))"}} />; })
      : ku.person ? <AbsoluteFill style={{transform: `${wig(0)} scale(0.86) translateY(90px)`}}><Person cam={{s: 1, x: 0, y: 0, rot: 0, blurX: 0, blur: 0}} outline /></AbsoluteFill>
      : <div style={{position: "absolute", left: 150, top: 520, width: 780, height: 940, background: "#fff", padding: "26px 26px 110px", boxSizing: "border-box", transform: `${wig(0)} rotate(-3deg)`,
        boxShadow: "0 30px 50px rgba(0,0,0,.35)"}}><div style={{width: "100%", height: "100%", overflow: "hidden"}}><BaseVideo /></div></div>}
    {[0, 1, 2].map((i) => { const d = f - t2f(sg.os + 0.4 + 0.35 * i, fps); if (d < 0) return null; const inn = spring({frame: d, fps, config: {damping: 9, stiffness: 240}});
      const g = ["✦", "★", "♥"][i]; const c = [ku.pal.orange, ku.pal.blue, ku.pal.crimson][i];
      return <div key={i} style={{position: "absolute", left: [120, 860, 820][i], top: [470, 560, 1330][i], fontSize: 90, color: c, transform: `${wig(i + 5)} scale(${inn})`, textShadow: "0 6px 0 rgba(20,33,61,.25)"}}>{g}</div>; })}
  </>;
};

const OptIcon: React.FC<{k: number; pal: any}> = ({k, pal}) => {
  if (k === 0) return <div style={{width: 120, height: 150, borderRadius: "18px 18px 46px 46px", background: `linear-gradient(160deg, #fff, ${pal.lilac})`, border: "4px solid #fff", boxShadow: `0 0 0 3px ${pal.lilac} inset`, position: "relative"}}>
    <div style={{position: "absolute", left: 10, right: 10, top: 18, height: 6, borderRadius: 3, background: pal.navy, opacity: .5}} /></div>;
  if (k === 1) return <div style={{width: 74, height: 170, borderRadius: 37, background: `linear-gradient(90deg, #E85A1E, ${pal.orange}, #FFB27A, ${pal.orange})`, position: "relative"}}>
    <div style={{position: "absolute", left: -6, right: -6, top: -8, height: 46, borderRadius: 14, background: pal.navy}} /></div>;
  if (k === 2) return <div style={{width: 140, height: 140, borderRadius: 14, border: `5px solid ${pal.blue}`, background: "rgba(30,107,255,.12)", display: "flex", alignItems: "center", justifyContent: "center"}}>
    <div style={{width: 44, height: 100, borderRadius: 22, background: pal.orange}} /></div>;
  return <div style={{width: 150, height: 150, borderRadius: 75, background: "radial-gradient(circle at 35% 30%, #fff, #B8BCC8 40%, #5E6475 100%)", border: "5px solid #8A90A0", boxShadow: "0 0 0 10px #C9CDD6 inset"}} />;
};

const Poll: React.FC<{ku: any; sg: any; cam: any}> = ({ku, sg, cam}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const P = ku.pal; const po = ku.poll; const d0 = f - t2f(sg.os, fps);
  const win = spring({frame: d0, fps, config: {damping: 12, stiffness: 190}});
  const cur = Math.min(3, Math.max(0, Math.floor((t - sg.os - 0.35) / 0.22)));
  const cx = 150 + (cur % 2) * 420 + 300, cy = 820 + Math.floor(cur / 2) * 290 + 200;
  return <>
    <NavyCanvas pal={P} blurSrc />
    <div style={{position: "absolute", left: 60, top: 560, width: 960, height: 860, borderRadius: 30, overflow: "hidden", background: P.cream, border: `5px solid ${P.navy}`,
      boxShadow: `0 40px 80px rgba(0,0,0,.5), 0 0 0 10px ${P.lilac}`, transform: `scale(${ci(win, [0, 1], [0.6, 1])}) rotate(${ci(win, [0, 1], [-6, 0])}deg)`, opacity: ci(d0, [0, 3], [0, 1]), ...{}}}>
      <div style={{height: 70, background: P.navy, display: "flex", alignItems: "flex-end", padding: "0 18px", gap: 10}}>
        <div style={{background: P.cream, borderRadius: "16px 16px 0 0", padding: "12px 26px", fontFamily: MONO, fontSize: 24, color: P.navy}}>{po.tab}  ✕</div>
        <div style={{color: "#fff", fontFamily: MONO, fontSize: 30, paddingBottom: 14}}>+</div></div>
      <div style={{margin: "16px 24px", height: 54, borderRadius: 27, background: "#fff", border: `3px solid ${P.navy}22`, display: "flex", alignItems: "center", padding: "0 22px", fontFamily: MONO, fontSize: 24, color: P.navy}}>🔒 {po.url}</div>
      <div style={{textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 46, color: P.navy, margin: "10px 0 18px"}}>{po.title}</div>
      <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, padding: "0 30px"}}>
        {po.options.map((o: string, i: number) => { const d = f - t2f(sg.os + 0.35 + 0.22 * i, fps); const inn = spring({frame: d, fps, config: {damping: 9, stiffness: 260}});
          const hit = cur === i && (t - sg.os - 0.35 - 0.22 * i) < 0.18;
          return <div key={i} style={{height: 270, borderRadius: 26, background: "#fff", border: `5px solid ${i % 2 ? P.lilac : P.orange}`, position: "relative", display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${ci(inn, [0, 1], [0.3, 1]) * (hit ? 0.95 : 1)})`, opacity: ci(d, [0, 2], [0, 1]), boxShadow: "0 10px 0 rgba(20,33,61,.12)"}}>
            <div style={{position: "absolute", left: 14, top: 14, width: 58, height: 58, borderRadius: 29, background: i % 2 ? P.blue : P.orange, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 34,
              display: "flex", alignItems: "center", justifyContent: "center"}}>{i + 1}</div>
            <OptIcon k={i} pal={P} /><div style={{fontFamily: SANS, fontWeight: 900, fontSize: 30, color: P.navy}}>{o.toUpperCase()}</div></div>; })}
      </div>
    </div>
    {[["comment 1-4!", P.yellow, 640, 470, 6], ["which one??", P.lilac, 70, 1350, -5], ["Day 1 ✦", "#FFB27A", 740, 1330, 4]].map(([tx, c, x, y, r]: any, i: number) => {
      const d = f - t2f(sg.os + 0.5 + 0.3 * i, fps); if (d < 0) return null; const inn = spring({frame: d, fps, config: {damping: 8, stiffness: 240}});
      return <div key={i} style={{position: "absolute", left: x, top: y, width: 300, padding: "26px 20px", background: c, fontFamily: HAND, fontWeight: 700, fontSize: 54, color: P.navy, textAlign: "center",
        transform: `rotate(${r}deg) scale(${inn})`, boxShadow: "0 16px 30px rgba(0,0,0,.3)"}}>{tx}</div>; })}
    <svg width={60} height={80} style={{position: "absolute", left: cx, top: cy, transform: `scale(${ci(((t - sg.os - 0.35) % 0.22), [0, 0.06, 0.12], [1, 0.82, 1])})`, filter: "drop-shadow(0 6px 8px rgba(0,0,0,.45))"}}>
      <path d="M4 2 L4 62 L20 48 L32 74 L42 70 L30 44 L52 44 Z" fill="#fff" stroke={P.navy} strokeWidth={4} strokeLinejoin="round" /></svg>
  </>;
};

// ---------------- kinetic typography (1-3 words per beat) ----------------
const Beat: React.FC<{ku: any; b: any; y: number}> = ({ku, b, y}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const P = ku.pal;
  const out = ci(t, [b.oe - 0.1, b.oe], [1, 0]);
  const total = b.words.reduce((a: number, w: any) => a + w.t.length + 1, 0); const base = fit("x".repeat(total), 118, W * 0.84, 0.72);
  const word = (w: any, i: number) => {
    const d = f - t2f(w.os - 0.03, fps); if (d < 0) return null;
    const pop = spring({frame: d, fps, config: {damping: 10, stiffness: 300, mass: 0.6}}); const ab = ci(d, [0, 8], [7, 0]);
    const script = b.look === "script" && w.hl, blue = b.look === "blue" && w.hl, stackBig = b.look === "stack" && i === b.words.length - 1;
    const size = script ? base * 1.35 : stackBig ? base * 1.5 : b.look === "stack" ? base * 0.78 : base;
    const st: React.CSSProperties = {display: "inline-block", position: "relative", margin: "0 12px", fontSize: size, lineHeight: 1.02, transform: `translateY(${ci(pop, [0, 1], [40, 0])}px) scale(${ci(pop, [0, 1], [0.55, 1])}) rotate(${script ? -4 : 0}deg)`,
      fontFamily: script ? SERIF : SANS, fontStyle: script ? "italic" : "normal", fontWeight: script ? 400 : 900, letterSpacing: script ? 0 : -1,
      color: script ? P.yellow : "#fff", WebkitTextStroke: script ? `7px ${P.navy}` : undefined, paintOrder: "stroke fill" as any,
      textShadow: `${-ab}px 0 rgba(255,20,80,.75), ${ab}px 0 rgba(0,220,255,.75), 0 6px 0 rgba(20,33,61,.55), 0 14px 30px rgba(0,0,0,.35)`};
    if (stackBig) Object.assign(st, {backgroundImage: GRAD[0], WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", textShadow: "none", filter: "drop-shadow(0 6px 0 rgba(20,33,61,.5))"});
    const bar = w.hl && b.bar && !script && !blue ? ci(d, [0, 5], [0, 1], Easing.out(Easing.cubic)) : 0;
    return <span key={i} style={{...st, ...(b.look === "stack" ? {display: "block"} : {})}}>
      {bar > 0 ? <span style={{position: "absolute", left: -14, right: -14, top: "12%", bottom: "6%", background: b.bar, transform: `skewX(-8deg) scaleX(${bar})`, transformOrigin: "0 50%", zIndex: -1, borderRadius: 6}} /> : null}
      {blue ? <span style={{position: "absolute", left: -16, right: -16, top: "4%", bottom: "0%", background: P.blue, borderRadius: 18, zIndex: -1, transform: `scale(${pop})`}} /> : null}
      {w.t}
      {w.hl ? <span style={{position: "absolute", inset: 0, color: "transparent", backgroundImage: "linear-gradient(105deg, transparent 35%, rgba(255,255,255,.85) 50%, transparent 65%)", backgroundSize: "250% 100%",
        backgroundPosition: `${ci(d, [4, 16], [120, -40])}% 0`, WebkitBackgroundClip: "text", backgroundClip: "text", textShadow: "none", WebkitTextStroke: "0"}}>{w.t}</span> : null}
    </span>;
  };
  return <div style={{position: "absolute", left: 50, right: 50, top: `${y}%`, transform: "translateY(-50%)", textAlign: "center", opacity: out, isolation: "isolate"}}>{b.words.map(word)}</div>;
};

// ---------------- transitions overlays (halftone / pixel / flash), glint, sweep ----------------
const Wipes: React.FC<{ku: any}> = ({ku}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const P = ku.pal;
  const tr = ku.trans.find((x: any) => Math.abs(f - t2f(x.t, fps)) <= 7 && (x.type === "halftone" || x.type === "pixel" || x.type === "spring-match"));
  if (!tr) return null; const d = f - t2f(tr.t, fps); const c = 1 - Math.abs(d) / 7;
  if (tr.type === "spring-match") return d >= 0 && d < 3 ? <AbsoluteFill style={{background: "#fff", opacity: 0.55 * (1 - d / 3)}} /> : null;
  if (tr.type === "halftone") { const cell = 72, cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1; const col = tr.dir > 0 ? P.orange : P.lilac;
    return <AbsoluteFill>{Array.from({length: cols * rows}).map((_, i) => { const x = i % cols, y = Math.floor(i / cols); const pos = (tr.dir > 0 ? x / cols : 1 - x / cols) * 0.5 + (y / rows) * 0.5;
      const r = cell * 0.78 * Math.max(0, Math.min(1, c * 2.1 - pos * 1.1)); return r > 0.5 ? <div key={i} style={{position: "absolute", left: x * cell - r + cell / 2, top: y * cell - r + cell / 2, width: 2 * r, height: 2 * r, borderRadius: r, background: col}} /> : null; })}</AbsoluteFill>; }
  const cell = 120, cols = 9, rows = 16; const pal = [P.crimson, P.orange, P.lilac, P.navy];
  return <AbsoluteFill>{Array.from({length: cols * rows}).map((_, i) => rnd(i + tr.t) < c * 1.25 ? <div key={i} style={{position: "absolute", left: (i % cols) * cell, top: Math.floor(i / cols) * cell, width: cell + 1, height: cell + 1,
    background: pal[Math.floor(rnd(i * 2.7 + tr.t) * 4)]}} /> : null)}</AbsoluteFill>;
};

const Glint: React.FC<{ku: any}> = ({ku}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const g0 = ku.hook.glint_t; const k = ci(t, [g0, g0 + 0.34], [0, 1], Easing.inOut(Easing.poly(5)));   // speed-ramped sweep
  if (t < g0 || t > g0 + 0.6) return null; const sp = Math.sin(Math.PI * ci(t, [g0 + 0.1, g0 + 0.55], [0, 1]));
  return <AbsoluteFill style={{mixBlendMode: "screen" as any}}>
    <div style={{position: "absolute", left: -600 + k * 2200, top: -300, width: 260, height: 2600, transform: "rotate(24deg)", background: "linear-gradient(90deg, transparent, rgba(255,246,233,.85), transparent)", filter: "blur(6px)"}} />
    <div style={{position: "absolute", left: 700, top: 1180, fontSize: 200, color: "#FFF6E9", transform: `scale(${sp}) rotate(${t * 220}deg)`, textShadow: `0 0 40px ${ku.pal.orange}`}}>✦</div></AbsoluteFill>;
};

const Sweeps: React.FC<{ku: any}> = ({ku}) => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const m = ku.micro.find((x: any) => x.kind === "sweep" && t >= x.t && t < x.t + 0.7); if (!m) return null; const k = (t - m.t) / 0.7;
  return <AbsoluteFill style={{mixBlendMode: "soft-light" as any}}><div style={{position: "absolute", left: -500 + k * 2100, top: -200, width: 360, height: 2400, transform: "rotate(18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,.7), transparent)"}} /></AbsoluteFill>; };

// ---------------- end card ----------------
const EndCard: React.FC<{ku: any}> = ({ku}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const P = ku.pal; const e = ku.end; const d = f - t2f(e.os, fps); const t = d / fps;
  const wm = spring({frame: d, fps, config: {damping: 11, stiffness: 200}}); const click = 0.75; const pc = t >= click ? spring({frame: d - t2f(click, fps), fps, config: {damping: 7, stiffness: 320}}) : 0;
  const pill = (txt: string, i: number) => { const di = d - t2f(0.35 + 0.18 * i, fps); const inn = spring({frame: di, fps, config: {damping: 9, stiffness: 240}}); const main = i === 0;
    const sq = main && t >= click ? (t < click + 0.08 ? 0.9 : ci(pc, [0, 1], [0.9, 1])) : 1;
    return <div key={i} style={{padding: main ? "30px 58px" : "20px 44px", borderRadius: 80, background: main ? `linear-gradient(90deg, ${P.orange}, #FF8A4C)` : i === 1 ? P.lilac : "rgba(255,246,233,.12)",
      border: main ? "4px solid #fff" : `3px solid ${P.lilac}`, color: main || i === 1 ? P.navy : "#fff", fontFamily: SANS, fontWeight: 900, fontSize: main ? 58 : 40, letterSpacing: 1,
      transform: `scale(${ci(inn, [0, 1], [0.3, 1]) * sq})`, opacity: ci(di, [0, 2], [0, 1]), boxShadow: main ? `0 0 0 ${ci(pc, [0, 1], [0, 26])}px ${P.orange}22, 0 18px 40px rgba(255,107,43,.45)` : "0 12px 30px rgba(0,0,0,.3)"}}>{txt}</div>; };
  const cx = ci(t, [0.2, click], [900, 640], Easing.inOut(Easing.cubic)), cy = ci(t, [0.2, click], [1500, 1080], Easing.inOut(Easing.cubic));
  return <AbsoluteFill style={{opacity: ci(d, [0, 4], [0, 1])}}>
    <NavyCanvas pal={P} />
    <div style={{position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 300, letterSpacing: -12, lineHeight: 1,
      backgroundImage: GRAD[1], WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", transform: `scale(${ci(wm, [0, 1], [1.6, 1])})`, filter: "drop-shadow(0 16px 0 rgba(0,0,0,.35))"}}>{e.wordmark}</div>
    <div style={{position: "absolute", left: 80, right: 80, top: 800, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 46, color: P.yellow, opacity: ci(d, [8, 16], [0, 1])}}>{e.sub}</div>
    <div style={{position: "absolute", left: 0, right: 0, top: 960, display: "flex", flexDirection: "column", alignItems: "center", gap: 28}}>{e.cta.map(pill)}</div>
    <svg width={70} height={92} style={{position: "absolute", left: cx, top: cy, transform: `scale(${t >= click && t < click + 0.12 ? 0.8 : 1})`, filter: "drop-shadow(0 8px 10px rgba(0,0,0,.5))", opacity: ci(t, [0.1, 0.3], [0, 1])}}>
      <path d="M4 2 L4 70 L22 54 L36 84 L48 79 L34 50 L60 50 Z" fill="#fff" stroke={P.navy} strokeWidth={4} strokeLinejoin="round" /></svg>
  </AbsoluteFill>;
};

// ---------------- composition ----------------
export const KlayoUltra: React.FC<{plan: any; showSafeZone?: boolean}> = ({plan, showSafeZone}) => {
  useKuFonts(); const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const ku = plan.ku;
  const cam = camera(ku, t, fps); const sg = segAt(ku, t); const si = ku.segs.indexOf(sg);
  const bi = Math.max(0, ku.beats.findIndex((b: any) => t >= b.os && t < b.oe)); const b = ku.beats.find((x: any) => t >= x.os && t < x.oe);
  const band = ku.bands.find((x: any) => t >= x.os && t < x.oe);
  const y = sg.mode === "hud" || sg.mode === "poll" ? 23 : sg.mode === "windows" ? 75 : sg.mode === "scrapbook" ? 72 : band ? band.y : plan.kit.captions.center_y_pct ?? 66;
  const inEnd = t >= ku.end.os;
  return <AbsoluteFill style={{background: ku.pal.navy, overflow: "hidden"}}>
    <svg width={0} height={0} style={{position: "absolute"}}><filter id="ku-whip"><feGaussianBlur stdDeviation={`${cam.blurX.toFixed(1)} 0`} /></filter></svg>
    {!inEnd ? <>
      {sg.mode === "depth" || sg.mode === "faceless-hook" ? (ku.faceless ? <Scrapbook ku={ku} sg={sg} cam={cam} bi={bi} /> : <Depth ku={ku} sg={sg} cam={cam} idx={si} />) : null}
      {sg.mode === "hud" ? <Hud ku={ku} sg={sg} cam={cam} /> : null}
      {sg.mode === "windows" ? <Windows ku={ku} sg={sg} cam={cam} /> : null}
      {sg.mode === "scrapbook" ? <Scrapbook ku={ku} sg={sg} cam={cam} bi={bi} /> : null}
      {sg.mode === "poll" && ku.poll ? <Poll ku={ku} sg={sg} cam={cam} /> : null}
      <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(255,107,43,.10) 85%, rgba(20,33,61,.35))", pointerEvents: "none"}} />
      {b ? <Beat key={ku.beats.indexOf(b)} ku={ku} b={b} y={y} /> : null}
      <Glint ku={ku} /><Sweeps ku={ku} /><Wipes ku={ku} />
    </> : <EndCard ku={ku} />}
    {showSafeZone ? <AbsoluteFill><div style={{position: "absolute", left: 0, right: 0, top: 0, height: plan.kit.safe_zone.top_px, background: "rgba(255,0,0,.25)"}} />
      <div style={{position: "absolute", left: 0, right: 0, bottom: 0, height: plan.kit.safe_zone.bottom_px, background: "rgba(255,0,0,.25)"}} /></AbsoluteFill> : null}
  </AbsoluteFill>;
};
