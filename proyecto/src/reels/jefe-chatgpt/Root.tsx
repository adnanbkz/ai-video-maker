import React from "react";
import { Composition, Still } from "remotion";
import { JefeChatgpt } from "./JefeChatgpt";
import { Portada } from "./Portada";
import { FPS, FRAMES } from "./letra";

// --props: revisa (avisa por consola de solapes, de salidas de la zona segura y de lo que no se puede tapar) · fotos (pruebas: usa jefe-chatgpt/prueba/fNNNNN.png)
export const Root: React.FC = () => (
  <>
    <Composition id="JefeChatgpt" component={JefeChatgpt} width={1080} height={1920} fps={FPS} durationInFrames={FRAMES} defaultProps={{ revisa: false, fotos: false }} />
    <Still id="Portada" component={Portada} width={1080} height={1920} />
  </>
);
