// Sprites pixel art (12 x 22) de los personajes. "." = transparente.
import { Ctx } from "../../kit/core";

export type Sprite = { rows: string[]; pal: Record<string, string> };

const OUT = "#0b0d14";

export const BATMAN: Sprite = {
  pal: { k: OUT, d: "#232a3b", g: "#6d7486", G: "#555c6e", s: "#e9b48c", w: "#f4f7ff", y: "#f2c230", c: "#141926", b: "#0b0d14" },
  rows: [
    "..k......k..",
    "..dk....kd..",
    "..dddddddd..",
    "..dwwddwwd..",
    "..dddddddd..",
    "..ddssssdd..",
    "...dsskkd...",
    ".cggggggggc.",
    "cggbbbbbbggc",
    "cgggbbbbgggc",
    "cGggggggggGc",
    "cGggggggggGc",
    "cGyyyyyyyyGc",
    "cs.gggggg.sc",
    "c..gggggg..c",
    "c..ggg.ggg.c",
    "c..ggg.ggg.c",
    "c..ddd.ddd.c",
    "...ddd.ddd..",
    "...ddd.ddd..",
    "..dddd.dddd.",
    "..kkkk.kkkk.",
  ],
};

export const ROBIN: Sprite = {
  pal: { k: OUT, h: "#14161f", s: "#efbe96", m: "#14161f", w: "#f4f7ff", r: "#d6303b", R: "#a8222c", n: "#2f9a4a", y: "#f6c935", Y: "#e0a919", v: "#2f9a4a" },
  rows: [
    "............",
    "...hhhhhh...",
    "..hhhhhhhh..",
    "..hssssssh..",
    "..mwwmmwwm..",
    "..ssssssss..",
    "...sskkss...",
    ".YrrrrrrrrY.",
    "YnrrrrrrrrnY",
    "YnrryrrrrrnY",
    "YnrrrrrrrrnY",
    "YnRRRRRRRRnY",
    "YsyyyyyyyysY",
    "Y..vvvvvv..Y",
    "Y..vvvvvv..Y",
    "Y..vvv.vvv.Y",
    "...vvv.vvv..",
    "...vvv.vvv..",
    "...kkk.kkk..",
    "...kkk.kkk..",
    "..kkkk.kkkk.",
    "..kkkk.kkkk.",
  ],
};

export const BATGIRL: Sprite = {
  pal: { k: OUT, d: "#3c2e5c", p: "#6a4fa3", P: "#523b85", s: "#efbe96", w: "#f4f7ff", y: "#f2c230", o: "#e8552e", c: "#2a2046" },
  rows: [
    "..k......k..",
    "..dk....kd..",
    "..dddddddd..",
    "..dwwddwwd..",
    "..dddddddd..",
    ".oddssssddo.",
    ".oo.sskks.o.",
    "copppppppppc",
    "cppyyyyyyppc",
    "cpppyyyypppc",
    "cPppppppppPc",
    "cPppppppppPc",
    "cPyyyyyyyyPc",
    "cs.pppppp.sc",
    "c..pppppp..c",
    "c..ppp.ppp.c",
    "c..ppp.ppp.c",
    "c..yyy.yyy.c",
    "...yyy.yyy..",
    "...yyy.yyy..",
    "..yyyy.yyyy.",
    "..kkkk.kkkk.",
  ],
};

export const JOKER: Sprite = {
  pal: { k: OUT, h: "#3fbf4a", H: "#2c9636", f: "#f4f2ea", e: "#1c1c1c", r: "#d42a3a", p: "#7a3fa6", P: "#5c2c80", o: "#f08a24", g: "#3fbf4a" },
  rows: [
    "...hhhhhh...",
    "..hhHhhHhh..",
    "..hffffffh..",
    "..fefffeff..",
    "..ffffffff..",
    "..frrrrrrf..",
    "...ffrrff...",
    ".pppoggoppp.",
    "ppppogg0pppp".replace("0", "o"),
    "pppppggppppp",
    "pPpppppppppP",
    "pPpppppppppP",
    "pPpppppppppP",
    "pf.pppppp.fp",
    "...pppppp...",
    "...ppp.ppp..",
    "...ppp.ppp..",
    "...ppp.ppp..",
    "...ppp.ppp..",
    "...PPP.PPP..",
    "..kkkk.kkkk.",
    "..kkkk.kkkk.",
  ],
};

// Dibuja el sprite con los pies en (x, y). px = tamaño del píxel. tint = color único (silueta).
export const drawSprite = (
  ctx: Ctx,
  sp: Sprite,
  x: number,
  y: number,
  px: number,
  o: { flip?: boolean; tint?: string; alpha?: number; outline?: boolean } = {},
) => {
  const rows = sp.rows;
  const w = rows[0].length;
  const h = rows.length;
  const x0 = x - (w * px) / 2;
  const y0 = y - h * px;
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  // contorno de 1 píxel lógico (como los bloques de la referencia)
  if (o.outline !== false && !o.tint) {
    ctx.fillStyle = OUT;
    for (let r = 0; r < h; r++)
      for (let c = 0; c < w; c++) {
        const ch = rows[r][o.flip ? w - 1 - c : c];
        if (ch === ".") continue;
        ctx.fillRect(x0 + c * px - 3, y0 + r * px - 3, px + 6, px + 6);
      }
  }
  for (let r = 0; r < h; r++)
    for (let c = 0; c < w; c++) {
      const ch = rows[r][o.flip ? w - 1 - c : c];
      if (ch === ".") continue;
      ctx.fillStyle = o.tint ?? sp.pal[ch] ?? "#ff00ff";
      ctx.fillRect(Math.round(x0 + c * px), Math.round(y0 + r * px), Math.ceil(px), Math.ceil(px));
    }
  ctx.restore();
  return { top: y0, w: w * px, h: h * px };
};
