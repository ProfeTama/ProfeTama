import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Lluvia } from "../Colacion/tv";
import { NEON } from "../Colacion/config";
import { FUENTE_CROMO, FUENTE_VHS } from "../Colacion/fuentes";
import { f, P } from "./PresentacionTV";
import { EscenaTV, NT, SonidoNoticia } from "./NoticiaTV";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Reel vertical 1080x1920 (30 fps, 20 s): la misma noticia y al final la invitación completa */
export const NR = {
  entra: 440, // la cámara entra en la pantalla
  destello: 462,
  invitacion: 470, // invitación a pantalla completa
  total: 600,
};

// centro de la pantalla del televisor en la foto y dónde queda en el reel
const C = { x: P.x + P.w / 2, y: P.y + P.h / 2 };
const DEST = { x: 540, y: 930 };

export const NoticiaReel: React.FC = () => {
  const frame = useCurrentFrame();

  // cámara: el televisor ocupa el ancho; se acerca para leer y al final entra en la pantalla
  const k = interpolate(
    frame,
    [0, NT.noticia, NT.noticia + 60, NR.entra, NR.destello + 4],
    [0.93, 0.94, 0.96, 0.97, 2.4],
    { ...clamp, easing: Easing.inOut(Easing.quad) },
  );
  const entrando = interpolate(frame, [NR.entra, NR.destello + 4], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const flash = interpolate(frame, [NR.destello - 6, NR.destello, NR.invitacion + 2, NR.invitacion + 16], [0, 1, 1, 0], clamp);

  // invitación final
  const t = frame - NR.invitacion;
  const inv = interpolate(t, [0, 40], [1.06, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const brillo = interpolate(t, [24, 60], [-30, 130], clamp);

  return (
    <AbsoluteFill style={{ background: "black" }}>
      {frame < NR.invitacion ? (
        <>
          {/* fondo: el aula desenfocada */}
          <Img
            src={f("tele.jpg")}
            style={{ position: "absolute", left: 540 - C.x * 1.78, top: 0, width: 1920 * 1.78, height: 1920, filter: "blur(28px) brightness(0.55)" }}
          />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.6) 100%)" }} />
          {/* el televisor */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1920,
              height: 1080,
              transformOrigin: "0 0",
              transform: `translate(${DEST.x - C.x * k}px, ${DEST.y - C.y * k}px) scale(${k})`,
            }}
          >
            <EscenaTV />
          </div>
          {/* encabezado y marca VHS (se van al entrar en la pantalla) */}
          <AbsoluteFill style={{ opacity: 1 - entrando }}>
            <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", opacity: interpolate(frame, [NT.boletin, NT.boletin + 15], [0, 1], clamp) }}>
              <div style={{ fontFamily: FUENTE_VHS, fontSize: 60, color: "white", letterSpacing: 6 }}>
                <span style={{ color: "#ff3b3b", opacity: Math.floor(frame / 15) % 2 === 0 ? 1 : 0.25 }}>●</span> EN VIVO
              </div>
              <div
                style={{
                  fontFamily: FUENTE_CROMO,
                  fontSize: 110,
                  letterSpacing: 4,
                  backgroundImage: "linear-gradient(180deg, #e8f7ff 0%, #7fd6ff 45%, #1b1b5a 50%, #ff9ee8 70%, #ffffff 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                  WebkitTextStroke: "2px rgba(255,255,255,0.55)",
                  filter: `drop-shadow(0 6px 0 ${NEON.violeta}) drop-shadow(0 0 22px ${NEON.cian})`,
                }}
              >
                PROMO 2026
              </div>
            </div>
            <div style={{ position: "absolute", bottom: 230, width: "100%", textAlign: "center", fontFamily: FUENTE_VHS, fontSize: 64, color: "#e9e9e9", textShadow: "3px 3px 0 #000" }}>
              PLAY ▶ 16-12-2026 20:00
            </div>
          </AbsoluteFill>
          {entrando > 0.3 ? <Lluvia opacidad={interpolate(entrando, [0.3, 1], [0, 0.5], clamp)} /> : null}
        </>
      ) : (
        <AbsoluteFill>
          {/* fondo con la misma invitación desenfocada para cubrir los bordes */}
          <Img src={f("invitacion.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", filter: "blur(30px) brightness(0.5)" }} />
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `scale(${inv})` }}>
            <div style={{ position: "relative", height: 1920, width: 1920 * (709 / 1280) }}>
              <Img src={f("invitacion.jpg")} style={{ width: "100%", height: "100%" }} />
              {/* destello que recorre la invitación una vez */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: `linear-gradient(110deg, transparent ${brillo - 8}%, rgba(255,255,255,0.35) ${brillo}%, transparent ${brillo + 8}%)`,
                }}
              />
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #ffffff 0%, #eaf6ff 60%, #c9e6ff 100%)", opacity: flash }} />

      {/* ───── Sonido ───── */}
      <SonidoNoticia fin={NR.total} />
      <Sequence from={NR.entra} durationInFrames={30}>
        <Audio src={f("whoosh.wav")} volume={0.55} />
      </Sequence>
      <Sequence from={NR.entra + 6} durationInFrames={NR.invitacion - NR.entra - 4}>
        <Audio src={f("estatica.wav")} volume={(fr) => interpolate(fr, [0, 20, 26], [0, 0.3, 0], clamp)} />
      </Sequence>
      <Sequence from={NR.invitacion} durationInFrames={70}>
        <Audio src={f("noticia.wav")} volume={0.8} />
      </Sequence>
    </AbsoluteFill>
  );
};
