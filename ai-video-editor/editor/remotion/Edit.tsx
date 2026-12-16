import React, {useEffect, useState} from "react";
import {UltraEdit} from "./Ultra";
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {KlayoUltra} from "./KlayoUltra";   // Brand 2 (klayo) motion engine: used when plan.ku exists (Brand Kit/styles/klayo-ultra.json)

// Edit composition (style-neutral; style = plan.kit). All numbers come from plan.kit (= Brand Kit/brand-kit.json). 1080x1920, 30 fps.
const FONT = "'Archivo Black','Inter',sans-serif";

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("Archivo Black", `url(${staticFile("fonts/archivo-black-latin-400-normal.woff2")})`).load(),
      new FontFace("Inter", `url(${staticFile("fonts/inter-latin-600-normal.woff2")})`, {weight: "600"}).load(),
      new FontFace("Noto Sans Devanagari", `url(${staticFile("fonts/noto-sans-devanagari-devanagari-700-normal.woff2")})`, {weight: "700"}).load(),
      new FontFace("Anton", `url(${staticFile("fonts/anton-latin-400-normal.woff2")})`).load(),
      new FontFace("Playfair Display", `url(${staticFile("fonts/playfair-display-latin-700-italic.woff2")})`, {style: "italic", weight: "700"}).load(),
      new FontFace("Playfair Display", `url(${staticFile("fonts/playfair-display-latin-900-italic.woff2")})`, {style: "italic", weight: "900"}).load(),
      new FontFace("Montserrat", `url(${staticFile("fonts/montserrat-latin-900-normal.woff2")})`, {weight: "900"}).load(),
      new FontFace("Montserrat", `url(${staticFile("fonts/montserrat-latin-800-normal.woff2")})`, {weight: "800"}).load(),
      new FontFace("Cinzel", `url(${staticFile("fonts/cinzel-latin-700-normal.woff2")})`, {weight: "700"}).load(),
      new FontFace("JetBrains Mono", `url(${staticFile("fonts/jetbrains-mono-latin-700-normal.woff2")})`, {weight: "700"}).load(),
    ]).then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const glass = (k: any): React.CSSProperties => ({
  background: k.fill, backdropFilter: `blur(${k.backdrop_blur_px}px) saturate(1.4)`, WebkitBackdropFilter: `blur(${k.backdrop_blur_px}px) saturate(1.4)`,
  border: k.border, borderRadius: k.radius_px, boxShadow: `${k.shadow}, ${k.inner_highlight}`, overflow: "hidden",
});

const t2f = (t: number, fps: number) => Math.round(t * fps);

// ---- A-roll with framing alternation, slow push and punch-in zooms ----
const useBaseScale = (plan: any) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const zc = plan.kit.zoom;
  const sc = plan.scenes.find((s: any) => t >= s.os && t < s.oe) || plan.scenes[plan.scenes.length - 1];
  const push = 1 + (zc.slow_push[1] - 1) * interpolate(t, [sc.os, sc.oe], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  let punch = 1;
  for (const z of plan.zooms) {
    const a = t2f(z.os, fps), b = t2f(z.oe, fps);
    const up = interpolate(f, [a, a + zc.ramp_frames], [1, z.scale], {easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp"});
    const down = interpolate(f, [b, b + 6], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
    if (f >= a && f <= b + 6) punch = Math.max(punch, 1 + (up - 1) * (f > b ? down : 1));
  }
  if (plan.layout === "letterbox") return 1;      // bars and title stay still
  return sc.framing * push * punch;
};

const GRADES: any = {cinematic: "contrast(1.1) saturate(1.12) sepia(0.1) hue-rotate(-4deg) brightness(0.97)", warm: "saturate(1.15) sepia(0.14) brightness(1.03)", cool: "contrast(1.06) saturate(1.05) hue-rotate(8deg)"};
const gradeFilter = (plan: any) => (plan.grade && GRADES[plan.grade]) || undefined;

const Base: React.FC<{plan: any}> = ({plan}) => {
  const scale = useBaseScale(plan);
  const bd = plan.kit.captions.backdrop;
  if (bd && bd.mode === "cutout") {            // cutout-collage: no original background, the speaker is drawn on top by <Person>
    return <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 38%, ${bd.color}, #2A0409 85%)`}}>
      <AbsoluteFill style={{opacity: 0.12, backgroundImage: "repeating-linear-gradient(45deg,#fff 0 2px,transparent 2px 14px)"}} /></AbsoluteFill>;
  }
  if (bd) {                                   // collage-red: speaker in a rounded frame on a coloured backdrop
    const fw = plan.kit.canvas.w * bd.frame, fh = plan.kit.canvas.h * bd.frame;
    return (
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${bd.color}, #2A0409)`}}>
        <div style={{position: "absolute", left: (plan.kit.canvas.w - fw) / 2, top: plan.kit.canvas.h * bd.y_pct / 100 - fh / 2, width: fw, height: fh, borderRadius: bd.radius, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.55)"}}>
          <div style={{width: "100%", height: "100%", transform: `scale(${scale})`, transformOrigin: "50% 38%"}}>
            <OffthreadVideo src={staticFile("cut_aroll.mp4")} muted style={{width: "100%", height: "100%", objectFit: "cover"}} /></div>
        </div>
      </AbsoluteFill>);
  }
  return (
    <AbsoluteFill style={{background: "#1A1423"}}>
      <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: "50% 38%", filter: gradeFilter(plan)}}>
        <OffthreadVideo src={staticFile("cut_aroll.mp4")} muted style={{width: "100%", height: "100%", objectFit: "cover"}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const DEV = ",'Noto Sans Devanagari'";
const fam = (f: string) => f === "Anton" ? "'Anton','Archivo Black'" + DEV + ",sans-serif" : f === "Playfair Display" ? "'Playfair Display',Georgia" + DEV + ",serif"
  : f === "Inter" ? "'Inter',system-ui" + DEV + ",sans-serif" : "'Archivo Black','Inter'" + DEV + ",sans-serif";
const capFont = (c: any) => fam(c.font);

// ---- layered styles (keyword-card / serif-sticker / neon-stat / collage-red): small subtitle line + one big key word ----
const Layered: React.FC<{plan: any; part?: "keys" | "line" | "all"}> = ({plan, part = "all"}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const c = plan.kit.captions; const W = plan.kit.canvas.w, H = plan.kit.canvas.h;
  const ph = plan.phrases.find((x: any) => t >= x.os && t < x.oe);
  const k = plan.keys.find((x: any) => t >= x.os && t < x.oe);
  const kf = k ? f - t2f(k.os, fps) : 0;
  const kin = k ? spring({frame: kf, fps, config: {damping: 12, stiffness: 260, mass: 0.6}, durationInFrames: 10}) : 0;
  const kout = k ? interpolate(t, [k.oe - 0.12, k.oe], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) : 0;
  const ko = Math.min(1, kin * 1.5) * kout; const ks = interpolate(kin, [0, 1], [c.kind === "card" ? 1.25 : 0.8, 1]);
  const neon = c.kind === "neon" ? `0 4px 14px rgba(0,0,0,.95), 0 0 2px rgba(0,0,0,.9), 0 0 22px ${c.key_color}, 0 0 54px ${c.key_color}` : "0 6px 22px rgba(0,0,0,.35)";
  const keyY = c.kind === "card" ? 50 : c.key_y_pct;
  const maxW = W * 0.88; const est = k ? k.text.length * c.key_size_px * (c.key_font === "Anton" ? 0.5 : 0.62) : 0; const fit = est > maxW ? maxW / est : 1;
  const side = k ? (plan.keys.indexOf(k) % 2 ? 1 : 0) : 0;
  if (k && part !== "line" && c.kind === "collage") {          // key word on a yellow sticky note, left / right in turn
    const sw = W * 0.44;
    return (<AbsoluteFill>
      <div style={{position: "absolute", left: side ? W * 0.52 : W * 0.04, top: H * 0.2, width: sw, height: sw, opacity: ko, background: "#FFD94A", boxShadow: "0 24px 50px rgba(0,0,0,.5)",
        transform: `rotate(${side ? 5 : -6}deg) scale(${ks})`, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, boxSizing: "border-box"}}>
        <div style={{fontFamily: fam(c.key_font), fontSize: Math.min(c.key_size_px, sw / Math.max(3, k.text.length) * 1.5), color: "#B3121E", textAlign: "center", lineHeight: 1}}>{k.text}</div></div>
      {ph && part !== "keys" ? <Phrases plan={plan} plain /> : null}</AbsoluteFill>);
  }
  return (
    <AbsoluteFill>
      {k && part !== "line" && c.kind === "card" ? <AbsoluteFill style={{background: c.key_bg, opacity: ko}} /> : null}
      {k && part !== "line" ? <div style={{position: "absolute", left: 0, right: 0, top: `${keyY}%`, display: "flex", justifyContent: "center", opacity: ko,
        transform: `translateY(-50%) scale(${ks * fit})`}}>
        <div style={{fontFamily: fam(c.key_font), fontStyle: c.kind === "serif" ? "italic" : "normal", fontWeight: c.kind === "serif" ? 700 : 400, fontSize: c.key_size_px, lineHeight: 1,
          color: c.kind === "card" ? c.key_ink : c.key_color, textShadow: c.kind === "card" ? "none" : neon, whiteSpace: "nowrap", letterSpacing: c.kind === "card" ? -2 : 0}}>{k.text}</div></div> : null}
      {ph && part !== "keys" ? <Phrases plan={plan} plain /> : null}
    </AbsoluteFill>
  );
};

// ---- lower-third line, the spoken word in a filled box (style subtitle-box, from ref-04 / ref-05) ----
const Phrases: React.FC<{plan: any; plain?: boolean}> = ({plan, plain}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const c = plan.kit.captions; const W = plan.kit.canvas.w;
  const ph = plan.phrases.find((x: any) => t >= x.os && t < x.oe);
  if (!ph) return null;
  const lf = f - t2f(ph.os, fps);
  const inn = spring({frame: lf, fps, config: {damping: 14, stiffness: 220}, durationInFrames: 8});
  const cur = ph.words.filter((w: any) => t >= w.os - 0.02).length - 1;
  const est = ph.words.reduce((a: number, w: any) => a + w.t.length + 1, 0) * c.size_px * 0.56;
  const fit = Math.min(1, (W * c.max_width_pct / 100) / est);
  const wf = cur >= 0 ? f - t2f(ph.words[cur].os, fps) : 0;
  const pop = spring({frame: wf, fps, config: {damping: 12, stiffness: 300, mass: 0.5}, durationInFrames: 6});
  return (
    <AbsoluteFill>
      <div style={{position: "absolute", left: 0, right: 0, top: `${c.center_y_pct}%`, display: "flex", justifyContent: "center",
        transform: `translateY(calc(-50% + ${interpolate(inn, [0, 1], [24, 0])}px)) scale(${fit})`, opacity: inn}}>
        <div style={{display: "flex", gap: c.size_px * 0.12, fontFamily: capFont(c), fontWeight: 600, fontSize: c.size_px, lineHeight: 1.12, color: c.color,
          whiteSpace: "nowrap", background: plain ? "transparent" : (c.pill_bg || "transparent"), textShadow: plain ? c.shadow : undefined, padding: `${c.size_px * 0.2}px ${c.size_px * 0.28}px`, borderRadius: c.size_px * 0.42,
          backdropFilter: c.pill_bg ? "blur(10px)" : undefined}}>
          {ph.words.map((w: any, i: number) => (
            <span key={i} style={{padding: `${c.size_px * 0.05}px ${c.size_px * 0.16}px`, borderRadius: c.size_px * 0.2,
              background: !plain && i === cur ? c.box_color : "transparent", color: i === cur && c.active_color ? c.active_color : undefined, textShadow: !plain && i === cur ? "none" : c.shadow, fontWeight: plain && i === cur ? 800 : 600,
              opacity: i > cur ? (c.upcoming_opacity ?? 1) : 1, display: "inline-block",
              transform: i === cur ? `scale(${interpolate(pop, [0, 1], [c.active_pop ?? 1, 1])})` : "none"}}>{w.t}</span>))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---- one word at a time (word-pop / headline-slam / serif-accent) ----
const Captions: React.FC<{plan: any}> = ({plan}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const c = plan.kit.captions; const W = plan.kit.canvas.w;
  if (c.mode === "phrase") return <Phrases plan={plan} />;
  if (c.mode === "layered") return <Layered plan={plan} />;
  const cap = plan.captions.find((x: any) => t >= x.os && t < x.oe);
  if (!cap) return null;
  const lf = f - t2f(cap.os, fps);
  const pop = spring({frame: lf, fps, config: {damping: 11, stiffness: 260, mass: 0.6}, durationInFrames: c.pop_frames + 6});
  const base = interpolate(pop, [0, 1], [c.pop_scale[0], c.pop_scale[1]]);
  const s = cap.hl ? base * (1 + (c.highlight_pop_scale - 1) * Math.min(1, pop)) : base;
  const maxW = W * (c.max_width_pct / 100); const est = cap.text.length * c.size_px * (c.font === "Anton" ? 0.5 : c.font === "Playfair Display" ? 0.55 : 0.66);
  const fit = est > maxW ? maxW / est : 1;
  return (
    <AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center"}}>
      <div style={{position: "absolute", top: `${c.center_y_pct}%`, transform: `translateY(-50%) scale(${s * fit})`, fontFamily: capFont(c), fontStyle: c.font === "Playfair Display" ? "italic" : "normal", fontSize: c.size_px, lineHeight: 1,
        color: cap.hl ? c.highlight_color : c.color, WebkitTextStroke: `${c.stroke_px}px ${c.stroke_color}`, paintOrder: "stroke fill", textShadow: c.shadow,
        whiteSpace: "nowrap", textAlign: "center", letterSpacing: 0}}>{cap.text}</div>
    </AbsoluteFill>
  );
};

// ---- lilac liquid-glass cards: product PNG, B-roll clip, Coming Soon ----
const Card: React.FC<{o: any; plan: any}> = ({o, plan}) => {
  const f = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig(); const g = plan.kit.glass_card; const W = plan.kit.canvas.w, H = plan.kit.canvas.h;
  const inn = spring({frame: f, fps, config: {damping: 14, stiffness: 170}, durationInFrames: g.in_frames + 6});
  const out = interpolate(f, [durationInFrames - g.out_frames, durationInFrames], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const op = Math.min(1, inn * 1.4) * out; const sc = interpolate(inn, [0, 1], [0.9, 1]);
  const bob = Math.sin((f / fps) * (2 * Math.PI / 2.4)) * 14; const rot = Math.sin((f / fps) * (2 * Math.PI / 3.2)) * 3;
  const isScreen = o.kind === "screen"; const isVid = /\.(mp4|mov|m4v|webm|mkv)$/i.test(o.file);
  if ((o.kind === "broll" && plan.broll_mode === "full") || isScreen) {      // full-frame B-roll (ref-11) / screen recording in a gradient-border frame (ref-08)
    const src2 = staticFile(`assets/${o.file}`); const a2 = interpolate(inn, [0, 1], [0, 1]) * out;
    const media = isVid ? <OffthreadVideo src={src2} muted style={{width: "100%", height: "100%", objectFit: "cover"}} /> : <Img src={src2} style={{width: "100%", height: "100%", objectFit: "cover"}} />;
    if (!isScreen) return <AbsoluteFill style={{opacity: a2, transform: `scale(${interpolate(inn, [0, 1], [1.06, 1])})`}}>{media}</AbsoluteFill>;
    const fw = W * 0.72, fh = fw * 1.9 > H * 0.82 ? H * 0.82 : fw * 1.9, fw2 = fh / 1.9;
    return (<AbsoluteFill style={{opacity: a2, background: "linear-gradient(160deg,#2B1B3D,#0B0910)"}}>
      <div style={{position: "absolute", left: (W - fw2) / 2, top: (H - fh) / 2, width: fw2, height: fh, borderRadius: 54, padding: 10, boxSizing: "border-box",
        background: "linear-gradient(135deg,#9B5DE5,#F15BB5,#FF9A3C)", boxShadow: "0 30px 90px rgba(0,0,0,.6)", transform: `scale(${interpolate(inn, [0, 1], [0.92, 1])})`}}>
        <div style={{width: "100%", height: "100%", borderRadius: 44, overflow: "hidden"}}>{media}</div></div></AbsoluteFill>);
  }
  const isB = o.kind === "broll";   const cardW = isB ? W * g.broll_card_w_pct / 100 : W * (o.kind === "coming_soon" ? 72 : g.product_w_pct) / 100;
  const cardH = isB ? H * 0.41 : cardW * 1.22;
  const cs = o.kind === "coming_soon";
  const centerY = isB ? H * 0.375 : cs ? H * 0.46 : H * g.product_cy_pct / 100;
  const centerX = isB || cs ? W / 2 : W * g.product_cx_pct / 100;
  const src = staticFile(`assets/${o.file}`);
  if (plan.kit.captions.kind === "collage" && (o.kind === "product" || o.kind === "broll" || o.kind === "screen")) {   // tilted white polaroid
    const pw = W * 0.36; const left = (parseInt(o.id.replace(/\D/g, "") || "1") % 2) ? W * 0.58 : W * 0.04; const wob = Math.sin((f / fps) * 2.4) * 1.5;
    const m = /\.(mp4|mov|m4v|webm|mkv)$/i.test(o.file) ? <OffthreadVideo src={src} muted style={{width: "100%", height: "100%", objectFit: "cover"}} /> : <Img src={src} style={{width: "100%", height: "100%", objectFit: "cover"}} />;
    return (<AbsoluteFill style={{opacity: op}}><div style={{position: "absolute", left, top: H * 0.58, width: pw, height: pw * 1.25, background: "#fff", padding: "14px 14px 54px", boxSizing: "border-box",
      boxShadow: "0 24px 50px rgba(0,0,0,.55)", transform: `scale(${sc}) rotate(${(left < W / 2 ? -7 : 6) + wob}deg)`}}>{m}</div></AbsoluteFill>);
  }
  if (plan.kit.captions.sticker && o.kind === "product") {   // serif-sticker: the asset as a small sticker beside the key phrase, no glass card
    const sw = W * 0.2; const wob = Math.sin((f / fps) * 5) * 4;
    return (<AbsoluteFill style={{opacity: op}}><Img src={src} style={{position: "absolute", right: W * 0.07, top: H * 0.15, width: sw, height: sw, objectFit: "contain",
      transform: `scale(${sc}) rotate(${-8 + wob}deg)`, filter: "drop-shadow(0 10px 18px rgba(0,0,0,.4))"}} /></AbsoluteFill>);
  }
  return (
    <AbsoluteFill style={{opacity: op}}>
      <div style={{position: "absolute", left: centerX - cardW / 2, top: centerY - cardH / 2 + (isB ? 0 : bob), width: cardW, height: cardH, transform: `scale(${sc}) rotate(${isB ? 0 : rot}deg)`, ...glass(g)}}>
        {isB ? <OffthreadVideo src={src} muted style={{width: "100%", height: "100%", objectFit: "cover"}} />
             : <Img src={src} style={{width: "100%", height: "100%", objectFit: "contain", padding: 34, boxSizing: "border-box"}} />}
      </div>
    </AbsoluteFill>
  );
};

// ---- end CTA (exact brand text) ----
const Cta: React.FC<{plan: any}> = ({plan}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const k = plan.kit.cta; const g = plan.kit.glass_card; const W = plan.kit.canvas.w; 
  const pop = spring({frame: f, fps, config: {damping: 15, stiffness: 190}});
  const hw = k.highlight; const parts = hw ? k.text.split(new RegExp("(" + hw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")")) : [k.text];
  return (
    <AbsoluteFill>
      <div style={{position: "absolute", left: W * 0.07, width: W * 0.86, top: `${k.y_pct}%`, transform: `translateY(calc(-50% + ${(1 - pop) * 40}px))`, opacity: Math.min(1, pop * 1.5),
        padding: "34px 40px", textAlign: "center", fontFamily: FONT, fontSize: k.size_px, lineHeight: 1.18, color: "#fff", textWrap: "balance" as any, boxSizing: "border-box", ...glass({...g, fill: k.fill})}}>
        {parts.map((p: string, i: number) => hw && p === hw ? <span key={i} style={{color: k.highlight_color}}>{hw}</span> : <span key={i}>{p}</span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---- speaker on top of everything "behind" (work/person.webm = speaker + alpha mask, same zoom as the base) ----
const Person: React.FC<{plan: any}> = ({plan}) => {
  const scale = useBaseScale(plan);
  return <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: "50% 38%", filter: gradeFilter(plan)}}>
    <OffthreadVideo src={staticFile("person.webm")} muted transparent style={{width: "100%", height: "100%", objectFit: "cover"}} /></AbsoluteFill>;
};

// ---- motion-graphic extras (ref-05): step badge, pointer tag, strike + reveal, sunburst poster, phone mock-up ----
const Extra: React.FC<{e: any; plan: any}> = ({e, plan}) => {
  const f = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig(); const W = plan.kit.canvas.w, H = plan.kit.canvas.h; const z = plan.kit.safe_zone;
  const inn = spring({frame: f, fps, config: {damping: 13, stiffness: 200}, durationInFrames: 12});
  const out = interpolate(f, [durationInFrames - 7, durationInFrames], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}); const op = Math.min(1, inn * 1.5) * out;
  if (e.type === "step") return (<AbsoluteFill style={{opacity: op}}><div style={{position: "absolute", left: 60, top: z.top_px + 10, display: "flex", alignItems: "center", gap: 18, transform: `translateX(${interpolate(inn, [0, 1], [-60, 0])}px)`}}>
    <div style={{width: 74, height: 74, borderRadius: 37, background: "#D9432B", color: "#fff", fontFamily: fam("Inter"), fontWeight: 800, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px rgba(0,0,0,.4)"}}>{e.n}</div>
    <div style={{fontFamily: fam("Inter"), fontWeight: 700, fontSize: 40, color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,.7)"}}>{e.label}</div></div></AbsoluteFill>);
  if (e.type === "pointer") return (<AbsoluteFill style={{opacity: op}}><div style={{position: "absolute", left: `${e.x ?? 20}%`, top: `${e.y ?? 60}%`, transform: `scale(${interpolate(inn, [0, 1], [0.6, 1])})`, transformOrigin: "0 100%"}}>
    <div style={{background: "#F5B731", color: "#2A1A16", fontFamily: fam("Inter"), fontWeight: 800, fontSize: e.size ?? 34, padding: "12px 28px", borderRadius: 22, boxShadow: "0 8px 20px rgba(0,0,0,.45)", whiteSpace: "nowrap"}}>{e.text}</div>
    <div style={{width: 4, height: 54, background: "#F5B731", marginLeft: 30}} /><div style={{width: 22, height: 22, borderRadius: 11, background: "#F5B731", marginLeft: 21, marginTop: -4, boxShadow: "0 0 0 6px rgba(245,183,49,.35)"}} /></div></AbsoluteFill>);
  if (e.type === "strike") {
    const sp = interpolate(f, [8, 22], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}); const rv = spring({frame: f - 24, fps, config: {damping: 10, stiffness: 240}, durationInFrames: 12});
    return (<AbsoluteFill style={{opacity: out, background: "#1C1210"}}><div style={{position: "absolute", left: 0, right: 0, top: "30%", textAlign: "center", fontFamily: fam("Anton"), fontSize: 190, color: "#fff", lineHeight: 1, transform: `scale(${interpolate(inn, [0, 1], [0.8, 1])})`}}>{e.text}
      <div style={{position: "absolute", left: "8%", top: "46%", height: 26, width: `${84 * sp}%`, background: "#D9432B", transform: "rotate(-9deg)", transformOrigin: "0 50%", borderRadius: 6}} /></div>
      {e.after ? <div style={{position: "absolute", left: 0, right: 0, top: "56%", textAlign: "center", fontFamily: fam("Anton"), fontSize: 260, color: "#D9432B", lineHeight: 1, opacity: Math.min(1, rv * 1.5), transform: `scale(${interpolate(rv, [0, 1], [1.5, 1])})`}}>{e.after}</div> : null}</AbsoluteFill>);
  }
  if (e.type === "sunburst") return (<AbsoluteFill style={{opacity: op, background: "radial-gradient(circle at 50% 45%, #7C3AED, #2E1065 70%)"}}>
    <AbsoluteFill style={{opacity: 0.35, background: `repeating-conic-gradient(from ${f * 0.6}deg at 50% 45%, #fff 0deg 5deg, transparent 5deg 15deg)`}} />
    <div style={{position: "absolute", left: 0, right: 0, top: "38%", textAlign: "center", fontFamily: fam("Anton"), fontSize: 190, color: "#fff", lineHeight: 1.05, transform: `scale(${interpolate(inn, [0, 1], [0.7, 1])})`}}>{e.text}
      {e.sub ? <div style={{fontFamily: fam("Inter"), fontWeight: 800, fontSize: 64, color: "#F5B731", letterSpacing: 18, marginTop: 20}}>{e.sub}</div> : null}</div></AbsoluteFill>);
  if (e.type === "phone") {
    const pw = W * 0.62, ph = pw * 2.05; const lines: any[] = e.lines || []; const per = Math.max(10, Math.floor((durationInFrames - 20) / Math.max(1, lines.length)));
    return (<AbsoluteFill style={{opacity: op, background: "linear-gradient(160deg,#241714,#0E0807)"}}><div style={{position: "absolute", left: (W - pw) / 2, top: (H - ph) / 2, width: pw, height: ph, borderRadius: 78, background: "#0B0B0F", border: "10px solid #2B2B33", boxSizing: "border-box", padding: "70px 26px 30px", display: "flex", flexDirection: "column", gap: 18, justifyContent: "flex-start", transform: `translateY(${interpolate(inn, [0, 1], [80, 0])}px)`}}>
      <div style={{fontFamily: fam("Inter"), fontWeight: 800, fontSize: 34, color: "#fff", textAlign: "center", marginBottom: 10}}>{e.title || ""}</div>
      {lines.map((l: any, i: number) => { const a = interpolate(f, [10 + i * per, 18 + i * per], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
        return <div key={i} style={{alignSelf: l.side === "me" ? "flex-end" : "flex-start", maxWidth: "82%", opacity: a, transform: `translateY(${(1 - a) * 20}px)`, background: l.side === "me" ? "#1F9D55" : "#26262E", color: "#fff", fontFamily: fam("Inter"), fontWeight: 600, fontSize: 31, lineHeight: 1.25, padding: "16px 22px", borderRadius: 26}}>{l.text}</div>; })}</div></AbsoluteFill>);
  }
  // ---- brand badge: metallic gold border, royal navy / black fill, gold text (owner, Project 2) ----
  if (e.type === "badge") { const y = e.y ?? 58; const sl = interpolate(inn, [0, 1], [-80, 0]);
    return (<AbsoluteFill style={{opacity: op}}><div style={{position: "absolute", left: 0, right: 0, top: `${y}%`, display: "flex", justifyContent: "center", transform: `translateX(${sl}px)`}}>
      <div style={{padding: 4, borderRadius: 30, background: "linear-gradient(135deg,#7A5A12,#F7DE8A 30%,#B8872B 55%,#FFF1B5 75%,#9C7420)", boxShadow: "0 14px 34px rgba(0,0,0,.55)", maxWidth: W * 0.88}}>
        <div style={{display: "flex", alignItems: "center", gap: 18, padding: "16px 28px", borderRadius: 26, background: "linear-gradient(160deg,#0E1A3A,#04070F)"}}>
          {e.icon === "pin" ? <div style={{width: 34, height: 34, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: "linear-gradient(135deg,#F7DE8A,#B8872B)", flex: "none", position: "relative"}}><div style={{position: "absolute", left: 11, top: 11, width: 12, height: 12, borderRadius: 6, background: "#0E1A3A"}} /></div>
            : <div style={{width: 34, height: 34, borderRadius: 17, background: "linear-gradient(135deg,#F7DE8A,#B8872B)", flex: "none", display: "flex", alignItems: "center", justifyContent: "center", color: "#0E1A3A", fontSize: 24, fontWeight: 900, fontFamily: fam("Inter")}}>&#10003;</div>}
          <div style={{fontFamily: fam("Archivo Black"), fontSize: e.size ?? 40, lineHeight: 1.12, background: "linear-gradient(180deg,#FFF1B5,#F2C14E 55%,#C8962E)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", textAlign: "left"}}>{e.text}</div>
        </div></div></div></AbsoluteFill>); }
  // ---- iOS-style glass widgets (ref-12) ----
  const lb = plan.layout === "letterbox"; const bandTop = lb ? (H - W * plan.src_aspect) / 2 : H * 0.3; const bandH = lb ? W * plan.src_aspect : H * 0.4;
  const gx = e.x != null ? W * e.x / 100 : W * 0.56, gy = e.y != null ? H * e.y / 100 : bandTop + bandH * 0.12, gw = W * (e.w ?? 0.38);
  const glassBox = (child: any, extra: any = {}) => (<AbsoluteFill style={{opacity: op}}><div style={{position: "absolute", left: gx, top: gy, width: gw, padding: 26, boxSizing: "border-box", borderRadius: 34,
    background: "rgba(38,38,44,0.78)", backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)", border: "1px solid rgba(255,255,255,.12)", boxShadow: "0 20px 50px rgba(0,0,0,.45)",
    fontFamily: fam("Inter"), color: "#fff", transform: `translateY(${interpolate(inn, [0, 1], [30, 0])}px) scale(${interpolate(inn, [0, 1], [0.94, 1])})`, ...extra}}>{child}</div></AbsoluteFill>);
  const lead = e.lead ? <div style={{fontSize: 24, color: "rgba(255,255,255,.6)", marginBottom: 6}}>{e.lead}</div> : null;
  const step = (i: number) => interpolate(f, [8 + i * 10, 14 + i * 10], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  if (e.type === "toggle") return glassBox(<div>{lead}<div style={{fontSize: 40, fontWeight: 800, marginBottom: 14}}>{e.title}</div>
    {(e.rows || []).map((r: string, i: number) => { const on = step(i); return <div key={i} style={{display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, padding: "10px 0", borderTop: "1px solid rgba(255,255,255,.1)"}}>
      <span>{r}</span><span style={{width: 64, height: 36, borderRadius: 18, background: on > 0.5 ? "#34C759" : "rgba(255,255,255,.25)", position: "relative", flex: "none"}}>
      <span style={{position: "absolute", top: 3, left: 3 + 28 * on, width: 30, height: 30, borderRadius: 15, background: "#fff"}} /></span></div>; })}</div>);
  if (e.type === "notify") return glassBox(<div style={{display: "flex", flexDirection: "column", gap: 14}}>{(e.items || []).map((t: string, i: number) => { const a = step(i);
    return <div key={i} style={{display: "flex", gap: 16, alignItems: "center", opacity: a, transform: `translateY(${(1 - a) * 20}px)`, background: "rgba(255,255,255,.08)", borderRadius: 22, padding: 14}}>
      <div style={{width: 54, height: 54, borderRadius: 14, background: "#E5342B", flex: "none", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30}}>{e.icon || "!"}</div>
      <div style={{fontSize: 30, fontWeight: 700}}>{t}</div></div>; })}</div>, {background: "transparent", border: "none", boxShadow: "none", backdropFilter: "none", padding: 0});
  if (e.type === "segment") { const pk = e.pick ?? 1; const a = step(0);
    return glassBox(<div>{lead}<div style={{display: "flex", background: "rgba(255,255,255,.12)", borderRadius: 22, padding: 5}}>{(e.options || []).map((o: string, i: number) =>
      <div key={i} style={{flex: 1, textAlign: "center", fontSize: 28, fontWeight: 700, padding: "12px 0", borderRadius: 18, background: i === pk && a > 0.5 ? "#fff" : "transparent", color: i === pk && a > 0.5 ? "#111" : "#fff"}}>{o}</div>)}</div></div>); }
  if (e.type === "search") { const n = Math.floor(interpolate(f, [8, 8 + (e.text || "").length * 2], [0, (e.text || "").length], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}));
    return glassBox(<div>{lead}<div style={{display: "flex", gap: 12, alignItems: "center", background: "rgba(255,255,255,.12)", borderRadius: 20, padding: "14px 18px", fontSize: 28}}>
      <span style={{opacity: .7}}>&#9906;</span><span>{(e.text || "").slice(0, n)}<span style={{opacity: f % 16 < 8 ? 1 : 0}}>|</span></span></div></div>); }
  if (e.type === "yesno") { const a = step(1); const yes = (e.pick ?? "yes") === "yes";
    return glassBox(<div>{lead}<div style={{fontSize: 38, fontWeight: 800, marginBottom: 6}}>{e.text}</div>{e.accent ? <div style={{fontSize: 34, fontWeight: 800, color: "#FF5A4E", marginBottom: 14}}>{e.accent}</div> : null}
      <div style={{display: "flex", gap: 14}}>{["No", "Yes"].map((o, i) => { const sel = a > 0.5 && (i === 1) === yes;
        return <div key={o} style={{flex: 1, textAlign: "center", fontSize: 28, fontWeight: 700, padding: "12px 0", borderRadius: 20, background: sel ? "#fff" : "rgba(255,255,255,.14)", color: sel ? "#111" : "#fff", transform: `scale(${sel ? 1.04 : 1})`}}>{o}</div>; })}</div></div>); }
  if (e.type === "slider") { const v = interpolate(f, [8, 30], [0.1, e.value ?? 0.85], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic)});
    return glassBox(<div>{lead}<div style={{fontSize: 38, fontWeight: 800, marginBottom: 16}}>{e.text}</div><div style={{height: 14, borderRadius: 7, background: "rgba(255,255,255,.2)", position: "relative"}}>
      <div style={{width: `${v * 100}%`, height: "100%", borderRadius: 7, background: "#fff"}} /><div style={{position: "absolute", left: `calc(${v * 100}% - 20px)`, top: -13, width: 40, height: 40, borderRadius: 20, background: "#fff", boxShadow: "0 4px 12px rgba(0,0,0,.4)"}} /></div></div>); }
  if (e.type === "people") { const N = e.count ?? 28, red = e.red ?? 10; const a = interpolate(f, [6, 26], [0, N], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
    return (<AbsoluteFill style={{opacity: op, background: "radial-gradient(circle at 50% 45%, #2A2A30, #0B0B0E 75%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40, fontFamily: fam("Inter")}}>
      <div style={{display: "grid", gridTemplateColumns: "repeat(7, 70px)", gap: 26}}>{Array.from({length: N}).map((_, i) => <div key={i} style={{opacity: i < a ? 1 : 0.15, display: "flex", flexDirection: "column", alignItems: "center", gap: 4}}>
        <div style={{width: 26, height: 26, borderRadius: 13, background: i === red ? "#E5342B" : "#E8E8EC"}} /><div style={{width: 46, height: 26, borderRadius: "23px 23px 6px 6px", background: i === red ? "#E5342B" : "#E8E8EC"}} /></div>)}</div>
      <div style={{textAlign: "center", color: "#fff"}}>{e.lead ? <div style={{fontSize: 34, opacity: .7}}>{e.lead}</div> : null}<div style={{fontSize: 64, fontWeight: 800}}>{e.text}</div></div></AbsoluteFill>); }
  if (e.type === "button") return (<AbsoluteFill style={{opacity: op, background: "radial-gradient(circle at 50% 50%, #5A0D10, #0B0606 75%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, fontFamily: fam("Inter")}}>
    <div style={{fontSize: 70, fontWeight: 800, color: "#fff"}}>{e.lead}</div><div style={{display: "flex", alignItems: "center", gap: 22, background: "#E5342B", borderRadius: 60, padding: "18px 18px 18px 44px", fontSize: 40, fontWeight: 700, color: "#fff",
      transform: `scale(${interpolate(spring({frame: f - 10, fps, config: {damping: 10, stiffness: 220}}), [0, 1], [0.7, 1])})`, boxShadow: "0 0 60px rgba(229,52,43,.6)"}}>{e.text}<span style={{width: 70, height: 70, borderRadius: 35, background: "#fff", color: "#E5342B", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40}}>&#8594;</span></div></AbsoluteFill>);
  if (e.type === "bigword") return (<AbsoluteFill style={{opacity: op, background: `radial-gradient(circle at 50% 50%, ${e.glow || "#4A0C10"}, #0A0606 70%)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: fam("Inter"), color: "#fff"}}>
    {e.lead ? <div style={{fontSize: 36, opacity: .7, marginBottom: 10}}>{e.lead}</div> : null}<div style={{fontSize: 150, fontWeight: 800, letterSpacing: -4, transform: `scale(${interpolate(inn, [0, 1], [1.2, 1])})`, filter: `blur(${interpolate(inn, [0, 1], [12, 0])}px)`}}>{e.text}</div></AbsoluteFill>);
  return null;
};

// ---- pinned title above a letterboxed video (ref-12) ----
const Title: React.FC<{plan: any}> = ({plan}) => {
  const W = plan.kit.canvas.w, H = plan.kit.canvas.h; const top = plan.layout === "letterbox" ? (H - W * plan.src_aspect) / 2 : plan.kit.safe_zone.top_px;
  return <div style={{position: "absolute", left: 60, right: 60, top: top - 150, height: 130, display: "flex", alignItems: "flex-end", justifyContent: "center", textAlign: "center",
    fontFamily: fam("Inter"), fontWeight: 800, fontSize: 50, lineHeight: 1.15, color: "#fff", textWrap: "balance" as any}}>{plan.title}</div>;
};

// ---- cut transitions (style option): colour flash or a quick whip-blur at every jump cut ----
const Flash: React.FC<{plan: any}> = ({plan}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const c = plan.kit.captions;
  let op = 0, blur = 0;
  for (const ct of plan.cut_times) { const a = t2f(ct, fps) - 2; const d = f - a; if (d >= 0 && d < 7) { const v = 1 - Math.abs(d - 2) / 5; if (c.transition === "flash") op = Math.max(op, 0.75 * v); else blur = Math.max(blur, 14 * v); } }
  if (c.transition === "flash") return op > 0 ? <AbsoluteFill style={{background: c.flash_color || "#fff", opacity: op}} /> : null;
  return blur > 0 ? <AbsoluteFill style={{backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)`}} /> : null;
};

const Logo: React.FC<{plan: any}> = ({plan}) => {
  const z = plan.kit.safe_zone; const W = plan.kit.canvas.w; const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const sh = (plan.shots || []).find((s: any) => t >= s.os && t < s.oe);
  if (sh && sh.logo === "none") return null;                                // the speaker fills both top corners in this shot
  if (sh && sh.kind === "main" && plan.kit.captions.logo_main_px)          // talking head: smaller and higher, clear of the head / ear
    return <Img src={staticFile(`assets/${plan.logo}`)} style={{position: "absolute", ...(sh.logo === "left" ? {left: 44} : {right: 44}), top: plan.kit.captions.logo_main_top ?? 190, height: plan.kit.captions.logo_main_px, objectFit: "contain", opacity: 0.95}} />;
  return <Img src={staticFile(`assets/${plan.logo}`)} style={{position: "absolute", right: 60, top: z.top_px + 12, height: plan.kit.captions.logo_px || 120, maxWidth: 320, objectFit: "contain", opacity: 0.92}} />;
};

const Guide: React.FC<{plan: any}> = ({plan}) => {
  const z = plan.kit.safe_zone; const H = plan.kit.canvas.h;
  return <AbsoluteFill style={{pointerEvents: "none"}}>
    <div style={{position: "absolute", left: 0, right: 0, top: 0, height: z.top_px, background: "rgba(255,0,0,.25)"}} />
    <div style={{position: "absolute", left: 0, right: 0, bottom: 0, height: z.bottom_px, background: "rgba(255,0,0,.25)"}} /></AbsoluteFill>;
};

export const Edit: React.FC<{plan: any; showSafeZone?: boolean}> = ({plan, showSafeZone}) => {
  useFonts(); const {fps} = useVideoConfig();
  if (!plan) return null;
  if (plan.ku) return <KlayoUltra plan={plan} showSafeZone={showSafeZone} />;
  if (plan.ultra) return <UltraEdit plan={plan} />;          // Brand 1 (SRK): srk-ultra motion engine (Ultra.tsx)
  return (
    <AbsoluteFill style={{background: "#1A1423"}}>
      <Base plan={plan} />
      {plan.behind ? <Layered plan={plan} part="keys" /> : null}
      {plan.overlays.map((o: any) => (
        <Sequence key={o.id} from={t2f(o.os, fps)} durationInFrames={Math.max(1, t2f(o.oe, fps) - t2f(o.os, fps))}><Card o={o} plan={plan} /></Sequence>
      ))}
      {plan.behind ? <Person plan={plan} /> : null}
      {(plan.extras || []).map((e: any, i: number) => (
        <Sequence key={"x" + i} from={t2f(e.os, fps)} durationInFrames={Math.max(8, t2f(e.oe, fps) - t2f(e.os, fps))}><Extra e={e} plan={plan} /></Sequence>))}
      {plan.cut_times && plan.cut_times.length ? <Flash plan={plan} /> : null}
      {plan.behind ? <Layered plan={plan} part="line" /> : <Captions plan={plan} />}
      {plan.logo ? <Logo plan={plan} /> : null}
      {plan.title ? <Title plan={plan} /> : null}
      {plan.cta ? <Sequence from={t2f(plan.cta.os, fps)} durationInFrames={Math.max(1, t2f(plan.duration, fps) - t2f(plan.cta.os, fps))}><Cta plan={plan} /></Sequence> : null}
      {showSafeZone ? <Guide plan={plan} /> : null}
    </AbsoluteFill>
  );
};
