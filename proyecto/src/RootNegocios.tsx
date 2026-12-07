import React from "react";
import { Composition } from "remotion";
import { NegociosReel, DURATION as negociosDur } from "./negocios/NegociosReel";
import { NegociosThumb } from "./negocios/Thumb";

export const RootNegocios: React.FC = () => (
  <>
    <Composition id="Negocios" component={NegociosReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(negociosDur * 30)} />
    <Composition id="NegociosThumb" component={NegociosThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
