// Lo único que queda de la etiqueta del lateral: TU FACTURA, más grande que en el original y sin parar de subir. Entra cuando ya se ha ido el título.
import React from "react";
import { Easing, interpolateColors } from "remotion";
import { k } from "../../estilos/pov/PovTest";
import { dolares, FACTURA, Linea, NARANJA, ORO, SANS, SERIF, T, VERDE } from "./letra";

const X = 66, BASE = 1036;
const CIFRAS = { fontVariantNumeric: "lining-nums tabular-nums" } as const;
const CHICA = 92, GRANDE = 118; // de 47.000 a 99.999
const pasados = (t: number) => FACTURA.filter((s) => s.t <= t + 1e-6);
const cuanto = (n: number) => k(n, FACTURA[0].n, FACTURA[FACTURA.length - 1].n, Easing.linear);

/** destello blanco en cada salto, botecito en cada dólar suelto, cada vez mayor y más roja. Al enviarla: 0 $, en verde */
const factura = (t: number) => {
  if (t >= T.envia) {
    const g = Math.exp(-(t - T.envia) * 9);
    return { txt: dolares(0), tam: GRANDE + 10 * g, color: interpolateColors(g, [0, 1], [VERDE, "#FFFFFF"]) };
  }
  const l = pasados(t), n = l[l.length - 1].n;
  const salto = l.filter((s) => s.s === 1).pop()!, tic = l.filter((s) => s.s === 2).pop();
  const g = salto.t > T.etiqueta ? Math.exp(-(t - salto.t) * 11) : 0;
  const b = tic ? Math.exp(-(t - tic.t) * 13) : 0;
  const grave = cuanto(n);
  return { txt: dolares(n), tam: CHICA + (GRANDE - CHICA) * grave + 10 * g + 7 * b, color: interpolateColors(g, [0, 1], [interpolateColors(grave, [0, 1], [ORO, NARANJA]), "#FFFFFF"]) };
};

/** Lo que acaba de subir ("+3.500 $"): sale a la derecha de la cifra en cada salto y se va hacia arriba. */
const SUBE = 0.75;
const Sube: React.FC<{ t: number }> = ({ t }) => {
  const saltos = FACTURA.filter((s) => s.s === 1), i = saltos.filter((s) => s.t <= t + 1e-6).length - 1;
  if (i < 1 || t >= T.respuesta - 1e-6 || saltos[i].t < T.etiqueta) return null;
  const u = saltos[i], antes = FACTURA[FACTURA.indexOf(u) - 1], p = (t - u.t) / SUBE;
  if (p >= 1 || !antes) return null;
  return (
    <Linea capa="sube" x={X + 3.5 * (CHICA + (GRANDE - CHICA) * cuanto(u.n) + 10) + 26} y={BASE - 8 - 18 * Easing.out(Easing.cubic)(p)} tam={42} fuente={SANS} peso={800} opacidad={1 - k(p, 0.55, 1)} estilo={CIFRAS}>
      +{dolares(u.n - antes.n)}
    </Linea>
  );
};

export const Etiqueta: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.etiqueta || t >= T.corte_jose) return null;
  const m = factura(t), o = k(t, T.etiqueta, T.etiqueta + 0.15);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <Linea capa="etiqueta" x={X} y={932} tam={30} fuente={SANS} peso={700} estilo={{ letterSpacing: "0.14em" }}>
        TU FACTURA
      </Linea>
      <Linea capa="etiqueta" x={X} y={BASE} tam={m.tam} fuente={SERIF} peso={700} color={m.color} estilo={CIFRAS}>
        {m.txt}
      </Linea>
      <Sube t={t} />
    </div>
  );
};
