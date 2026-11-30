import {
  AbsoluteFill,
  Audio,
  Freeze,
  Img,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { BarrasDeColor, Lluvia } from "../Colacion/tv";
import { Glitch, VHS } from "../Colacion/efectos";
import { FUENTE_VHS } from "../Colacion/fuentes";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const f = (n: string) => staticFile(`fotos/intro/${n}`);

/** Línea de tiempo (frames a 30 fps) */
export const IR = {
  tv: 0, // televisor sin señal
  señal: 78, // la señal "engancha" y aparece la escuela
  patio1: 84, // plano central del patio
  patio2: 180, // nos acercamos al árbol
  radio: 240, // la radio en la escuela (video original completo)
  radioDur: 291, // 9,7 s del video original
  corteRadio: 109, // frame del video donde cambia el plano (se tapa con interferencia de sintonía)
  ultimaImagen: 230, // desde el frame 231 el video original queda en negro (el audio sigue)
  congelado: 15, // último cuadro quieto antes de la canción
};
export const DURACION_INTRO = IR.radio + IR.radioDur + IR.congelado;

/* ───── 1. Televisor sin señal / corte de transmisión ───── */
const TeleSinSenal: React.FC = () => {
  const frame = useCurrentFrame();
  const abreX = interpolate(frame, [0, 3], [0, 1], clamp);
  const abreY = interpolate(frame, [2, 6], [0.004, 1], clamp);
  const barras = frame >= 40 && frame < 66;
  const negro = frame === 39 || frame === 40 || frame === 66;
  const rollo = frame >= 66 ? (random(`r-${frame}`) - 0.5) * interpolate(frame, [66, 90], [60, 0], clamp) : 0;
  const parpadeo = Math.floor(frame / 5) % 2 === 0;

  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${abreX}, ${abreY}) translateY(${rollo}px)`, filter: frame < 6 ? "brightness(3)" : "none" }}>
        {negro ? null : barras ? <BarrasDeColor /> : <Lluvia />}
        {!negro && !barras && frame >= 8 && frame < 40 && parpadeo ? (
          <div
            style={{
              position: "absolute",
              top: 70,
              left: 90,
              fontFamily: FUENTE_VHS,
              fontSize: 120,
              color: "#3dff6e",
              textShadow: "0 0 14px #3dff6e, 5px 5px 0 #000",
            }}
          >
            SIN SEÑAL
          </div>
        ) : null}
        {barras ? (
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
            <div
              style={{
                background: "rgba(0,0,0,0.85)",
                padding: "26px 64px",
                fontFamily: FUENTE_VHS,
                fontSize: 96,
                color: "white",
                letterSpacing: 4,
                border: "4px solid white",
                opacity: parpadeo || frame < 48 ? 1 : 0.85,
              }}
            >
              CORTE DE TRANSMISIÓN
            </div>
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
      <VHS intensidad={0.8} />
    </AbsoluteFill>
  );
};

/* ───── Foto con movimiento lento de cámara (sin recortar lo importante) ───── */
const PlanoFoto: React.FC<{ src: string; dur: number; desde: number; hasta: number; oy?: number }> = ({ src, dur, desde, hasta, oy = 55 }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, dur], [0, 1], clamp);
  const e = 1 - Math.pow(1 - t, 2); // frena suave
  const s = desde + (hasta - desde) * e;
  return (
    <AbsoluteFill style={{ background: "black", overflow: "hidden" }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})`, transformOrigin: `50% ${oy}%` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};

export const IntroRadio: React.FC = () => {
  const frame = useCurrentFrame();

  // la señal engancha: interferencia que baja hasta quedar la imagen limpia
  const fuerzaSenal = interpolate(frame, [IR.señal, IR.patio1 + 22], [1, 0], clamp);
  const vhsSale = interpolate(frame, [IR.patio1, IR.patio1 + 30], [0.9, 0], clamp);
  const lluviaSale = interpolate(frame, [IR.señal, IR.patio1 + 14], [0.9, 0], clamp);
  const fundido2 = interpolate(frame, [IR.patio2, IR.patio2 + 22], [0, 1], clamp);
  const fundidoRadio = interpolate(frame, [IR.radio, IR.radio + 20], [0, 1], clamp);

  // interferencia de sintonía que tapa el cambio de plano del video
  const c = IR.radio + IR.corteRadio;
  const sint = interpolate(frame, [c - 8, c, c + 8], [0, 1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* 2 y 3. La escuela: plano central del patio y acercamiento al árbol */}
      <Sequence from={IR.señal} durationInFrames={IR.radio + 20 - IR.señal}>
        <Glitch fuerza={fuerzaSenal}>
          <PlanoFoto src={f("patio-central.jpg")} dur={IR.patio2 + 22 - IR.señal} desde={1.0} hasta={1.12} oy={60} />
        </Glitch>
      </Sequence>
      <Sequence from={IR.patio2} durationInFrames={IR.radio + 20 - IR.patio2}>
        <AbsoluteFill style={{ opacity: fundido2 }}>
          <PlanoFoto src={f("patio-arbol.jpg")} dur={IR.radio + 20 - IR.patio2} desde={1.03} hasta={1.12} oy={65} />
        </AbsoluteFill>
      </Sequence>

      {/* 4. La radio: la mano encuentra el dial y sale el audio */}
      <Sequence from={IR.radio} durationInFrames={IR.ultimaImagen + 1}>
        <AbsoluteFill style={{ opacity: fundidoRadio }}>
          <Glitch fuerza={sint * 0.9}>
            <OffthreadVideo src={f("radio.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </Glitch>
          {sint > 0.02 ? <Lluvia opacidad={sint * 0.55} /> : null}
        </AbsoluteFill>
      </Sequence>
      {/* el video original termina en negro: sostenemos la última imagen con un acercamiento lento a la radio */}
      <Sequence from={IR.radio + IR.ultimaImagen + 1} durationInFrames={IR.radioDur - IR.ultimaImagen - 1 + IR.congelado}>
        <AbsoluteFill
          style={{
            transform: `scale(${interpolate(frame, [IR.radio + IR.ultimaImagen, DURACION_INTRO], [1, 1.1], clamp)})`,
            transformOrigin: "68% 62%",
          }}
        >
          <Freeze frame={IR.ultimaImagen}>
            <OffthreadVideo src={f("radio.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </Freeze>
        </AbsoluteFill>
      </Sequence>

      {/* 1. Televisor sin señal (encima, hasta que engancha la imagen) */}
      <Sequence durationInFrames={IR.señal}>
        <TeleSinSenal />
      </Sequence>
      {frame >= IR.señal && frame < IR.patio1 + 14 ? <Lluvia opacidad={lluviaSale} /> : null}
      {vhsSale > 0 ? <VHS intensidad={vhsSale} /> : null}

      {/* ───── Sonido ───── */}
      <Sequence durationInFrames={IR.señal + 8}>
        <Audio src={f("encendido.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={4} durationInFrames={36}>
        <Audio src={f("estatica.wav")} volume={0.35} />
      </Sequence>
      <Sequence from={41} durationInFrames={25}>
        <Audio src={f("tono.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={67} durationInFrames={IR.patio1 + 16 - 67}>
        <Audio src={f("estatica.wav")} volume={(fr) => interpolate(fr, [0, 12, 33], [0.35, 0.3, 0], clamp)} />
      </Sequence>
      <Sequence from={IR.patio1} durationInFrames={IR.radio + 30 - IR.patio1}>
        <Audio src={f("ambiente.wav")} loop volume={(fr) => interpolate(fr, [0, 25, IR.radio - IR.patio1, IR.radio + 30 - IR.patio1], [0, 0.35, 0.3, 0], clamp)} />
      </Sequence>
      <Sequence from={IR.radio} durationInFrames={IR.radioDur}>
        <Audio src={f("radio.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};
