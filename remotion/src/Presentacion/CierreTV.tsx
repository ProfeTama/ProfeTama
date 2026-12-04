import { AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, useCurrentFrame } from "remotion";
import { Lluvia } from "../Colacion/tv";
import { Glitch, VHS } from "../Colacion/efectos";
import { FUENTE_VHS } from "../Colacion/fuentes";
import { ESC, f, P, Titulo } from "./PresentacionTV";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Línea de tiempo (30 fps, 11,5 s) */
export const CT = {
  salto: 40, // cambio de canal desde la imagen de los estudiantes
  titulo: 50, // "BIENVENIDA Promo 2026" (queda unos 5 s en pantalla)
  corta: 205, // la señal empieza a cortarse
  corte: 228, // "CORTE DE TRANSMISIÓN"
  apaga: 292, // se apaga el televisor
  total: 345,
};

const Contenido: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < CT.salto) return null; // se ve la foto original (los estudiantes)
  if (frame < CT.titulo) return frame < CT.salto + 2 ? <AbsoluteFill style={{ background: "black" }} /> : <Lluvia />;

  const lienzo = (
    <AbsoluteFill style={{ width: 1920, height: 1080, transform: `scale(${ESC})`, transformOrigin: "0 0", left: (P.w - 1920 * ESC) / 2, top: (P.h - 1080 * ESC) / 2 }}>
      <Titulo inicio={CT.titulo} arriba="BIENVENIDA" abajo="Promo 2026" />
    </AbsoluteFill>
  );
  if (frame < CT.corta) return <AbsoluteFill>{lienzo}</AbsoluteFill>;

  if (frame < CT.corte) {
    // la señal se rompe: interferencia, rollo vertical y cuadros negros
    const k = interpolate(frame, [CT.corta, CT.corte], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
    const rollo = (random(`r-${frame}`) - 0.5) * 120 * k + (k > 0.6 ? ((frame * 37) % 740) * (k - 0.6) * 2 : 0);
    const negro = random(`n-${frame}`) < 0.12 + 0.25 * k;
    return (
      <AbsoluteFill style={{ background: "black" }}>
        {negro ? null : (
          <AbsoluteFill style={{ transform: `translateY(${rollo}px)`, filter: `contrast(${1 + k}) brightness(${1 + 0.6 * random(`b-${frame}`) * k})` }}>
            <Glitch fuerza={0.3 + k * 1.2}>{lienzo}</Glitch>
          </AbsoluteFill>
        )}
        <Lluvia opacidad={0.15 + 0.85 * k} />
      </AbsoluteFill>
    );
  }

  // corte de transmisión, hasta que se apaga
  const parpadeo = Math.floor((frame - CT.corte) / 8) % 4 !== 3;
  return (
    <AbsoluteFill>
      <Lluvia />
      {parpadeo ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div
            style={{
              background: "rgba(0,0,0,0.85)",
              padding: "18px 44px",
              fontFamily: FUENTE_VHS,
              fontSize: 78,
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

export const CierreTV: React.FC = () => {
  const frame = useCurrentFrame();
  const camara = interpolate(frame, [0, CT.total], [1.07, 1.0], { ...clamp, easing: Easing.inOut(Easing.quad) });

  // apagado del tubo: la imagen se aplasta en una línea, luego en un punto que se desvanece
  const a = CT.apaga;
  const sy = interpolate(frame, [a, a + 6], [1, 0.005], { ...clamp, easing: Easing.in(Easing.cubic) });
  const sx = interpolate(frame, [a + 6, a + 12], [1, 0.004], { ...clamp, easing: Easing.in(Easing.cubic) });
  const brillo = interpolate(frame, [a, a + 6], [1, 3], clamp);
  const punto = interpolate(frame, [a + 10, a + 13, a + 30], [0, 1, 0], clamp);
  const apagado = frame >= a + 12;
  const encendido = frame < a + 12;
  const resplandor = encendido ? 0.3 * (0.85 + 0.15 * Math.sin(frame / 3)) : 0;

  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${camara})`, transformOrigin: `${(P.x + P.w / 2) / 19.2}% ${(P.y + P.h / 2) / 10.8}%` }}>
        <Img src={f("tele.jpg")} style={{ width: 1920, height: 1080 }} />
        <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, borderRadius: P.r, overflow: "hidden", background: frame >= a ? "#0d0f10" : undefined }}>
          {!apagado ? (
            <AbsoluteFill style={{ transform: `scale(${sx}, ${sy})`, filter: frame >= a ? `brightness(${brillo})` : "none" }}>
              {frame >= a ? <AbsoluteFill style={{ background: "black" }} /> : null}
              {frame >= CT.salto || frame >= a ? (
                <AbsoluteFill>
                  {frame >= a ? <Img src={f("tele.jpg")} style={{ position: "absolute", left: -P.x, top: -P.y, width: 1920, height: 1080, opacity: frame >= CT.salto ? 0 : 1 }} /> : null}
                  <Contenido />
                </AbsoluteFill>
              ) : null}
              {frame >= a ? <AbsoluteFill style={{ background: "white", opacity: interpolate(frame, [a, a + 6], [0, 0.6], clamp) }} /> : null}
            </AbsoluteFill>
          ) : null}
          {/* punto de luz que queda al apagarse */}
          {punto > 0 ? (
            <div
              style={{
                position: "absolute",
                left: P.w / 2 - 14,
                top: P.h / 2 - 14,
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "white",
                opacity: punto,
                boxShadow: "0 0 30px 12px rgba(220,235,255,0.9)",
              }}
            />
          ) : null}
          {encendido ? <VHS intensidad={frame < CT.salto ? 0.3 : 0.6} /> : null}
          <AbsoluteFill style={{ boxShadow: "inset 0 0 90px 30px rgba(0,0,0,0.55)", borderRadius: P.r }} />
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

      {/* ───── Sonido ───── */}
      <Sequence from={CT.salto} durationInFrames={CT.titulo - CT.salto + 4}>
        <Audio src={f("estatica.wav")} volume={0.3} />
      </Sequence>
      <Sequence from={CT.titulo + 4} durationInFrames={100}>
        <Audio src={f("cortina.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={CT.corta} durationInFrames={CT.corte - CT.corta}>
        <Audio src={f("estatica.wav")} volume={(fr) => interpolate(fr, [0, CT.corte - CT.corta], [0.05, 0.4], clamp)} />
      </Sequence>
      <Sequence from={CT.corte} durationInFrames={CT.apaga - CT.corte}>
        <Audio src={f("estatica.wav")} loop volume={0.32} />
      </Sequence>
      <Sequence from={CT.corte + 2} durationInFrames={CT.apaga - CT.corte - 2}>
        <Audio src={f("tono.wav")} loop volume={0.25} />
      </Sequence>
      <Sequence from={CT.apaga} durationInFrames={30}>
        <Audio src={f("apagado.wav")} volume={0.8} />
      </Sequence>
    </AbsoluteFill>
  );
};
