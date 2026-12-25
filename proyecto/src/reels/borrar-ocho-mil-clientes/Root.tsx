import React from "react";
import { Composition } from "remotion";
import { BorradoClientes, DURATION } from "./BorradoClientes";
export const Root: React.FC = () => (
  <Composition id="BorradoClientes" component={BorradoClientes} durationInFrames={Math.ceil(DURATION * 30)} fps={30} width={1080} height={1920} />
);
