import { CanvasReel } from "../kit/CanvasReel";
import { SCENES } from "./scenes";
import timing from "../youtube.timing.json";

export const YouTubeReel: React.FC = () => <CanvasReel scenes={SCENES} timing={timing as any} audio="mix/youtube.wav" />;
