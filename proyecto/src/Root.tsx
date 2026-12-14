// Todas las composiciones que quedan en el proyecto (para `npx remotion studio`).
// Cada reel tiene además su propio punto de entrada: src/index_<tema>.ts.
import React from "react";
import { RemotionRoot as Speedy } from "./RootSpeedy";
import { RemotionRoot as Ag2 } from "./RootAg2";
import { Root as Ramb } from "./RootRamb";
import { Root as Sap } from "./RootSap";
import { Root as Cpp3d } from "./RootCpp3d";
import { Root as UniversalBrain } from "./RootUniversalBrain";
import { Root as Explore } from "./RootExplore";
import { Root as Roc } from "./RootRoc";
import { XPRoot } from "./xp/Root";

export const RemotionRoot: React.FC = () => (
  <>
    <Speedy />
    <Ag2 />
    <Ramb />
    <Sap />
    <Cpp3d />
    <UniversalBrain />
    <Explore />
    <Roc />
    <XPRoot />
  </>
);
