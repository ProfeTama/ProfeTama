import { AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FUENTE_CROMO, FUENTE_MODERNA } from "../Colacion/fuentes";
import { PantallaNormal, Rayos } from "./Regreso";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const f = (n: string) => staticFile(`fotos/regreso/${n}`);

/** Línea de tiempo (frames a 30 fps, 12 s): del aula del futuro al aula actual (16/12/2026) */
export const RF = {
  destino: 24, // la pantalla grande empieza a buscar la fecha de destino
  fija: 78, // queda fijada 16/12/2026
  carga: 96, // la energía crece
  destello: 172,
  corte: 182, // corte oculto por el destello
  plano: 270,
  total: 360,
};

// Franja superior de la pantalla grande del aula del futuro (por encima de las cabezas)
const PF = { x: 700, y: 256, w: 540, h: 76 };
const FECHA = "16/12/2026";

/** Fecha de destino en la pantalla del futuro: los dígitos giran y se fijan uno por uno */
const Destino: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < RF.destino) return null;
  const t = frame - RF.destino;
  const aparece = interpolate(t, [0, 6], [0, 1], clamp);
  const span = RF.fija - RF.destino;
  const texto = FECHA.split("")
    .map((c, i) => {
      if (c === "/") return c;
      const fijo = t >= (span * (i + 1)) / FECHA.length;
      return fijo ? c : String(Math.floor(random(`d-${frame}-${i}`) * 10));
    })
    .join("");
  const fijado = frame >= RF.fija;
  const pulso = fijado ? 0.75 + 0.25 * Math.sin((frame - RF.fija) / 2.5) : 0.8;
  return (
    <div
      style={{
        position: "absolute",
        left: PF.x + 150,
        top: PF.y + 4,
        width: PF.w - 300,
        height: PF.h - 12,
        background: "rgba(6,22,40,0.82)",
        border: "2px solid rgba(120,230,255,0.9)",
        borderRadius: 6,
        boxShadow: `0 0 ${18 * pulso}px rgba(80,220,255,${0.8 * pulso})`,
        opacity: aparece,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        color: "#bff4ff",
      }}
    >
      <div style={{ fontFamily: FUENTE_MODERNA, fontWeight: 800, fontSize: 11, letterSpacing: 4, opacity: 0.85 }}>
        {fijado ? "DESTINO FIJADO" : "BUSCANDO DESTINO"}
      </div>
      <div style={{ fontFamily: FUENTE_CROMO, fontSize: 30, letterSpacing: 3, textShadow: `0 0 10px rgba(120,230,255,${pulso})` }}>{texto}</div>
    </div>
  );
};

/** La pantalla grande se carga de energía */
const EnergiaFuturo: React.FC<{ fuerza: number }> = ({ fuerza }) => {
  const frame = useCurrentFrame();
  if (fuerza <= 0.01) return null;
  const titila = 0.9 + 0.1 * Math.sin(frame * 1.9) + (random(`e-${frame}`) - 0.5) * 0.1;
  const o = Math.min(1, fuerza * titila);
  return (
    <>
      {/* la pantalla grande se llena de luz */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(330px 95px at 970px 300px, rgba(255,255,255,1) 0%, rgba(200,242,255,0.95) 55%, rgba(110,205,255,0.6) 80%, transparent 100%)",
          opacity: Math.min(1, 0.15 + fuerza * 1.1),
        }}
      />
      {/* la luz invade el aula en el último segundo, antes del destello */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 28%, rgba(220,245,255,0.9) 0%, rgba(140,210,255,0.35) 45%, transparent 80%)",
          opacity: interpolate(fuerza, [0.55, 1], [0, 0.85], clamp),
        }}
      />
    </>
  );
};

export const RegresoFuturo: React.FC = () => {
  const frame = useCurrentFrame();

  // aula del futuro: la cámara se acerca a la pantalla grande
  const acerca = interpolate(frame, [0, RF.corte], [1, 1.18], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const carga = interpolate(frame, [RF.carga, RF.destello], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const temblor = carga > 0.5 ? (random(`s-${frame}`) - 0.5) * 6 * (carga - 0.5) : 0;
  const flash = interpolate(frame, [RF.destello, RF.corte - 2, RF.corte + 6, RF.corte + 36], [0, 1, 1, 0], clamp);

  // aula actual: retrocede y revela al grupo
  const aleja = interpolate(frame, [RF.corte, RF.plano], [1.22, 1.0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const quieto = interpolate(frame, [RF.plano, RF.total], [1.0, 1.015], clamp);
  const resto = interpolate(frame, [RF.corte, RF.corte + 55], [0.9, 0], clamp);
  const rayosResto = interpolate(frame, [RF.corte, RF.corte + 30], [0.5, 0], clamp);
  const sello = interpolate(frame, [RF.plano - 30, RF.plano - 10], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: "black" }}>
      {frame < RF.corte ? (
        <AbsoluteFill style={{ transform: `scale(${acerca}) translate(${temblor}px, ${temblor * 0.6}px)`, transformOrigin: "50% 27%" }}>
          <Img src={f("futuro.jpg")} style={{ width: 1920, height: 1080 }} />
          <Destino />
          <EnergiaFuturo fuerza={carga} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ transform: `scale(${aleja * quieto})`, transformOrigin: "50% 52%" }}>
          <Img src={f("aula.jpg")} style={{ width: 1920, height: 1080 }} />
          <PantallaNormal resto={resto} />
          <Rayos fuerza={rayosResto} />
          <div style={{ position: "absolute", left: 260, top: 985, width: 1400, height: 110, borderRadius: "50%", background: "rgba(0,0,0,0.45)", filter: "blur(30px)" }} />
          <Img src={f("grupo.png")} style={{ position: "absolute", left: 210, top: 221, width: 1500, height: 844, filter: "saturate(0.92) contrast(0.94) brightness(1.03)" }} />
        </AbsoluteFill>
      )}

      {/* fecha de llegada, discreta, en la esquina */}
      {frame >= RF.corte && sello > 0 ? (
        <div
          style={{
            position: "absolute",
            right: 60,
            bottom: 44,
            fontFamily: FUENTE_CROMO,
            fontSize: 40,
            letterSpacing: 4,
            color: "white",
            opacity: sello * 0.9,
            textShadow: "0 0 12px rgba(120,220,255,0.9), 0 2px 6px rgba(0,0,0,0.8)",
          }}
        >
          {FECHA}
        </div>
      ) : null}

      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #ffffff 0%, #f2fbff 55%, #cfe9ff 100%)", opacity: flash }} />

      {/* ───── Sonido (sin música) ───── */}
      {Array.from({ length: Math.floor((RF.fija - RF.destino) / 4) }, (_, i) => (
        <Sequence key={i} from={RF.destino + i * 4} durationInFrames={4}>
          <Audio src={f("tic.wav")} volume={0.5} />
        </Sequence>
      ))}
      <Sequence from={RF.fija} durationInFrames={12}>
        <Audio src={f("bip.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={RF.carga} durationInFrames={RF.corte - RF.carga + 6}>
        <Audio src={f("energia.wav")} volume={(fr) => interpolate(fr, [0, 60, 86], [0.5, 0.9, 0], clamp)} />
      </Sequence>
      <Sequence from={RF.corte - 3} durationInFrames={75}>
        <Audio src={f("golpe.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={RF.corte} durationInFrames={75}>
        <Audio src={f("aire.wav")} volume={0.35} />
      </Sequence>
      {[188, 198].map((z) => (
        <Sequence key={z} from={z} durationInFrames={9}>
          <Audio src={f("zap.wav")} volume={0.15} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
