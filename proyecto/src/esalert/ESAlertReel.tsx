import { CanvasReel } from "../kit/CanvasReel";
import { SCENES } from "./scenes";
import timing from "../es-alert.timing.json";

export const ESAlertReel: React.FC = () => <CanvasReel scenes={SCENES} timing={timing as any} audio="mix/es-alert.wav" />;
