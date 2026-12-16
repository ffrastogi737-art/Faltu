// srk-ultra still checker: one bundle, many frames.  node stills.cjs <publicDir> <props.json> <outDir> <scale> <frame> [frame...]
const {bundle} = require("@remotion/bundler"); const {renderStill, selectComposition} = require("@remotion/renderer");
const path = require("path"); const fs = require("fs");
(async () => {
  const [pub, propsF, outDir, scale, ...frames] = process.argv.slice(2);
  const props = JSON.parse(fs.readFileSync(propsF, "utf8")); const chrome = process.env.CHROME || undefined;
  const serveUrl = await bundle({entryPoint: path.join(__dirname, "index.tsx"), publicDir: pub});
  const comp = await selectComposition({serveUrl, id: "KlayoEdit", inputProps: props, browserExecutable: chrome});
  for (const fr of frames) {
    const out = path.join(outDir, `f${String(fr).padStart(5, "0")}.jpg`);
    await renderStill({composition: comp, serveUrl, output: out, frame: parseInt(fr), inputProps: props, scale: parseFloat(scale), imageFormat: "jpeg", jpegQuality: 85, browserExecutable: chrome});
    console.log(out);
  }
})().catch((e) => { console.error(e); process.exit(1); });
