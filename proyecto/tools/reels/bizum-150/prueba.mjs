// Fotogramas de prueba CON los textos encima, desde proyecto/:
//   node tools/reels/bizum-150/prueba.mjs <carpeta de fotos fNNNNN.jpg|png> <carpeta de salida> [escala] [NNN=nombre …]
// Con «30=1_titulo» el fotograma 30 sale como 1_titulo.png; sin nombres, fNNNNN.png. Desde «congela» (1048) usa siempre la foto f01048. Avisa de solapes y salidas (Revisa).
// Usa un "public" de quita y pon (solo fuentes y fotos) para no copiar los 600 MB del de verdad.
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const [fotos, salida, escala = "0.5", ...nombres] = process.argv.slice(2);
const pub = fs.mkdtempSync(path.join(os.tmpdir(), "bizum-pub-"));
fs.cpSync("public/fonts", path.join(pub, "fonts"), { recursive: true });
fs.mkdirSync(path.join(pub, "bizum-150/prueba"), { recursive: true }); fs.mkdirSync(salida, { recursive: true });
const hay = fs.readdirSync(fotos).filter((n) => /^f\d{5}\.(jpg|png)$/.test(n)).sort();
for (const n of hay) fs.copyFileSync(path.join(fotos, n), path.join(pub, "bizum-150/prueba", n.replace(".png", ".jpg")));
const cola = nombres.length ? nombres.map((n) => { const [f, s] = n.split("="); return [Number(f), s ?? `f${f.padStart(5, "0")}`]; }) : hay.map((n) => [Number(n.slice(1, 6)), n.slice(0, 6)]);
const serveUrl = await bundle({ entryPoint: path.resolve("src/reels/bizum-150/index.ts"), publicDir: pub });
const inputProps = { fotos: true, revisa: true };
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl, id: "Bizum150", inputProps, puppeteerInstance: browser });
for (const [f, nombre] of cola)
  await renderStill({ composition, serveUrl, inputProps, puppeteerInstance: browser, frame: f, output: path.join(salida, `${nombre}.png`), imageFormat: "png", scale: Number(escala), overwrite: true,
    onBrowserLog: (l) => { if (l.text.startsWith("REVISA") || l.type === "error") console.log(l.text); } });
await browser.close({ silent: true });
fs.rmSync(pub, { recursive: true, force: true }); fs.rmSync(serveUrl, { recursive: true, force: true });
console.log(cola.length, "pruebas en", salida);
