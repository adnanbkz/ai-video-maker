import React from "react";
import { Composition } from "remotion";
import { NewsReel, endOf, Spec } from "./noticias/NewsReel";
import { ARTEX, META, CHINA, MS } from "./noticias/specs";
import { ArtexThumb, MetaThumb, ChinaThumb, MsThumb } from "./noticias/Thumbs";
const C = (s: Spec) => (
  <Composition key={s.id} id={s.id} component={NewsReel as any} durationInFrames={Math.ceil(endOf(s.words) * 30)} fps={30} width={1080} height={1920} defaultProps={{ spec: s, withAudio: true }} />
);
export const Root: React.FC = () => <>{[ARTEX, META, CHINA, MS].map(C)}{([["ArtexThumb", ArtexThumb], ["MetaThumb", MetaThumb], ["ChinaThumb", ChinaThumb], ["MsThumb", MsThumb]] as const).map(([id, c]) => <Composition key={id} id={id} component={c} durationInFrames={1} fps={30} width={1080} height={1920} />)}</>;
