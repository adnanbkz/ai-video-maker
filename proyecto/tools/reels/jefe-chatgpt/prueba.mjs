// Pone los textos encima de fotogramas sueltos de Blender:  node tools/reels/jefe-chatgpt/prueba.mjs <carpeta de fotos fNNNNN.png> <carpeta de salida> [escala] [revisa]
// Un "public" de quita y pon (solo fuentes y fotos), para no copiar los 600 MB del de verdad.
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const [fotos, salida, escala = "0.5", revisa] = process.argv.slice(2);
const pub = fs.mkdtempSync(path.join(os.tmpdir(), "jefe-pub-"));
fs.cpSync("public/fonts", path.join(pub, "fonts"), { recursive: true });
fs.mkdirSync(path.join(pub, "jefe-chatgpt/prueba"), { recursive: true }); fs.mkdirSync(salida, { recursive: true });
const cola = fs.readdirSync(fotos).filter((n) => /^f\d{5}\.png$/.test(n)).sort();
for (const n of cola) fs.copyFileSync(path.join(fotos, n), path.join(pub, "jefe-chatgpt/prueba", n));
const serveUrl = await bundle({ entryPoint: path.resolve("src/reels/jefe-chatgpt/index.ts"), publicDir: pub });
const inputProps = { fotos: true, revisa: !!revisa };
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl, id: "JefeChatgpt", inputProps, puppeteerInstance: browser });
for (const n of cola)
  await renderStill({ composition, serveUrl, inputProps, puppeteerInstance: browser, frame: Number(n.slice(1, 6)), output: path.join(salida, n), imageFormat: "png", scale: Number(escala), onBrowserLog: (l) => l.text.startsWith("REVISA") && console.log(l.text) });
await browser.close({ silent: true });
fs.rmSync(pub, { recursive: true, force: true }); fs.rmSync(serveUrl, { recursive: true, force: true });
console.log(cola.length, "pruebas en", salida);
