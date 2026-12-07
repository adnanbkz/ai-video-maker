// Escenas de los vídeos de protocolos. Cada escena recibe los tiempos (s) de las palabras que la mueven, así sirven
// para el vídeo largo y para el corto. Zona de dibujo: y≈360–1000 a todo lo ancho y x≥420 hasta y≈1420
// (la mascota ocupa abajo a la izquierda y el subtítulo va en y≈1500).
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { Abs, K, SANS, MONO, clamp01, ease, useSp, useT, Burst, Sparks, FollowPhone } from "../kit/motion";
import {
  Arrow, Block, Browser, Chip, CREAM, Envelope, Eye, FiveGhosts, INK, Key, Laptop, Lock, PC, PIX, PixHand, PixTitle,
  Packet, Pop, PROTOS, Puzzle, Rack, RefImg, RetroPC, rnd,
} from "./kit";

const between = (a: number, b: number, p: number) => a + (b - a) * p;

// 1. Gancho largo: un "5" pixel gigante y cinco desconocidos pasándose tu mensaje
export const SHook5: React.FC<{ five: number; ghosts: number }> = ({ five, ghosts }) => {
  const { t } = useT();
  const sp = useSp();
  const p = sp(five, 200, 11);
  return (
    <AbsoluteFill>
      <Abs style={{ left: 0, right: 0, top: 360, textAlign: "center", transform: `scale(${0.4 + 0.6 * p}) translateY(${Math.sin(t * 2) * 6}px)`, opacity: clamp01(p * 2) }}>
        <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 340, lineHeight: 1, color: CREAM, textShadow: `0 0 60px ${K.amber}aa, 0 14px 0 rgba(0,0,0,0.45)` }}>5</div>
        <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 52, color: K.amber, letterSpacing: 6, marginTop: 6 }}>PROTOCOLOS</div>
      </Abs>
      <FiveGhosts at={ghosts} y={960} />
    </AbsoluteFill>
  );
};

// 2. El navegador escribe la web… y no sabe dónde está
export const SBrowser: React.FC<{ typeAt: number; q: number }> = ({ typeAt, q }) => {
  const { t } = useT();
  const sp = useSp();
  const pq = sp(q, 220, 10);
  const wob = t > q ? Math.sin((t - q) * 5) * 6 : 0;
  return (
    <AbsoluteFill>
      <Browser x={560} y={640} w={860} h={500} url="wikipedia.org" typeAt={typeAt}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center", fontFamily: SANS, fontSize: 30, color: CREAM, opacity: 0.35 }}>Buscar o escribir una URL</div>
      </Browser>
      {t > q - 0.05 ? (
        <Abs style={{ left: 640, top: 760, transform: `scale(${pq}) rotate(${wob}deg)`, opacity: clamp01(pq * 2) }}>
          <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 300, color: K.amber, textShadow: `0 0 50px ${K.amber}, 0 12px 0 rgba(0,0,0,0.5)` }}>?</div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 3. Los ordenadores usan números: la dirección IP, como la de un paquete
export const SNumbers: React.FC<{ nums: number; ip: number; paquete: number; aprender?: number }> = ({ nums, ip, paquete, aprender }) => {
  const { t } = useT();
  const link = ease(t, nums - 0.6, 0.6);
  const fly = clamp01((t - nums) / 1.2);
  const toEnv = ease(t, paquete - 0.3, 0.5);
  const rain = aprender !== undefined ? ease(t, aprender - 0.2, 0.4) : 0;
  return (
    <AbsoluteFill>
      <RetroPC x={250} y={560} s={0.9} label="tu ordenador" />
      <Rack x={850} y={560} s={0.9} label="wikipedia" />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={390} y1={540} x2={390 + (760 - 390) * link} y2={540} stroke={PC.IP} strokeWidth={5} strokeDasharray="12 12" strokeDashoffset={-t * 60} opacity={0.8} />
      </svg>
      {fly > 0 && toEnv < 1 ? (
        <Abs style={{ left: between(390, 640, fly) - 200, width: 400, top: 430 - Math.sin(fly * Math.PI) * 60, textAlign: "center", opacity: 1 - toEnv }}>
          <span style={{ fontFamily: PIX, fontWeight: 700, fontSize: 40, color: INK, background: PC.IP, borderRadius: 8, padding: "4px 14px", boxShadow: `0 0 30px ${PC.IP}` }}>185.15.58.224</span>
        </Abs>
      ) : null}
      {t > ip - 0.05 ? <Chip at={ip} x={540} y={830} color={PC.IP} solid size={38}>IP</Chip> : null}
      {toEnv > 0 ? (
        <div style={{ opacity: toEnv, transform: `translateY(${(1 - toEnv) * 80}px)` }}>
          <Envelope x={720} y={1140} w={420} rot={-5} to="185.15.58.224" stamp="IP" color={PC.IP} />
        </div>
      ) : null}
      {rain > 0 ? (
        <>
          {Array.from({ length: 18 }).map((_, i) => {
            const y = ((t - aprender!) * (300 + rnd(i) * 300) + rnd(i + 5) * 400) % 900;
            return (
              <div key={i} style={{ position: "absolute", left: 60 + rnd(i * 3) * 960, top: 380 + y, fontFamily: PIX, fontWeight: 700, fontSize: 34 + rnd(i) * 20, color: PC.IP, opacity: 0.6 * rain }}>
                {Math.floor(rnd(i * 7) * 255)}
              </div>
            );
          })}
          <Pop at={aprender! + 0.4} style={{ left: 540, top: 700, transform: "translate(-50%,-50%) rotate(-8deg)" }}>
            <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 70, color: K.red, border: `7px solid ${K.red}`, borderRadius: 14, padding: "4px 26px", background: "rgba(14,10,34,0.8)" }}>¡NO!</div>
          </Pop>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 4. DNS: la agenda de internet
const ROWS = [
  ["wikidata.org", "185.15.59.224"],
  ["wikimedia.org", "185.15.58.226"],
  ["wikipedia.org", "185.15.58.224"],
  ["wired.com", "151.101.2.194"],
  ["youtube.com", "142.250.200.14"],
  ["instagram.com", "157.240.5.174"],
];
export const SDNS: React.FC<{ title: number; agenda: number; nombre: number; devuelve: number }> = ({ title, agenda, nombre, devuelve }) => {
  const { t } = useT();
  const sp = useSp();
  const book = sp(agenda - 0.1, 150, 14);
  const hl = ease(t, nombre, 0.3);
  const out = ease(t, devuelve, 0.6, Easing.out(Easing.back(1.4)));
  return (
    <AbsoluteFill>
      <PixTitle at={title} text="DNS" sub="Domain Name System" color={PC.DNS} y={360} size={150} />
      <Abs style={{ left: 120, top: 640, width: 840, transform: `translateY(${(1 - book) * 300}px) rotate(${(1 - book) * 6}deg)`, opacity: clamp01(book * 2) }}>
        <div style={{ background: "linear-gradient(180deg,#fff6e3,#f1e3c2)", border: `6px solid ${PC.DNS}`, borderRadius: 18, padding: "22px 28px", boxShadow: `0 30px 70px rgba(0,0,0,0.5), 0 0 40px ${PC.DNS}55` }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: PIX, fontSize: 24, color: "#8a6a2a", marginBottom: 10 }}>
            <span>W</span>
            <span>nombre → IP</span>
          </div>
          {ROWS.map(([n, ip], i) => {
            const me = i === 2;
            return (
              <div key={n} style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 32, padding: "8px 14px", borderRadius: 8, color: INK, background: me ? `rgba(255,181,71,${0.85 * hl})` : "transparent", borderTop: i ? "2px solid rgba(0,0,0,0.08)" : "none", transform: me ? `scale(${1 + 0.05 * hl})` : undefined }}>
                <span>{n}</span>
                <span style={{ opacity: me ? 1 : 0.7 }}>{ip}</span>
              </div>
            );
          })}
        </div>
      </Abs>
      {out > 0 ? (
        <>
          <Abs style={{ left: 760 - 220, width: 440, top: 1150 + (1 - out) * -300, textAlign: "center", opacity: clamp01(out * 2), transform: `scale(${0.6 + 0.4 * out})` }}>
            <span style={{ fontFamily: PIX, fontWeight: 700, fontSize: 52, color: INK, background: PC.DNS, borderRadius: 10, padding: "6px 18px", boxShadow: `0 0 40px ${PC.DNS}` }}>185.15.58.224</span>
          </Abs>
          <Sparks at={devuelve + 0.3} x={760} y={1180} color={PC.DNS} n={12} dist={240} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 5. IP: el mensaje se trocea en paquetitos con la dirección escrita; el cable ethernet se conecta
export const SIPPackets: React.FC<{ title: number; trocean: number; direccion?: number }> = ({ title, trocean, direccion }) => {
  const { t } = useT();
  const plug = ease(t, title - 0.6, 0.7, Easing.out(Easing.back(1.3)));
  const split = ease(t, trocean, 0.7, Easing.inOut(Easing.cubic));
  const tags = direccion !== undefined ? ease(t, direccion, 0.4) : ease(t, trocean + 0.8, 0.4);
  return (
    <AbsoluteFill>
      <PixTitle at={title} text="IP" sub="Internet Protocol" color={PC.IP} y={360} size={150} />
      <RetroPC x={250} y={700} s={0.75} glow={plug > 0.9 ? `${PC.IP}66` : undefined} />
      <RefImg src="ethernet.png" x={250} y={1000 - plug * 120} w={170} glow={PC.IP} />
      {Array.from({ length: 6 }).map((_, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x0 = 480 + i * 85;
        const y0 = 760;
        const x1 = 530 + col * 200;
        const y1 = 690 + row * 230;
        const x = between(x0, x1, split);
        const y = between(y0, y1, split) + Math.sin(t * 3 + i) * 6 * split;
        return (
          <React.Fragment key={i}>
            {split < 0.02 ? null : <Packet x={x} y={y} s={1.1} color={PC.IP} label={String(i + 1)} rot={Math.sin(i * 2) * 6 * split} />}
            {tags > 0 ? (
              <div style={{ position: "absolute", left: x - 70, width: 140, top: y + 52, textAlign: "center", opacity: tags }}>
                <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, color: CREAM, background: "rgba(14,10,34,0.9)", border: `2px solid ${PC.IP}`, borderRadius: 6, padding: "2px 6px" }}>→185.15.58.224</span>
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {split < 1 ? (
        <Abs style={{ left: 440, width: 560, top: 720, opacity: 1 - split }}>
          <div style={{ height: 84, borderRadius: 14, background: PC.IP, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 32, color: INK, boxShadow: `0 0 30px ${PC.IP}88` }}>GET wikipedia.org/</div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 6. Routers: relevo de paquetes por medio mundo (con el mundo wifi de Adnan)
const NODES: [number, number][] = [
  [160, 560], [380, 470], [330, 760], [600, 580], [560, 860], [820, 470], [900, 760], [760, 1060], [980, 1000], [520, 1180], [900, 1300],
];
const EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [3, 6], [4, 6], [4, 7], [5, 6], [6, 8], [7, 8], [7, 9], [8, 10], [9, 10]];
const PATH = [0, 1, 3, 6, 8, 10];
export const SRouters: React.FC<{ routers: number; relevo: number; mundo?: number }> = ({ routers, relevo, mundo }) => {
  const { t } = useT();
  const sp = useSp();
  const build = ease(t, routers - 0.6, 0.8);
  const globe = sp(mundo ?? relevo + 0.3, 140, 12);
  const prog = clamp01((t - routers) / Math.max(1.6, (mundo ?? relevo) + 0.8 - routers)) * (PATH.length - 1);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 640 - 220, top: 820 - 220, width: 440, height: 440, opacity: clamp01(globe * 2) * 0.95, transform: `scale(${globe}) rotate(${t * 4}deg)` }}>
        <RefImg src="mundo_wifi.png" x={220} y={220} w={440} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {EDGES.map(([a, b], i) => {
          const [x1, y1] = NODES[a];
          const [x2, y2] = NODES[b];
          const onPath = PATH.some((n, k) => k < PATH.length - 1 && ((PATH[k] === a && PATH[k + 1] === b) || (PATH[k] === b && PATH[k + 1] === a)) && prog > k);
          return <line key={i} x1={x1} y1={y1} x2={between(x1, x2, build)} y2={between(y1, y2, build)} stroke={onPath ? PC.IP : "rgba(220,210,255,0.3)"} strokeWidth={onPath ? 8 : 3} strokeDasharray={onPath ? undefined : "8 10"} style={onPath ? { filter: `drop-shadow(0 0 10px ${PC.IP})` } : undefined} />;
        })}
      </svg>
      {NODES.map(([x, y], i) => {
        const p = sp(routers - 0.6 + i * 0.05, 200, 12);
        const lit = PATH.indexOf(i) >= 0 && prog >= PATH.indexOf(i);
        return (
          <div key={i} style={{ position: "absolute", left: x - 42, top: y - 26, width: 84, height: 52, transform: `scale(${p})`, opacity: clamp01(p * 2) }}>
            <div style={{ position: "absolute", left: 16, top: -18, width: 6, height: 22, background: "#cfd6ff", borderRadius: 3 }} />
            <div style={{ position: "absolute", right: 16, top: -18, width: 6, height: 22, background: "#cfd6ff", borderRadius: 3 }} />
            <div style={{ width: 84, height: 40, borderRadius: 10, background: lit ? "#3a2552" : "#262447", border: `3px solid ${lit ? PC.IP : "#5a58a0"}`, boxShadow: lit ? `0 0 20px ${PC.IP}` : "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              {[0, 1, 2].map((k) => (
                <div key={k} style={{ width: 8, height: 8, borderRadius: 4, background: lit ? PC.IP : "#7d7bc4", opacity: Math.sin(t * 8 + k + i) > 0 ? 1 : 0.4 }} />
              ))}
            </div>
          </div>
        );
      })}
      {(() => {
        const k = Math.min(PATH.length - 2, Math.floor(prog));
        const f = prog - k;
        const [x1, y1] = NODES[PATH[k]];
        const [x2, y2] = NODES[PATH[k + 1]];
        if (t < routers) return null;
        return <Packet x={between(x1, x2, Easing.inOut(Easing.cubic)(f))} y={between(y1, y2, Easing.inOut(Easing.cubic)(f)) - 50} s={0.8} color={PC.IP} label="1" />;
      })()}
    </AbsoluteFill>
  );
};

// 7. TCP: paquetes perdidos y desordenados → completos y en orden
export const SOrder: React.FC<{ pierde: number; desord?: number; title: number; orden: number }> = ({ pierde, desord, title, orden }) => {
  const { t } = useT();
  const lost = ease(t, pierde + 0.1, 0.6);
  const shake = desord !== undefined && t > desord && t < orden ? Math.sin(t * 30) * 6 : 0;
  const sort = ease(t, orden, 0.8, Easing.inOut(Easing.cubic));
  const back = ease(t, orden + 0.2, 0.7, Easing.out(Easing.back(1.4)));
  const startOrder = [3, 1, 4, 2];
  return (
    <AbsoluteFill>
      <PixTitle at={title} text="TCP" sub="Transmission Control Protocol" color={PC.TCP} y={360} size={150} />
      {startOrder.map((n, i) => {
        const x0 = 330 + i * 170;
        const x1 = 330 + (n - 1) * 170;
        const x = between(x0, x1, sort);
        if (n === 2) {
          const y = 780 + lost * 500 * (1 - back);
          return (
            <React.Fragment key={n}>
              <Packet x={x} y={780} s={1.5} color={PC.TCP} label="2" ghost />
              <Packet x={x + (1 - back) * lost * 120} y={y} s={1.5} color={back > 0 ? PC.TCP : K.red} label="2" rot={lost * 50 * (1 - back)} o={1 - lost * 0.6 * (1 - back)} />
            </React.Fragment>
          );
        }
        return <Packet key={n} x={x + (i % 2 ? shake : -shake)} y={780 + (i % 2 ? -shake : shake) + Math.sin(sort * Math.PI) * -60 * (n === 4 ? 1 : 0)} s={1.5} color={PC.TCP} label={String(n)} rot={(1 - sort) * (i % 2 ? 8 : -8)} />;
      })}
      {lost > 0.5 && back < 0.1 ? <Chip at={pierde + 0.4} x={760} y={1180} color={K.red}>PERDIDO</Chip> : null}
      {back > 0.8 ? <Sparks at={orden + 0.6} x={585} y={780} color={PC.TCP} n={14} dist={360} /> : null}
    </AbsoluteFill>
  );
};

// 8. El saludo en tres pasos (diagrama de Adnan, animado): SYN → SYN-ACK → ACK
export const SHandshake: React.FC<{ mano: number; syn: number; synack: number; ack: number; pasos: number; falta?: number; pedir?: number }> = ({ mano, syn, synack, ack, pasos, falta, pedir }) => {
  const { t } = useT();
  const sp = useSp();
  const L = 450;
  const R = 920;
  const lines = ease(t, mano - 1.2, 0.6);
  const hands = ease(t, mano - 0.3, 0.7, Easing.inOut(Easing.cubic));
  const shakeH = t > pasos ? Math.sin((t - pasos) * 16) * 10 * (1 - ease(t, pasos + 1, 0.4)) : 0;
  const three = sp(pasos, 200, 11);
  const lostP = falta !== undefined ? ease(t, falta, 0.5) : 0;
  return (
    <AbsoluteFill>
      <RetroPC x={L} y={430} s={0.55} label="tu navegador" />
      <Rack x={R} y={440} s={0.5} label="servidor" />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={L} y1={580} x2={L} y2={580 + 560 * lines} stroke="#cfd6ff" strokeWidth={6} opacity={0.7} />
        <line x1={R} y1={580} x2={R} y2={580 + 560 * lines} stroke="#cfd6ff" strokeWidth={6} opacity={0.7} />
      </svg>
      <PixHand x={between(560, 650, hands) - 10} y={330 + shakeH} px={9} />
      <PixHand x={between(810, 720, hands) + 10} y={330 - shakeH} px={9} flip />
      <Arrow x1={L} y1={640} x2={R} y2={760} at={syn - 0.1} color={PC.TCP} label="SYN" />
      <Arrow x1={R} y1={800} x2={L} y2={920} at={synack - 0.1} color={K.amber} label="SYN-ACK" />
      <Arrow x1={L} y1={960} x2={R} y2={1080} at={ack - 0.1} color={PC.TCP} label="ACK" />
      {t > pasos - 0.05 && lostP === 0 ? (
        <Abs style={{ left: 420, right: 30, top: 1180, textAlign: "center", transform: `scale(${three})`, opacity: clamp01(three * 2) }}>
          <span style={{ fontFamily: PIX, fontWeight: 700, fontSize: 64, color: PC.TCP, textShadow: `0 0 30px ${PC.TCP}` }}>3 PASOS</span>
        </Abs>
      ) : null}
      {lostP > 0 ? (
        <>
          <Abs style={{ inset: 0, background: `rgba(10,6,30,${0.55 * lostP})` }} />
          <Packet x={between(L, 685, lostP)} y={1250} s={1.3} color={K.red} label="2" rot={lostP * 30} o={1 - ease(t, (pedir ?? falta! + 0.8), 0.3)} />
          {pedir !== undefined ? <Arrow x1={L} y1={1180} x2={R} y2={1180} at={pedir - 0.2} color={PC.TCP} label="2 ✓" /> : <Arrow x1={L} y1={1180} x2={R} y2={1180} at={falta! + 0.8} color={PC.TCP} label="2 ✓" />}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 9. El problema: TCP no cifra. Fiable sí, privado no. Cualquiera en tu wifi lo lee.
const PLAIN = ["GET /wiki HTTP/1.1", "Host: wikipedia.org", "Cookie: sesion=7f3a91c2", "User: adnan@…"];
const scramble = (s: string, t: number, k: number) =>
  s
    .split("")
    .map((c, i) => (c === " " ? " " : "#%&@$*+=?!<>/\\{}~"[Math.floor(rnd(i * 13 + k * 7 + Math.floor(t * 14)) * 17)]))
    .join("");
export const SProblem: React.FC<{ nocifra: number; fiable?: number; privada?: number; cualquiera: number; wifi?: number; tls?: number }> = ({ nocifra, fiable, privada, cualquiera, wifi, tls }) => {
  const { t } = useT();
  const sp = useSp();
  const card = sp(nocifra - 0.6, 150, 14);
  const eye = ease(t, cualquiera, 0.4);
  const look = Math.sin(t * 2.4) * 0.8;
  const enc = tls !== undefined ? ease(t, tls + 0.3, 0.5) : 0;
  return (
    <AbsoluteFill>
      <Abs style={{ left: 120, width: 840, top: 420, transform: `translateY(${(1 - card) * 200}px)`, opacity: clamp01(card * 2) }}>
        <div style={{ background: "rgba(14,10,34,0.92)", border: `4px solid ${enc ? PC.TLS : K.red}88`, borderRadius: 18, padding: "26px 34px", boxShadow: "0 30px 70px rgba(0,0,0,0.5)" }}>
          {PLAIN.map((l, i) => (
            <div key={i} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, lineHeight: 1.5, color: enc ? PC.TLS : i === 2 ? K.amber : CREAM, whiteSpace: "pre" }}>
              {enc > 0.2 ? scramble(l, t, i) : l}
            </div>
          ))}
        </div>
      </Abs>
      <Chip at={nocifra + 0.2} x={540} y={385} color={K.red} solid>SIN CIFRAR</Chip>
      {fiable !== undefined ? <Chip at={fiable} x={600} y={830} color={PC.TCP}>FIABLE ✓</Chip> : null}
      {privada !== undefined ? <Chip at={privada} x={880} y={830} color={K.red}>PRIVADA ✗</Chip> : null}
      {eye > 0 ? (
        <>
          <Eye x={720} y={1100} s={1.2} open={eye * (enc ? 1 - enc : 1) * (Math.sin(t * 0.9) > 0.97 ? 0.1 : 1)} look={look} />
          <svg width={300} height={200} viewBox="-150 -150 300 200" style={{ position: "absolute", left: 900 - 150, top: 1290 - 150, overflow: "visible" }}>
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M${-40 - k * 32} ${-10 - k * 26} Q0 ${-60 - k * 44} ${40 + k * 32} ${-10 - k * 26}`} fill="none" stroke={K.amber} strokeWidth={12} strokeLinecap="round" opacity={ease(t, (wifi ?? cualquiera) + 0.1 * k, 0.3) * (0.5 + 0.5 * Math.sin(t * 4 - k))} />
            ))}
            <circle cx={0} cy={0} r={12} fill={K.amber} opacity={ease(t, wifi ?? cualquiera, 0.3)} />
          </svg>
        </>
      ) : null}
      {tls !== undefined && t > tls ? (
        <>
          <Lock x={720} y={1080} s={1.1 * sp(tls, 200, 11)} />
          <Burst at={tls} x={720} y={1080} color={PC.TLS} r={260} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// 10. TLS: certificado, clave secreta y ruido
export const STLS: React.FC<{ title: number; cert: number; wiki: number; clave: number; ruido: number }> = ({ title, cert, wiki, clave, ruido }) => {
  const { t } = useT();
  const sp = useSp();
  const c = sp(cert - 0.2, 150, 14);
  const ok = sp(wiki, 260, 10);
  const keys = ease(t, clave - 0.3, 0.8, Easing.inOut(Easing.cubic));
  const noise = ease(t, ruido - 0.5, 0.4);
  const cardOut = ease(t, clave - 0.5, 0.4);
  return (
    <AbsoluteFill>
      <PixTitle at={title} text="TLS" sub="Transport Layer Security" color={PC.TLS} y={360} size={150} />
      <Abs style={{ left: 260, width: 560, top: 640, transform: `translateY(${(1 - c) * 300}px) rotate(${-3 + (1 - c) * 10}deg) scale(${1 - 0.25 * cardOut})`, opacity: clamp01(c * 2) * (1 - cardOut * 0.8) }}>
        <div style={{ background: "linear-gradient(180deg,#fdf8ea,#efe2c0)", border: `6px solid ${K.gold}`, borderRadius: 16, padding: "26px 30px", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", position: "relative" }}>
          <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 34, color: "#7a5a1a", textAlign: "center" }}>CERTIFICADO</div>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 38, color: INK, textAlign: "center", marginTop: 16 }}>wikipedia.org</div>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ height: 10, borderRadius: 5, background: "rgba(0,0,0,0.12)", margin: "16px 40px 0", width: `${80 - k * 15}%` }} />
          ))}
          <div style={{ position: "absolute", right: -40, bottom: -40, width: 130, height: 130, borderRadius: 65, background: ok > 0.05 ? PC.TCP : "#c9a24a", border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: INK, transform: `scale(${0.6 + 0.4 * Math.max(ok, 0.3)}) rotate(${(1 - ok) * -40}deg)`, boxShadow: ok > 0.05 ? `0 0 40px ${PC.TCP}` : undefined }}>
            {ok > 0.05 ? "✓" : "?"}
          </div>
        </div>
      </Abs>
      {keys > 0 ? (
        <>
          <Key x={between(480, 610, keys)} y={970} s={1} rot={0} color={K.amber} />
          <Key x={between(1000, 790, keys)} y={1050} s={1} rot={180} color={K.amber} />
          {keys > 0.95 ? <Sparks at={clave + 0.5} x={700} y={1010} color={K.amber} n={12} dist={240} /> : null}
        </>
      ) : null}
      {noise > 0 ? (
        <Abs style={{ left: 120, right: 120, top: 560, opacity: noise }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, lineHeight: 1.4, color: PC.TLS, textAlign: "center", textShadow: `0 0 16px ${PC.TLS}` }}>
              {scramble("x9#f a2!k 0p@z q7$m", t, i)}
            </div>
          ))}
          <div style={{ position: "relative", height: 280 }}>
            <Lock x={420} y={160} s={0.9 * noise} />
          </div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 11. HTTP: "dame la portada" y el servidor te la entrega
const WikiPage: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <div style={{ background: "#fbfbfb", width: "100%", height: "100%", padding: 14 * s, boxSizing: "border-box" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 * s }}>
      <div style={{ width: 40 * s, height: 40 * s, borderRadius: 20 * s, border: `${3 * s}px solid #555`, boxSizing: "border-box", position: "relative" }}>
        <div style={{ position: "absolute", inset: 6 * s, borderRadius: "50%", border: `${2 * s}px solid #999` }} />
      </div>
      <div style={{ fontFamily: "Georgia, serif", fontSize: 26 * s, color: "#222" }}>Wikipedia</div>
    </div>
    {[90, 70, 85, 60, 75].map((w, i) => (
      <div key={i} style={{ height: 8 * s, borderRadius: 4, background: "#ccc", width: `${w}%`, marginTop: 12 * s }} />
    ))}
  </div>
);
export const SHTTP: React.FC<{ title: number; pide: number; portada: number; entrega?: number }> = ({ title, pide, portada, entrega }) => {
  const { t } = useT();
  const req = clamp01((t - pide) / 0.9);
  const res = clamp01((t - (entrega ?? portada + 0.5)) / 0.9);
  const shown = ease(t, (entrega ?? portada + 0.5) + 0.8, 0.4);
  return (
    <AbsoluteFill>
      <PixTitle at={title} text="HTTP" sub="HyperText Transfer Protocol" color={PC.HTTP} y={360} size={140} />
      <Browser x={420} y={780} w={560} h={400} url="wikipedia.org" typeAt={-10}>
        <div style={{ position: "absolute", left: 20, right: 20, top: 6, bottom: 20, borderRadius: 10, overflow: "hidden", opacity: shown, transform: `translateY(${(1 - shown) * 40}px)` }}>
          <WikiPage s={1.2} />
        </div>
      </Browser>
      <Rack x={900} y={800} s={0.75} label="wikipedia" color={PC.HTTP} />
      {req > 0 && req < 1 ? (
        <Abs style={{ left: between(560, 820, req) - 100, top: 640 - Math.sin(req * Math.PI) * 100 }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: INK, background: PC.HTTP, border: `4px solid ${INK}`, borderRadius: 12, padding: "6px 16px", boxShadow: `0 0 30px ${PC.HTTP}` }}>GET /</div>
        </Abs>
      ) : null}
      {t > pide - 0.05 ? (
        <Pop at={pide} style={{ left: 470, top: 1050 }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK, background: CREAM, borderRadius: 26, padding: "12px 24px", boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }}>«dame la portada»</div>
        </Pop>
      ) : null}
      {res > 0 && res < 1 ? (
        <div style={{ position: "absolute", left: between(830, 470, res) - 90, top: 900 - Math.sin(res * Math.PI) * 140, width: 180, height: 130, borderRadius: 10, overflow: "hidden", border: `4px solid ${INK}`, boxShadow: `0 0 30px ${PC.HTTP}`, transform: `rotate(${(1 - res) * 12}deg)` }}>
          <WikiPage s={0.6} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 12. Cómo encaja todo (imagen de capas de Adnan con los protocolos): HTTP → TLS → TCP → IP → servidor
const LAYERS: { p: "HTTP" | "TLS" | "TCP" | "IP"; v: number }[] = [
  { p: "HTTP", v: 0 },
  { p: "TLS", v: 1 },
  { p: "TCP", v: 2 },
  { p: "IP", v: 3 },
];
export const SStack: React.FC<{ encaja: number; http: number; tls: number; tcp: number; ip: number; servidor: number }> = ({ encaja, http, tls, tcp, ip, servidor }) => {
  const { t } = useT();
  const sp = useSp();
  const at = [http, tls, tcp, ip];
  const snap = ease(t, ip + 0.4, 0.5, Easing.out(Easing.back(1.6)));
  const go = ease(t, servidor - 0.3, 1.0, Easing.inOut(Easing.cubic));
  const globe = sp(encaja + 0.2, 150, 13);
  return (
    <AbsoluteFill>
      <Laptop x={250} y={540} s={0.85} label="Tú" screen={<Puzzle x={95} y={80} s={0.55} color="#bbb" rot={-10} />} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d="M980 560 Q1040 560 1040 640 L1040 820 Q1040 900 960 900 L860 900" fill="none" stroke="rgba(220,210,255,0.4)" strokeWidth={8} strokeLinecap="round" strokeDasharray="1 18" strokeDashoffset={-t * 40} />
      </svg>
      {LAYERS.map((l, i) => {
        const on = ease(t, at[i] - 0.1, 0.3);
        const x0 = 470 + i * 150;
        const x1 = 500 + i * 118;
        const x = between(x0, x1, snap);
        const gx = between(x, 640 + (i - 1.5) * 40, go);
        const gy = between(540, 900, go);
        return <Puzzle key={l.p} x={gx} y={gy} s={1.05 * (1 - 0.6 * go)} color={on > 0 ? PC[l.p] : "rgba(230,225,255,0.18)"} label={l.p} variant={l.v} on={on * (1 - go)} rot={(1 - snap) * (i % 2 ? 6 : -6)} o={0.35 + 0.65 * Math.max(on, 0.0001 + (on ? 1 : 0))} />;
      })}
      <div style={{ position: "absolute", left: 640 - 170, top: 900 - 170, width: 340, height: 340, transform: `scale(${globe}) rotate(${t * 6}deg)`, opacity: clamp01(globe * 2) }}>
        <RefImg src="mundo_wifi.png" x={170} y={170} w={340} glow={go > 0.9 ? PC.TCP : undefined} />
      </div>
      <Pop at={servidor} style={{ left: 640, top: 1120, transform: "translateX(-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK, background: PC.TCP, borderRadius: 40, padding: "8px 30px" }}>Servidor</div>
      </Pop>
    </AbsoluteFill>
  );
};

// 13. Al otro lado, todo al revés: recompone, descifra, lee… y la página se dibuja
export const SOtherSide: React.FC<{ lado: number; tcp: number; tls: number; lee: number; pagina: number; ms: number }> = ({ lado, tcp, tls, lee, pagina, ms }) => {
  const { t } = useT();
  const sp = useSp();
  const at = [lee, tls, tcp, lado + 0.3];
  const out = ease(t, lado, 0.8, Easing.out(Easing.cubic));
  const toLap = ease(t, pagina - 0.4, 0.8, Easing.inOut(Easing.cubic));
  const shown = ease(t, pagina + 0.4, 0.5);
  const clock = sp(ms, 200, 11);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - 150, top: 520 - 150, width: 300, height: 300, transform: `rotate(${t * 6}deg)` }}>
        <RefImg src="mundo_wifi.png" x={150} y={150} w={300} />
      </div>
      <Abs style={{ left: 540, top: 690, transform: "translateX(-50%)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK, background: PC.TCP, borderRadius: 40, padding: "6px 26px" }}>Servidor</div>
      </Abs>
      {LAYERS.slice()
        .reverse()
        .map((l, k) => {
          const i = 3 - k;
          const on = ease(t, at[i] - 0.1, 0.3);
          const x = between(540, 330 + k * 140, out);
          const y = between(520, 900, out);
          return <Puzzle key={l.p} x={between(x, 800, toLap)} y={between(y, 1140, toLap)} s={(0.5 + 0.5 * out) * (1 - 0.7 * toLap)} color={PC[l.p]} label={l.p} variant={l.v} on={on * (1 - toLap)} o={out * (1 - toLap)} />;
        })}
      <Laptop x={800} y={1180} s={0.9} label="Tu pantalla" screen={<div style={{ position: "absolute", inset: 0, opacity: shown }}><WikiPage s={0.8} /></div>} />
      {clock > 0.02 ? (
        <Abs style={{ left: 440, top: 1040, transform: `translate(-50%,-50%) scale(${clock})` }}>
          <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 64, color: K.amber, textShadow: `0 0 30px ${K.amber}` }}>⏱ ms</div>
        </Abs>
      ) : null}
    </AbsoluteFill>
  );
};

// 14. HTTP/3: TCP se cambia por QUIC sobre UDP
export const SHTTP3: React.FC<{ h3: number; quic: number; udp: number; cifrado: number; mismos: number }> = ({ h3, quic, udp, cifrado, mismos }) => {
  const { t } = useT();
  const sp = useSp();
  const L = 330;
  const R = 770;
  const ys = [560, 680, 800, 920];
  const right = sp(h3, 160, 14);
  const swap = ease(t, quic - 0.2, 0.5);
  const u = ease(t, udp - 0.2, 0.4);
  const lock = sp(cifrado, 220, 11);
  const same = ease(t, mismos - 0.4, 0.4);
  return (
    <AbsoluteFill>
      <Abs style={{ left: L - 160, width: 320, top: 440, textAlign: "center", fontFamily: PIX, fontWeight: 700, fontSize: 44, color: CREAM }}>HTTPS</Abs>
      <Abs style={{ left: R - 160, width: 320, top: 440, textAlign: "center", fontFamily: PIX, fontWeight: 700, fontSize: 44, color: K.teal, opacity: clamp01(right * 2) }}>HTTP/3</Abs>
      {(["HTTP", "TLS", "TCP", "IP"] as const).map((p, i) => (
        <Block key={p} p={p} color={PC[p]} x={L} y={ys[i]} w={300} h={100} on={p === "TCP" ? swap * (1 - same) : same * 0.5} />
      ))}
      <div style={{ opacity: clamp01(right * 2), transform: `translateY(${(1 - right) * 80}px)` }}>
        <Block p="HTTP" color={PC.HTTP} x={R} y={ys[0]} w={300} h={100} on={same * 0.5} />
        <div style={{ opacity: swap, transform: `translateY(${(1 - swap) * -60}px)` }}>
          <Block p="QUIC" color={K.teal} x={R} y={(ys[1] + ys[2]) / 2} w={300} h={220} on={swap * (1 - same)} />
        </div>
        <div style={{ opacity: u }}>
          <Block p="UDP" color={K.violet} x={R} y={ys[3]} w={300} h={100} />
        </div>
        <Block p="IP" color={PC.IP} x={R} y={ys[3] + 120} w={300} h={100} on={same * 0.5} />
        {lock > 0.02 ? <Lock x={R + 160} y={(ys[1] + ys[2]) / 2 - 40} s={0.5 * lock} /> : null}
      </div>
      {swap > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d={`M${L + 160} ${ys[2]} Q${(L + R) / 2} ${ys[2] - 120} ${R - 160} ${(ys[1] + ys[2]) / 2}`} fill="none" stroke={K.teal} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-t * 60} opacity={swap} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 15. Resumen: cada protocolo, su trabajo
const JOBS: { p: "DNS" | "IP" | "TCP" | "TLS" | "HTTP"; job: string }[] = [
  { p: "DNS", job: "encuentra" },
  { p: "IP", job: "lleva" },
  { p: "TCP", job: "ordena" },
  { p: "TLS", job: "protege" },
  { p: "HTTP", job: "pide" },
];
export const SRecap: React.FC<{ at: number[] }> = ({ at }) => {
  const { t } = useT();
  return (
    <AbsoluteFill>
      {JOBS.map((j, i) => {
        const y = 440 + i * 165;
        const on = ease(t, at[i] - 0.1, 0.3);
        const x = i < 4 ? 560 : 600;
        return (
          <Pop key={j.p} at={at[i] - 0.15} style={{ left: x - 130, top: y }}>
            <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
              <div style={{ width: 210, textAlign: "center", fontFamily: PIX, fontWeight: 700, fontSize: 46, color: INK, background: PC[j.p], border: `4px solid ${INK}`, borderRadius: 12, padding: "8px 0 10px", boxShadow: `0 0 ${10 + 30 * on}px ${PC[j.p]}aa` }}>{j.p}</div>
              <div style={{ position: "relative", width: 90, height: 90 }}>
                {j.p === "DNS" ? (
                  <div style={{ position: "absolute", left: 10, top: 6, width: 70, height: 80, borderRadius: 8, background: "#fff3d9", border: `5px solid ${PC.DNS}`, boxSizing: "border-box" }}>
                    {[0, 1, 2].map((k) => <div key={k} style={{ height: 6, margin: "10px 8px 0", background: "#c9a35a", borderRadius: 3 }} />)}
                  </div>
                ) : j.p === "IP" ? (
                  <Packet x={45} y={45} s={0.9} color={PC.IP} label="→" />
                ) : j.p === "TCP" ? (
                  <Puzzle x={45} y={45} s={0.6} color={PC.TCP} variant={0} />
                ) : j.p === "TLS" ? (
                  <Lock x={45} y={45} s={0.38} />
                ) : (
                  <Envelope x={45} y={45} w={100} to="" stamp="GET" color={PC.HTTP} />
                )}
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: CREAM, opacity: 0.5 + 0.5 * on }}>{j.job}</div>
            </div>
          </Pop>
        );
      })}
    </AbsoluteFill>
  );
};

// 16. Pregunta: las cinco pestañas grandes alrededor de un "?"
export const SQuestion: React.FC<{ at: number; ms?: number; tabsAt?: number }> = ({ at, ms, tabsAt }) => {
  const { t } = useT();
  const sp = useSp();
  const q = sp(at, 200, 10);
  return (
    <AbsoluteFill>
      {PROTOS.map((p, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5 + t * 0.15;
        const pin = sp((tabsAt ?? at - 0.6) + i * 0.08, 200, 12);
        const blink = 0.6 + 0.4 * Math.sin(t * 5 + i * 1.3);
        return (
          <div key={p} style={{ position: "absolute", left: 620 + Math.cos(a) * 300 - 100, top: 730 + Math.sin(a) * 300 - 42, width: 200, textAlign: "center", fontFamily: PIX, fontWeight: 700, fontSize: 44, color: INK, background: PC[p], border: `4px solid ${INK}`, borderRadius: 12, padding: "8px 0 10px", transform: `scale(${pin})`, boxShadow: `0 0 ${20 + 30 * blink}px ${PC[p]}aa` }}>{p}</div>
        );
      })}
      {ms !== undefined ? (
        <Pop at={ms} style={{ left: 620, top: 730, transform: "translate(-50%,-50%)" }}>
          <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 70, color: K.amber, textShadow: `0 0 30px ${K.amber}`, opacity: t < at ? 1 : 1 - ease(t, at - 0.2, 0.2) }}>⏱ ms</div>
        </Pop>
      ) : null}
      <Abs style={{ left: 620 - 100, width: 200, top: 730 - 120, textAlign: "center", transform: `scale(${q})`, opacity: clamp01(q * 2) }}>
        <div style={{ fontFamily: PIX, fontWeight: 700, fontSize: 200, lineHeight: 1.2, color: CREAM, textShadow: `0 0 40px ${K.teal}` }}>?</div>
      </Abs>
    </AbsoluteFill>
  );
};

// 17. Sígueme
export const SFollow: React.FC<{ tIn: number; tap: number }> = ({ tIn, tap }) => (
  <AbsoluteFill>
    <Abs style={{ left: 120, right: 0, top: 0, transform: "scale(0.74)", transformOrigin: "50% 24%" }}>
      <FollowPhone tIn={tIn} tTap={tap} top={560} />
    </Abs>
  </AbsoluteFill>
);
