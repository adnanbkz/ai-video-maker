import fs from "node:fs";
import { Config } from "@remotion/cli/config";

// Navegador: en los contenedores de Claude Code en la nube no se puede descargar Chrome, así que se usa el
// Chromium preinstalado. Si no existe (otra máquina, tu Mac), Remotion descarga el suyo solo.
// También puedes forzar uno con la variable REMOTION_BROWSER=/ruta/al/chrome.
const candidatos = [
  process.env.REMOTION_BROWSER,
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
  "/opt/pw-browsers/chromium",
].filter(Boolean) as string[];
const navegador = candidatos.find((p) => {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
});
if (navegador) Config.setBrowserExecutable(navegador);

// three.js (WebGL) sin GPU: render por software. En reels 2D sin 3D se puede pasar --gl=angle.
Config.setChromiumOpenGlRenderer("swangle");
