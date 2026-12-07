import { CanvasReel } from "../kit/CanvasReel";
import { SCENES } from "./scenes";
import timing from "../chatgpt.timing.json";

export const ChatGPTReel: React.FC = () => <CanvasReel scenes={SCENES} timing={timing as any} audio="mix/chatgpt.wav" />;
