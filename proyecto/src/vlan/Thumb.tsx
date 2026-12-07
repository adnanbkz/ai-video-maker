import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Ctx, W, H } from "../kit/core";
import { PAL, burst, headline, sparkle, sticker, thumbBg, thumbFinish, thumbMascot, floorShadow, curvyArrow } from "../kit/thumb";
import { vlanCard, loadVlanImgs, drawSwitch, drawDevice } from "./VlanReel";

const drawThumb = (ctx: Ctx) => {
  thumbBg(ctx, PAL.dusk, 1500);
  burst(ctx, 540, 1100, PAL.dusk.burst);
  floorShadow(ctx, 540, 1470, 420);
  // foto real del switch en tarjeta inclinada
  vlanCard(ctx, "swHp", 540, 1010, 820, 1, -0.05, 1);
  // tres VLAN de colores saliendo del switch
  const cols = ["#FFB020", "#14D3D6", "#B583FF"];
  drawSwitch(ctx, 230, 1360, 0.85, cols[0], "VLAN 10", 0, 1);
  drawSwitch(ctx, 540, 1400, 0.85, cols[1], "VLAN 20", 0, 1);
  drawSwitch(ctx, 850, 1360, 0.85, cols[2], "VLAN 30", 0, 1);
  drawDevice(ctx, 0, 150, 1560, 1.1, cols[0], 0, 0);
  drawDevice(ctx, 2, 400, 1600, 1.1, cols[1], 0, 0);
  thumbMascot(ctx, { x: 900, y: 1760, s: 0.4, talk: 1, look: [-0.5, -0.8], armR: 0.15, armL: 1.25 });
  sparkle(ctx, 120, 1250, 30); sparkle(ctx, 980, 820, 24); sparkle(ctx, 420, 760, 20);
  sticker(ctx, 540, 320, "PREGUNTA DE ENTREVISTA", { size: 46, bg: "#e23b4a", rot: -0.04 });
  headline(ctx, [
    { s: "VLAN vs", size: 140, rot: -0.03 },
    { s: "SUBNETTING", size: 130, color: "#bdfcff", glow: "rgba(20,211,214,1)", rot: -0.03 },
  ], 450);
  thumbFinish(ctx);
};

export const VlanThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("thumb"));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px Montserrat"), loadVlanImgs()]).then(() => {
      const ctx = ref.current!.getContext("2d")!;
      drawThumb(ctx);
      continueRender(h);
    });
  }, [h]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
