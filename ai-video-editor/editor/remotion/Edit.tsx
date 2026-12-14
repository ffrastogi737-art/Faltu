import React, {useEffect, useState} from "react";
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

// Edit composition (style-neutral; style = plan.kit). All numbers come from plan.kit (= Brand Kit/brand-kit.json). 1080x1920, 30 fps.
const FONT = "'Archivo Black','Inter',sans-serif";

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("Archivo Black", `url(${staticFile("fonts/archivo-black-latin-400-normal.woff2")})`).load(),
      new FontFace("Inter", `url(${staticFile("fonts/inter-latin-600-normal.woff2")})`, {weight: "600"}).load(),
      new FontFace("Anton", `url(${staticFile("fonts/anton-latin-400-normal.woff2")})`).load(),
      new FontFace("Playfair Display", `url(${staticFile("fonts/playfair-display-latin-700-italic.woff2")})`, {style: "italic", weight: "700"}).load(),
    ]).then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const glass = (k: any): React.CSSProperties => ({
  background: k.fill, backdropFilter: `blur(${k.backdrop_blur_px}px) saturate(1.4)`, WebkitBackdropFilter: `blur(${k.backdrop_blur_px}px) saturate(1.4)`,
  border: k.border, borderRadius: k.radius_px, boxShadow: `${k.shadow}, ${k.inner_highlight}`, overflow: "hidden",
});

const t2f = (t: number, fps: number) => Math.round(t * fps);

// ---- A-roll with framing alternation, slow push and punch-in zooms ----
const Base: React.FC<{plan: any}> = ({plan}) => {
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
  const scale = sc.framing * push * punch;
  return (
    <AbsoluteFill style={{background: "#1A1423"}}>
      <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: "50% 38%"}}>
        <OffthreadVideo src={staticFile("cut_aroll.mp4")} muted style={{width: "100%", height: "100%", objectFit: "cover"}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const capFont = (c: any) => c.font === "Anton" ? "'Anton','Archivo Black',sans-serif" : c.font === "Playfair Display" ? "'Playfair Display',Georgia,serif"
  : c.font === "Inter" ? "'Inter',system-ui,sans-serif" : FONT;

// ---- lower-third line, the spoken word in a filled box (style subtitle-box, from ref-04 / ref-05) ----
const Phrases: React.FC<{plan: any}> = ({plan}) => {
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
          whiteSpace: "nowrap", background: c.pill_bg || "transparent", padding: `${c.size_px * 0.2}px ${c.size_px * 0.28}px`, borderRadius: c.size_px * 0.42,
          backdropFilter: c.pill_bg ? "blur(10px)" : undefined}}>
          {ph.words.map((w: any, i: number) => (
            <span key={i} style={{padding: `${c.size_px * 0.05}px ${c.size_px * 0.16}px`, borderRadius: c.size_px * 0.2,
              background: i === cur ? c.box_color : "transparent", textShadow: i === cur ? "none" : c.shadow,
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
  const isB = o.kind === "broll";   const cardW = isB ? W * g.broll_card_w_pct / 100 : W * (o.kind === "coming_soon" ? 72 : g.product_w_pct) / 100;
  const cardH = isB ? H * 0.41 : cardW * 1.22;
  const cs = o.kind === "coming_soon";
  const centerY = isB ? H * 0.375 : cs ? H * 0.46 : H * g.product_cy_pct / 100;
  const centerX = isB || cs ? W / 2 : W * g.product_cx_pct / 100;
  const src = staticFile(`assets/${o.file}`);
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

const Guide: React.FC<{plan: any}> = ({plan}) => {
  const z = plan.kit.safe_zone; const H = plan.kit.canvas.h;
  return <AbsoluteFill style={{pointerEvents: "none"}}>
    <div style={{position: "absolute", left: 0, right: 0, top: 0, height: z.top_px, background: "rgba(255,0,0,.25)"}} />
    <div style={{position: "absolute", left: 0, right: 0, bottom: 0, height: z.bottom_px, background: "rgba(255,0,0,.25)"}} /></AbsoluteFill>;
};

export const Edit: React.FC<{plan: any; showSafeZone?: boolean}> = ({plan, showSafeZone}) => {
  useFonts(); const {fps} = useVideoConfig();
  if (!plan) return null;
  return (
    <AbsoluteFill style={{background: "#1A1423"}}>
      <Base plan={plan} />
      {plan.overlays.map((o: any) => (
        <Sequence key={o.id} from={t2f(o.os, fps)} durationInFrames={Math.max(1, t2f(o.oe, fps) - t2f(o.os, fps))}><Card o={o} plan={plan} /></Sequence>
      ))}
      <Captions plan={plan} />
      {plan.cta ? <Sequence from={t2f(plan.cta.os, fps)} durationInFrames={Math.max(1, t2f(plan.duration, fps) - t2f(plan.cta.os, fps))}><Cta plan={plan} /></Sequence> : null}
      {showSafeZone ? <Guide plan={plan} /> : null}
    </AbsoluteFill>
  );
};
