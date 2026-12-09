import { AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Lluvia } from "../Colacion/tv";
import { VHS } from "../Colacion/efectos";
import { NEON } from "../Colacion/config";
import { FUENTE_CROMO, FUENTE_MODERNA, FUENTE_VHS } from "../Colacion/fuentes";
import { ESC, f, P } from "./PresentacionTV";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Línea de tiempo (30 fps, 16 s) */
export const NT = {
  enciende: 18, // se prende el tubo
  lluvia: 26, // búsqueda de señal
  engancha: 84, // aparece la señal
  boletin: 92, // placa "BOLETÍN ESPECIAL"
  noticia: 150, // la noticia: invitación + datos
  total: 480,
};

const TICKER =
  "ACTO DE GRADUACIÓN 2026  ★  MIÉRCOLES 16 DE DICIEMBRE  ★  20:00 HS  ★  RUTA NACIONAL 178 KM 91  ★  E.E.T.P. N° 327 “VÍCTOR A. BIGAND”  ★  LOS ESPERAMOS  ★  ";

/** Placa de apertura del noticiero */
const Boletin: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame - NT.boletin;
  const barra = interpolate(t, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const texto = interpolate(t, [8, 16], [0, 1], clamp);
  const sale = interpolate(t, [48, 58], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const titila = t > 20 && Math.floor(t / 6) % 2 === 0 ? 1 : 0.35;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, #1b0b4a 0%, ${NEON.noche} 75%)` }}>
      {/* rayas que cruzan */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            top: [250, 790, 840][i],
            height: 26,
            width: 1920,
            background: [NEON.cian, NEON.rosa, NEON.amarillo][i],
            transform: `translateX(${(i % 2 ? 1 : -1) * 1920 * (1 - barra) + (i % 2 ? -1 : 1) * 1920 * sale}px) skewX(-20deg)`,
            boxShadow: `0 0 30px ${[NEON.cian, NEON.rosa, NEON.amarillo][i]}`,
          }}
        />
      ))}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: texto * (1 - sale) }}>
        <div style={{ fontFamily: FUENTE_VHS, fontSize: 70, color: "white", letterSpacing: 10, opacity: titila, marginBottom: 14 }}>● ÚLTIMO MOMENTO</div>
        <div
          style={{
            fontFamily: FUENTE_CROMO,
            fontSize: 150,
            letterSpacing: 6,
            backgroundImage: "linear-gradient(180deg, #e8f7ff 0%, #7fd6ff 45%, #1b1b5a 50%, #ff9ee8 70%, #ffffff 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextStroke: "2px rgba(255,255,255,0.6)",
            filter: `drop-shadow(0 7px 0 ${NEON.violeta}) drop-shadow(0 0 26px ${NEON.cian})`,
            transform: `scale(${interpolate(texto, [0, 1], [1.6, 1])})`,
          }}
        >
          BOLETÍN
        </div>
        <div style={{ fontFamily: FUENTE_CROMO, fontSize: 80, color: NEON.rosa, letterSpacing: 18, textShadow: `0 0 20px ${NEON.rosa}` }}>ESPECIAL</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Dato: React.FC<{ etiqueta: string; valor: string; inicio: number; color: string }> = ({ etiqueta, valor, inicio, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - inicio, fps, config: { damping: 16 } });
  // el valor se escribe como en un teletipo
  const letras = Math.floor(interpolate(frame, [inicio + 4, inicio + 4 + valor.length * 0.9], [0, valor.length], clamp));
  return (
    <div style={{ display: "flex", alignItems: "stretch", marginBottom: 30, opacity: s, transform: `translateX(${(1 - s) * 260}px)` }}>
      <div style={{ background: color, color: NEON.noche, fontFamily: FUENTE_CROMO, fontSize: 34, padding: "14px 22px", display: "flex", alignItems: "center", minWidth: 170, justifyContent: "center" }}>
        {etiqueta}
      </div>
      <div style={{ background: "rgba(8,4,30,0.88)", border: `3px solid ${color}`, borderLeft: "none", color: "white", fontFamily: FUENTE_MODERNA, fontWeight: 800, fontSize: 50, padding: "8px 28px", whiteSpace: "nowrap", minWidth: 620 }}>
        {valor.slice(0, letras)}
        {letras < valor.length && Math.floor(frame / 4) % 2 === 0 ? "▌" : ""}
      </div>
    </div>
  );
};

/** La noticia: invitación a la izquierda, datos a la derecha, zócalo y ticker abajo */
const Noticia: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - NT.noticia;
  const tarjeta = spring({ frame: t, fps, config: { damping: 14, mass: 1.1 } });
  const flota = Math.sin(t / 22) * 4;
  const zocalo = interpolate(t, [70, 82], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ticker = (t * 6) % 2600;
  const vivo = Math.floor(t / 15) % 2 === 0;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, #150640 0%, ${NEON.noche} 60%, #2a0838 100%)`, overflow: "hidden" }}>
      {/* grilla de estudio */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(41,244,255,0.10) 2px, transparent 2px), linear-gradient(90deg, rgba(41,244,255,0.10) 2px, transparent 2px)`,
          backgroundSize: "80px 80px",
          backgroundPosition: `${-t}px 0`,
        }}
      />
      {/* marca del canal */}
      <div style={{ position: "absolute", left: 240, top: 90, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ background: NEON.rosa, color: "white", fontFamily: FUENTE_CROMO, fontSize: 30, padding: "8px 18px" }}>NOTICIAS</div>
        <div style={{ fontFamily: FUENTE_VHS, fontSize: 44, color: "white", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: "#ff3b3b", opacity: vivo ? 1 : 0.2 }}>●</span> EN VIVO
        </div>
      </div>
      {/* la invitación */}
      <div
        style={{
          position: "absolute",
          left: 250,
          top: 170 + flota,
          height: 610,
          width: 610 * (709 / 1280),
          transform: `translateX(${(1 - tarjeta) * -700}px) rotate(${(1 - tarjeta) * -14 - 2}deg)`,
          boxShadow: `0 0 0 6px white, 0 0 40px 10px ${NEON.cian}, 0 30px 60px rgba(0,0,0,0.6)`,
        }}
      >
        <Img src={f("invitacion.jpg")} style={{ width: "100%", height: "100%" }} />
      </div>
      {/* datos */}
      <div style={{ position: "absolute", left: 690, top: 290 }}>
        <Dato etiqueta="DÍA" valor="Miércoles 16 de diciembre" inicio={NT.noticia + 24} color={NEON.cian} />
        <Dato etiqueta="HORA" valor="20:00 hs" inicio={NT.noticia + 50} color={NEON.amarillo} />
        <Dato etiqueta="LUGAR" valor="Ruta Nacional 178 km 91" inicio={NT.noticia + 72} color={NEON.rosa} />
      </div>
      {/* zócalo */}
      <div style={{ position: "absolute", left: 220, right: 220, bottom: 160, height: 104, display: "flex", transform: `scaleX(${zocalo})`, transformOrigin: "left center" }}>
        <div style={{ background: NEON.amarillo, color: NEON.noche, fontFamily: FUENTE_CROMO, fontSize: 30, padding: "0 24px", display: "flex", alignItems: "center" }}>URGENTE</div>
        <div style={{ flex: 1, background: "white", color: NEON.noche, fontFamily: FUENTE_MODERNA, fontWeight: 800, fontSize: 38, display: "flex", alignItems: "center", padding: "0 22px", whiteSpace: "nowrap", overflow: "hidden" }}>
          LOS EGRESADOS 2026 INVITAN AL ACTO DE GRADUACIÓN
        </div>
      </div>
      {/* ticker */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 82, height: 62, background: NEON.violeta, overflow: "hidden", display: "flex", alignItems: "center" }}>
        <div style={{ whiteSpace: "nowrap", fontFamily: FUENTE_VHS, fontSize: 48, color: "white", transform: `translateX(${1700 - ticker}px)` }}>
          {TICKER}
          {TICKER}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Lo que muestra la pantalla según el momento */
const Contenido: React.FC = () => {
  const frame = useCurrentFrame();
  const abreX = interpolate(frame, [NT.enciende, NT.enciende + 4], [0.02, 1], clamp);
  const abreY = interpolate(frame, [NT.enciende + 3, NT.lluvia], [0.006, 1], clamp);
  if (frame < NT.enciende) return <AbsoluteFill style={{ background: "#0d0f10" }} />;

  const busca = frame < NT.engancha;
  const rollo = frame >= NT.engancha - 8 && frame < NT.boletin + 6 ? (random(`r-${frame}`) - 0.5) * 80 * interpolate(frame, [NT.engancha, NT.boletin + 6], [1, 0], clamp) : 0;
  const lluvia = busca ? 1 : interpolate(frame, [NT.engancha, NT.boletin + 4], [0.9, 0], clamp);
  // cambio de placa a noticia con un golpe de interferencia
  const golpe = frame >= NT.noticia - 3 && frame < NT.noticia + 3;

  const lienzo = (
    <AbsoluteFill style={{ width: 1920, height: 1080, transform: `scale(${ESC})`, transformOrigin: "0 0", left: (P.w - 1920 * ESC) / 2, top: (P.h - 1080 * ESC) / 2 }}>
      {frame < NT.noticia ? <Boletin /> : <Noticia />}
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${abreX}, ${abreY})`, filter: frame < NT.lluvia + 2 ? "brightness(3)" : "none" }}>
        {!busca ? <AbsoluteFill style={{ transform: `translateY(${rollo}px)` }}>{lienzo}</AbsoluteFill> : null}
        {lluvia > 0.01 ? <Lluvia opacidad={lluvia} /> : null}
        {golpe ? <Lluvia opacidad={0.7} /> : null}
        {busca && frame >= NT.lluvia ? (
          <div style={{ position: "absolute", top: 40, right: 60, fontFamily: FUENTE_VHS, fontSize: 64, color: "#e9e9e9", textShadow: "3px 3px 0 #000" }}>
            {`CH ${String(2 + (Math.floor((frame - NT.lluvia) / 12) % 11)).padStart(2, "0")}`}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** El televisor del aula con la noticia en pantalla (lienzo 1920x1080, sin cámara) */
export const EscenaTV: React.FC = () => {
  const frame = useCurrentFrame();
  const resplandor = frame >= NT.enciende ? 0.32 : 0;
  return (
    <AbsoluteFill>
      <Img src={f("tele.jpg")} style={{ width: 1920, height: 1080 }} />
      <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, borderRadius: P.r, overflow: "hidden" }}>
        <Contenido />
        {frame >= NT.enciende ? <VHS intensidad={frame < NT.noticia ? 0.55 : 0.35} /> : null}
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
          boxShadow: `0 0 120px 30px rgba(180,200,255,${resplandor * (0.8 + 0.2 * Math.sin(frame / 3))})`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/** Sonido del noticiero; fin = último frame del video */
export const SonidoNoticia: React.FC<{ fin: number }> = ({ fin }) => (
  <>
      <Sequence from={NT.enciende - 2} durationInFrames={30}>
        <Audio src={f("encendido.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={NT.lluvia} durationInFrames={NT.boletin + 6 - NT.lluvia}>
        <Audio src={f("estatica.wav")} loop volume={(fr) => interpolate(fr, [0, NT.engancha - NT.lluvia, NT.boletin + 6 - NT.lluvia], [0.4, 0.35, 0], clamp)} />
      </Sequence>
      <Sequence from={NT.boletin} durationInFrames={70}>
        <Audio src={f("noticia.wav")} volume={0.85} />
      </Sequence>
      <Sequence from={NT.noticia - 4} durationInFrames={24}>
        <Audio src={f("whoosh.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={NT.noticia - 3} durationInFrames={8}>
        <Audio src={f("estatica.wav")} volume={0.25} />
      </Sequence>
      <Sequence from={NT.noticia + 10} durationInFrames={fin - NT.noticia - 10}>
        <Audio src={f("cortina.wav")} volume={(fr) => interpolate(fr, [0, 20, fin - NT.noticia - 60, fin - NT.noticia - 10], [0, 0.45, 0.45, 0], clamp)} loop />
      </Sequence>
      {[
        [24, 25],
        [50, 8],
        [72, 23],
      ].flatMap(([ini, n]) =>
        Array.from({ length: Math.ceil(n / 2) }, (_, k) => (
          <Sequence key={`${ini}-${k}`} from={NT.noticia + ini + 4 + k * 2} durationInFrames={3}>
            <Audio src={f("tecla.wav")} volume={0.25} />
          </Sequence>
        )),
      )}
  </>
);

export const NoticiaTV: React.FC = () => {
  const frame = useCurrentFrame();
  // la cámara se acerca al televisor para que se lea la invitación
  const camara = interpolate(frame, [0, NT.noticia, NT.noticia + 60, NT.total], [1, 1.05, 1.2, 1.24], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${camara})`, transformOrigin: `${(P.x + P.w / 2) / 19.2}% ${(P.y + P.h / 2) / 10.8}%` }}>
        <EscenaTV />
      </AbsoluteFill>
      <SonidoNoticia fin={NT.total} />
    </AbsoluteFill>
  );
};
