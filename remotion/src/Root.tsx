import { Composition } from "remotion";
import { HolaMundo } from "./HolaMundo";
import { Colacion } from "./Colacion/Colacion";
import { DURACION_TOTAL, FPS, PROPS_POR_DEFECTO } from "./Colacion/config";
import { Cuaderno } from "./Cuaderno/Cuaderno";
import { Album } from "./Album/Album";
import { DURACION_INTRO, IntroRadio } from "./Intro/IntroRadio";
import { Regreso, RG } from "./Regreso/Regreso";
import { RegresoFuturo, RF } from "./Regreso/RegresoFuturo";
import { PresentacionTV, PT } from "./Presentacion/PresentacionTV";
import { CierreTV, CT } from "./Presentacion/CierreTV";
import { CorteTV, KT } from "./Presentacion/CorteTV";
import { NoticiaTV, NT } from "./Presentacion/NoticiaTV";
import { NoticiaReel, NR } from "./Presentacion/NoticiaReel";
import { FinTransmision, FT } from "./Presentacion/FinTransmision";
import { FondoHoja, FondoTapa, Recursos, TOTAL_RECURSOS } from "./Album/Recursos";
import { ALBUM_POR_DEFECTO, armarAlbum } from "./Album/config";
import { armarPaginas, CUADERNO_POR_DEFECTO } from "./Cuaderno/config";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Colacion"
        component={Colacion}
        durationInFrames={DURACION_TOTAL}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={PROPS_POR_DEFECTO}
      />
      <Composition id="CorteTV" component={CorteTV} durationInFrames={KT.total} fps={30} width={1920} height={1080} />
      <Composition id="NoticiaTV" component={NoticiaTV} durationInFrames={NT.total} fps={30} width={1920} height={1080} />
      <Composition id="NoticiaReel" component={NoticiaReel} durationInFrames={NR.total} fps={30} width={1080} height={1920} />
      <Composition id="FinTransmision" component={FinTransmision} durationInFrames={FT.total} fps={30} width={1920} height={1080} />
      <Composition id="CierreTV" component={CierreTV} durationInFrames={CT.total} fps={30} width={1920} height={1080} />
      <Composition id="PresentacionTV" component={PresentacionTV} durationInFrames={PT.total} fps={30} width={1920} height={1080} />
      <Composition id="RegresoTV" component={Regreso} durationInFrames={RG.total} fps={30} width={1920} height={1080} />
      <Composition id="RegresoFuturo" component={RegresoFuturo} durationInFrames={RF.total} fps={30} width={1920} height={1080} />
      <Composition id="IntroRadio" component={IntroRadio} durationInFrames={DURACION_INTRO} fps={30} width={1920} height={1080} />
      <Composition id="RecursosAlbum" component={Recursos} durationInFrames={TOTAL_RECURSOS} fps={30} width={400} height={400} />
      <Composition id="FondoHoja" component={FondoHoja} durationInFrames={2} fps={30} width={1920} height={1080} />
      <Composition id="FondoTapa" component={FondoTapa} durationInFrames={2} fps={30} width={1920} height={1080} />
      <Composition
        id="AlbumPromo"
        component={Album}
        durationInFrames={armarAlbum(ALBUM_POR_DEFECTO).total}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={ALBUM_POR_DEFECTO}
        calculateMetadata={({ props }) => ({ durationInFrames: armarAlbum(props).total })}
      />
      <Composition
        id="CuadernoRetro"
        component={Cuaderno}
        durationInFrames={armarPaginas(CUADERNO_POR_DEFECTO).total}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={CUADERNO_POR_DEFECTO}
        calculateMetadata={({ props }) => ({ durationInFrames: armarPaginas(props).total })}
      />
      <Composition
        id="HolaMundo"
        component={HolaMundo}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ titulo: "¡Hola, soy ProfeTama!" }}
      />
    </>
  );
};
