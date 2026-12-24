// npx remotion bundle … y un still por portada: el id es el nombre del reel.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { PORTADAS } from "./Portadas";
registerRoot(() => (
  <>
    {Object.entries(PORTADAS).map(([id, c]) => <Composition key={id} id={id} component={c} durationInFrames={60} fps={30} width={1080} height={1920} />)}
  </>
));
