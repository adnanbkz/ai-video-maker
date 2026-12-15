// Fotogramas de prueba sin renderizar el vídeo entero: node tools/stills_jepa.mjs /tmp/st 0 120 300 (escala 0,5).
// uso: node stills.mjs <outdir> frame1 frame2 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [outdir, ...frames] = process.argv.slice(2);
const root = "/home/user/ai-video-maker/proyecto";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index_jepa.ts"), publicDir: path.join(root, "public") });
const composition = await selectComposition({ serveUrl, id: "Jepa", chromiumOptions: { gl: "swangle" } });
for (const f of frames) {
  await renderStill({ serveUrl, composition, frame: Number(f), output: `${outdir}/f${String(f).padStart(4, "0")}.png`, scale: 0.5, chromiumOptions: { gl: "swangle" } });
  console.log("ok", f);
}
