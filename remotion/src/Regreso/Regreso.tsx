import { AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const f = (n: string) => staticFile(`fotos/regreso/${n}`);

/** Línea de tiempo (frames a 30 fps, 12 s) */
export const RG = {
  carga: 90, // 3 s: la pantalla empieza a emitir luz
  destello: 172, // el destello crece
  corte: 182, // corte de montaje, oculto por el destello
  plano: 270, // 9 s: plano general del grupo
  total: 360,
};

// Pantalla y marco del televisor en el cuadro 1920x1080 (medidos sobre la foto del aula)
const PANT = { x: 352, y: 155, w: 1213, h: 694 };
const MARCO = { x: 340, y: 141, w: 1236, h: 739 };

/** Pulsos eléctricos limitados al borde del televisor */
export const Rayos: React.FC<{ fuerza: number }> = ({ fuerza }) => {
  const frame = useCurrentFrame();
  if (fuerza <= 0.02) return null;
  const n = Math.round(2 + fuerza * 10);
  const per = 2 * (MARCO.w + MARCO.h);
  const punto = (d: number): [number, number, number, number] => {
    // posición sobre el perímetro + normal hacia afuera
    d = ((d % per) + per) % per;
    if (d < MARCO.w) return [MARCO.x + d, MARCO.y, 0, -1];
    d -= MARCO.w;
    if (d < MARCO.h) return [MARCO.x + MARCO.w, MARCO.y + d, 1, 0];
    d -= MARCO.h;
    if (d < MARCO.w) return [MARCO.x + MARCO.w - d, MARCO.y + MARCO.h, 0, 1];
    d -= MARCO.w;
    return [MARCO.x, MARCO.y + MARCO.h - d, -1, 0];
  };
  const semilla = Math.floor(frame / 2);
  const arcos = Array.from({ length: n }, (_, i) => {
    const ini = random(`a-${semilla}-${i}`) * per;
    const largo = 80 + random(`l-${semilla}-${i}`) * 260;
    const pasos = 14;
    const pts = Array.from({ length: pasos + 1 }, (_, k) => {
      const [x, y, nx, ny] = punto(ini + (largo * k) / pasos);
      const j = (random(`j-${frame}-${i}-${k}`) - 0.3) * 26 * (k === 0 || k === pasos ? 0.2 : 1);
      return `${(x + nx * j).toFixed(1)},${(y + ny * j).toFixed(1)}`;
    });
    return { d: pts.join(" "), o: 0.5 + random(`o-${frame}-${i}`) * 0.5 };
  });
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 8px #6fd3ff) drop-shadow(0 0 18px #2f8cff)" }}>
      {arcos.map((a, i) => (
        <polyline key={i} points={a.d} fill="none" stroke="#e8f7ff" strokeWidth={2.4} strokeLinejoin="round" opacity={a.o * Math.min(1, fuerza * 1.4)} />
      ))}
    </svg>
  );
};

/** Luz azulada y blanca que sale de la pantalla */
const LuzPantalla: React.FC<{ fuerza: number }> = ({ fuerza }) => {
  const frame = useCurrentFrame();
  if (fuerza <= 0.01) return null;
  const titila = 0.92 + 0.08 * Math.sin(frame * 1.7) + (random(`t-${frame}`) - 0.5) * 0.08;
  const o = Math.min(1, fuerza * titila);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: PANT.x,
          top: PANT.y,
          width: PANT.w,
          height: PANT.h,
          background: "radial-gradient(ellipse at center, rgba(255,255,255,0.95) 0%, rgba(190,230,255,0.85) 45%, rgba(80,160,255,0.55) 100%)",
          mixBlendMode: "screen",
          opacity: o,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: MARCO.x,
          top: MARCO.y,
          width: MARCO.w,
          height: MARCO.h,
          boxShadow: `0 0 ${60 + 140 * fuerza}px ${20 + 60 * fuerza}px rgba(120,200,255,${0.55 * fuerza})`,
          mixBlendMode: "screen",
        }}
      />
    </>
  );
};

/** Pantalla "normal" del presente: apagada, con un reflejo suave */
export const PantallaNormal: React.FC<{ resto: number }> = ({ resto }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: PANT.x,
        top: PANT.y,
        width: PANT.w,
        height: PANT.h,
        background: "linear-gradient(160deg, #1c2128 0%, #0b0d10 55%, #15191f 100%)",
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.07) 42%, transparent 55%)" }} />
    </div>
    {resto > 0.01 ? <LuzPantalla fuerza={resto} /> : null}
  </>
);

export const Regreso: React.FC = () => {
  const frame = useCurrentFrame();

  // 0–6 s: la cámara se acerca al televisor del aula del presente
  const acerca = interpolate(frame, [0, RG.corte], [1, 1.2], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const carga = interpolate(frame, [RG.carga, RG.destello], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const temblor = carga > 0.5 ? (random(`s-${frame}`) - 0.5) * 6 * (carga - 0.5) : 0;

  // destello único que tapa el cambio de época
  const flash = interpolate(frame, [RG.destello, RG.corte - 2, RG.corte + 6, RG.corte + 36], [0, 1, 1, 0], clamp);

  // 6–9 s: retrocede y revela al grupo con uniforme en el aula
  const aleja = interpolate(frame, [RG.corte, RG.plano], [1.22, 1.0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const quieto = interpolate(frame, [RG.plano, RG.total], [1.0, 1.015], clamp);
  const resto = interpolate(frame, [RG.corte, RG.corte + 55], [0.9, 0], clamp);
  const rayosResto = interpolate(frame, [RG.corte, RG.corte + 30], [0.5, 0], clamp);

  return (
    <AbsoluteFill style={{ background: "black" }}>
      {frame < RG.corte ? (
        <AbsoluteFill style={{ transform: `scale(${acerca}) translate(${temblor}px, ${temblor * 0.6}px)`, transformOrigin: "50% 46%" }}>
          <Img src={f("aula.jpg")} style={{ width: 1920, height: 1080 }} />
          <LuzPantalla fuerza={carga} />
          <Rayos fuerza={carga} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ transform: `scale(${aleja * quieto})`, transformOrigin: "50% 52%" }}>
          <Img src={f("aula.jpg")} style={{ width: 1920, height: 1080 }} />
          <PantallaNormal resto={resto} />
          <Rayos fuerza={rayosResto} />
          {/* sombra de contacto en el piso */}
          <div
            style={{
              position: "absolute",
              left: 260,
              top: 985,
              width: 1400,
              height: 110,
              borderRadius: "50%",
              background: "rgba(0,0,0,0.45)",
              filter: "blur(30px)",
            }}
          />
          <Img src={f("grupo.png")} style={{ position: "absolute", left: 210, top: 221, width: 1500, height: 844, filter: "saturate(0.92) contrast(0.94) brightness(1.03)" }} />
        </AbsoluteFill>
      )}

      {/* destello */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #ffffff 0%, #f2fbff 55%, #cfe9ff 100%)", opacity: flash }} />

      {/* ───── Sonido (sin música: se agrega en la edición) ───── */}
      <Sequence from={RG.carga} durationInFrames={RG.corte - RG.carga + 6}>
        <Audio src={f("energia.wav")} volume={(fr) => interpolate(fr, [0, 70, 92], [0.5, 0.9, 0], clamp)} />
      </Sequence>
      {[118, 133, 146, 155, 162, 167, 186, 196].map((z, i) => (
        <Sequence key={z} from={z} durationInFrames={9}>
          <Audio src={f("zap.wav")} volume={i < 6 ? 0.18 + i * 0.05 : 0.15} />
        </Sequence>
      ))}
      <Sequence from={RG.corte - 3} durationInFrames={75}>
        <Audio src={f("golpe.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={RG.corte} durationInFrames={75}>
        <Audio src={f("aire.wav")} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};
