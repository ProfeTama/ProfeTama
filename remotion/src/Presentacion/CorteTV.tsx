import { AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, useCurrentFrame } from "remotion";
import { Lluvia } from "../Colacion/tv";
import { Glitch, VHS } from "../Colacion/efectos";
import { FUENTE_VHS } from "../Colacion/fuentes";
import { f } from "./PresentacionTV";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Línea de tiempo (30 fps, 9 s) */
export const KT = {
  enciende: 12, // la pantalla se prende y proyecta la imagen
  imagen: 22,
  corta: 140, // la señal empieza a romperse
  corte: 165, // "CORTE DE TRANSMISIÓN"
  total: 270,
};

// Pantalla plana del televisor en el cuadro 1920x1080 (medida sobre la foto)
const S = { x: 400, y: 106, w: 1119, h: 586 };

/** La imagen original que se ve en la pantalla (recortada de la misma foto) */
const ImagenPantalla: React.FC = () => (
  <Img src={f("tele-ronda.jpg")} style={{ position: "absolute", left: -S.x, top: -S.y, width: 1920, height: 1080 }} />
);

const Pantalla: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < KT.enciende) return <AbsoluteFill style={{ background: "#0b0c0e" }} />;

  if (frame < KT.corta) {
    // encendido de pantalla plana: destello suave y la imagen aparece
    const luz = interpolate(frame, [KT.enciende, KT.enciende + 3, KT.imagen], [0, 1, 0], clamp);
    const img = interpolate(frame, [KT.enciende + 2, KT.imagen], [0, 1], clamp);
    return (
      <AbsoluteFill style={{ background: "#0b0c0e" }}>
        <AbsoluteFill style={{ opacity: img }}>
          <ImagenPantalla />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "#dfe8ff", opacity: luz * 0.7 }} />
      </AbsoluteFill>
    );
  }

  if (frame < KT.corte) {
    // la señal se rompe: interferencia, saltos y cuadros negros
    const k = interpolate(frame, [KT.corta, KT.corte], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
    const salto = (random(`r-${frame}`) - 0.5) * 90 * k;
    const negro = random(`n-${frame}`) < 0.1 + 0.3 * k;
    return (
      <AbsoluteFill style={{ background: "black" }}>
        {negro ? null : (
          <AbsoluteFill style={{ transform: `translateY(${salto}px)`, filter: `contrast(${1 + k}) saturate(${1 - 0.7 * k})` }}>
            <Glitch fuerza={0.25 + 1.2 * k}>
              <ImagenPantalla />
            </Glitch>
          </AbsoluteFill>
        )}
        <Lluvia opacidad={0.1 + 0.9 * k} />
      </AbsoluteFill>
    );
  }

  const visible = Math.floor((frame - KT.corte) / 8) % 4 !== 3;
  return (
    <AbsoluteFill>
      <Lluvia />
      {visible ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div
            style={{
              background: "rgba(0,0,0,0.85)",
              padding: "16px 42px",
              fontFamily: FUENTE_VHS,
              fontSize: 76,
              color: "white",
              letterSpacing: 4,
              border: "4px solid white",
            }}
          >
            CORTE DE TRANSMISIÓN
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const CorteTV: React.FC = () => {
  const frame = useCurrentFrame();
  const camara = interpolate(frame, [0, KT.total], [1, 1.08], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const prendida = frame >= KT.enciende;
  const temblor = frame >= KT.corta && frame < KT.corte + 6 ? (random(`t-${frame}`) - 0.5) * 3 : 0;

  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${camara}) translate(${temblor}px, 0)`,
          transformOrigin: `${(S.x + S.w / 2) / 19.2}% ${(S.y + S.h / 2) / 10.8}%`,
        }}
      >
        <Img src={f("tele-ronda.jpg")} style={{ width: 1920, height: 1080 }} />
        <div style={{ position: "absolute", left: S.x, top: S.y, width: S.w, height: S.h, overflow: "hidden" }}>
          <Pantalla />
          {frame >= KT.corta ? <VHS intensidad={0.5} /> : null}
          <AbsoluteFill style={{ background: "linear-gradient(125deg, rgba(255,255,255,0.06) 0%, transparent 30%)" }} />
        </div>
        {/* luz de la pantalla sobre el aula */}
        {prendida ? (
          <div
            style={{
              position: "absolute",
              left: S.x,
              top: S.y,
              width: S.w,
              height: S.h,
              boxShadow: `0 0 110px 25px rgba(200,215,255,${frame >= KT.corte ? 0.28 + 0.06 * random(`g-${frame}`) : 0.18})`,
              pointerEvents: "none",
            }}
          />
        ) : null}
      </AbsoluteFill>

      {/* ───── Sonido ───── */}
      <Sequence from={KT.enciende - 2} durationInFrames={20}>
        <Audio src={f("apagado.wav")} volume={0.35} playbackRate={1.6} />
      </Sequence>
      <Sequence from={KT.corta} durationInFrames={KT.corte - KT.corta}>
        <Audio src={f("estatica.wav")} volume={(fr) => interpolate(fr, [0, KT.corte - KT.corta], [0.05, 0.4], clamp)} />
      </Sequence>
      <Sequence from={KT.corte} durationInFrames={KT.total - KT.corte}>
        <Audio src={f("estatica.wav")} loop volume={0.32} />
      </Sequence>
      <Sequence from={KT.corte + 2} durationInFrames={KT.total - KT.corte - 2}>
        <Audio src={f("tono.wav")} loop volume={0.25} />
      </Sequence>
    </AbsoluteFill>
  );
};
