// Final "Sígueme" con el perfil REAL de Instagram de Adnan (desde 2026-12-07, sustituye a FollowPhone de la mascota).
// Piezas sacadas de su captura del perfil: public/perfil/ (avatar.png, bio.png, post_00..12.png).
// Se ve como lo vería un seguidor: botón "Seguir" que se pulsa y pasa a "Siguiendo". Sin rebotes ni glow.
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const BG = "#0A1012";
const TXT = "#F5F5F5";
const DIM = "#A8A8A8";
const BLUE = "#4A5DF9";
const FONT = "Inter, -apple-system, sans-serif";
const sm = (t: number, a: number, d: number) =>
  interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

const Verified: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 40 40">
    <path d="M20 2l4.6 3.4 5.7-.3 1.7 5.5 4.8 3.1-1.8 5.4 1.8 5.4-4.8 3.1-1.7 5.5-5.7-.3L20 38l-4.6-3.4-5.7.3-1.7-5.5-4.8-3.1L5 20.9 3.2 15.5 8 12.4l1.7-5.5 5.7.3z" fill="#0095F6" />
    <path d="M13 20.5l4.6 4.6 9.4-9.6" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Stat: React.FC<{ n: string; l: string }> = ({ n, l }) => (
  <div style={{ fontFamily: FONT, color: TXT }}>
    <div style={{ fontWeight: 700, fontSize: 27 }}>{n}</div>
    <div style={{ fontWeight: 500, fontSize: 21 }}>{l}</div>
  </div>
);

/** Móvil con el perfil de noticiasde.ia. tIn = entra desde abajo; tTap = pulsa "Seguir" (segundos absolutos). */
export const PerfilIG: React.FC<{ tIn: number; tTap: number; top?: number }> = ({ tIn, tTap, top = 300 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < tIn) return null;
  const pIn = sm(t, tIn, 0.55);
  const following = t >= tTap;
  const press = t > tTap - 0.08 && t < tTap + 0.1 ? 0.96 : 1;
  // dedo: llega al botón, pulsa y se va
  const fin = sm(t, tTap - 0.55, 0.45);
  const fout = sm(t, tTap + 0.25, 0.35);
  const W = 640;
  return (
    <div style={{ position: "absolute", left: (1080 - W - 28) / 2, top, transform: `translateY(${(1 - pIn) * 1400}px)` }}>
      <div style={{ width: W, height: 1180, borderRadius: 72, background: BG, border: "14px solid #1C1F24", overflow: "hidden", position: "relative" }}>
        {/* barra superior */}
        <div style={{ display: "flex", alignItems: "center", padding: "62px 30px 0", gap: 18 }}>
          <svg width="30" height="30" viewBox="0 0 30 30"><path d="M19 4L8 15l11 11" stroke={TXT} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: TXT, letterSpacing: -0.5 }}>noticiasde.ia</div>
          <Verified s={30} />
          <div style={{ flex: 1 }} />
          <svg width="34" height="10" viewBox="0 0 34 10">{[5, 17, 29].map((x) => <circle key={x} cx={x} cy="5" r="3.6" fill={TXT} />)}</svg>
        </div>
        {/* avatar + datos */}
        <div style={{ display: "flex", alignItems: "center", padding: "34px 26px 0", gap: 26 }}>
          <div style={{ width: 150, height: 150, borderRadius: 75, padding: 5, background: "conic-gradient(#FEDA75, #FA7E1E, #D62976, #962FBF, #4F5BD5, #FEDA75)", flexShrink: 0 }}>
            <div style={{ width: 140, height: 140, borderRadius: 70, border: `5px solid ${BG}`, overflow: "hidden", boxSizing: "border-box" }}>
              <Img src={staticFile("perfil/avatar.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: TXT, marginBottom: 12 }}>Adnan Boukhzar</div>
            <div style={{ display: "flex", gap: 22 }}>
              <Stat n="37" l="publicaciones" />
              <Stat n="21,3 mil" l="seguidores" />
              <Stat n="85" l="seguidos" />
            </div>
          </div>
        </div>
        {/* bio (recorte de su perfil real) */}
        <Img src={staticFile("perfil/bio.png")} style={{ width: 455, marginLeft: 16, marginTop: 22 }} />
        {/* botones */}
        <div style={{ display: "flex", gap: 10, padding: "22px 30px 0" }}>
          <div
            style={{
              flex: 1.25, height: 66, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              background: following ? "#25292E" : BLUE, fontFamily: FONT, fontWeight: 700, fontSize: 27, color: TXT, transform: `scale(${press})`,
            }}
          >
            {following ? "Siguiendo" : "Seguir"}
            {following ? <svg width="20" height="14" viewBox="0 0 20 14"><path d="M3 3l7 7 7-7" stroke={TXT} strokeWidth="3" fill="none" strokeLinecap="round" /></svg> : null}
          </div>
          <div style={{ flex: 1, height: 66, borderRadius: 16, background: "#25292E", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 700, fontSize: 27, color: TXT }}>Mensaje</div>
          <div style={{ width: 66, height: 66, borderRadius: 16, background: "#25292E", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="30" height="30" viewBox="0 0 30 30"><circle cx="12" cy="10" r="5.5" stroke={TXT} strokeWidth="2.6" fill="none" /><path d="M2.5 26c1.2-5.6 5-8.3 9.5-8.3s8.3 2.7 9.5 8.3M24 9v9M19.5 13.5h9" stroke={TXT} strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
          </div>
        </div>
        {/* pestañas */}
        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", marginTop: 30, height: 64 }}>
          <div style={{ borderBottom: `3px solid ${TXT}`, padding: "0 46px 16px" }}>
            <svg width="34" height="34" viewBox="0 0 34 34">{[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={1 + c * 11.5} y={1 + r * 11.5} width="9" height="9" rx="1.5" fill={TXT} />))}</svg>
          </div>
          <svg width="34" height="34" viewBox="0 0 34 34" style={{ marginBottom: 16 }}><rect x="3" y="3" width="28" height="28" rx="7" stroke={DIM} strokeWidth="2.6" fill="none" /><path d="M14 11.5v11l9-5.5z" fill={DIM} /></svg>
          <svg width="34" height="34" viewBox="0 0 34 34" style={{ marginBottom: 16 }}><path d="M6 13a9 9 0 0 1 15-6l4 3M28 21a9 9 0 0 1-15 6l-4-3M25 4v6h-6M9 30v-6h6" stroke={DIM} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <svg width="34" height="34" viewBox="0 0 34 34" style={{ marginBottom: 16 }}><rect x="3" y="5" width="28" height="26" rx="6" stroke={DIM} strokeWidth="2.6" fill="none" /><circle cx="17" cy="15" r="4.5" stroke={DIM} strokeWidth="2.6" fill="none" /><path d="M9 27c1.5-4 4.5-5.5 8-5.5s6.5 1.5 8 5.5" stroke={DIM} strokeWidth="2.6" fill="none" /></svg>
        </div>
        {/* rejilla con sus reels reales */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 3 }}>
          {["00", "01", "02", "10", "11", "12"].map((k) => (
            <Img key={k} src={staticFile(`perfil/post_${k}.png`)} style={{ width: "100%", aspectRatio: "3 / 4", objectFit: "cover", objectPosition: "top" }} />
          ))}
        </div>
        {/* dedo */}
        <div
          style={{
            position: "absolute", width: 64, height: 64, borderRadius: 32, background: "rgba(255,255,255,0.8)",
            left: 190 + (1 - fin) * 220, top: 452 + (1 - fin) * 300 + fout * 260,
            opacity: fin * (1 - fout), transform: `scale(${press < 1 ? 0.82 : 1})`,
          }}
        />
      </div>
    </div>
  );
};
