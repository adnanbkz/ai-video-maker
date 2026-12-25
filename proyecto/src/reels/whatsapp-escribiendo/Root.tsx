import React from "react";
import { Composition } from "remotion";
import { DURATION, WhatsappEscribiendo } from "./WhatsappEscribiendo";
export const Root: React.FC = () => (
  <Composition id="WhatsappEscribiendo" component={WhatsappEscribiendo} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
