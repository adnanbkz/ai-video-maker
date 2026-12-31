// Comprobación de textos (props revisa: true): mide cada capa visible en cada fotograma y avisa por consola de solapes, de salidas
// y de textos que tapan lo que cuenta la historia (zonas.ts: el móvil, las pantallas, la cara de José...).
import React, { useLayoutEffect } from "react";
import { delayRender, continueRender, useCurrentFrame } from "remotion";
import { FPS } from "./letra";
import { ZONAS } from "./zonas";

const A_PROPOSITO = new Set(["opcionA+sello"]); // el sello de caucho cae sobre su opción
type R = { l: number; t: number; r: number; b: number };
const visible = (e: Element): number => {
  let o = 1;
  for (let n: Element | null = e; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
  return o;
};
/** caja de tinta aproximada: del texto se quitan los huecos de arriba y abajo de la línea */
const mide = (e: HTMLElement | SVGElement): R | null => {
  if (e instanceof SVGElement || e.dataset.caja) {
    const q = e.getBoundingClientRect();
    return { l: q.left, t: q.top, r: q.right, b: q.bottom };
  }
  const rg = document.createRange();
  rg.selectNodeContents(e);
  const q = [...rg.getClientRects()].filter((c) => c.width > 0);
  if (!q.length) return null;
  const tam = parseFloat(getComputedStyle(e).fontSize);
  const base = (c: DOMRect) => c.top + c.height * 0.775; // línea base aproximada dentro de la caja de la fuente
  return { l: Math.min(...q.map((c) => c.left)), r: Math.max(...q.map((c) => c.right)), t: Math.min(...q.map(base)) - tam * 0.76, b: Math.max(...q.map(base)) + tam * 0.25 };
};

export const Revisa: React.FC = () => {
  const f = useCurrentFrame();
  useLayoutEffect(() => {
    const h = delayRender("revisa");
    // EB Garamond la añade useFonts después: sin esperarla se mide con la letra de repuesto, que es más ancha, y avisa de lo que no es
    const lista = async () => { while (![...document.fonts].some((x) => x.family.includes("EB Garamond") && x.status === "loaded")) await new Promise((r) => setTimeout(r, 30)); await document.fonts.ready; await new Promise((r) => requestAnimationFrame(r)); };
    lista().then(() => {
      const capas = new Map<string, R[]>();
      document.querySelectorAll<HTMLElement>("[data-capa]").forEach((e) => {
        if (visible(e) < 0.03) return;
        const r = mide(e);
        if (r) capas.set(e.dataset.capa!, [...(capas.get(e.dataset.capa!) ?? []), r]);
      });
      const l = [...capas.entries()];
      const mal: string[] = [];
      l.forEach(([n, rs], i) => {
        for (const r of rs) if (r.t < 250 || r.b > 1500 || r.l < 40 || r.r > 1040) mal.push(`fuera:${n}(${[r.l, r.t, r.r, r.b].map(Math.round)})`);
        for (const [m, qs] of l.slice(i + 1))
          if (!A_PROPOSITO.has(`${n}+${m}`)) for (const a of rs) for (const b of qs) if (a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1) mal.push(`solape:${n}+${m}`);
      });
      for (const z of ZONAS) {
        if (f < Math.round(z.a * FPS) || f >= Math.round(z.b * FPS)) continue;
        const [zl, zt, zr, zb] = z.r;
        for (const [n, rs] of l) for (const a of rs) if (a.l < zr - 1 && zl < a.r - 1 && a.t < zb - 1 && zt < a.b - 1) mal.push(`tapa:${n}>${z.nombre}`);
      }
      console.log(`REVISA ${f} [${l.map(([n]) => n).join(" ")}] ${mal.length ? "MAL " + [...new Set(mal)].join(" ") : "ok"}`);
      continueRender(h);
    });
  }, [f]);
  return null;
};
