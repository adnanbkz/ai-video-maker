import { AbsoluteFill, Audio, staticFile } from "remotion";

export type ReelProps = { voice: string | null };

// Plantilla base: las escenas y SFX se sincronizan con la voz en cada vídeo.
export const Reel: React.FC<ReelProps> = ({ voice }) => (
  <AbsoluteFill style={{ backgroundColor: "#0a0a0f", justifyContent: "center", alignItems: "center" }}>
    <div style={{ color: "white", fontSize: 90, fontWeight: 900, fontFamily: "sans-serif" }}>
      noticiasde.ia
    </div>
    {voice ? <Audio src={staticFile(voice)} /> : null}
  </AbsoluteFill>
);
