import { Composition } from "remotion";
import { TokensReel, TOTAL } from "./TokensReel";
import { TokensThumb } from "./Thumb";
const FPS = 30;
export const Root: React.FC = () => (
  <>
    <Composition id="Tokens" component={TokensReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(TOTAL * FPS)} />
    <Composition id="TokensThumb" component={TokensThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
  </>
);
