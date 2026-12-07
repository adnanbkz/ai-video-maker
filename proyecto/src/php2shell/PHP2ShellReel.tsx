import { CanvasReel } from "../kit/CanvasReel";
import { SCENES } from "./scenes";
import timing from "../php2shell.timing.json";

export const PHP2ShellReel: React.FC = () => <CanvasReel scenes={SCENES} timing={timing as any} audio="mix/php2shell.wav" />;
