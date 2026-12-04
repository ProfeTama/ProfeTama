import { AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Lluvia } from "../Colacion/tv";
import { VHS } from "../Colacion/efectos";
import { Synthwave } from "../Colacion/Synthwave";
import { NEON } from "../Colacion/config";
import { FUENTE_CROMO, FUENTE_SCRIPT, FUENTE_VHS } from "../Colacion/fuentes";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const f = (n: string) => staticFile(`fotos/presentacion/${n}`);

/** Línea de tiempo (30 fps, 10 s) */
export const PT = {
  enciende: 20, // clic: se prende el tubo
  lluvia: 28, // búsqueda de señal en blanco y negro
  engancha: 92, // la señal del programa aparece entre la lluvia
  titulo: 108, // título limpio
  cambio: 200, // cambio a la imagen de los estudiantes
  estudiantes: 214,
  total: 300,
};

// Pantalla del televisor en el cuadro 1920x1080 (medida sobre la foto)
export const P = { x: 390, y: 110, w: 1133, h: 740, r: 86 };
// el contenido se arma en un lienzo de 1920x1080 escalado para cubrir la pantalla
export const ESC = Math.max(P.w / 1920, P.h / 1080);

/** Placa de título estilo programa de TV de los 80 */
export const Titulo: React.FC<{ inicio?: number; arriba?: string; abajo?: string }> = ({
  inicio = PT.engancha,
  arriba = "PRESENTACIÓN",
  abajo = "de los egresados",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - inicio;
  const cromo = spring({ frame: t - 6, fps, config: { damping: 13, mass: 0.9 } });
  const zoom = interpolate(cromo, [0, 1], [3.2, 1]);
  const brillo = interpolate(t, [30, 70], [-30, 130], clamp);
  const neon = t > 34 ? (t < 44 ? (Math.floor(t / 2) % 2 === 0 ? 1 : 0.25) : 1) : 0;
  const estrella = interpolate(t, [48, 60, 72], [0, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <Synthwave subidaSol={interpolate(t, [0, 50], [0.2, 1], { ...clamp, easing: Easing.out(Easing.cubic) })} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 170 }}>
        <div
          style={{
            fontFamily: FUENTE_CROMO,
            fontSize: 136,
            fontWeight: 900,
            letterSpacing: 6,
            backgroundImage: `linear-gradient(100deg, transparent ${brillo - 10}%, rgba(255,255,255,0.95) ${brillo}%, transparent ${brillo + 10}%), linear-gradient(180deg, #e8f7ff 0%, #7fd6ff 45%, #1b1b5a 50%, #ff9ee8 70%, #ffffff 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextStroke: "2px rgba(255,255,255,0.55)",
            filter: `drop-shadow(0 7px 0 ${NEON.violeta}) drop-shadow(0 0 26px ${NEON.cian})`,
            transform: `scale(${zoom})`,
            opacity: Math.min(1, cromo * 1.5),
          }}
        >
          {arriba}
        </div>
        <div
          style={{
            marginTop: 34,
            fontFamily: FUENTE_SCRIPT,
            fontSize: 124,
            color: NEON.rosa,
            transform: "rotate(-5deg)",
            opacity: neon,
            textShadow: `0 0 10px ${NEON.rosa}, 0 0 30px ${NEON.rosa}, 0 0 60px ${NEON.rosa}`,
          }}
        >
          {abajo}
        </div>
        {/* destello de estrella sobre la letra */}
        <div
          style={{
            position: "absolute",
            left: 1390,
            top: 300,
            width: 120,
            height: 120,
            opacity: estrella,
            transform: `scale(${0.5 + estrella}) rotate(${t * 3}deg)`,
            background: "radial-gradient(circle, white 0 6%, transparent 7%), linear-gradient(0deg, transparent 47%, white 49% 51%, transparent 53%), linear-gradient(90deg, transparent 47%, white 49% 51%, transparent 53%)",
            filter: "drop-shadow(0 0 12px white)",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Lo que muestra la pantalla según el momento */
const ContenidoPantalla: React.FC = () => {
  const frame = useCurrentFrame();
  // encendido del tubo: punto/línea brillante que se abre
  const abreX = interpolate(frame, [PT.enciende, PT.enciende + 4], [0.02, 1], clamp);
  const abreY = interpolate(frame, [PT.enciende + 3, PT.lluvia], [0.006, 1], clamp);
  const busca = frame >= PT.lluvia && frame < PT.titulo;
  // mientras busca, la imagen "rueda" y la señal aparece de a ratos
  const rollo = busca ? ((frame * 23) % 1080) * interpolate(frame, [PT.engancha, PT.titulo], [1, 0], clamp) : 0;
  const senal = interpolate(frame, [PT.engancha - 10, PT.titulo], [0, 1], clamp) * (frame < PT.titulo ? 0.55 + 0.45 * random(`s-${frame}`) : 1);
  const lluvia = frame < PT.engancha ? 1 : interpolate(frame, [PT.engancha, PT.titulo + 4], [1, 0], clamp);
  // cambio de canal hacia los estudiantes
  const cambio = frame >= PT.cambio && frame < PT.estudiantes;

  if (frame < PT.enciende) return <AbsoluteFill style={{ background: "#0d0f10" }} />;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${abreX}, ${abreY})`, filter: frame < PT.lluvia + 2 ? "brightness(3)" : "none" }}>
        {frame < PT.cambio ? (
          <>
            {frame >= PT.engancha - 10 ? (
              <AbsoluteFill style={{ opacity: senal, transform: `translateY(${-rollo}px)` }}>
                <AbsoluteFill style={{ width: 1920, height: 1080, transform: `scale(${ESC})`, transformOrigin: "0 0", left: (P.w - 1920 * ESC) / 2, top: (P.h - 1080 * ESC) / 2 }}>
                  <Titulo />
                </AbsoluteFill>
              </AbsoluteFill>
            ) : null}
            {lluvia > 0.01 ? <Lluvia opacidad={lluvia} /> : null}
            {busca && frame < PT.engancha ? (
              <div style={{ position: "absolute", top: 40, right: 60, fontFamily: FUENTE_VHS, fontSize: 64, color: "#e9e9e9", textShadow: "3px 3px 0 #000" }}>
                {`CH ${String(2 + (Math.floor((frame - PT.lluvia) / 14) % 11)).padStart(2, "0")}`}
              </div>
            ) : null}
          </>
        ) : cambio ? (
          frame < PT.cambio + 2 ? null : <Lluvia />
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const PresentacionTV: React.FC = () => {
  const frame = useCurrentFrame();
  // la cámara se acerca despacio al televisor durante todo el video
  const camara = interpolate(frame, [0, PT.total], [1, 1.07], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const tapa = frame < PT.estudiantes; // la pantalla propia tapa la foto hasta que aparecen los estudiantes
  const aparece = interpolate(frame, [PT.estudiantes, PT.estudiantes + 10], [1, 0], clamp);
  const resplandor = frame >= PT.enciende ? (frame < PT.estudiantes ? 0.35 : 0.2) : 0;

  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${camara})`, transformOrigin: `${(P.x + P.w / 2) / 19.2}% ${(P.y + P.h / 2) / 10.8}%` }}>
        <Img src={f("tele.jpg")} style={{ width: 1920, height: 1080 }} />
        {/* pantalla del televisor */}
        <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, borderRadius: P.r, overflow: "hidden" }}>
          {tapa || aparece > 0 ? (
            <AbsoluteFill style={{ opacity: tapa ? 1 : aparece }}>
              <ContenidoPantalla />
            </AbsoluteFill>
          ) : null}
          {/* tubo: líneas de barrido, curvatura y reflejo del vidrio */}
          {frame >= PT.enciende ? <VHS intensidad={frame < PT.estudiantes ? 0.6 : 0.3} /> : null}
          <AbsoluteFill style={{ boxShadow: "inset 0 0 90px 30px rgba(0,0,0,0.55)", borderRadius: P.r }} />
          <AbsoluteFill style={{ background: "linear-gradient(125deg, rgba(255,255,255,0.10) 0%, transparent 28%, transparent 70%, rgba(255,255,255,0.05) 100%)" }} />
        </div>
        {/* luz de la pantalla sobre el aula */}
        <div
          style={{
            position: "absolute",
            left: P.x,
            top: P.y,
            width: P.w,
            height: P.h,
            borderRadius: P.r,
            boxShadow: `0 0 120px 30px rgba(180,200,255,${resplandor * (0.8 + 0.2 * Math.sin(frame / 3))})`,
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>

      {/* ───── Sonido ───── */}
      <Sequence from={PT.enciende - 2} durationInFrames={30}>
        <Audio src={f("encendido.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={PT.lluvia} durationInFrames={PT.titulo + 6 - PT.lluvia}>
        <Audio src={f("estatica.wav")} loop volume={(fr) => interpolate(fr, [0, PT.engancha - PT.lluvia, PT.titulo + 6 - PT.lluvia], [0.4, 0.35, 0], clamp)} />
      </Sequence>
      <Sequence from={PT.engancha + 4} durationInFrames={100}>
        <Audio src={f("cortina.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={PT.cambio} durationInFrames={PT.estudiantes + 4 - PT.cambio}>
        <Audio src={f("estatica.wav")} volume={0.3} />
      </Sequence>
      <Sequence from={PT.estudiantes - 4} durationInFrames={24}>
        <Audio src={f("whoosh.wav")} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};
