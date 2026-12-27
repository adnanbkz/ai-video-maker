// Reel "7 comandos para investigar un servidor hackeado", versión Explicación 2D (2026-12-27).
// Misma voz y mismo guion que src/reels/servidor (Gotham); solo cambia la animación.
// Estilo: estilos/explicacion-2d/direccion.md. Piezas tomadas de src/reels/skillssh. Todo se ancla a timing.json.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/barlow-condensed/900.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import TIMING from "../servidor/timing.json";

type Word = { w: string; start: number; end: number };
const words = (TIMING as { words: Word[] }).words;
export const END = words[words.length - 1].end + 1.1;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.$/, "");
// inicio de la n-ésima vez (desde 1) que se dice la palabra
const A = (q: string, n = 1): number => {
  const hits = words.filter((w) => norm(w.w) === norm(q));
  if (!hits[n - 1]) throw new Error(`palabra no encontrada: ${q} #${n}`);
  return hits[n - 1].start;
};

const RED = "#D42A2F";
const INK = "#141414";
const PAPER = "#EEECE8";
const BC = "'Barlow Condensed'";
const PM = "'IBM Plex Mono'";
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = Easing.out(Easing.cubic);
const ramp = (t: number, t0: number, d: number) => ease(clamp((t - t0) / d));
const useT = () => useCurrentFrame() / useVideoConfig().fps;

const useFonts = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all([`800 40px ${BC}`, `900 40px ${BC}`, `500 40px ${PM}`, `600 40px ${PM}`].map((f) => document.fonts.load(f, "AÁ¿0"))).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready;
};

// tamaño con el que una línea llena el ancho de la página
const fit = (s: string, max = 190, weight = 800, width = 936) => {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.font = `${weight} 100px ${BC}`;
  return Math.min(max, Math.floor((width / ctx.measureText(s.toUpperCase()).width) * 100));
};

// ---------- piezas ----------
const Paper: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const seed = Math.floor(useCurrentFrame() / 3) % 7;
  const c = dark ? "#555" : "#2a2a2a";
  const corner = (s: React.CSSProperties) => <div style={{ position: "absolute", width: 44, height: 44, border: `0 solid ${c}`, ...s }} />;
  return (
    <AbsoluteFill
      style={{
        background: dark
          ? "radial-gradient(ellipse at 50% 40%, #1A1A1A 0%, #111 60%, #070707 100%)"
          : "radial-gradient(ellipse at 50% 40%, #F4F2EF 0%, #ECEAE6 60%, #DEDBD6 100%)",
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2' seed='${seed}'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='${dark ? 0.06 : 0.045}'/%3E%3C/svg%3E")`,
        }}
      />
      {corner({ left: 50, top: 200, borderLeftWidth: 3, borderTopWidth: 3 })}
      {corner({ right: 50, top: 200, borderRightWidth: 3, borderTopWidth: 3 })}
      {corner({ left: 50, top: 1620, borderLeftWidth: 3, borderBottomWidth: 3 })}
      {corner({ right: 50, top: 1620, borderRightWidth: 3, borderBottomWidth: 3 })}
    </AbsoluteFill>
  );
};

// etiqueta + titular en dos líneas que suben desde una máscara; la roja entra en `at2`
const Head: React.FC<{ at: number; at2?: number; label: string; l1: string; l2: string; dark?: boolean }> = ({ at, at2, label, l1, l2, dark }) => {
  const t = useT();
  const line = (s: string, t0: number, color: string) => (
    <div style={{ overflow: "hidden", height: 172, display: "flex", alignItems: "flex-end" }}>
      <div style={{ font: `800 ${fit(s)}px/0.94 ${BC}`, color, textTransform: "uppercase", whiteSpace: "nowrap", transform: `translateY(${(1 - ramp(t, t0, 0.25)) * 110}%)` }}>{s}</div>
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 262, font: `600 30px ${PM}`, letterSpacing: 3, color: RED, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 18, height: 18, background: RED }} />
        {label}
      </div>
      <div style={{ position: "absolute", left: 66, top: 308 }}>
        {line(l1, at, dark ? "#F2F0EC" : INK)}
        {line(l2, at2 ?? at + 0.12, RED)}
      </div>
    </>
  );
};

const Card: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const t = useT();
  const k = ramp(t, at, 0.3);
  return <div style={{ opacity: clamp(k * 1.8), transform: `translateY(${(1 - k) * 40}px)`, ...style }}>{children}</div>;
};

const Stack: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 70, width: 940, top: 705, display: "flex", flexDirection: "column", gap: 22 }}>{children}</div>
);

const Row: React.FC<{ ic: string; t1: string; t2?: string; red?: boolean; dark?: boolean; strikeAt?: number }> = ({ ic, t1, t2, red, dark, strikeAt }) => (
  <div style={{ border: `3px solid ${red ? RED : dark ? "#444" : "#222"}`, background: red ? RED : dark ? "#1C1C1C" : "#FAF9F7", padding: "30px 30px", display: "flex", alignItems: "center", gap: 28 }}>
    <div style={{ width: 92, height: 92, background: red ? "#fff" : INK, color: red ? RED : "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: `600 ${ic.length > 3 ? 30 : 38}px ${PM}`, flexShrink: 0 }}>{ic}</div>
    <div>
      <div style={{ position: "relative", display: "inline-block", font: `800 76px/1 ${BC}`, textTransform: "uppercase", whiteSpace: "nowrap", color: red ? "#fff" : dark ? "#eee" : INK }}>
        {t1}
        {strikeAt !== undefined ? <Strike at={strikeAt} color={red ? INK : RED} /> : null}
      </div>
      {t2 ? <div style={{ font: `500 28px ${PM}`, color: red ? "#FFE3E3" : dark ? "#aaa" : "#666", marginTop: 8 }}>{t2}</div> : null}
    </div>
  </div>
);

const Strike: React.FC<{ at: number; color?: string; w?: number }> = ({ at, color = RED, w = 10 }) => {
  const k = ramp(useT(), at, 0.2);
  return <div style={{ position: "absolute", left: -10, top: "50%", height: w, width: `calc(${k * 100}% + ${k * 20}px)`, background: color, transform: "rotate(-2deg)", transformOrigin: "left center" }} />;
};

// terminal recreada: cada línea aparece entera en su momento
type Line = [text: React.ReactNode, at: number, color?: string];
const Term: React.FC<{ lines: Line[]; size?: number; note?: string }> = ({ lines, size = 34, note = "EJEMPLO" }) => {
  const t = useT();
  return (
    <div style={{ background: "#0E0E0E", border: "3px solid #0E0E0E", color: "#eee" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 30px", borderBottom: "2px solid #333", font: `500 24px ${PM}`, letterSpacing: 2, color: "#999" }}>
        <span>TERMINAL</span>
        <span>{note}</span>
      </div>
      <div style={{ padding: "24px 30px 28px", font: `500 ${size}px/1.6 ${PM}`, whiteSpace: "pre" }}>
        {lines.map(([s, at, c], i) => (
          <div key={i} style={{ color: c ?? "#eee", clipPath: `inset(0 ${(1 - ramp(t, at, 0.15)) * 100}% 0 0)` }}>{s}</div>
        ))}
      </div>
    </div>
  );
};
const OUT = "#a8a8a8";
const Hot: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ background: RED, color: "#fff", padding: "2px 8px", margin: "0 -8px" }}>{children}</span>;

const Two: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>{children}</div>;
const Box: React.FC<{ top: string; big: string; sub: string; kind?: "ink" | "red"; raw?: boolean }> = ({ top, big, sub, kind, raw }) => (
  <div style={{ border: `3px solid ${kind === "red" ? RED : "#222"}`, background: kind === "red" ? RED : kind === "ink" ? INK : "#FAF9F7", color: kind ? "#fff" : INK, padding: "28px 30px" }}>
    <div style={{ font: `600 26px ${PM}`, letterSpacing: 2, opacity: 0.75 }}>{top}</div>
    <div style={{ font: `800 ${raw ? 74 : 92}px/1.1 ${BC}`, textTransform: raw ? "none" : "uppercase", whiteSpace: "nowrap", margin: "8px 0" }}>{big}</div>
    <div style={{ font: `500 26px/1.35 ${PM}`, opacity: 0.85 }}>{sub}</div>
  </div>
);
const Verdict: React.FC<{ children: string }> = ({ children }) => (
  <div style={{ background: RED, padding: "26px 32px 34px", font: `900 ${fit(children, 180, 900, 872)}px/0.95 ${BC}`, color: "#fff", textTransform: "uppercase", whiteSpace: "nowrap" }}>{children}</div>
);

// ---------- escenas ----------
const HookArt: React.FC<{ push?: number }> = ({ push = 1 }) => (
  <>
    <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 548px, 0 768px)", background: PAPER }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 25%" }}>
        <div style={{ position: "absolute", left: 70, top: 256, font: `600 30px ${PM}`, letterSpacing: 3, color: "#555" }}>LO QUE TE PIDE EL CUERPO</div>
        <div style={{ position: "absolute", left: 70, top: 318, background: INK, color: "#fff", padding: "30px 40px", font: `600 76px ${PM}`, whiteSpace: "pre" }}>$ sudo reboot</div>
      </AbsoluteFill>
    </AbsoluteFill>
    <AbsoluteFill style={{ clipPath: "polygon(0 780px, 100% 560px, 100% 1180px, 0 1180px)", background: "#1B1B1B" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 55%" }}>
        <div style={{ position: "absolute", right: 70, top: 690, font: `600 30px ${PM}`, letterSpacing: 3, color: "#aaa" }}>LO QUE HABÍA DENTRO</div>
        <div style={{ position: "absolute", left: 70, top: 800, width: 940, font: `500 35px/1.75 ${PM}`, color: "#ddd", whiteSpace: "pre" }}>
          <div>ESTAB  203.0.113.66:4444  sh</div>
          <div>/proc/2211/exe  (deleted)</div>
          <div>/tmp/.x  en memoria</div>
          <div>www-data  pid 2211</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
    <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={0} y1={774} x2={1080} y2={554} stroke="#fff" strokeWidth={10} />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1180, bottom: 0, background: "#0B0B0B" }} />
  </>
);

const Hook: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      <HookArt push={1 + t * 0.012} />
      <div style={{ position: "absolute", left: 70, top: 1212, font: `800 110px/1 ${BC}`, color: "#cfcfcf", textTransform: "uppercase" }}>
        <span style={{ position: "relative", display: "inline-block" }}>
          Reiniciar
          <Strike at={A("impulso")} w={14} />
        </span>
      </div>
      <div style={{ position: "absolute", left: 66, top: 1340, font: `900 ${fit("borra pruebas", 220, 900)}px/0.95 ${BC}`, color: RED, textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${1 + 0.05 * Math.sin(Math.PI * clamp((t - A("borra")) / 0.3))})`, transformOrigin: "left center" }}>borra pruebas</div>
    </AbsoluteFill>
  );
};

const Pierdes: React.FC = () => (
  <>
    <Head at={A("reiniciar")} at2={A("mata")} label="QUÉ PIERDES" l1="Reinicias y" l2="se esfuma" />
    <Stack>
      <Card at={A("conexiones") - 0.1}>
        <Row ic="↔" t1="Sus conexiones" t2="quién está dentro ahora mismo" strikeAt={A("atacante")} />
      </Card>
      <Card at={A("vive") - 0.1}>
        <Row ic="RAM" red t1="Lo que vive en memoria" t2="programas que ya no están en el disco" strikeAt={A("memoria") + 0.1} />
      </Card>
    </Stack>
  </>
);

const Siete: React.FC = () => {
  const t = useT();
  const k = ramp(t, A("siete") - 0.05, 0.25);
  return (
    <>
      <Head at={A("asi")} at2={A("reinicies") - 0.1} label="QUÉ HACER" l1="Quieto:" l2="no reinicies" />
      <div style={{ position: "absolute", left: 60, top: 690, display: "flex", alignItems: "flex-end", gap: 40, opacity: k > 0 ? 1 : 0, transform: `scale(${1.15 - 0.15 * k})`, transformOrigin: "left bottom" }}>
        <div style={{ font: `900 640px/0.78 ${BC}`, color: RED }}>7</div>
        <div style={{ font: `800 138px/0.9 ${BC}`, color: INK, textTransform: "uppercase" }}>
          comandos
        </div>
      </div>
      <Card at={A("caza") - 0.1} style={{ position: "absolute", left: 70, width: 940, top: 1270 }}>
        <Row ic="07" t1="Caza programas falsos" t2="quédate hasta el último" />
      </Card>
    </>
  );
};

const C1: React.FC = () => (
  <>
    <Head at={A("ss")} label="1 DE 7 · CONEXIONES" l1="Mira quién" l2="está conectado" />
    <Stack>
      <Card at={A("ss") + 0.15}>
        <Term
          note="EJEMPLO · RESUMIDO"
          lines={[
            ["$ ss -tnp", A("ss") + 0.3],
            ["ESTAB  10.0.0.4:22         sshd", A("conexion") - 0.15, OUT],
            ["ESTAB  10.0.0.9:443        nginx", A("conexion") + 0.05, OUT],
            [<>ESTAB  203.0.113.66:4444  <Hot>sh</Hot></>, A("conexion") + 0.25],
          ]}
          size={40}
        />
      </Card>
      <Card at={A("proceso") - 0.15}>
        <Row ic="pid" red t1="Conexión = proceso" t2="ves qué programa la abrió" />
      </Card>
    </Stack>
  </>
);

const C1b: React.FC = () => {
  const t = useT();
  const k = ramp(t, A("ip") - 0.35, 0.4);
  return (
    <>
      <Head at={A("usuario")} at2={A("4444") - 0.05} label="MALA SEÑAL" l1="Tu web llama" l2="al puerto 4444" />
      <Stack>
        <div style={{ position: "relative", height: 330 }}>
          <Card at={A("usuario")} style={{ position: "absolute", left: 0, top: 0, width: 365 }}>
            <Box top="TU SERVIDOR" big="www-data" raw sub="el usuario de la web" />
          </Card>
          <svg width={230} height={120} style={{ position: "absolute", left: 365, top: 90, overflow: "visible" }}>
            <line x1={14} y1={60} x2={14 + 170 * k} y2={60} stroke={RED} strokeWidth={10} opacity={k > 0 ? 1 : 0} />
            <path d="M 0 -26 L 34 0 L 0 26 Z" fill={RED} transform={`translate(${180 * k}, 60)`} opacity={k > 0.05 ? 1 : 0} />
          </svg>
          <Card at={A("4444") - 0.05} style={{ position: "absolute", left: 365, top: 28, width: 230, textAlign: "center" }}>
            <div style={{ font: `900 84px/1 ${BC}`, color: RED }}>4444</div>
          </Card>
          <Card at={A("ip") - 0.05} style={{ position: "absolute", right: 0, top: 0, width: 345 }}>
            <Box top="203.0.113.66" big="IP rara" sub="no es tuya ni la conoces" kind="ink" />
          </Card>
        </div>
        <Card at={A("reverse") - 0.1}>
          <Verdict>= Reverse shell</Verdict>
        </Card>
        <Card at={A("shell") + 0.05}>
          <div style={{ font: `500 32px/1.4 ${PM}`, color: "#444" }}>Tu servidor llama al atacante y le obedece.</div>
        </Card>
      </Stack>
    </>
  );
};

const C2: React.FC = () => (
  <>
    <Head at={A("busca")} at2={A("ram") - 0.4} label="2 DE 7 · MEMORIA" l1="Borrado, pero" l2="sigue vivo" />
    <Stack>
      <Card at={A("busca") + 0.15}>
        <Term
          size={36}
          lines={[
            ["$ ls -l /proc/*/exe | grep deleted", A("busca") + 0.3],
            [<>/proc/2211/exe -&gt; /tmp/.x <Hot>(deleted)</Hot></>, A("borrados")],
          ]}
        />
      </Card>
      <Card at={A("rescatalos") - 0.1}>
        <div style={{ background: RED, color: "#fff", padding: "28px 32px" }}>
          <div style={{ font: `800 96px/1 ${BC}`, textTransform: "uppercase" }}>Rescátalo</div>
          <div style={{ font: `600 38px ${PM}`, marginTop: 14, whiteSpace: "pre" }}>$ cp /proc/2211/exe ./muestra</div>
        </div>
      </Card>
    </Stack>
  </>
);

const C3: React.FC = () => (
  <>
    <Head at={A("si", 2)} at2={A("sospecha") - 0.05} label="3 DE 7 · PRELOAD" l1="Si existe," l2="sospecha" />
    <Stack>
      <Card at={A("existe")}>
        <Term
          size={40}
          lines={[
            ["$ cat /etc/ld.so.preload", A("existe") + 0.15],
            ["/usr/local/lib/libhide.so", A("preload") + 0.1, "#fff"],
          ]}
        />
      </Card>
      <Card at={A("rootkit") - 0.1}>
        <Row ic="!" t1="Puede ser un rootkit" t2="en un sistema normal no suele existir" />
      </Card>
      <Card at={A("mentir") - 0.1}>
        <Verdict>ps te miente</Verdict>
      </Card>
    </Stack>
  </>
);

const C4: React.FC = () => {
  const t = useT();
  const n = Math.round(4096 * ramp(t, A("cero") - 0.35, 0.7));
  return (
    <>
      <Head at={A("si", 3)} at2={A("kernel") - 0.4} label="4 DE 7 · KERNEL" l1="Si no es cero" l2="algo lo ha tocado" />
      <Stack>
        <Card at={A("tainted")}>
          <div style={{ background: "#0E0E0E", color: "#eee", padding: "22px 30px", font: `500 38px ${PM}` }}>$ cat /proc/sys/kernel/tainted</div>
        </Card>
        <div style={{ position: "relative", height: 330, opacity: t >= A("cero") - 0.35 ? 1 : 0 }}>
          <div style={{ position: "absolute", left: -8, top: -6, font: `900 400px/0.85 ${BC}`, color: RED }}>{n}</div>
          <div style={{ position: "absolute", right: 0, top: 20, font: `500 26px/1.4 ${PM}`, color: "#666", textAlign: "right" }}>
            EJEMPLO
            <br />0 = limpio
          </div>
        </div>
        <Two>
          <Card at={A("rootkit", 2) - 0.1}>
            <Box top="PUEDE SER" big="Rootkit" sub="alguien se esconde ahí" kind="ink" />
          </Card>
          <Card at={A("driver") - 0.1}>
            <Box top="O TAMBIÉN" big="Un driver" sub="legítimo, como NVIDIA" />
          </Card>
        </Two>
      </Stack>
    </>
  );
};

const C5: React.FC = () => (
  <>
    <Head at={A("en", 3)} at2={A("llave") - 0.1} label="5 DE 7 · LLAVES" l1="Una llave que" l2="no es tuya" />
    <Stack>
      <Card at={A("authorized")}>
        <Term
          size={33}
          lines={[
            ["$ find /root /home -name authorized_keys", A("authorized") + 0.1],
            ["ssh-ed25519 AAAAC3…k9  admin@oficina", A("authorized") + 0.6, OUT],
            [<>ssh-ed25519 AAAAC3…x7  <Hot>root@vps-77</Hot></>, A("llave")],
          ]}
        />
      </Card>
      <Card at={A("contrasena") - 0.25}>
        <Row ic="→" t1="Entra sin contraseña" t2="la llave ya le abre la puerta" />
      </Card>
      <Card at={A("sobrevive") - 0.05}>
        <Row ic="↻" red t1="Sobrevive al reinicio" t2="reiniciar no lo echa" />
      </Card>
    </Stack>
  </>
);

const C6: React.FC = () => (
  <>
    <Head at={A("getcap")} at2={A("root") - 0.1} label="6 DE 7 · PERMISOS" l1="Un Python" l2="con root" />
    <Stack>
      <Card at={A("getcap") + 0.1}>
        <Term
          size={36}
          lines={[
            ["$ getcap -r / 2>/dev/null", A("getcap") + 0.25],
            [<>/tmp/.cache/python3 <Hot>cap_setuid=ep</Hot></>, A("python") - 0.05],
          ]}
        />
      </Card>
      <Card at={A("suid") - 0.15}>
        <Row ic="SUID" t1="El escaneo de siempre" t2="find / -perm -4000" strikeAt={A("suid") + 0.45} />
      </Card>
      <Card at={A("suid") + 0.5}>
        <Verdict>no lo ve</Verdict>
      </Card>
    </Stack>
  </>
);

const C7: React.FC = () => (
  <>
    <Head at={A("y", 5)} at2={A("gestor") - 0.1} label="7 DE 7 · PAQUETES" l1="Compara con" l2="el original" />
    <Stack>
      <Card at={A("ultimo", 2)}>
        <Two>
          <Box top="DEBIAN / UBUNTU" big="dpkg -V" raw sub="revisa los paquetes" kind="ink" />
          <Box top="RED HAT / FEDORA" big="rpm -Va" raw sub="lo mismo, otra familia" />
        </Two>
      </Card>
      <Card at={A("conoce") - 0.05}>
        <Row ic="✓" red t1="Conoce cada archivo" t2="guarda la huella de cómo salió de fábrica" />
      </Card>
    </Stack>
  </>
);

const C7b: React.FC = () => (
  <>
    <Head at={A("si", 4)} at2={A("cambiado") - 0.1} label="MALA SEÑAL" l1="Tu sshd ha" l2="cambiado" />
    <Stack>
      <Card at={A("sshd")}>
        <Term
          size={40}
          lines={[
            ["$ dpkg -V openssh-server", A("sshd") + 0.1],
            [<><Hot>??5??????</Hot>   /usr/sbin/sshd</>, A("sshd") + 0.6],
          ]}
        />
      </Card>
      <Card at={A("cambiado") - 0.1}>
        <Row ic="5" t1="La huella no cuadra" t2="ese 5 es la suma MD5 distinta" />
      </Card>
      <Card at={A("troyano") - 0.1}>
        <Verdict>= Troyano</Verdict>
      </Card>
    </Stack>
  </>
);

const Ojo: React.FC = () => (
  <>
    <Head at={A("ojo")} at2={A("falsear") - 0.1} label="OJO" l1="Con root se" l2="falsea todo" dark />
    <Stack>
      <Card at={A("atacante", 2) - 0.1}>
        <Row ic="#" dark t1="El atacante es root" t2="manda tanto como tú" />
      </Card>
      <Card at={A("falsear") - 0.05}>
        <Row ic="✓" dark t1="«Todo correcto»" t2="lo que te diga la terminal" strikeAt={A("esto") - 0.15} />
      </Card>
    </Stack>
  </>
);

const Manda: React.FC = () => {
  const t = useT();
  const k = ramp(t, A("sistemas"), 0.7);
  const press = t >= A("pulse") + 0.05 ? 0.97 : 1;
  return (
    <>
      <Head at={A("mandaselo")} at2={A("sistemas") - 0.1} label="AL DE SISTEMAS" l1="Mándaselo" l2="antes de esto" />
      <Card at={A("sistemas")} style={{ position: "absolute", left: 70, top: 740, width: 940 }}>
        <div style={{ border: "3px solid #222", background: "#FAF9F7", padding: "44px 44px 52px" }}>
          <div style={{ font: `600 32px ${PM}`, color: "#555", marginBottom: 32 }}>El servidor va raro. ¿Qué hacemos?</div>
          <div style={{ position: "relative", background: INK, color: "#fff", font: `800 170px/1 ${BC}`, textTransform: "uppercase", textAlign: "center", padding: "34px 0 48px", transform: `scale(${press})` }}>
            <span style={{ position: "relative" }}>
              Reiniciar
              <Strike at={A("reiniciar", 2) + 0.05} w={18} />
            </span>
          </div>
        </div>
        <svg width={90} height={110} viewBox="0 0 18 22" style={{ position: "absolute", left: 780 - 60 * k, top: 420 - 130 * k }}>
          <path d="M1 1 L1 17 L5 13.4 L8 20 L11 18.7 L8 12.4 L13.4 12.2 Z" fill="#fff" stroke="#111" strokeWidth={1.3} />
        </svg>
      </Card>
    </>
  );
};

const CMDS = ["ss -tnp", "ls -l /proc/*/exe | grep deleted", "cat /etc/ld.so.preload", "cat /proc/sys/kernel/tainted", "find /root /home -name authorized_keys", "getcap -r / 2>/dev/null", "dpkg -V   (o rpm -Va)"];
const Final: React.FC = () => (
  <>
    <Head at={A("sigueme")} at2={A("noticiasde.ia") - 0.1} label="GUÁRDATE LOS 7" l1="Sígueme en" l2="noticiasde.ia" dark />
    <div style={{ position: "absolute", left: 70, width: 940, top: 705 }}>
      {CMDS.map((c, i) => (
        <Card key={c} at={A("noticiasde.ia") + 0.35 + i * 0.22}>
          <div style={{ display: "flex", alignItems: "center", gap: 28, borderTop: "2px solid #444", padding: "20px 0" }}>
            <div style={{ font: `900 68px/1 ${BC}`, color: i === 6 ? RED : "#F2F0EC", width: 50 }}>{i + 1}</div>
            <div style={{ font: `500 36px ${PM}`, color: "#eee", whiteSpace: "pre" }}>{c}</div>
          </div>
        </Card>
      ))}
    </div>
  </>
);

// ---------- montaje: inicio, escena, fondo negro, corte seco (si no, pasa página) ----------
const SCENES: { at: number; C: React.FC; dark?: boolean; cut?: boolean }[] = [
  { at: A("reiniciar"), C: Pierdes },
  { at: A("asi"), C: Siete },
  { at: A("ss"), C: C1 },
  { at: A("usuario") - 0.1, C: C1b, cut: true },
  { at: A("busca"), C: C2 },
  { at: A("si", 2), C: C3 },
  { at: A("si", 3), C: C4 },
  { at: A("en", 3), C: C5 },
  { at: A("getcap"), C: C6 },
  { at: A("y", 5), C: C7 },
  { at: A("si", 4), C: C7b, cut: true },
  { at: A("ojo"), C: Ojo, dark: true, cut: true },
  { at: A("mandaselo"), C: Manda },
  { at: A("sigueme"), C: Final, dark: true },
];
const PRE = 0.15; // la hoja nueva entra un poco antes de la palabra

const Page: React.FC<{ i: number }> = ({ i }) => {
  const t = useT();
  if (i < 0) return <Hook />;
  const { at, C, dark } = SCENES[i];
  const to = SCENES[i + 1]?.at ?? END;
  return (
    <AbsoluteFill>
      <Paper dark={dark} />
      <AbsoluteFill style={{ transform: `scale(${1 + 0.012 * clamp((t - at) / (to - at))})`, transformOrigin: "50% 40%" }}>
        <C />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Servidor2D: React.FC = () => {
  const t = useT();
  const ready = useFonts();
  const idx = SCENES.filter((s) => t >= s.at - (s.cut ? 0.03 : PRE)).length - 1;
  const cur = SCENES[idx];
  const k = !cur || cur.cut ? 1 : ramp(t, cur.at - PRE, 0.3);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      {ready ? (
        <>
          {k < 1 ? <Page i={idx - 1} /> : null}
          <AbsoluteFill style={{ transform: `translateY(${(1 - k) * 1920}px)`, boxShadow: k < 1 ? "0 -6px 0 #111" : undefined }}>
            <Page i={idx} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "#000", opacity: clamp((t - (END - 0.4)) / 0.4) }} />
        </>
      ) : null}
      <Audio src={staticFile("mix/servidor-hackeado-2d.wav")} />
    </AbsoluteFill>
  );
};

export const Servidor2DPortada: React.FC = () => {
  const ready = useFonts();
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      <HookArt />
      <div style={{ position: "absolute", left: 66, top: 1205, font: `900 ${fit("¿Hackeado?", 200, 900)}px/0.95 ${BC}`, color: "#F2F0EC", textTransform: "uppercase" }}>¿Hackeado?</div>
      <div style={{ position: "absolute", left: 66, top: 1395, font: `900 ${fit("No reinicies", 230, 900)}px/0.95 ${BC}`, color: RED, textTransform: "uppercase", whiteSpace: "nowrap" }}>No reinicies</div>
    </AbsoluteFill>
  );
};
