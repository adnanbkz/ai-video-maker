// Fotogramas de prueba CON los textos encima:  node tools/reels/movil-robado/prueba.mjs <carpeta de fotos fNNNNN.png o .jpg> <carpeta de salida> [escala]
// Avisa de solapes, salidas de la zona segura y cosas tapadas (Revisa). Usa un "public" de quita y pon para no copiar el de verdad, que pesa mucho.
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const [fotos, salida, escala = "1"] = process.argv.slice(2);
const pub = fs.mkdtempSync(path.join(os.tmpdir(), "movil-pub-"));
fs.cpSync("public/fonts", path.join(pub, "fonts"), { recursive: true });
fs.mkdirSync(path.join(pub, "movil-robado/prueba"), { recursive: true }); fs.mkdirSync(salida, { recursive: true });
const lista = fs.readdirSync(fotos).filter((n) => /^f\d{5}\.(png|jpg)$/.test(n)).sort();
for (const n of lista) fs.copyFileSync(path.join(fotos, n), path.join(pub, "movil-robado/prueba", n.replace(".jpg", ".png"))); // el navegador mira el contenido, no la extensión
const serveUrl = await bundle({ entryPoint: path.resolve("src/reels/movil-robado/index.ts"), publicDir: pub });
const inputProps = { fotos: true, revisa: true };
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl, id: "MovilRobado", inputProps, puppeteerInstance: browser });
for (const n of lista) {
  const avisos = [];
  await renderStill({ composition, serveUrl, inputProps, puppeteerInstance: browser, frame: Number(n.slice(1, 6)), output: path.join(salida, n.replace(".jpg", ".png")), imageFormat: "png", scale: Number(escala), onBrowserLog: (l) => l.text.startsWith("REVISA") && avisos.push(l.text) });
  console.log(avisos.pop());
}
await browser.close({ silent: true });
fs.rmSync(pub, { recursive: true, force: true }); fs.rmSync(serveUrl, { recursive: true, force: true });
