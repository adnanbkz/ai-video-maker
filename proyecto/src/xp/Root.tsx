import { Composition } from "remotion";
import { XPVideo, DURATION } from "./XPVideo";

export const XPRoot: React.FC = () => (
  <>
    <Composition id="XP" component={XPVideo} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(DURATION * 30)} defaultProps={{ audio: null as string | null }} />
  </>
);
