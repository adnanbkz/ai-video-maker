// Vuelca la lista SFX exportada por un reel a JSON (para tools/mix_<tema>.py). Uso: npx tsx tools/dump_sfx.ts src/flipper2/ZeroReel.tsx out.json
import { writeFileSync } from "fs";
import { resolve } from "path";
const [, , mod, out] = process.argv;
import(resolve(mod)).then((m) => { writeFileSync(out, JSON.stringify(m.SFX)); console.log(m.SFX.length, "cues"); });
