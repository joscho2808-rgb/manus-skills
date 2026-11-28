import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";

for (const style of ["normal", "italic"] as const) {
  loadFont({
    family: "Tinos",
    url: staticFile(`fonts/Tinos-700-${style}.ttf`),
    weight: "700",
    style,
  });
}

/**
 * The theater flyer, rebuilt from layers cut out of the original artwork
 * (scripts/split_flyer.py), so it looks the same but every block animates.
 * Canvas is 1920x1080.
 */

export const FLYER_FRAMES = 240;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

// Layer centres on the 1920x1080 canvas (used as transform origins).
const C = {
  logo: [238, 180],
  kicker: [951, 147],
  sub: [963, 212],
  line1: [978, 338],
  besten: [936, 488],
  freundes: [915, 669],
  date: [453, 948],
  divider1: [735, 955],
  place: [1095, 954],
  divider2: [1485, 955],
} as const;

type LayerName = keyof typeof C;

const Layer: React.FC<{
  name: LayerName;
  style?: React.CSSProperties;
}> = ({ name, style }) => (
  <Img
    src={staticFile(`flyer/${name}.png`)}
    style={{
      position: "absolute",
      inset: 0,
      width: 1920,
      height: 1080,
      transformOrigin: `${C[name][0]}px ${C[name][1]}px`,
      ...style,
    }}
  />
);

/** A bright band that sweeps across the gold lettering of a layer. */
const Shine: React.FC<{ name: LayerName; at: number; dur?: number }> = ({
  name,
  at,
  dur = 34,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + dur], [-0.3, 1.3], clamp);
  if (p <= -0.3 || p >= 1.3) return null;
  const url = `url(${staticFile(`flyer/${name}.png`)})`;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        width: 1920,
        height: 1080,
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskSize: "1920px 1080px",
        maskSize: "1920px 1080px",
        background: `linear-gradient(105deg, rgba(255,255,255,0) ${p * 100 - 10}%, rgba(255,250,225,0.85) ${p * 100}%, rgba(255,255,255,0) ${p * 100 + 10}%)`,
        mixBlendMode: "screen",
      }}
    />
  );
};

const Embers: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {new Array(70).fill(0).map((_, i) => {
        const x = random(`fx${i}`) * 1920;
        const speed = 0.8 + random(`fs${i}`) * 2.2;
        const y = ((random(`fy${i}`) * 1080 - f * speed) % 1080 + 1080) % 1080;
        const s = 2 + random(`fz${i}`) * 4;
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(f / 14 + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(f / 25 + i) * 14,
              top: y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: "#FFD58A",
              opacity: tw * 0.75,
              boxShadow: "0 0 10px 3px rgba(255,185,80,0.55)",
            }}
          />
        );
      })}
    </>
  );
};

/** Light streaming in from the window on the left. */
const WindowRays: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const op = 0.1 + 0.06 * Math.sin(f / 30 + i * 2);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: -200 + i * 140,
              top: -300,
              width: 260 - i * 50,
              height: 1800,
              transform: `rotate(${-28 + i * 6 + Math.sin(f / 60 + i) * 1.5}deg)`,
              transformOrigin: "top center",
              background: `linear-gradient(180deg, rgba(255,220,150,${op}) 0%, rgba(255,200,120,${op * 0.5}) 50%, rgba(255,200,120,0) 85%)`,
              filter: "blur(18px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const ClockIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FBE3A0" />
        <stop offset="0.55" stopColor="#E0AF4E" />
        <stop offset="1" stopColor="#B8822A" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="28" fill="none" stroke="url(#cg)" strokeWidth="7" />
    <path d="M32 16 V33 L43 40" fill="none" stroke="url(#cg)" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** "Uhrzeit: 18:00 Uhr" in the free third column of the info bar. */
const TimeSlot: React.FC<{ p: number }> = ({ p }) => (
  <div
    style={{
      position: "absolute",
      left: 1512,
      top: 900,
      display: "flex",
      alignItems: "center",
      gap: 22,
      opacity: p,
      transform: `translateY(${(1 - p) * 40}px)`,
    }}
  >
    <ClockIcon size={72} />
    <div>
      <div
        style={{
          fontFamily: "Tinos",
          fontStyle: "italic",
          fontWeight: 700,
          fontSize: 34,
          lineHeight: 1,
          backgroundImage: "linear-gradient(180deg, #FBE3A0, #D9A645)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        Uhrzeit:
      </div>
      <div
        style={{
          fontFamily: "Tinos",
          fontWeight: 700,
          fontSize: 56,
          lineHeight: 1.05,
          color: "#F6F1E8",
          textShadow: "0 2px 6px rgba(0,0,0,0.6)",
        }}
      >
        18:00 Uhr
      </div>
    </div>
  </div>
);

/** The animated flyer on its native 1920x1080 canvas. */
export const FlyerCanvas: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const plateIn = interpolate(f, [0, 24], [0, 1], clamp);
  const camera = interpolate(f, [0, FLYER_FRAMES], [1.1, 1.0], { ...clamp, easing: Easing.out(Easing.quad) });

  const fade = (at: number, d = 20) => interpolate(f, [at, at + d], [0, 1], { ...clamp, easing: ease });
  const pop = (at: number) => spring({ frame: f - at, fps, config: { damping: 12, mass: 0.8 } });

  const logo = fade(12, 24);
  const kicker = fade(22, 26);
  const sub = fade(36);
  const line1 = fade(50, 22);
  const besten = pop(68);
  const freundes = pop(84);
  const flash = interpolate(f, [70, 80, 110], [0, 0.55, 0], clamp);
  const info = [fade(120), fade(130, 10), fade(136), fade(146, 10), fade(152)];

  const slam = (p: number): React.CSSProperties => ({
    opacity: Math.min(1, p * 1.6),
    transform: `scale(${1.35 - 0.35 * p})`,
    filter: `blur(${Math.max(0, 1 - p) * 12}px)`,
  });

  return (
    <AbsoluteFill style={{ width: 1920, height: 1080, overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${camera})`, transformOrigin: "50% 45%" }}>
        <Img src={staticFile("flyer/plate.jpg")} style={{ width: 1920, height: 1080, opacity: plateIn }} />
        <WindowRays />
        {/* warm glow behind the title */}
        <div
          style={{
            position: "absolute",
            left: 460,
            top: 300,
            width: 1000,
            height: 420,
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(255,190,90,0.35) 0%, rgba(255,190,90,0) 70%)",
            opacity: flash + 0.25 * fade(60, 40),
          }}
        />

        <Layer name="logo" style={{ opacity: logo, transform: `scale(${0.85 + 0.15 * logo})` }} />
        <Layer name="kicker" style={{ opacity: kicker, clipPath: `inset(0 ${50 - 50 * kicker}% 0 ${50 - 50 * kicker}%)` }} />
        <Layer name="sub" style={{ opacity: sub, transform: `translateY(${(1 - sub) * 20}px)` }} />
        <Layer name="line1" style={{ opacity: line1, transform: `translateY(${(1 - line1) * -30}px)`, filter: `blur(${(1 - line1) * 8}px)` }} />
        <Layer name="besten" style={slam(besten)} />
        <Layer name="freundes" style={slam(freundes)} />

        <Shine name="line1" at={112} />
        <Shine name="besten" at={118} />
        <Shine name="freundes" at={124} />
        <Shine name="logo" at={150} dur={30} />
        <Shine name="besten" at={200} dur={30} />
        <Shine name="freundes" at={206} dur={30} />

        <Layer name="date" style={{ opacity: info[0], transform: `translateY(${(1 - info[0]) * 40}px)` }} />
        <Layer name="divider1" style={{ opacity: info[1], transform: `scaleY(${info[1]})` }} />
        <Layer name="place" style={{ opacity: info[2], transform: `translateY(${(1 - info[2]) * 40}px)` }} />
        <Layer name="divider2" style={{ opacity: info[3], transform: `scaleY(${info[3]})` }} />
        <TimeSlot p={info[4]} />

        <Embers />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.18, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/** Sound design for the flyer reveal (CC0 effects, see public/sfx/LICENSE.md). */
export const FlyerSounds: React.FC = () => (
  <>
    <Sequence from={20}>
      <Audio src={staticFile("sfx/air-whoosh.wav")} volume={0.35} />
    </Sequence>
    <Sequence from={64}>
      <Audio src={staticFile("sfx/distant-bass-boom.wav")} volume={0.55} />
    </Sequence>
    <Sequence from={110}>
      <Audio src={staticFile("sfx/crystal-shimmer.wav")} volume={0.3} />
    </Sequence>
  </>
);

/** Soft piano under the ending, faded in and out. */
export const EndingMusic: React.FC<{ frames: number }> = ({ frames }) => (
  <Audio
    src={staticFile("sfx/emotional-piano.mp3")}
    volume={(f) =>
      0.32 *
      interpolate(f, [0, 20, frames - 45, frames], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    }
  />
);

/** 16:9 composition: the flyer full frame. */
export const AnimatedFlyer16x9: React.FC = () => (
  <AbsoluteFill>
    <FlyerCanvas />
    <FlyerSounds />
    <EndingMusic frames={FLYER_FRAMES} />
  </AbsoluteFill>
);

/** 9:16 layout: the 16:9 flyer in the middle, extended background, big date. */
export const AnimatedFlyer9x16: React.FC = () => {
  const f = useCurrentFrame();
  const bgIn = interpolate(f, [0, 24], [0, 1], clamp);
  const t = (at: number) => interpolate(f, [at, at + 22], [0, 1], { ...clamp, easing: ease });
  const scale = 1080 / 1920;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: bgIn }}>
        <Img
          src={staticFile("flyer/plate.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(22px) brightness(0.45)",
            transform: `scale(${1.15 - 0.05 * (f / FLYER_FRAMES)})`,
          }}
        />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 640,
          width: 1920,
          height: 1080,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
        }}
      >
        <FlyerCanvas />
      </div>
      <div
        style={{
          position: "absolute",
          top: 300,
          left: 60,
          right: 120,
          textAlign: "center",
          fontFamily: "Tinos",
          fontWeight: 700,
          fontSize: 74,
          lineHeight: 1.1,
          backgroundImage: "linear-gradient(180deg, #FFF0C2 0%, #E8B95A 55%, #B9862F 100%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          opacity: t(10),
          transform: `translateY(${(1 - t(10)) * 30}px)`,
          filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.8))",
        }}
      >
        Sei dabei!
      </div>
      <div
        style={{
          position: "absolute",
          top: 1310,
          left: 60,
          right: 120,
          textAlign: "center",
          color: "#F6F1E8",
          fontFamily: "Tinos",
          fontWeight: 700,
          opacity: t(165),
          transform: `translateY(${(1 - t(165)) * 30}px)`,
          textShadow: "0 3px 12px rgba(0,0,0,0.8)",
        }}
      >
        <div style={{ fontSize: 64 }}>05.12.26 · 18:00 Uhr</div>
        <div style={{ fontSize: 44, marginTop: 10, opacity: 0.92 }}>Hanauer Straße 54 · 80992 München</div>
      </div>
    </AbsoluteFill>
  );
};
