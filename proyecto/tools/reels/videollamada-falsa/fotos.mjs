// Fotogramas sueltos de Remotion, sin copiar el public de verdad (600 MB): usa uno de quita y pon con las letras, las casillas y los fotogramas de Blender.
//   node tools/reels/videollamada-falsa/fotos.mjs pantallas Movil 33,255 <salida>          → fNNNNN.jpg de 900×1800 para Blender
//   node tools/reels/videollamada-falsa/fotos.mjs reel VideollamadaFalsa 33,255 <salida> <carpeta con los fNNNNN.png|jpg de Blender> [escala]   → PNG con los textos encima
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const [que, id, lista, salida, fotos, escala = "1"] = process.argv.slice(2);
const W = path.resolve("../../2026-12-29_videollamada-falsa");
const frames = lista.split(",").map(Number);
const pub = fs.mkdtempSync(path.join(os.tmpdir(), "vf-pub-"));
fs.cpSync("public/fonts", path.join(pub, "fonts"), { recursive: true });
fs.mkdirSync(path.join(pub, "videollamada-falsa/prueba"), { recursive: true }); fs.mkdirSync(salida, { recursive: true });
if (que === "pantallas") fs.cpSync(path.join(W, "pantallas/casillas"), path.join(pub, "videollamada-falsa/casillas"), { recursive: true });
const nombre = (f) => `f${String(f).padStart(5, "0")}`;
if (fotos) for (const f of frames) for (const e of ["png", "jpg"]) { const p = path.join(fotos, `${nombre(f)}.${e}`); if (fs.existsSync(p)) { fs.copyFileSync(p, path.join(pub, "videollamada-falsa/prueba", `${nombre(f)}.${e}`)); break; } }
const serveUrl = await bundle({ entryPoint: path.resolve(`src/reels/videollamada-falsa/${que === "pantallas" ? "pantallas/" : ""}index.ts`), publicDir: pub });
const inputProps = que === "pantallas" ? {} : { fotos: true, revisa: true };
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser });
for (const f of frames) {
  const jpg = que === "pantallas";
  await renderStill({ composition, serveUrl, inputProps, puppeteerInstance: browser, frame: f, output: path.join(salida, `${nombre(f)}.${jpg ? "jpg" : "png"}`), imageFormat: jpg ? "jpeg" : "png", ...(jpg ? { jpegQuality: 95 } : {}), scale: Number(escala), onBrowserLog: (l) => l.text.startsWith("REVISA") && console.log(l.text) });
}
await browser.close({ silent: true });
fs.rmSync(pub, { recursive: true, force: true }); fs.rmSync(serveUrl, { recursive: true, force: true });
console.log(frames.length, "en", salida);
