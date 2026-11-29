import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { cinzel } from "../Jeschua/theme";
import { FlyerCanvas } from "./AnimatedFlyer";
import { Background, Dust, EMPHASIS, norm } from "./Teaser";
import { TWord } from "./teaserData";
import { VO3 } from "./teaser3Data";

/**
 * Final teaser: the client's own beta edit (cuts, order, voice, music and
 * effects untouched) with the black gaps filled by courtroom motion graphics,
 * subtitles throughout and the animated flyer at the end. No zooms or
 * vignettes on the live-action footage.
 */

export const T3_SECONDS = 103.4;
const FLYER_AT = 91.3;

// Black gaps in the beta edit (seconds), found with ffmpeg blackdetect.
const GAPS: [number, number][] = [
  [0, 5.57],
  [35.0, 51.77],
  [73.87, FLYER_AT + 0.5],
];

// Portrait crop focus per live-action shot (cut times from scene detection).
const SHOTS: { from: number; fx: number }[] = [
  { from: 5.57, fx: 0.6 },
  { from: 9.5, fx: 0.42 },
  { from: 14.87, fx: 0.6 },
  { from: 16.57, fx: 0.38 },
  { from: 19.4, fx: 0.48 },
  { from: 22.23, fx: 0.47 },
  { from: 25.87, fx: 0.48 },
  { from: 51.77, fx: 0.6 },
  { from: 62.83, fx: 0.7 },
  { from: 64.73, fx: 0.47 },
  { from: 66.53, fx: 0.55 },
  { from: 68.8, fx: 0.4 },
];

// Optional grade for the footage; empty = original look (client to approve).
export const FOOTAGE_FILTER = "";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const inGap = (t: number) => GAPS.some(([a, b]) => t >= a && t < b);

const gapOpacity = (t: number) => {
  let o = 0;
  for (const [a, b] of GAPS) {
    o = Math.max(o, interpolate(t, [a - 0.35, a, b - 0.35, b], [0, 1, 1, 0], clamp));
  }
  return o;
};

/* ---------------- live action ---------------- */

const BetaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const portrait = height > width;
  const t = frame / fps;
  const shot = [...SHOTS].reverse().find((s) => t >= s.from) ?? SHOTS[0];
  const scale = Math.max(width / 1920, height / 1080);
  const w = 1920 * scale;
  const h = 1080 * scale;
  let x = portrait ? width / 2 - shot.fx * w : (width - w) / 2;
  x = Math.min(0, Math.max(width - w, x));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo
        src={staticFile("teaser/beta3.mp4")}
        style={{
          position: "absolute",
          left: x,
          top: (height - h) / 2,
          width: w,
          height: h,
          filter: FOOTAGE_FILTER || undefined,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- motion graphics in the gaps ---------------- */

const GapGraphics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = gapOpacity(frame / fps);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Background />
      <Dust />
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)" }}
      />
    </AbsoluteFill>
  );
};

const GavelFlash: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = frame / fps - 1.58;
  if (d < 0 || d > 0.6) return null;
  return <AbsoluteFill style={{ background: "#FFE6B4", opacity: (1 - d / 0.6) * 0.28, mixBlendMode: "screen" }} />;
};

/* ---------------- subtitles ---------------- */

type Card = { words: TWord[]; start: number; end: number };

const CARDS: Card[] = (() => {
  const cards: Card[] = [];
  for (const line of VO3) {
    let cur: TWord[] = [];
    const flush = () => {
      if (cur.length) cards.push({ words: cur, start: cur[0].s, end: cur[cur.length - 1].e });
      cur = [];
    };
    for (const w of line.words) {
      cur.push(w);
      if (/[.!?]$/.test(w.w) || (cur.length >= 6 && /,$/.test(w.w)) || cur.length >= 8) flush();
    }
    flush();
  }
  for (let i = 0; i < cards.length - 1; i++) {
    cards[i].end = Math.min(cards[i].end + 0.8, cards[i + 1].start - 0.05);
  }
  const last = cards[cards.length - 1];
  last.end = Math.min(last.end + 0.6, FLYER_AT - 0.1);
  return cards;
})();

const CardView: React.FC<{ card: Card }> = ({ card }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const portrait = height > width;
  const t = frame / fps;
  const out = interpolate(t, [card.end - 0.25, card.end], [1, 0], clamp);
  const footage = !inGap(card.start + 0.05);
  const k = footage ? 0.78 : 1;
  const base = (portrait ? 84 : 76) * k;
  const big = (portrait ? 132 : 118) * k;

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: footage ? "flex-end" : "center",
        padding: portrait ? `0 90px ${footage ? 470 : 0}px 70px` : `0 220px ${footage ? 90 : 0}px`,
        opacity: out,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: `0 ${portrait ? 22 : 24}px`,
          textAlign: "center",
          maxWidth: portrait ? 920 : 1500,
        }}
      >
        {card.words.map((w, i) => {
          const em = EMPHASIS.has(norm(w.w));
          const startF = Math.round(w.s * fps) - 2;
          const p = spring({ frame: frame - startF, fps, config: { damping: 16, mass: 0.6 } });
          const lin = interpolate(frame, [startF, startF + 10], [0, 1], { ...clamp, easing: ease });
          const size = em ? Math.min(big, ((portrait ? 1.55 : 2.4) * 1000 * k) / Math.max(1, w.w.length)) : base;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: cinzel,
                fontWeight: em ? 600 : 400,
                fontSize: size,
                lineHeight: 1.18,
                opacity: lin,
                transform: `translateY(${(1 - p) * 26}px) scale(${em ? 1.25 - 0.25 * p : 1})`,
                filter: `blur(${(1 - lin) * 10}px) drop-shadow(0 3px 10px rgba(0,0,0,0.95)) drop-shadow(0 0 2px rgba(0,0,0,0.9))`,
                ...(em
                  ? {
                      backgroundImage: "linear-gradient(180deg, #FFF0C2 0%, #E8B95A 55%, #F6D88E 72%, #A8741F 100%)",
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }
                  : { color: "#F7F1E6" }),
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const card = CARDS.find((c) => t >= c.start - 0.15 && t < c.end);
  return card ? <CardView key={card.start} card={card} /> : null;
};

/* ---------------- flyer ---------------- */

const FlyerEnding: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const inP = interpolate(frame, [0, 24], [0, 1], clamp);
  if (!portrait) {
    return (
      <AbsoluteFill style={{ opacity: inP }}>
        <FlyerCanvas />
      </AbsoluteFill>
    );
  }
  const s = 1080 / 1920;
  const t = interpolate(frame, [150, 174], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ opacity: inP, backgroundColor: "#000" }}>
      <Img src={staticFile("flyer/plate.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(22px) brightness(0.4)" }} />
      <div style={{ position: "absolute", left: 0, top: 656, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0", boxShadow: "0 30px 80px rgba(0,0,0,0.7)" }}>
        <FlyerCanvas />
      </div>
      <div
        style={{
          position: "absolute",
          top: 1340,
          left: 60,
          right: 120,
          textAlign: "center",
          color: "#F6F1E8",
          fontFamily: "Tinos",
          fontWeight: 700,
          opacity: t,
          transform: `translateY(${(1 - t) * 30}px)`,
          textShadow: "0 3px 12px rgba(0,0,0,0.8)",
        }}
      >
        <div style={{ fontSize: 64 }}>05.12.26 · 18:00 Uhr</div>
        <div style={{ fontSize: 44, marginTop: 10, opacity: 0.92 }}>Hanauer Straße 54 · 80992 München</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- film ---------------- */

export const TheaterTeaser3: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <BetaVideo />
      <GapGraphics />
      <GavelFlash />
      <Subtitles />
      <Sequence from={Math.round(FLYER_AT * fps)}>
        <FlyerEnding />
      </Sequence>
    </AbsoluteFill>
  );
};
