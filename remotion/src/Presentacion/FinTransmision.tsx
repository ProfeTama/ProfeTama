import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { VHS } from "../Colacion/efectos";
import { NEON } from "../Colacion/config";
import { FUENTE_CROMO, FUENTE_SCRIPT, FUENTE_VHS } from "../Colacion/fuentes";
import { f, P } from "./PresentacionTV";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Línea de tiempo (30 fps, 11 s) */
export const FT = {
  zocalo: 20, // entra el zócalo
  apaga: 240, // el tubo se apaga
  total: 330,
};

const LEMA = "El viaje continúa…";

/** Zócalo de cierre, en coordenadas de la pantalla (sobre las piernas, sin tapar caras) */
const Zocalo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame - FT.zocalo;
  const cab = interpolate(t, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const barra = interpolate(t, [8, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const texto = interpolate(t, [18, 28], [0, 1], clamp);
  const letras = Math.floor(interpolate(t, [32, 32 + LEMA.length * 1.6], [0, LEMA.length], clamp));
  const brillo = interpolate(t, [40, 75], [-20, 120], clamp);
  if (t < 0) return null;
  return (
    <div style={{ position: "absolute", left: 100, right: 100, bottom: 70 }}>
      {/* cabecera */}
      <div
        style={{
          display: "inline-block",
          background: NEON.rosa,
          color: "white",
          fontFamily: FUENTE_CROMO,
          fontSize: 26,
          letterSpacing: 3,
          padding: "8px 20px",
          transform: `translateX(${(1 - cab) * -900}px)`,
          boxShadow: `0 0 18px ${NEON.rosa}`,
        }}
      >
        AGRO 327 <span style={{ opacity: 0.7 }}>|</span> PROMO 2026
      </div>
      {/* barra principal */}
      <div
        style={{
          position: "relative",
          background: "rgba(10,4,34,0.9)",
          borderTop: `4px solid ${NEON.cian}`,
          borderBottom: `4px solid ${NEON.cian}`,
          boxShadow: `0 0 26px rgba(41,244,255,0.55)`,
          padding: "14px 28px 12px",
          transform: `scaleX(${barra})`,
          transformOrigin: "left center",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            fontFamily: FUENTE_CROMO,
            fontSize: 58,
            letterSpacing: 4,
            opacity: texto,
            backgroundImage: `linear-gradient(100deg, transparent ${brillo - 10}%, rgba(255,255,255,0.95) ${brillo}%, transparent ${brillo + 10}%), linear-gradient(180deg, #e8f7ff 0%, #7fd6ff 45%, #1b1b5a 52%, #ff9ee8 72%, #ffffff 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextStroke: "1.5px rgba(255,255,255,0.5)",
            whiteSpace: "nowrap",
          }}
        >
          FIN DE LA TRANSMISIÓN
        </div>
        <div style={{ fontFamily: FUENTE_SCRIPT, fontSize: 48, color: NEON.amarillo, textShadow: `0 0 12px ${NEON.naranja}`, marginTop: 2, minHeight: 60 }}>
          {LEMA.slice(0, letras)}
          {letras > 0 && letras < LEMA.length ? "▌" : ""}
        </div>
        {/* reloj de transmisión */}
        <div style={{ position: "absolute", right: 26, bottom: 16, fontFamily: FUENTE_VHS, fontSize: 38, color: "#e9e9e9", opacity: texto }}>
          <span style={{ color: "#ff3b3b", opacity: Math.floor(frame / 15) % 2 === 0 ? 1 : 0.2 }}>●</span> 16-12-2026
        </div>
      </div>
    </div>
  );
};

export const FinTransmision: React.FC = () => {
  const frame = useCurrentFrame();
  const camara = interpolate(frame, [0, FT.apaga, FT.total], [1, 1.06, 1.08], { ...clamp, easing: Easing.inOut(Easing.quad) });

  // apagado del tubo: la imagen se aplasta en una línea, luego en un punto que se desvanece
  const a = FT.apaga;
  const sy = interpolate(frame, [a, a + 6], [1, 0.005], { ...clamp, easing: Easing.in(Easing.cubic) });
  const sx = interpolate(frame, [a + 6, a + 12], [1, 0.004], { ...clamp, easing: Easing.in(Easing.cubic) });
  const brillo = interpolate(frame, [a, a + 6], [1, 3], clamp);
  const punto = interpolate(frame, [a + 10, a + 13, a + 45], [0, 1, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const encendido = frame < a + 12;
  const resplandor = encendido ? 0.25 * (0.85 + 0.15 * Math.sin(frame / 3)) : 0;

  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${camara})`, transformOrigin: `${(P.x + P.w / 2) / 19.2}% ${(P.y + P.h / 2) / 10.8}%` }}>
        <Img src={f("tele.jpg")} style={{ width: 1920, height: 1080 }} />
        <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, borderRadius: P.r, overflow: "hidden", background: frame >= a ? "#0d0f10" : undefined }}>
          {encendido ? (
            <AbsoluteFill style={{ transform: `scale(${sx}, ${sy})`, filter: frame >= a ? `brightness(${brillo})` : "none" }}>
              {/* la imagen original de la promo, recortada de la misma foto */}
              <Img src={f("tele.jpg")} style={{ position: "absolute", left: -P.x, top: -P.y, width: 1920, height: 1080 }} />
              <Zocalo />
              {frame >= a ? <AbsoluteFill style={{ background: "white", opacity: interpolate(frame, [a, a + 6], [0, 0.6], clamp) }} /> : null}
            </AbsoluteFill>
          ) : null}
          {/* punto de luz que queda al apagarse */}
          {punto > 0 ? (
            <div
              style={{
                position: "absolute",
                left: P.w / 2 - 14 * (0.4 + 0.6 * punto),
                top: P.h / 2 - 14 * (0.4 + 0.6 * punto),
                width: 28 * (0.4 + 0.6 * punto),
                height: 28 * (0.4 + 0.6 * punto),
                borderRadius: "50%",
                background: "white",
                opacity: punto,
                boxShadow: `0 0 ${30 * punto}px ${12 * punto}px rgba(220,235,255,0.9)`,
              }}
            />
          ) : null}
          {encendido ? <VHS intensidad={0.35} /> : null}
          <AbsoluteFill style={{ boxShadow: "inset 0 0 90px 30px rgba(0,0,0,0.5)", borderRadius: P.r }} />
          <AbsoluteFill style={{ background: "linear-gradient(125deg, rgba(255,255,255,0.10) 0%, transparent 28%, transparent 70%, rgba(255,255,255,0.05) 100%)" }} />
        </div>
        <div
          style={{
            position: "absolute",
            left: P.x,
            top: P.y,
            width: P.w,
            height: P.h,
            borderRadius: P.r,
            boxShadow: `0 0 120px 30px rgba(180,200,255,${resplandor})`,
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
      {/* el aula se oscurece un poco al apagarse el televisor */}
      <AbsoluteFill style={{ background: "black", opacity: interpolate(frame, [a + 10, FT.total], [0, 0.35], clamp) }} />

      {/* ───── Sonido ───── */}
      <Sequence from={0} durationInFrames={FT.apaga}>
        <Audio src={f("estatica.wav")} loop volume={0.05} />
      </Sequence>
      <Sequence from={FT.zocalo - 2} durationInFrames={24}>
        <Audio src={f("whoosh.wav")} volume={0.4} />
      </Sequence>
      {Array.from({ length: Math.ceil(LEMA.length / 2) }, (_, k) => (
        <Sequence key={k} from={FT.zocalo + 32 + Math.round(k * 3.2)} durationInFrames={3}>
          <Audio src={f("tecla.wav")} volume={0.22} />
        </Sequence>
      ))}
      <Sequence from={FT.apaga} durationInFrames={40}>
        <Audio src={f("apagado.wav")} volume={0.85} />
      </Sequence>
    </AbsoluteFill>
  );
};
