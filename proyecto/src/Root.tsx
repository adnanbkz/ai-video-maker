import { NegociosReel, DURATION as negociosDur } from "./negocios/NegociosReel";
import { NegociosThumb } from "./negocios/Thumb";
import { HuggingBayThumb } from "./huggingbay/Thumb";
import { HuggingBayReel, DURATION as huggingbayDur } from "./huggingbay/HuggingBayReel";
import { Top5DBThumb } from "./top5db/Thumb";
import { Top5DBReel, DURATION as top5dbDur } from "./top5db/Top5DBReel";
import { RamReel, DURATION as ramDur } from "./ram/RamReel";
import { RamThumb } from "./ram/Thumb";
import { Gta6Thumb } from "./gta6/Thumb";
import { Gta6Reel, DURATION as gta6Dur } from "./gta6/Gta6Reel";
import { RustReel, DURATION as rustDur } from "./rust/RustReel";
import { RustThumb } from "./rust/Thumb";
import { FableThumb } from "./fable/Thumb";
import { FableReel, DURATION as fableDur } from "./fable/FableReel";
import { XcodeReel, DURATION as xcodeDur } from "./xcode/XcodeReel";
import { XcodeThumb } from "./xcode/Thumb";
import { SwitchThumb } from "./switch/Thumb";
import { SwitchReel, DURATION as switchDur } from "./switch/SwitchReel";
import { Test3D } from "./nvidia/Test3D";
import { NvidiaReel, DURATION as nvidiaDur } from "./nvidia/NvidiaReel";
import { NvidiaThumb } from "./nvidia/Thumb";
import { Composition, staticFile } from "remotion";
import { BubbleReel, DURATION as bubbleDur } from "./bubble/BubbleReel";
import { BubbleThumb } from "./bubble/Thumb";
import { QuickReel, DURATION as quickDur } from "./quick/QuickReel";
import { QuickThumb } from "./quick/Thumb";
import { AvatarDemo, AVATAR_DUR } from "./vigilante/AvatarDemo";
import { VigilanteReel, DURATION as vigilanteDur } from "./vigilante/VigilanteReel";
import { GuardianReel, DURATION as guardianDur } from "./guardian/GuardianReel";
import { GuardianThumb } from "./guardian/Thumb";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { Reel, ReelProps } from "./Reel";
import { PHP2ShellReel } from "./php2shell/PHP2ShellReel";
import php2shellTiming from "./php2shell.timing.json";
import { ChatGPTReel } from "./chatgpt/ChatGPTReel";
import chatgptTiming from "./chatgpt.timing.json";
import { ESAlertReel } from "./esalert/ESAlertReel";
import esalertTiming from "./es-alert.timing.json";
import { ESAlertThumb } from "./esalert/Thumb";
import { InfluencersReel } from "./influencers/InfluencersReel";
import influencersTiming from "./influencers.timing.json";
import { InfluencersThumb } from "./influencers/Thumb";

import { YouTubeReel } from "./youtube/YouTubeReel";
import youtubeTiming from "./youtube.timing.json";
import { YouTubeThumb } from "./youtube/Thumb";
import { WaymoReel, WaymoThumb } from "./waymo/WaymoReel";
import waymoTiming from "./waymo.timing.json";
import { FunFactsReel, FunFactsThumb } from "./funfacts/FunFactsReel";
import funfactsTiming from "./funfacts.timing.json";
import { OpenCodeReel, OpenCodeThumb, DURATION as opencodeDur } from "./opencode/OpenCodeReel";
import { TactilReel, TactilThumb, DURATION as tactilDur } from "./tactil/TactilReel";
import { IPhoneReel, IPhoneThumb, DURATION as iphoneDur } from "./iphone/IPhoneReel";
import { AnthropicReel, AnthropicThumb, DURATION as anthropicDur } from "./anthropic/AnthropicReel";
import { VirusReel, VirusThumb, DURATION as virusDur } from "./virus/VirusReel";
import { PS5Reel, PS5Thumb, DURATION as ps5Dur } from "./ps5/PS5Reel";
import { PS5ColorThumb } from "./ps5/Thumb";
import { IPhoneDuoReel, DURATION as iphoneduoDur } from "./iphoneduo/IPhoneDuoReel";
import { IPhoneDuoThumb } from "./iphoneduo/Thumb";
import { CyberReel, DURATION as cyberDur } from "./cyber/CyberReel";
import { CyberThumb } from "./cyber/Thumb";
import { ZurichReel, DURATION as zurichDur } from "./zurich/ZurichReel";
import { ZurichThumb } from "./zurich/Thumb";
import { FijoReel, CityBake, DURATION as fijoDur } from "./fijo/FijoReel";
import { FijoThumb } from "./fijo/Thumb";
import { AirpodsReel, DURATION as airpodsDur } from "./airpods/AirpodsReel";
import { LLMReel, DURATION as llmDur } from "./llm/LLMReel";
import { LLMThumb } from "./llm/Thumb";
import { AvionReel, DURATION as avionDur } from "./avion/AvionReel";
import { AvionThumb } from "./avion/Thumb";
import { BuscaReel, DURATION as buscaDur } from "./busca/BuscaReel";
import { BuscaThumb } from "./busca/Thumb";
import { PulsoReel, DURATION as pulsoDur } from "./pulso/PulsoReel";
import { PulsoThumb } from "./pulso/Thumb";
import { IngenieroReel, DURATION as ingenieroDur } from "./ingeniero/IngenieroReel";
import { IngenieroThumb } from "./ingeniero/Thumb";
import { McpReel, DURATION as mcpDur } from "./mcp/McpReel";
import { McpThumb } from "./mcp/Thumb";
import { RoadmapReel, DURATION as roadmapDur } from "./roadmap/RoadmapReel";
import { RoadmapThumb } from "./roadmap/Thumb";
import { ImpeccableReel, DURATION as impeccableDur } from "./impeccable/ImpeccableReel";
import { ImpeccableThumb } from "./impeccable/Thumb";
import { ElevenReel, DURATION as elevenDur } from "./elevenlabs/ElevenReel";
import { ElevenThumb } from "./elevenlabs/Thumb";
import { HueleReel, DURATION as hueleDur } from "./huele/HueleReel";
import { HueleThumb } from "./huele/Thumb";
import { FlipperReel, DURATION as flipperDur } from "./flipper/FlipperReel";
import { FlipperThumb } from "./flipper/Thumb";
import { ZeroReel, DURATION as fzeroDur } from "./flipper2/ZeroReel";
import { OneReel, DURATION as foneDur } from "./flipper2/OneReel";
import { ZeroUsosThumb, OneUsosThumb } from "./flipper2/Thumb";
import { LightmatterReel, DURATION as lightmatterDur } from "./lightmatter/LightmatterReel";
import { LightmatterThumb } from "./lightmatter/Thumb";
import { ApiSdkThumb } from "./apisdk/Thumb";
import { ApiSdkReel, DURATION as apisdkDur, TAIL as apisdkTail } from "./apisdk/ApiSdkReel";
import { OperadorReel, DURATION as operadorDur } from "./operador/OperadorReel";
import { OperadorThumb } from "./operador/Thumb";
import { DevopsReel, DURATION as devopsDur } from "./devops/DevopsReel";
import { DevopsThumb } from "./devops/Thumb";
import { PiedraThumb } from "./piedra/Thumb";
import { FirmaThumb } from "./firma/Thumb";
import { FirmaReel, DURATION as firmaDur, TAIL as firmaTail } from "./firma/FirmaReel";
import { PiedraReel, DURATION as piedraDur, TAIL as piedraTail } from "./piedra/PiedraReel";
import { GH1Reel, DURATION as gh1Dur } from "./github/GH1Reel";
import { GH1Thumb } from "./github/Thumb1";
import { GH2Thumb, GH3Thumb, GHFThumb } from "./github/Thumb23";
import { GH2Reel, DURATION as gh2Dur } from "./github/GH2Reel";
import { GH3Reel, DURATION as gh3Dur } from "./github/GH3Reel";
import { GHFReel, DURATION as ghfDur } from "./github/GHFReel";
import { AttachReel, DURATION as attachDur } from "./github/AttachReel";
import { AttachThumb } from "./github/AttachThumb";
import { InternetReel, DURATION as internetDur } from "./internet/InternetReel";
import { InternetThumb } from "./internet/Thumb";
import { BateriaReel, DURATION as bateriaDur } from "./bateria/BateriaReel";
import { BateriaThumb } from "./bateria/Thumb";
import { DoomReel, DURATION as doomDur, TAIL as doomTail } from "./doom/DoomReel";
import { DoomThumb } from "./doom/Thumb";
import { InversaReel, DURATION as inversaDur } from "./inversa/InversaReel";
import { InversaThumb } from "./inversa/Thumb";
import { ProtocolosLargoReel, ProtocolosCortoReel, LARGO_DUR, CORTO_DUR } from "./protocolos/ProtocolosReel";
import { DependabotReel, DURATION as dependabotDur, TAIL as dependabotTail } from "./dependabot/DependabotReel";
import { DependabotThumb } from "./dependabot/Thumb";
import { ProtocolosThumb } from "./protocolos/Thumb";
import { BitcoinReel, bitcoinDur, bitcoinTail } from "./bitcoin2009/BitcoinReel";
import { BitcoinThumb } from "./bitcoin2009/Thumb";
import { OficinaReel, DURATION as oficinaDur } from "./oficina/OficinaReel";
import { OficinaThumb } from "./oficina/Thumb";
import { RmrfReel, DURATION as rmrfDur } from "./oficina/RmrfReel";
import { RmrfThumb } from "./oficina/ThumbRmrf";
import { RobloxReel, DURATION as robloxDur } from "./roblox/RobloxReel";
import { RobloxThumb } from "./roblox/Thumb";
import { RobloxThumbV2 } from "./roblox/ThumbV2";
import { RobloxV2, DURATION as robloxV2Dur } from "./roblox/RobloxV2";
const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Reel"
      component={Reel}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={60 * FPS}
      defaultProps={{ voice: null } as ReelProps}
      // La duración del vídeo sigue a la del audio de voz de Adnan
      calculateMetadata={async ({ props }) => {
        if (!props.voice) return {};
        const secs = await getAudioDurationInSeconds(staticFile(props.voice));
        return { durationInFrames: Math.ceil((secs + 0.5) * FPS) };
      }}
    />
    <Composition
      id="PHP2Shell"
      component={PHP2ShellReel}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.ceil((php2shellTiming.duration + 0.5) * FPS)}
    />
    <Composition
      id="ChatGPT"
      component={ChatGPTReel}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.ceil((chatgptTiming.duration + 0.5) * FPS)}
    />
    <Composition
      id="Influencers"
      component={InfluencersReel}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.ceil((influencersTiming.duration + 0.5) * FPS)}
    />
    <Composition id="InfluencersThumb" component={InfluencersThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition
      id="ESAlert"
      component={ESAlertReel}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.ceil((esalertTiming.duration + 0.5) * FPS)}
    />
    <Composition id="ESAlertThumb" component={ESAlertThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition
      id="YouTubeAgent"
      component={YouTubeReel}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.ceil((youtubeTiming.duration + 0.5) * FPS)}
    />
    <Composition id="YouTubeThumb" component={YouTubeThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition
      id="Waymo"
      component={WaymoReel}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.ceil((waymoTiming.duration + 0.5) * FPS)}
    />
    <Composition id="WaymoThumb" component={WaymoThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition
      id="FunFacts"
      component={FunFactsReel}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.ceil((funfactsTiming.duration + 0.5) * FPS)}
    />
    <Composition id="FunFactsThumb" component={FunFactsThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="OpenCode" component={OpenCodeReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((opencodeDur + 0.5) * FPS)} />
    <Composition id="IPhone" component={IPhoneReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((iphoneDur + 0.5) * FPS)} />
    <Composition id="IPhoneDuo" component={IPhoneDuoReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((iphoneduoDur + 0.5) * FPS)} />
    <Composition id="Cyber" component={CyberReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(cyberDur * FPS)} />
    <Composition id="CyberThumb" component={CyberThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="IPhoneDuoThumb" component={IPhoneDuoThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="PantallaTactil" component={TactilReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((tactilDur + 0.5) * FPS)} />
    <Composition id="PantallaTactilThumb" component={TactilThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="IPhoneThumb" component={IPhoneThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Anthropic" component={AnthropicReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((anthropicDur + 0.5) * FPS)} />
    <Composition id="AnthropicThumb" component={AnthropicThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Virus" component={VirusReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((virusDur + 0.5) * FPS)} />
    <Composition id="VirusThumb" component={VirusThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="PS5" component={PS5Reel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((ps5Dur + 0.5) * FPS)} />
    <Composition id="PS5Thumb" component={PS5Thumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="PS5ColorThumb" component={PS5ColorThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="OpenCodeThumb" component={OpenCodeThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="ZurichThumb" component={ZurichThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="BateriaThumb" component={BateriaThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Bateria" component={BateriaReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((bateriaDur + 0.5) * FPS)} />
    <Composition id="LLM" component={LLMReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((llmDur + 0.5) * FPS)} />
    <Composition id="Avion" component={AvionReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((avionDur + 0.5) * FPS)} />
    <Composition id="AvionThumb" component={AvionThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Piedra" component={PiedraReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((piedraDur + piedraTail) * FPS)} />
    <Composition id="Busca" component={BuscaReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((buscaDur + 0.5) * FPS)} />
    <Composition id="GH1" component={GH1Reel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((gh1Dur + 0.5) * FPS)} />
    <Composition id="GH2" component={GH2Reel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((gh2Dur + 0.5) * FPS)} />
    <Composition id="GH3" component={GH3Reel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((gh3Dur + 0.5) * FPS)} />
    <Composition id="GH2Thumb" component={GH2Thumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="GHF" component={GHFReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((ghfDur + 0.9) * FPS)} />
    <Composition id="Attach" component={AttachReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((attachDur + 0.9) * FPS)} />
    <Composition id="AttachThumb" component={AttachThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="GHFThumb" component={GHFThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="GH3Thumb" component={GH3Thumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="GH1Thumb" component={GH1Thumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Firma" component={FirmaReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((firmaDur + firmaTail) * FPS)} />
    <Composition id="FirmaThumb" component={FirmaThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="PiedraThumb" component={PiedraThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Ingeniero" component={IngenieroReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((ingenieroDur + 0.5) * FPS)} />
    <Composition id="McpVsApi" component={McpReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((mcpDur + 0.5) * FPS)} />
    <Composition id="RoadmapSh" component={RoadmapReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((roadmapDur + 0.5) * FPS)} />
    <Composition id="Impeccable" component={ImpeccableReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(impeccableDur * FPS)} />
    <Composition id="ElevenLabs" component={ElevenReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(elevenDur * FPS)} />
    <Composition id="ElevenLabsThumb" component={ElevenThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="ImpeccableThumb" component={ImpeccableThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Huele" component={HueleReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(hueleDur * FPS)} />
    <Composition id="ApiSdk" component={ApiSdkReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((apisdkDur + apisdkTail) * FPS)} />
    <Composition id="ApiSdkThumb" component={ApiSdkThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="HueleThumb" component={HueleThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="FlipperZeroUsosThumb" component={ZeroUsosThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="FlipperOneUsosThumb" component={OneUsosThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="FlipperOneUsos" component={OneReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(foneDur * FPS)} />
    <Composition id="FlipperZeroUsos" component={ZeroReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(fzeroDur * FPS)} />
    <Composition id="Flipper" component={FlipperReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(flipperDur * FPS)} />
    <Composition id="FlipperThumb" component={FlipperThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Lightmatter" component={LightmatterReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(lightmatterDur * FPS)} />
    <Composition id="LightmatterThumb" component={LightmatterThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Operador" component={OperadorReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(operadorDur * FPS)} />
    <Composition id="OperadorThumb" component={OperadorThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="DevopsExercises" component={DevopsReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(devopsDur * FPS)} />
    <Composition id="DevopsExercisesThumb" component={DevopsThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="RoadmapShThumb" component={RoadmapThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="McpVsApiThumb" component={McpThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="IngenieroThumb" component={IngenieroThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="BuscaThumb" component={BuscaThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Internet" component={InternetReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((internetDur + 0.5) * FPS)} />
    <Composition id="InternetThumb" component={InternetThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Inversa" component={InversaReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((inversaDur + 0.5) * FPS)} />
    <Composition id="InversaThumb" component={InversaThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Doom" component={DoomReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((doomDur + doomTail) * FPS)} />
    <Composition id="DoomThumb" component={DoomThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="LLMThumb" component={LLMThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Airpods" component={AirpodsReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((airpodsDur + 0.5) * FPS)} />
    <Composition id="Zurich" component={ZurichReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((zurichDur + 0.5) * FPS)} />
    <Composition id="Fijo" component={FijoReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((fijoDur + 0.5) * FPS)} />
    <Composition id="FijoCity" component={CityBake} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{ lights: 1 }} />
    <Composition id="FijoThumb" component={FijoThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="ProtocolosLargo" component={ProtocolosLargoReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(LARGO_DUR * FPS)} />
    <Composition id="ProtocolosCorto" component={ProtocolosCortoReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(CORTO_DUR * FPS)} />
    <Composition id="ProtocolosLargoThumb" component={ProtocolosThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{ v: "largo" as const }} />
    <Composition id="ProtocolosCortoThumb" component={ProtocolosThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{ v: "corto" as const }} />
    <Composition id="Guardian" component={GuardianReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((guardianDur + 0.3) * FPS)} />
    <Composition id="GuardianThumb" component={GuardianThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Dependabot" component={DependabotReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((dependabotDur + dependabotTail) * FPS)} />
    <Composition id="DependabotThumb" component={DependabotThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Bitcoin2009" component={BitcoinReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil((bitcoinDur + bitcoinTail) * 30)} />
    <Composition id="Bitcoin2009Thumb" component={BitcoinThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Pulso" component={PulsoReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((pulsoDur + 0.3) * FPS)} />
    <Composition id="PulsoThumb" component={PulsoThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="AvatarDemo" component={AvatarDemo} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(AVATAR_DUR * 30)} />
    <Composition id="Nvidia" component={NvidiaReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(nvidiaDur * 30)} />
    <Composition id="NvidiaThumb" component={NvidiaThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Test3D" component={Test3D} width={1080} height={1920} fps={30} durationInFrames={30} />
    <Composition id="Switch" component={SwitchReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(switchDur * 30)} />
    <Composition id="SwitchThumb" component={SwitchThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Vigilante" component={VigilanteReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(vigilanteDur * 30)} />
    <Composition id="BubbleCapibaras" component={BubbleReel} durationInFrames={Math.ceil(bubbleDur * 30)} fps={30} width={1080} height={1920} defaultProps={{ sinAudio: false }} />
      <Composition id="BubbleThumb" component={BubbleThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="QuickCapibaras" component={QuickReel} durationInFrames={Math.ceil(quickDur * 30)} fps={30} width={1080} height={1920} defaultProps={{ sinAudio: false }} />
      <Composition id="QuickThumb" component={QuickThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="FableThumb" component={FableThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Gta6" component={Gta6Reel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(gta6Dur * 30)} />
    <Composition id="Gta6Thumb" component={Gta6Thumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="TodoRust" component={RustReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(rustDur * 30)} />
    <Composition id="TodoRustThumb" component={RustThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Xcode" component={XcodeReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(xcodeDur * 30)} />
    <Composition id="XcodeThumb" component={XcodeThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Top5DB" component={Top5DBReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(top5dbDur * 30)} />
    <Composition id="Top5DBThumb" component={Top5DBThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Ram" component={RamReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(ramDur * 30)} />
    <Composition id="RamThumb" component={RamThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="HuggingBayThumb" component={HuggingBayThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="HuggingBay" component={HuggingBayReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(huggingbayDur * 30)} />
    <Composition id="Fable" component={FableReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(fableDur * 30)} />
    <Composition id="Oficina" component={OficinaReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(oficinaDur * 30)} />
    <Composition id="Roblox" component={RobloxReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(robloxDur * 30)} />
    <Composition id="RobloxV2" component={RobloxV2} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(robloxV2Dur * 30)} />
    <Composition id="RobloxThumbV2" component={RobloxThumbV2} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="RobloxThumb" component={RobloxThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Rmrf" component={RmrfReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(rmrfDur * 30)} />
    <Composition id="RmrfThumb" component={RmrfThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Negocios" component={NegociosReel} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(negociosDur * 30)} />
    <Composition id="NegociosThumb" component={NegociosThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="OficinaThumb" component={OficinaThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
      </>
);
