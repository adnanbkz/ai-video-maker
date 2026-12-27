// Terminal del ThinkPad (1920×1080), de teclado_on a corte_jose. Fotograma absoluto = frame + inicio.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { azar, Banner, BANNER_COLS, dos, FPS, fr, lim, MONO, paso, RANGO, T, Tapado, V } from "./base";
import tiempos from "../tiempos.json";
import { ORDENES, tecleos } from "./tecleo.mjs";

const TEC = tecleos(T) as Record<string, { t: number; tecla: string; texto: string }[]>;
const MARGEN = 40;

/** texto que lleva tecleado un grupo en el segundo s, y segundo de la última tecla */
const tecleado = (g: string, s: number) => {
  const l = TEC[g].filter((k) => k.t <= s + 1e-4);
  return l.length ? { txt: l[l.length - 1].texto, ult: l[l.length - 1].t } : { txt: "", ult: -9 };
};

const Cursor: React.FC<{ s: number; ult?: number; desde?: number; color?: string }> = ({ s, ult = -9, desde = 0, color = V.verde }) => {
  const on = s - ult < 0.4 || Math.floor((s - Math.max(ult, desde)) / 0.4) % 2 === 0;
  return <span style={{ display: "inline-block", width: "0.6em", height: "1.08em", verticalAlign: "-0.2em", background: on ? color : "transparent" }} />;
};
const Local = () => <><b style={{ color: "#8CFFBC" }}>adnan@thinkpad</b><span style={{ color: V.medio }}>:~$ </span></>;
const Prod = () => <><b style={{ color: V.ambar }}>root@prod-eu-01</b><span style={{ color: V.medio }}>:~# </span></>;

const Linea: React.FC<{ children?: React.ReactNode; color?: string; fondo?: string; lh: number }> = ({ children, color = V.verde, fondo, lh }) => (
  <div style={{ height: lh, lineHeight: `${lh}px`, color, background: fondo, whiteSpace: "pre", margin: fondo ? "0 -40px" : 0, padding: fondo ? "0 40px" : 0 }}>{children}</div>
);

const Lienzo: React.FC<{ fondo?: string; plano?: boolean; children: React.ReactNode }> = ({ fondo = V.fondo, plano, children }) => (
  <AbsoluteFill style={{ background: fondo, fontFamily: MONO, fontWeight: 700, overflow: "hidden" }}>
    {children}
    {/* abajo más oscuro: encima va la etiqueta del cronómetro */}
    {plano ? null : <AbsoluteFill style={{ background: "linear-gradient(to bottom, transparent 86%, rgba(0,0,0,.55) 100%)" }} />}
  </AbsoluteFill>
);

// ---------- arranque ----------
const FS = 78; // letra grande: 39 columnas, se lee en el móvil
const ARRANQUE = ["Loading Linux 6.8.0 ...", "Network Manager", "OpenSSH client", "Mounted /home/adnan", "Multi-User System", "Starting terminal"];
const Arranque: React.FC<{ f: number }> = ({ f }) => {
  const d = Math.max(1, fr("terminal") - RANGO.portatil[0]);
  const u = (f - RANGO.portatil[0]) / d;
  const n = Math.floor(lim((u - 0.15) / 0.7) * ARRANQUE.length);
  return (
    <Lienzo fondo="#071009">
      <div style={{ position: "absolute", left: MARGEN, top: MARGEN * 0.7, fontSize: FS }}>
        {ARRANQUE.slice(0, n).map((l, i) => (
          <Linea key={i} lh={FS * 1.31}>{i ? <><span style={{ color: "#8CFFBC" }}>[ OK ]</span> {l}</> : l}</Linea>
        ))}
        <Linea lh={FS * 1.31}><Cursor s={0} /></Linea>
      </div>
    </Lienzo>
  );
};

// ---------- terminal y registros ----------
const NLOG = 130;
const F0 = fr("logs"), F1 = Math.max(fr("wannacry"), F0 + 10);
/** cuántas líneas han salido: empieza a ~0,8 por fotograma y acaba a ~3,5 */
const nlog = (f: number) => {
  const u = lim((f - F0 + 1) / (F1 - F0));
  return Math.floor(NLOG * (0.35 * u + 0.65 * u * u));
};
// la incidencia empieza a las 03:07:30
const reloj = (s: number) => `${dos(3)}:${dos(Math.min(7, Math.floor((7 * 60 + 30 + s) / 60)))}:${dos((30 + s) % 60)}`;
const FICH = ["index.html", "clientes.db", "nominas.xlsx", "backup.tar", "pedidos.sql", "fotos.zip"];
const LOGS = Array.from({ length: NLOG }, (_, i) => {
  const q = i / NLOG, r = azar(i), s = T.logs + (T.wannacry - T.logs) * Math.sqrt(q);
  const pid = 4312 + i * 3 + Math.floor(azar(i + 500) * 3);
  const nivel = r < q * q * 0.95 ? 2 : r < 0.16 + q * 0.95 ? 1 : 0;
  const c = `[${reloj(s)}] kernel: `;
  if (nivel === 2 && azar(i + 90) < 0.45) {
    const n = FICH[i % FICH.length];
    return { nivel, txt: `${c}[CRIT] /srv/${n} -> ${n}.WNCRY` };
  }
  return { nivel, txt: `${c}[${nivel === 2 ? "CRIT" : "WARN"}] High I/O on /dev/sda1 - pid ${pid} encrypting...` };
});
// cada servidor que cae en la etiqueta sale aquí en el mismo fotograma
tiempos.servidores.forEach(({ t, n }) => {
  const i = nlog(Math.round(t * FPS)) - 1;
  if (t > T.logs + 0.1 && t < T.wannacry - 0.05 && LOGS[i]) LOGS[i] = { nivel: 3, txt: `[${reloj(t)}] ALERTA: prod-eu-${dos(n)} DOWN` };
});

const Consola: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS;
  const ssh = tecleado("ssh", s), scr = tecleado("script", s);
  const enLogs = f >= F0;
  // al lanzar el script la letra baja a 42 px para que quepa la avalancha
  const z = enLogs ? paso(f, F0 - 1, F0 + 7) : 0;
  const fs = FS - (FS - 42) * z, lh = fs * 1.31;
  const lineas: React.ReactNode[] = [];
  const pon = (n: React.ReactNode, p: { color?: string; fondo?: string } = {}) => lineas.push(<Linea key={lineas.length} lh={lh} {...p}>{n}</Linea>);
  const tras = (k: "ssh_enter" | "script_enter", d = 0) => s >= T[k] + d - 1e-4;
  pon(<><Local />{ssh.txt}{tras("ssh_enter") ? null : <Cursor s={s} ult={ssh.ult} desde={T.terminal} />}</>);
  if (tras("ssh_enter", 0.1)) {
    pon("");
    pon("Welcome to Ubuntu 24.04 LTS", { color: "#C9FFE0" });
    pon("Last login: Sat Dec 26 from 10.24.0.14", { color: V.medio });
    pon("");
  }
  if (tras("ssh_enter", 0.2)) pon(<><Prod />{scr.txt}{tras("script_enter") ? null : <Cursor s={s} ult={scr.ult} desde={T.ssh_enter} />}</>);
  else if (tras("ssh_enter")) pon(<Cursor s={0} />);
  if (enLogs) {
    const n = nlog(f);
    for (let i = Math.max(0, n - 26); i < n; i++) {
      const L = LOGS[i];
      pon(L.txt, L.nivel === 3 ? { color: "#C00000", fondo: "#fff" } : L.nivel === 2 ? { color: "#fff", fondo: "#C81410" } : L.nivel === 1 ? { color: V.ambar, fondo: "#2b2203" } : { fondo: "#06210f" });
    }
  }
  const caben = Math.floor((1080 - MARGEN * 1.4) / lh);
  return (
    <Lienzo>
      <div style={{ position: "absolute", left: MARGEN, right: MARGEN, top: MARGEN * 0.7, fontSize: fs, textShadow: "0 0 14px rgba(61,255,139,.35)" }}>{lineas.slice(-caben)}</div>
    </Lienzo>
  );
};

// ---------- WANNACRY ----------
const ROJO = "#FF2418";
const CW = 1840 / (BANNER_COLS + 0.6);
const FW = fr("wannacry");
const Wannacry: React.FC<{ f: number }> = ({ f }) => {
  const k = f - FW;
  const s = f / FPS;
  // tres golpes de luz al salir y luego un latido lento
  const inv = k < 3 || (k >= 6 && k < 9) || (k >= 13 && k < 15);
  const lat = Math.pow(0.5 + 0.5 * Math.cos(((k - 15) / FPS) * Math.PI * 2 * 0.8), 3);
  const g = Math.floor(k / 3);
  const glitch = k < 14 ? k >= 3 && azar(g + 7) < 0.8 : azar(g + 7) < 0.07;
  // nace ocupando toda la pantalla y se encoge para dejar sitio a la nota de rescate
  const ch = 63 + 72 * (1 - paso(k, 8, 13));
  const cortes = glitch ? Array.from({ length: 14 }, (_, i) => (azar(g * 31 + i) < 0.3 ? (azar(g * 17 + i) - 0.5) * (k < 14 ? 84 : 56) : 0)) : undefined;
  const quedan = 71 * 3600 + 59 * 60 + 58 - Math.floor(s - T.wannacry);
  const cuenta = `${dos(quedan / 3600)}:${dos((quedan / 60) % 60)}:${dos(quedan % 60)}`;
  const ver = (n: number) => ({ visibility: k >= n ? "visible" : "hidden" }) as const;
  const claro = inv ? "#2A0000" : "#FFE9E4";
  const fondo = inv ? "#FF1F14" : `rgb(${74 + 34 * lat},${5 + 3 * lat},${8 + 3 * lat})`;
  return (
    <Lienzo fondo={fondo} plano={inv}>
      <div style={{ position: "absolute", left: MARGEN, top: 58 }}>
        <Banner cw={CW} ch={ch} color={inv ? "#1C0000" : ROJO} sombra={inv ? "#A80C06" : "#230002"} cortes={cortes} brillo={inv ? undefined : `drop-shadow(0 0 ${18 + 26 * lat}px rgba(255,40,24,.65))`} />
      </div>
      <div style={{ position: "absolute", left: MARGEN, right: MARGEN, top: 552, color: claro, whiteSpace: "pre" }}>
        <div style={{ ...ver(12), fontSize: 72.5, fontWeight: 800, lineHeight: "96px", color: inv ? "#2A0000" : V.ambar }}>OOOPS, YOUR IMPORTANT FILES ARE ENCRYPTED!</div>
        <div style={{ ...ver(16), fontSize: 63, lineHeight: "92px" }}>Send $300 in Bitcoin to: 13AM4V<Tapado n={16} color={claro} /></div>
        <div style={{ ...ver(21), fontSize: 50, lineHeight: "66px", marginTop: 12, color: "#FF9C90" }}>Time left until files are permanently lost:</div>
        <div style={{ ...ver(21), fontSize: 150, fontWeight: 800, lineHeight: "150px", color: "#fff" }}>{cuenta}</div>
      </div>
      <div style={{ position: "absolute", right: MARGEN, top: 800, textAlign: "right", fontSize: 38, lineHeight: "52px", color: "#D0483E", whiteSpace: "pre", ...ver(24) }}>
        {[2, 1, 0].map((j) => {
          const i = Math.floor(k / 5) - j;
          return <div key={j} style={{ opacity: 1 - j * 0.3 }}>{`${FICH[((i % 6) + 6) % 6]}.WNCRY  ${String(1200 + i * 37)}`}</div>;
        })}
      </div>
    </Lienzo>
  );
};

// ---------- respuesta: era mentira ----------
const Respuesta: React.FC<{ f: number }> = ({ f }) => {
  const k = f - fr("respuesta");
  const s = f / FPS;
  const c = paso(k, 0, 16); // 0 rojo → 1 apagado
  const mez = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * c)).join(",")})`;
  const g = Math.floor(k / 2);
  const e1 = f - fr("explica1"); // tirón al decir que solo ataca Windows
  const cortes = k < 18 || (e1 >= 0 && e1 < 7) || azar(g + 3) < 0.05 ? Array.from({ length: 14 }, (_, i) => (azar(g * 13 + i) < 0.6 ? (azar(g * 29 + i) - 0.5) * 260 * (k < 18 ? 1 - k / 24 : e1 >= 0 && e1 < 7 ? 0.6 : 0.2) : 0)) : undefined;
  const golpe = Math.exp(-Math.max(0, k - 13) / 22) * (k >= 13 ? 1 : 0); // destello verde al contestar uname
  const marca = s >= T.explica2;
  const pal = Math.exp(-Math.max(0, f - fr("explica2")) / 12);
  return (
    <Lienzo fondo={k < 13 ? mez([74, 5, 8], [16, 14, 12]) : `rgb(${6 + 8 * golpe},${26 + 62 * golpe},${15 + 34 * golpe})`}>
      <div style={{ position: "absolute", left: MARGEN, top: 58, opacity: 1 - 0.25 * c }}>
        <Banner cw={CW} ch={63} color={mez([255, 36, 24], [104, 62, 58])} sombra="rgba(0,0,0,.45)" cortes={cortes} />
      </div>
      <div style={{ position: "absolute", left: MARGEN, right: MARGEN, top: 575, whiteSpace: "pre", textShadow: "0 0 18px rgba(61,255,139,.4)" }}>
        {k >= 7 ? <div style={{ fontSize: 58, lineHeight: "84px", color: V.verde }}><Prod />uname -a</div> : null}
        {k >= 13 ? (
          <div style={{ fontSize: 64.5, fontWeight: 800, lineHeight: "112px", color: "#5CFFA0" }}>
            <span style={marca ? { background: `rgb(${60 + 160 * pal},255,${139 + 90 * pal})`, color: "#04140A", padding: "8px 0", textShadow: "none" } : undefined}>Linux</span>
            {" prod-eu-01 6.8.0-generic x86_64 GNU/Linux"}
          </div>
        ) : null}
        {k >= 16 ? <div style={{ fontSize: 58, lineHeight: "84px" }}><Prod /><Cursor s={s} desde={T.respuesta} /></div> : null}
      </div>
    </Lienzo>
  );
};

// ---------- tmux ----------
const PX = 1440, PY = 322; // divisiones de los paneles: 75 % izquierdo y tercio de arriba
const FT = 54, LT = 92; // 42 columnas justas en el panel con el foco
const Panel: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS;
  const k = f - fr("panel");
  const a = paso(k, 0, 7);
  const y = 1080 - (1080 - PY) * a;
  const who = tecleado("who", s), reg = tecleado("regalo", s);
  const ya = (e: keyof typeof T, d = 0) => s >= T[e] + d - 1e-4;
  const kb = f - fr("becario_marca");
  const marca = kb >= 0 && !(kb >= 3 && kb < 6); // un parpadeo y se queda
  // dos renglones exactos: el panel tiene 42 columnas
  const COL = 42 - "root@prod-eu-01:~# ".length;
  const r1 = reg.txt.slice(0, COL), r2 = reg.txt.slice(COL);
  const cur = <Cursor s={s} ult={reg.ult} desde={T.who_sale} />;
  const env = f - fr("regalo_enter");
  return (
    <Lienzo fondo="#060D09">
      {/* arriba: lo que queda del susto */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: PY, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: MARGEN + 4, top: 58 - 20 * a, transform: `scale(${1 - 0.6 * a})`, transformOrigin: "0 0", opacity: 0.75 }}>
          <Banner cw={CW} ch={63} color="#68403C" sombra="rgba(0,0,0,.45)" />
        </div>
        <div style={{ position: "absolute", left: MARGEN + 4, top: 246, fontSize: 36, color: V.medio, whiteSpace: "pre", visibility: k > 6 ? "visible" : "hidden" }}>Linux prod-eu-01 6.8.0-generic x86_64 GNU/Linux</div>
      </div>
      {/* panel con el foco */}
      <div style={{ position: "absolute", left: 0, top: y, width: 1920, height: 1080 - PY, background: "#04120A", borderTop: `5px solid ${V.verde}` }}>
        <div style={{ position: "absolute", left: PX, top: 0, bottom: 0, width: 4, background: "#1E5C3A" }} />
        <div style={{ position: "absolute", left: MARGEN, top: 26, width: PX - MARGEN - 10, fontSize: FT, whiteSpace: "pre", color: V.verde, textShadow: "0 0 14px rgba(61,255,139,.3)" }}>
          <Linea lh={LT}><Prod />{who.txt}{ya("who_enter") ? null : <Cursor s={s} ult={who.ult} desde={T.panel} />}</Linea>
          {ya("who_sale") ? <Linea lh={LT} color="#9BE8BC">{"me".padEnd(29) + "pts/0 (03:07)"}</Linea> : null}
          {ya("who_sale") ? (
            <div style={{ height: LT, lineHeight: `${LT}px`, color: marca ? "#120A00" : "#fff", fontWeight: 800, marginLeft: -MARGEN, paddingLeft: MARGEN, width: PX - MARGEN - 2, background: marca ? "#FFC400" : undefined, textShadow: "none" }}>
              {"becario-jose-cyberseguridad  pts/1 (03:02)"}
            </div>
          ) : null}
          {ya("who_sale") ? <Linea lh={LT}><Prod />{r1}{!r2 && !ya("regalo_enter") ? cur : null}</Linea> : ya("who_enter") ? <Linea lh={LT}><Cursor s={0} /></Linea> : null}
          {r2 ? <Linea lh={LT}>{r2}{ya("regalo_enter") ? null : cur}</Linea> : null}
          {env >= 2 ? <Linea lh={LT}><span style={{ background: V.verde, color: "#03140A", textShadow: "none", padding: "4px 14px", fontWeight: 800 }}>enviado a pts/1</span></Linea> : null}
        </div>
        <Carga f={f} />
      </div>
      {/* barra de tmux, apagada: encima cae la etiqueta */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 46, background: "#0B2C1A", color: V.medio, fontSize: 32, lineHeight: "46px", padding: "0 40px", display: "flex", justifyContent: "space-between", whiteSpace: "pre", opacity: a }}>
        <span>[guardia] 0:prod-eu-01*  1:logs</span><span>03:07</span>
      </div>
    </Lienzo>
  );
};
/** panel pequeño de la derecha: uso de CPU bajando (casi fuera de cuadro) */
const Carga: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: PX + 34, top: 34, fontSize: 34, lineHeight: "50px", color: V.medio, whiteSpace: "pre" }}>
    {Array.from({ length: 10 }, (_, i) => {
      const v = 0.12 + 0.5 * azar(i * 7 + Math.floor(f / 8)) * (i < 4 ? 1 : 0.4);
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, height: 54 }}>
          <span>{`cpu${i}`.padEnd(5)}</span>
          <span style={{ width: 250 * v, height: 22, background: v > 0.4 ? V.ambar : V.medio }} />
        </div>
      );
    })}
  </div>
);

export const Portatil: React.FC = () => {
  const f = useCurrentFrame() + RANGO.portatil[0];
  if (f < fr("terminal")) return <Arranque f={f} />;
  if (f < FW - 1) return <Consola f={f} />;
  if (f < FW) return <Lienzo><div style={{ position: "absolute", left: MARGEN, top: 28, fontSize: 42 }}><Cursor s={0} /></div></Lienzo>; // clear
  if (f < fr("respuesta")) return <Wannacry f={f} />;
  if (f < fr("panel")) return <Respuesta f={f} />;
  return <Panel f={f} />;
};
