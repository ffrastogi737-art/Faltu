"""Stage 6: interactive scene-by-scene Storyboard Review Dashboard -> Storyboards/Project N/index.html (served on localhost).
It shows proxy previews only. It never renders the final video."""
import argparse, socket, webbrowser
from common import *

PAGE = r'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Project __N__ storyboard</title>
<meta name="claude:search" content="Scene-by-scene storyboard review dashboard for a vertical 9:16 video edit. Each scene has a proxy preview clip, its captions, zooms, cuts and a notes box with Approve and Request changes buttons. A copy button turns the notes into change requests for the editor.">
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* VOICE work: an editor's review sheet
   IDEA a film storyboard: numbered scene panels, each with its clip, script line and notes
   PICTURE the full proxy video on the left, scene panels to the right
   COLOUR warm paper ground, ink, one orange accent, green approve, red change
   TYPE system sans (Inter if present)
   LAYOUT laptop: sticky full-video column + scene list; phone: video, then scenes stacked */
:root{color-scheme:light dark;--bg:light-dark(#FFF8F2,#15101c);--ink:light-dark(#1A1423,#f6efff);--mut:light-dark(#6d6378,#a99bb8);--card:light-dark(#fff,#201829);--line:light-dark(#eadff2,#352a44);--lilac:#C8A2E8;--lilac2:light-dark(#efe3fa,#2c2139);--orange:#E8561A;--ok:#1f9d55;--bad:#d6336c;--wbg:light-dark(#fff0e8,#3a2314);--wink:light-dark(#a63d00,#ffb48a)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 Inter,system-ui,-apple-system,Segoe UI,sans-serif;overflow-x:clip}
header{padding:20px max(5vw,16px,env(safe-area-inset-right,0px)) 12px max(5vw,16px,env(safe-area-inset-left,0px));border-bottom:1px solid var(--line);position:sticky;top:env(safe-area-inset-top,0px);background:var(--bg);z-index:5}
h1{margin:0;font-size:22px;letter-spacing:-.3px}h1 b{color:var(--orange)}
.sub{color:var(--mut);font-size:13px;margin-top:2px}
.bar{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}
button{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:8px 14px;border-radius:12px;cursor:pointer;font-weight:600}
button:hover{border-color:var(--lilac)}button.pri{background:var(--orange);border-color:var(--orange);color:#fff}button.ok.on{background:var(--ok);color:#fff;border-color:var(--ok)}
button.chg.on{background:var(--bad);color:#fff;border-color:var(--bad)}
.pill{padding:3px 10px;border-radius:99px;background:var(--lilac2);font-size:12px;font-weight:600}.pill.warn{background:var(--wbg);color:var(--wink)}.pill.good{background:light-dark(#d9f5e4,#14361f);color:light-dark(#0f6b36,#8fe0ad)}
main{display:grid;grid-template-columns:340px minmax(0,1fr);gap:20px;padding-block:20px;padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px));max-width:1280px;margin:0 auto}
@media(max-width:860px){main{grid-template-columns:1fr}}
.side{position:sticky;top:130px;align-self:start;display:flex;flex-direction:column;gap:12px}@media(max-width:860px){.side{position:static}}
.full video,.sc video{width:100%;border-radius:16px;background:#000;aspect-ratio:9/16;max-height:520px;object-fit:contain}
.box{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px}
.box h3{margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut)}
.cutbar{margin-top:4px}.cutbar i{position:absolute;top:0;width:4px;height:10px;margin-left:-2px;border-radius:2px;background:var(--bad)}.tl{display:flex;height:14px;border-radius:8px;overflow:hidden;gap:2px}.tl div{background:var(--line);cursor:pointer}.tl div.a{background:var(--ok)}.tl div.c{background:var(--bad)}
.scenes{display:flex;flex-direction:column;gap:16px}
.sc{display:grid;grid-template-columns:200px 1fr;gap:16px;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:14px}
@media(max-width:560px){.sc{grid-template-columns:1fr}.sc video{max-height:420px}}
.sc.approved{border-color:var(--ok)}.sc.changes{border-color:var(--bad)}
.sc h2{margin:0;font-size:18px}.sc h2 span{font-weight:500;color:var(--mut);font-size:13px;margin-left:6px}
.txt{margin:6px 0 8px;font-size:16px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.chip{font-size:12px;padding:2px 9px;border-radius:99px;background:var(--lilac2)}.chip.o{background:var(--wbg);color:var(--wink)}
.asset{display:flex;gap:10px;align-items:center;font-size:13px;margin:4px 0}.asset img{width:44px;height:44px;object-fit:cover;border-radius:10px;border:1px solid var(--line)}
.cut{font-size:13px;display:flex;gap:8px;align-items:flex-start;margin:3px 0;color:var(--mut)}.cut b{color:var(--ink)}
textarea{width:100%;min-height:58px;margin-top:8px;border-radius:12px;border:1px solid var(--line);padding:9px;font:inherit;background:var(--bg);color:var(--ink);resize:vertical}
.warn{background:var(--wbg);color:var(--wink);border-radius:12px;padding:8px 10px;font-size:13px;margin:6px 0}
.kept{font-size:13px;color:var(--mut);margin:3px 0}.kept b{color:var(--ok)}#out{display:none;min-height:80px}#out.show{display:block}
.tx{font-size:14px}.tx p{margin:4px 0}.tx b{font-variant-numeric:tabular-nums;color:var(--mut);font-weight:600;margin-right:6px}
.row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.toast{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:12px;opacity:0;transition:.25s;pointer-events:none;z-index:9}.toast.show{opacity:1}
small{color:var(--mut)}
</style></head><body>
<header><h1><b>Storyboard</b> review <small id="pname"></small></h1>
<div class="sub" id="stats"></div>
<div class="bar"><button class="pri" id="copy">Copy feedback for Claude</button><button id="all">Approve All Remaining</button><button id="reset">Reset</button><span id="prog" class="pill"></span><span class="pill good">Preview only - final render waits for your approval</span></div>
<textarea id="out" readonly aria-label="Feedback text to paste in the chat"></textarea></header>
<main><div class="side"><div class="full box"><h3>Full video (proxy)</h3><video id="fv" controls playsinline preload="metadata" src="media/full.mp4"></video></div>
<div class="box"><h3>Timeline</h3><div class="tl" id="tl"></div></div>
<div class="box"><h3>Transcript (what Whisper heard)</h3><div class="tx" id="tx"></div></div>
<div class="box"><h3>Brand check</h3><div id="brand"></div></div>
<div class="box"><h3>All cuts (tick = bring it back)</h3><div id="cuts"></div></div>
<div class="box"><h3>Pauses NOT cut, and why</h3><div id="kept"></div></div>
<div class="box" id="ultrabox" hidden><h3>srk-ultra motion engine</h3><div id="ultra"></div></div>
<div class="box" id="shotbox" hidden><h3>Picture track (voice-over project)</h3><div id="shots"></div></div></div>
<div class="scenes" id="scenes"></div></main><div class="toast" id="toast"></div>
<script>
const D=__DATA__;const KEY="klayo-sb-"+D.project;
let S={};try{S=JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){}
S.sc=S.sc||{};S.restore=S.restore||{};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const $=s=>document.querySelector(s),esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const st=id=>(S.sc[id]=S.sc[id]||{status:"",note:""});
$("#pname").textContent="· Project "+D.project;
$("#stats").textContent=`${D.duration.toFixed(1)} s final · ${D.scenes.length} scenes · ${D.cuts.length} cuts removed ${D.removed.toFixed(1)} s of ${D.src_duration.toFixed(1)} s · language ${D.language||"auto"} · ${D.mode=="finished"?"finished clip mode (SFX, music and picture action kept)":"talking-head mode"}`;
function brand(){const b=[`<span class="pill">Style: ${esc(D.style)}</span>`];if(D.caption_style)b.push(`<span class="pill">Captions: ${esc(D.caption_style)}</span><div><small>${esc(D.style_why)}</small></div>`);if(D.price_rule)b.push(`<span class="pill good">No price words in captions/cards</span>`);b.push(D.cta?`<span class="pill good">End CTA: ${esc(D.cta)}</span>`:`<span class="pill">No end CTA (not requested)</span>`);b.push(`<span class="pill good">Captions inside safe zone (72%)</span>`);
 const w=D.warnings.length?D.warnings.map(x=>`<div class="warn">${esc(x.msg)}</div>`).join(""):"<small>No claim/price warnings.</small>";$("#brand").innerHTML=b.join(" ")+w}
function shotsBox(){if(!(D.shots||[]).length)return;$("#shotbox").hidden=false;
 $("#shots").innerHTML=D.shots.map(s=>`<div class="kept"><b>${s.os.toFixed(1)}-${s.oe.toFixed(1)} s</b> ${s.kind=="main"?"main shot":s.kind=="broll"?"B-roll":"photo"} · ${esc(s.src)}${s.pinned?" · pinned":""}</div>`).join("")}
function keptBox(){$("#kept").innerHTML=(D.kept||[]).map(k=>`<div class="kept"><b>${k.start.toFixed(2)}-${k.end.toFixed(2)} s</b> ${esc(k.reason)}</div>`).join("")||"<small>none</small>";
 $("#tx").innerHTML=(D.transcript||[]).map(l=>`<p><b>${l.s.toFixed(1)}s</b>${esc(l.t)}</p>`).join("")||"<small>no speech</small>"}
function cutsBox(){$("#cuts").innerHTML=D.cuts.map(c=>`<label class="cut"><input type="checkbox" data-c="${c.id}" ${S.restore[c.id]?"checked":""}><span><b>${c.id}</b> ${c.start.toFixed(2)}-${c.end.toFixed(2)} s · ${esc(c.reason)}${c.text?` · <i>${esc(c.text.slice(0,50))}</i>`:""}</span></label>`).join("")||"<small>none</small>";
 document.querySelectorAll("[data-c]").forEach(i=>i.onchange=()=>{S.restore[i.dataset.c]=i.checked;save();render()})}
function render(){const n=D.scenes.length;let a=0,c=0;
 $("#scenes").innerHTML=D.scenes.map(s=>{const x=st(s.id);if(x.status=="approved")a++;if(x.status=="changes")c++;
 const ov=s.overlays.map(o=>`<div class="asset"><img src="media/asset_${o.file.replace(/\.[^.]+$/,"")}.jpg" alt=""><span><b>${esc(o.file)}</b> ${o.os.toFixed(1)}-${o.oe.toFixed(1)} s<br><small>${esc(o.why)}</small></span></div>`).join("")||"<small>no asset in this scene</small>";
 const cuts=s.cuts.map(id=>D.cuts.find(k=>k.id==id)).map(k=>`<div class="cut"><span><b>${k.id}</b> ${esc(k.reason)}${k.text?` · <i>${esc(k.text.slice(0,60))}</i>`:""}</span></div>`).join("");
 const hl=s.hl.map(w=>`<span class="chip o">${esc(w)}</span>`).join("");const zm=s.zooms.map(z=>`<span class="chip">zoom ${z.scale}x @ ${z.os.toFixed(1)}s "${esc(z.word)}"</span>`).join("");
 return `<section class="sc ${x.status}" id="${s.id}"><video controls playsinline preload="metadata" poster="media/${s.id}.jpg" src="media/${s.id}.mp4"></video><div>
 <h2>${s.id}<span>${s.os.toFixed(1)}-${s.oe.toFixed(1)} s</span></h2><div class="txt">${esc(s.text)}</div>
 <div class="chips">${hl}${zm}</div>${s.warnings.map(w=>`<div class="warn">${esc(w)}</div>`).join("")}
 <div>${ov}</div>${cuts?`<div style="margin-top:6px"><small>Cuts here (the removed part is NOT in this clip):</small>${cuts}</div>`:""}
 <textarea data-n="${s.id}" placeholder="Notes for ${s.id} (e.g. change product image, caption wrong, zoom too strong)...">${esc(x.note)}</textarea>
 <div class="row"><button class="ok ${x.status=="approved"?"on":""}" data-a="${s.id}">${x.status=="approved"?"Approved ✓":"Approve"}</button><button class="chg ${x.status=="changes"?"on":""}" data-r="${s.id}">Request changes</button></div></div></section>`}).join("");
 $("#prog").textContent=`${a}/${n} approved${c?` · ${c} need changes`:""}`;
 $("#tl").innerHTML=D.scenes.map(s=>`<div title="${s.id}" class="${st(s.id).status=="approved"?"a":st(s.id).status=="changes"?"c":""}" style="flex:${s.oe-s.os}" onclick="document.getElementById('${s.id}').scrollIntoView({behavior:'smooth'})"></div>`).join("")
 document.querySelectorAll(".cutbar").forEach(e=>e.remove());$("#tl").insertAdjacentHTML("afterend",D.cuts.length?`<div class="cutbar" title="red marks = where something was cut out"><span style="width:100%;position:relative;display:block;height:10px">${D.cuts.map(c=>`<i title="${c.id}: ${esc(c.reason)}" style="left:${(c.at/D.duration*100).toFixed(1)}%"></i>`).join("")}</span></div>`:"");
 document.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{st(b.dataset.a).status=st(b.dataset.a).status=="approved"?"":"approved";save();render()});
 document.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{st(b.dataset.r).status=st(b.dataset.r).status=="changes"?"":"changes";save();render()});
 document.querySelectorAll("[data-n]").forEach(t=>t.oninput=()=>{const x=st(t.dataset.n);x.note=t.value;if(t.value.trim()&&x.status!="approved")x.status="changes";save();$("#prog").textContent=document.querySelectorAll(".sc.approved").length+"/"+n+" approved"});
 document.querySelectorAll("[data-n]").forEach(t=>t.onblur=render)}
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
$("#all").onclick=()=>{D.scenes.forEach(s=>{const x=st(s.id);if(x.status!="changes")x.status="approved"});save();render();toast("All remaining scenes approved")};
let armed=0;$("#reset").onclick=()=>{if(!armed){armed=1;$("#reset").textContent="Tap again to clear all";setTimeout(()=>{armed=0;$("#reset").textContent="Reset"},3000);return}
 armed=0;$("#reset").textContent="Reset";S={sc:{},restore:{}};save();render();cutsBox();toast("Cleared")};
$("#copy").onclick=async()=>{const L=[];D.scenes.forEach(s=>{const x=st(s.id);if(x.status=="changes"||(x.note&&x.note.trim()))L.push(`We need changes in ${s.id}: ${x.note.trim()||"(see preview)"}`)});
 Object.keys(S.restore).filter(k=>S.restore[k]).forEach(k=>L.push(`Restore cut ${k} (bring that part back)`));
 const all=D.scenes.every(s=>st(s.id).status=="approved");
 const txt=L.length?L.join("\n"):(all?"Scenes are approved, create the final video.":"Nothing to change yet - approve every scene first (or press Approve All Remaining).");
 const o=$("#out");o.value=txt;o.classList.add("show");let ok=true;try{await navigator.clipboard.writeText(txt)}catch(e){try{o.select();ok=document.execCommand("copy")}catch(e2){ok=false}}
 if(!ok){toast("Copy blocked: select the text in the box and copy it");return}
 toast(L.length?"Copied "+L.length+" change line(s) - paste in the chat":all?"Copied approval - paste in the chat":"Copied (not all approved)");window.__copied=txt};
function ultraBox(){const u=D.ultra;if(!u)return;$("#ultrabox").hidden=false;
 const fr=(u.frames||[]).map(k=>`<figure style="margin:0"><img src="media/${k.file}" alt="${esc(k.label)}" style="width:100%;border-radius:12px;aspect-ratio:9/16;object-fit:cover;background:#000"><figcaption style="font-size:12px;color:var(--mut)">${k.t.toFixed(1)} s · ${esc(k.label)}</figcaption></figure>`).join("");
 $("#ultra").innerHTML=`<div class="chips"><span class="chip">${u.depth} depth shots (speaker in front of a giant word)</span><span class="chip">${u.windows} floating jewellery windows</span><span class="chip">${u.whips} whip transitions</span><span class="chip">${u.beats} camera beats · never still &gt; ${u.max_gap}s</span><span class="chip">${u.sfx} sound effects</span><span class="chip">${u.cutouts} jewellery cut-outs</span><span class="chip">end card ${u.endcard}s</span></div>`+
 u.modules.map(m=>`<div class="kept"><b>${m.os.toFixed(1)}-${m.oe.toFixed(1)} s</b> ${esc(m.type)} card · fired by the word "${esc(m.word)}"</div>`).join("")+
 (fr?`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">${fr}</div>`:"")}
brand();cutsBox();keptBox();ultraBox();shotsBox();render();
</script></body></html>'''


def transcript(words):
    """source-time transcript lines (split at sentence ends / pauses > 0.6 s), every word incl. the ones that were cut"""
    L, cur = [], []
    for w in words:
        if cur and (w["s"] - cur[-1]["e"] > 0.6 or re.search(r"[.?!।]$", cur[-1]["w"])):
            L.append({"s": cur[0]["s"], "t": " ".join(x["w"] for x in cur)}); cur = []
        cur.append(w)
    if cur: L.append({"s": cur[0]["s"], "t": " ".join(x["w"] for x in cur)})
    return L


def ultra_info(p, plan):
    """srk-ultra: what the motion engine did (for the owner) + key frames rendered as stills into media/key_*.jpg"""
    words = {w["i"]: w["text"] for w in plan["words"]}
    mods = [{"type": m["type"], "os": m["os"], "oe": m["oe"], "word": words.get(m.get("word"), "")} for m in plan.get("modules", [])]
    sh = plan.get("shots", []); beats = plan.get("beats", [])
    keys = [("Hook: punch-in + 22K behind + front cards", 0.5)]
    win = next((s for s in sh if s.get("treat") == "window"), None)
    if win: keys.append(("Floating jewellery window", win["os"] + 0.7))
    for m in plan.get("modules", []):
        keys.append(({"scanner": "22K purity scanner HUD", "exchange": "50% exchange value engine + stamp", "legacy": "50+ years of trust card", "price": "Starts at Rs 250"}.get(m["type"], m["type"]),
                     min(m["oe"] - 0.2, m["os"] + (2.4 if m["type"] == "exchange" else 1.4))))
    dep = [s for s in sh if s.get("treat") == "depth" and s["os"] > 3]
    if dep: keys.append(("Depth: giant word behind the speaker", dep[len(dep) // 2]["os"] + 0.8))
    if plan["duration"] > plan["cut_dur"]: keys.append(("End card: crest + map pin", plan["duration"] - 0.2))
    cuts = [b["t"] for b in beats if b["kind"] == "cut"]                 # never pick a key frame in the middle of a whip
    keys = [(lab, next((t + d for d in (0, 0.35, -0.35, 0.6, -0.6) if all(abs(t + d - c) > 0.25 for c in cuts)), t)) for lab, t in keys]
    media = p.story / "media"; media.mkdir(parents=True, exist_ok=True); frames = []
    try:
        import ultra_stills
        outs = ultra_stills.stills(p, [t for _, t in keys], 0.5)
        for (lab, t), f in zip(keys, outs):
            dst = media / f"key_{int(round(t * 30)):05d}.jpg"; shutil.copy(f, dst); frames.append({"label": lab, "t": round(t, 2), "file": dst.name})
    except SystemExit as e:
        print("key stills failed:", str(e)[:300])
    return {"modules": mods, "windows": sum(1 for s in sh if s.get("treat") == "window"), "depth": sum(1 for s in sh if s.get("treat") == "depth"),
            "beats": len(beats), "whips": sum(1 for b in beats if b["kind"] == "cut"), "max_gap": plan.get("beat_max_gap"), "sfx": len(plan.get("sfx", [])),
            "cutouts": len(plan.get("cutouts", [])), "lead": plan.get("voice_lead_s"), "endcard": round(plan["duration"] - plan["cut_dur"], 2), "frames": frames}


def build(p, port=None):
    plan = p.j("plan.json"); cj = p.j("cuts.json")
    hl = {s["id"]: [w["text"] for w in plan["words"] if w["hl"] and s["w0"] <= w["i"] <= s["w1"]] for s in plan["scenes"]}
    ov = {o["id"]: o for o in plan["overlays"]}
    data = {"project": p.n, "duration": plan["duration"], "src_duration": cj["src_duration"], "removed": cj["stats"]["removed_s"], "language": p.j("words.json")["language"],
            "cta": plan["cta"]["text"] if plan["cta"] else None, "style": plan.get("style", "neutral"), "caption_style": plan.get("caption_style"), "style_why": plan.get("style_why", ""), "price_rule": bool(p.kit["forbidden"]["price_words"]), "warnings": plan["warnings"], "cuts": [{**c, "at": next((g["out_s"] for g in cj["segments"] if g["src_s"] >= c["end"] - 0.1), cj["out_duration"])} for c in cj["cuts"]], "kept": cj.get("kept_gaps", []), "mode": cj.get("mode", "talking"), "transcript": transcript(p.j("words.json")["words"]), "shots": p.j("visuals.json") or [],
            "scenes": [{**{k: s[k] for k in ("id", "os", "oe", "text", "cuts", "warnings")}, "overlays": [ov[i] for i in s["overlays"]], "hl": hl[s["id"]],
                        "zooms": [] if plan.get("ultra") else [plan["zooms"][i] for i in s["zooms"]]} for s in plan["scenes"]]}
    if plan.get("ultra"): data["ultra"] = ultra_info(p, plan)
    html = PAGE.replace("__N__", p.n).replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
    (p.story / "index.html").write_text(html)
    return p.story / "index.html"


def serve(p, port=8765):
    """python -m http.server on localhost, started detached unless the port already answers."""
    s = socket.socket()
    if s.connect_ex(("127.0.0.1", port)) != 0:
        subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(p.story)],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    s.close()
    url = f"http://127.0.0.1:{port}/index.html"
    try: webbrowser.open(url)
    except Exception: pass
    return url


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--raw"); ap.add_argument("--out"); ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--no-serve", action="store_true")
    a = ap.parse_args(); p = Project(a.project, a.raw, a.out); f = build(p); print(f)
    if not a.no_serve: print("open:", serve(p, a.port))
