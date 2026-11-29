import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { cinzel } from "../Jeschua/theme";
import { FlyerCanvas, FlyerSounds } from "./AnimatedFlyer";
import { CountdownClip, CountdownClock } from "./Countdown";
import { TWord, VO_LINES } from "./teaserData";

export const TEASER_FPS = 30;
export const TEASER_SECONDS = 110;
const FLYER_AT = 93.2; // seconds: flyer takes over while "Ausweg?" echoes

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

/* ------------------------------------------------------------------ */
/* Background shots: crops of the flyer's courtroom plate              */
/* ------------------------------------------------------------------ */

type Shot = {
  from: number; // seconds
  to: number;
  focus: [number, number]; // point on the 1920x1080 plate
  zoom: [number, number]; // start/end, relative to "cover"
  brightness: number;
  saturate: number;
  tint?: string;
};

const SHOTS: Shot[] = [
  { from: 0, to: 4.8, focus: [1600, 640], zoom: [1.5, 1.35], brightness: 0.55, saturate: 1 },
  { from: 4.8, to: 16.4, focus: [260, 330], zoom: [1.15, 1.3], brightness: 0.75, saturate: 1.1 },
  { from: 16.4, to: 27.2, focus: [960, 470], zoom: [1.1, 1.3], brightness: 0.55, saturate: 0.7, tint: "rgba(20,40,80,0.25)" },
  { from: 27.2, to: 35.2, focus: [960, 470], zoom: [1.3, 1.5], brightness: 0.4, saturate: 0.35, tint: "rgba(10,20,50,0.35)" },
  { from: 35.2, to: 50.9, focus: [330, 800], zoom: [1.2, 1.35], brightness: 0.35, saturate: 0.6, tint: "rgba(0,0,0,0.25)" },
  { from: 50.9, to: 64.6, focus: [1180, 420], zoom: [1.2, 1.5], brightness: 0.45, saturate: 0.8, tint: "rgba(80,10,10,0.25)" },
  { from: 64.6, to: 78.0, focus: [140, 560], zoom: [1.25, 1.45], brightness: 0.55, saturate: 0.9 },
  { from: 78.0, to: 80.6, focus: [1600, 640], zoom: [1.6, 1.7], brightness: 0.6, saturate: 1 },
  { from: 80.6, to: FLYER_AT + 1, focus: [1555, 160], zoom: [1.3, 1.6], brightness: 0.55, saturate: 0.9 },
];

const PLATE_W = 1920;
const PLATE_H = 1080;

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const cover = Math.max(width / PLATE_W, height / PLATE_H);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {SHOTS.map((s, i) => {
        const fade = 0.9;
        const op = interpolate(t, [s.from - fade, s.from + fade * 0.2, s.to - 0.2, s.to + fade], [0, 1, 1, 0], clamp);
        if (op <= 0) return null;
        const p = interpolate(t, [s.from, s.to], [0, 1], clamp);
        const z = cover * (s.zoom[0] + (s.zoom[1] - s.zoom[0]) * p);
        // place focus point at the centre of the frame, but never show an edge
        let x = width / 2 - s.focus[0] * z;
        let y = height / 2 - s.focus[1] * z;
        x = Math.min(0, Math.max(width - PLATE_W * z, x));
        y = Math.min(0, Math.max(height - PLATE_H * z, y));
        return (
          <AbsoluteFill key={i} style={{ opacity: op }}>
            <Img
              src={staticFile("flyer/plate.jpg")}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: PLATE_W * z,
                height: PLATE_H * z,
                filter: `blur(${Math.min(9, 3 + z)}px) brightness(${s.brightness}) saturate(${s.saturate})`,
              }}
            />
            {s.tint ? <AbsoluteFill style={{ background: s.tint }} /> : null}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Live-action footage from the beta edit                              */
/* ------------------------------------------------------------------ */

type Clip = {
  from: number; // timeline seconds
  to: number;
  src: number; // seconds into beta.mp4
  rate: number;
  fx: number; // horizontal focus (0..1) for the portrait crop
  fx2?: number; // optional focus at the end of the clip (slow pan)
  grade?: string;
};

export const CLIPS: Clip[] = [
  { from: 4.8, to: 9.9, src: 7.8, rate: 0.9, fx: 0.42, fx2: 0.5 },
  { from: 9.9, to: 13.2, src: 19.0, rate: 0.9, fx: 0.32, fx2: 0.7 },
  { from: 13.2, to: 16.4, src: 27.0, rate: 0.9, fx: 0.48 },
  { from: 16.4, to: 21.2, src: 31.2, rate: 0.6, fx: 0.5, fx2: 0.4, grade: "saturate(0.55) brightness(0.85)" },
  { from: 21.2, to: 27.3, src: 34.2, rate: 1.0, fx: 0.47, fx2: 0.6 },
  { from: 27.3, to: 35.2, src: 41.0, rate: 0.95, fx: 0.6 },
  { from: 50.9, to: 55.68, src: 48.6, rate: 0.79, fx: 0.6, fx2: 0.62 },
  { from: 55.68, to: 60.4, src: 52.4, rate: 1.0, fx: 0.6 },
  { from: 60.4, to: 64.6, src: 58.0, rate: 1.0, fx: 0.45, fx2: 0.35 },
];

export const footageAt = (t: number) => CLIPS.some((c) => t >= c.from && t < c.to);

const Footage: React.FC = () => {
  const { fps, width, height } = useVideoConfig();
  const portrait = height > width;
  return (
    <>
      {CLIPS.map((c, i) => {
        const from = Math.round(c.from * fps);
        const dur = Math.round((c.to - c.from) * fps);
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <FootageShot clip={c} dur={dur} portrait={portrait} first={i === 0 || CLIPS[i - 1].to !== c.from} last={i === CLIPS.length - 1 || CLIPS[i + 1].from !== c.to} />
          </Sequence>
        );
      })}
    </>
  );
};

const FootageShot: React.FC<{ clip: Clip; dur: number; portrait: boolean; first: boolean; last: boolean }> = ({ clip, dur, portrait, first, last }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const fin = first ? interpolate(frame, [0, 12], [0, 1], clamp) : 1;
  const fout = last ? interpolate(frame, [dur - 14, dur], [1, 0], clamp) : 1;
  const push = interpolate(frame, [0, dur], [1.0, 1.06]);
  // 16:9 source: cover the frame; in portrait keep the focus point centred
  const scale = Math.max(width / 1920, height / 1080) * push;
  const w = 1920 * scale;
  const h = 1080 * scale;
  const fx = interpolate(frame, [0, dur], [clip.fx, clip.fx2 ?? clip.fx], { ...clamp, easing: Easing.inOut(Easing.quad) });
  let x = portrait ? width / 2 - fx * w : (width - w) / 2;
  x = Math.min(0, Math.max(width - w, x));
  const y = (height - h) / 2;
  return (
    <AbsoluteFill style={{ opacity: fin * fout }}>
      <OffthreadVideo
        src={staticFile("teaser/beta.mp4")}
        startFrom={Math.round(clip.src * fps)}
        playbackRate={clip.rate}
        muted
        style={{ position: "absolute", left: x, top: y, width: w, height: h, filter: clip.grade }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Atmosphere                                                          */
/* ------------------------------------------------------------------ */

export const Dust: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <>
      {new Array(55).fill(0).map((_, i) => {
        const x = random(`dx${i}`) * width;
        const sp = 0.25 + random(`ds${i}`) * 0.9;
        const y = ((random(`dy${i}`) * height - f * sp) % height + height) % height;
        const s = 1.5 + random(`dz${i}`) * 3;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(f / 40 + i) * 20,
              top: y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: "#FFE2A8",
              opacity: 0.25 + 0.45 * Math.abs(Math.sin(f / 22 + i)),
              boxShadow: "0 0 8px 2px rgba(255,200,120,0.4)",
            }}
          />
        );
      })}
    </>
  );
};

/** Short bright flashes on hard beats (gavel, "zerstören", "Gericht"). */
const HITS = [1.56, 55.68, 79.68];

const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let v = 0;
  let red = false;
  for (const h of HITS) {
    const d = t - h;
    if (d >= 0 && d < 0.6) {
      v = Math.max(v, 1 - d / 0.6);
      red = h === 55.68;
    }
  }
  if (v <= 0) return null;
  return (
    <AbsoluteFill
      style={{
        background: red ? "rgba(200,30,20,1)" : "rgba(255,230,180,1)",
        opacity: v * (red ? 0.35 : 0.28),
        mixBlendMode: "screen",
      }}
    />
  );
};

/* ------------------------------------------------------------------ */
/* Kinetic typography                                                  */
/* ------------------------------------------------------------------ */

export const EMPHASIS = new Set([
  "gerichtssaal", "geschichte", "marcelino", "marcellino", "träume", "hoffnungslosigkeit",
  "ausweg", "zerstören", "schuld", "wahrheit", "gericht", "urteil",
  "entscheidung", "augenblick", "du",
]);
export const norm = (w: string) => w.toLowerCase().replace(/[^a-zäöüß]/g, "");

type Card = { words: TWord[]; start: number; end: number };

/** Break each spoken line into short cards: at sentence ends, or ~7 words. */
const CARDS: Card[] = (() => {
  const cards: Card[] = [];
  for (const line of VO_LINES) {
    let cur: TWord[] = [];
    const flush = () => {
      if (cur.length) cards.push({ words: cur, start: cur[0].s, end: cur[cur.length - 1].e });
      cur = [];
    };
    for (const w of line.words) {
      cur.push(w);
      if (/[.!?]$/.test(w.w) || (cur.length >= 7 && /,$/.test(w.w))) flush();
    }
    flush();
  }
  for (let i = 0; i < cards.length - 1; i++) {
    cards[i].end = Math.min(cards[i].end + 0.9, cards[i + 1].start - 0.05);
  }
  const last = cards[cards.length - 1];
  last.end = Math.min(last.end + 2.5, FLYER_AT - 0.3);
  return cards;
})();

const CardView: React.FC<{ card: Card }> = ({ card }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const portrait = height > width;
  const t = frame / fps;
  const out = interpolate(t, [card.end - 0.25, card.end], [1, 0], clamp);
  const small = footageAt(card.start + 0.05);
  const base = (portrait ? 84 : 76) * (small ? 0.82 : 1);
  const big = (portrait ? 132 : 118) * (small ? 0.82 : 1);
  const overFootage = footageAt(card.start + 0.05);
  const shake = card.words.some((w) => norm(w.w) === "zerstören")
    ? Math.max(0, 1 - Math.abs(t - 55.7) * 3) * 10
    : 0;

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: overFootage ? "flex-end" : "center",
        padding: portrait
          ? `0 90px ${overFootage ? 470 : 0}px 70px`
          : `0 220px ${overFootage ? 110 : 0}px`,
        opacity: out,
        transform: `translate(${Math.sin(frame * 2.1) * shake}px, ${Math.cos(frame * 1.7) * shake}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: `0 ${portrait ? 24 : 26}px`,
          textAlign: "center",
          maxWidth: portrait ? 920 : 1500,
        }}
      >
        {card.words.map((w, i) => {
          const em = EMPHASIS.has(norm(w.w));
          const startF = Math.round(w.s * fps) - 2;
          const p = spring({ frame: frame - startF, fps, config: { damping: 16, mass: 0.6 } });
          const lin = interpolate(frame, [startF, startF + 10], [0, 1], { ...clamp, easing: ease });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: cinzel,
                fontWeight: em ? 600 : 400,
                // long emphasised words shrink so they never leave the frame
                fontSize: em ? Math.min(big, ((portrait ? 1.55 : 2.4) * 1000) / Math.max(1, w.w.length)) : base,
                lineHeight: 1.18,
                letterSpacing: em ? "0.02em" : "0.01em",
                opacity: lin,
                transform: `translateY(${(1 - p) * 26}px) scale(${em ? 1.25 - 0.25 * p : 1})`,
                filter: `blur(${(1 - lin) * 10}px) drop-shadow(0 4px 18px rgba(0,0,0,0.85))`,
                ...(em
                  ? {
                      backgroundImage:
                        "linear-gradient(180deg, #FFF0C2 0%, #E8B95A 55%, #F6D88E 72%, #A8741F 100%)",
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }
                  : { color: "#F4ECE0" }),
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

const Typography: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const card = CARDS.find((c) => t >= c.start - 0.15 && t < c.end);
  return card ? <CardView key={card.start} card={card} /> : null;
};

/* ------------------------------------------------------------------ */
/* Ending: flyer                                                       */
/* ------------------------------------------------------------------ */

const FlyerEnding: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const inP = interpolate(frame, [0, 30], [0, 1], clamp);
  const t = (at: number) => interpolate(frame, [at, at + 24], [0, 1], { ...clamp, easing: ease });

  if (!portrait) {
    const toClock = interpolate(frame, [255, 275], [0, 1], clamp);
    return (
      <AbsoluteFill style={{ opacity: inP }}>
        <FlyerCanvas />
        <Sequence from={255}>
          <AbsoluteFill style={{ opacity: toClock }}>
            <CountdownClip />
          </AbsoluteFill>
        </Sequence>
      </AbsoluteFill>
    );
  }
  const s = 1080 / 1920;
  return (
    <AbsoluteFill style={{ opacity: inP, backgroundColor: "#000" }}>
      <Img
        src={staticFile("flyer/plate.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(22px) brightness(0.4)" }}
      />
      <div style={{ position: "absolute", left: 0, top: 640, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0", boxShadow: "0 30px 80px rgba(0,0,0,0.7)" }}>
        <FlyerCanvas />
      </div>
      <div
        style={{
          position: "absolute",
          top: 330,
          left: 60,
          right: 120,
          textAlign: "center",
          fontFamily: cinzel,
          fontWeight: 600,
          fontSize: 64,
          lineHeight: 1.2,
          color: "#F4ECE0",
          opacity: t(20),
          transform: `translateY(${(1 - t(20)) * 30}px)`,
          textShadow: "0 3px 14px rgba(0,0,0,0.85)",
        }}
      >
        Die Antwort gibt es
      </div>
      <Sequence from={150}>
        <div
          style={{
            position: "absolute",
            top: 1290,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 26,
            opacity: t(150 - 150),
          }}
        >
          <div style={{ fontFamily: cinzel, fontWeight: 600, fontSize: 48, letterSpacing: "0.2em", color: "#E8B95A" }}>
            NOCH
          </div>
          <CountdownClock size={104} />
          <div style={{ fontFamily: "Tinos", fontWeight: 700, fontSize: 40, color: "#F6F1E8", textShadow: "0 3px 12px rgba(0,0,0,0.8)" }}>
            05.12.26 · 18:00 Uhr · Hanauer Straße 54
          </div>
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */

export const TheaterTeaser: React.FC = () => {
  const { fps } = useVideoConfig();
  const flyerFrom = Math.round(FLYER_AT * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Background />
      <Footage />
      <Dust />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)",
        }}
      />
      <Typography />
      <Flash />
      <Sequence from={flyerFrom}>
        <FlyerEnding />
        <FlyerSounds />
      </Sequence>
      <Audio src={staticFile("teaser/vo_fixed.mp3")} />
    </AbsoluteFill>
  );
};
