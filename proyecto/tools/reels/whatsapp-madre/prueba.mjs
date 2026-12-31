// Fotogramas de prueba CON los textos encima:  node tools/reels/whatsapp-madre/prueba.mjs <carpeta de fotos fNNNNN.jpg> <carpeta de salida> [escala] [NNN=nombre …]
// Con «42=1_titulo» el fotograma 42 sale como 1_titulo.png (PNG a tamaño de escala); sin nombres, fNNNNN.png. Avisa por consola de solapes y salidas (Revisa).
// Usa un "public" de quita y pon (solo fuentes y fotos) para no copiar los 600 MB del de verdad.
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const [fotos, salida, escala = "0.5", ...nombres] = process.argv.slice(2);
const nom = Object.fromEntries(nombres.map((n) => n.split("=")));
const pub = fs.mkdtempSync(path.join(os.tmpdir(), "madre-pub-"));
fs.cpSync("public/fonts", path.join(pub, "fonts"), { recursive: true });
fs.mkdirSync(path.join(pub, "whatsapp-madre/prueba"), { recursive: true }); fs.mkdirSync(salida, { recursive: true });
const cola = fs.readdirSync(fotos).filter((n) => /^f\d{5}\.(jpg|png)$/.test(n)).sort();
for (const n of cola) fs.copyFileSync(path.join(fotos, n), path.join(pub, "whatsapp-madre/prueba", n.replace(".png", ".jpg")));
const serveUrl = await bundle({ entryPoint: path.resolve("src/reels/whatsapp-madre/index.ts"), publicDir: pub });
const inputProps = { fotos: true, revisa: true };
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl, id: "WhatsappMadre", inputProps, puppeteerInstance: browser });
for (const n of cola) {
  const f = Number(n.slice(1, 6));
  await renderStill({ composition, serveUrl, inputProps, puppeteerInstance: browser, frame: f, output: path.join(salida, `${nom[f] ?? n.slice(0, 6)}.png`), imageFormat: "png", scale: Number(escala), overwrite: true,
    onBrowserLog: (l) => { if (l.text.startsWith("REVISA") || l.type === "error") console.log(l.text); } });
}
await browser.close({ silent: true });
fs.rmSync(pub, { recursive: true, force: true }); fs.rmSync(serveUrl, { recursive: true, force: true });
console.log(cola.length, "pruebas en", salida);
