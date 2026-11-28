import React from "react";
import {
  AbsoluteFill,
  Easing,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";
import { cinzel, goldTextStyle } from "../Jeschua/theme";
import { AnimatedFlyer9x16, EndingMusic, FLYER_FRAMES, FlyerSounds } from "./AnimatedFlyer";

for (const w of ["600", "800", "900"]) {
  loadFont({
    family: "Montserrat",
    url: staticFile(`fonts/Montserrat-${w}-normal.ttf`),
    weight: w,
  });
}

export type Word = { w: string; s: number; e: number };
export type Shot = { file: string; frames: number; words: Word[] };
export type Piece = { speaker: string; shots: Shot[] };
export type Manifest = { fps: number; frames: number; pieces: Piece[] };

export const QUESTION_FRAMES = 75;
export const END_FRAMES = FLYER_FRAMES;

const QUESTION = "Was würdest du alles für deinen besten Freund tun?";
const GOLD = "#F2C96B";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

/* ---------------- captions ---------------- */

type Page = { words: Word[]; start: number; end: number };

/** Group words into short caption pages (max 3 words, break after punctuation). */
const paginate = (words: Word[]): Page[] => {
  const pages: Page[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) pages.push({ words: cur, start: cur[0].s, end: cur[cur.length - 1].e });
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 3 || /[.,!?;:]$/.test(w.w)) flush();
  }
  flush();
  // Each page stays until the next one starts.
  for (let i = 0; i < pages.length - 1; i++) pages[i].end = pages[i + 1].start;
  return pages;
};

const Captions: React.FC<{ words: Word[]; durationSec: number }> = ({
  words,
  durationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pages = paginate(words);
  if (pages.length) pages[pages.length - 1].end = durationSec;
  const page = pages.find((p) => t >= p.start - 0.05 && t < p.end);
  if (!page) return null;
  const pageFrame = Math.round((page.start - 0.05) * fps);
  const pagePop = spring({ frame: frame - pageFrame, fps, config: { damping: 14, mass: 0.5 } });

  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 140,
        top: 1215,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "flex-start",
        gap: "6px 34px",
        transform: `scale(${0.85 + 0.15 * pagePop})`,
        opacity: Math.min(1, pagePop * 2),
      }}
    >
      {page.words.map((w, i) => {
        const startF = Math.round(w.s * fps);
        const spoken = frame >= startF - 1;
        const active = t >= w.s - 0.03 && (t < w.e + 0.08 || w === page.words[page.words.length - 1]);
        const pop = spring({ frame: frame - startF, fps, config: { damping: 12, mass: 0.4 } });
        return (
          <span
            key={i}
            style={{
              fontFamily: "Montserrat",
              fontWeight: 900,
              fontSize: 84,
              lineHeight: 1.12,
              color: active ? GOLD : "#FFFFFF",
              opacity: spoken ? 1 : 0.0,
              transform: `translateY(${(1 - pop) * 18}px)`,
              display: "inline-block",
              WebkitTextStroke: "9px rgba(10,6,20,0.92)",
              paintOrder: "stroke fill",
              textShadow: "0 6px 18px rgba(0,0,0,0.55)",
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------- overlays ---------------- */

const NamePill: React.FC<{ name: string }> = ({ name }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame: frame - 4, fps, config: { damping: 16 } });
  const out = interpolate(frame, [120, 136], [1, 0], clamp);
  const [title, ...rest] = name.split(" ");
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 1085,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "16px 30px 16px 22px",
        borderRadius: 999,
        background: "rgba(14,8,4,0.72)",
        border: "2px solid rgba(242,201,107,0.75)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        transform: `translateX(${(1 - inP) * -420}px)`,
        opacity: out,
      }}
    >
      <div style={{ width: 14, height: 14, borderRadius: 7, background: GOLD }} />
      <div style={{ fontFamily: "Montserrat", fontWeight: 600, fontSize: 38, color: "#F7EBD3" }}>
        {title}
      </div>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 42, color: GOLD }}>
        {rest.join(" ")}
      </div>
    </div>
  );
};

/** The question: big hook at the start, then docked as a bar at the top. */
const QuestionBar: React.FC<{ appearAt: number; dockAt: number }> = ({ appearAt, dockAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appear = spring({ frame: frame - appearAt, fps, config: { damping: 15 } });
  const dock = interpolate(frame, [dockAt, dockAt + 22], [0, 1], { ...clamp, easing: ease });

  const top = interpolate(dock, [0, 1], [930, 165]);
  const size = interpolate(dock, [0, 1], [60, 40]);
  const pad = interpolate(dock, [0, 1], [40, 22]);
  const bg = interpolate(dock, [0, 1], [0.55, 0.72]);

  if (frame < appearAt) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 120,
        top,
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(1, appear * 1.5),
        transform: `scale(${0.85 + 0.15 * appear})`,
      }}
    >
      <div
        style={{
          padding: `${pad * 0.6}px ${pad}px`,
          borderRadius: 26,
          background: `rgba(14,8,4,${bg})`,
          border: `2px solid rgba(242,201,107,${0.75 * dock})`,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: cinzel,
            fontWeight: 600,
            fontSize: size,
            lineHeight: 1.18,
            ...goldTextStyle,
            filter: `drop-shadow(0 4px ${14 * (1 - dock) + 4}px rgba(0,0,0,0.8))`,
          }}
        >
          {QUESTION}
        </div>
      </div>
    </div>
  );
};

/* ---------------- shots ---------------- */

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, shot.frames], [1, 1.035]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "50% 30%" }}>
        <OffthreadVideo src={staticFile(shot.file)} />
      </AbsoluteFill>
      {/* soft vignette so captions stay readable */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)",
        }}
      />
      <Captions words={shot.words} durationSec={shot.frames / 30} />
    </AbsoluteFill>
  );
};

/* ---------------- "and you?" card ---------------- */

const YouCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 3, fps, config: { damping: 13 } });
  const b = spring({ frame: frame - 16, fps, config: { damping: 10 } });
  const out = interpolate(frame, [QUESTION_FRAMES - 10, QUESTION_FRAMES], [1, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 45%, #3A2408 0%, #0A0603 70%)",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        opacity: out,
      }}
    >
      <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 70, color: "#F7EBD3", opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
        Und was würdest
      </div>
      <div
        style={{
          fontFamily: cinzel,
          fontWeight: 600,
          fontSize: 230,
          lineHeight: 1.1,
          ...goldTextStyle,
          transform: `scale(${0.4 + 0.6 * b})`,
          opacity: Math.min(1, b * 2),
          filter: "drop-shadow(0 8px 40px rgba(255,170,60,0.5))",
        }}
      >
        DU
      </div>
      <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 70, color: "#F7EBD3", opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
        tun?
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- film ---------------- */

export const InterviewTikTok: React.FC<{ manifest: Manifest }> = ({ manifest }) => {
  let cursor = 0;
  const items: React.ReactNode[] = [];
  let dockAt = 0;
  // Show the question only when the interviewer actually asks it.
  const intro = manifest.pieces[0]?.shots[0];
  const ask = intro?.words.find((w, i) => /^was$/i.test(w.w) && i > 3);
  const appearAt = ask ? Math.max(0, Math.round(ask.s * 30) - 4) : 0;

  manifest.pieces.forEach((piece, pi) => {
    const pieceStart = cursor;
    piece.shots.forEach((shot, si) => {
      items.push(
        <Sequence key={`${pi}-${si}`} from={cursor} durationInFrames={shot.frames}>
          <ShotView shot={shot} />
        </Sequence>,
      );
      cursor += shot.frames;
    });
    if (pi === 0) dockAt = cursor - 10;
    if (piece.speaker) {
      items.push(
        <Sequence key={`name-${pi}`} from={pieceStart} durationInFrames={cursor - pieceStart}>
          <NamePill name={piece.speaker} />
        </Sequence>,
      );
    }
  });
  const interviewEnd = cursor;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {items}
      <Sequence from={0} durationInFrames={interviewEnd}>
        <QuestionBar appearAt={appearAt} dockAt={dockAt} />
      </Sequence>
      <Sequence from={interviewEnd} durationInFrames={QUESTION_FRAMES}>
        <YouCard />
      </Sequence>
      <Sequence from={interviewEnd + QUESTION_FRAMES - 10} durationInFrames={END_FRAMES + 10}>
        <AnimatedFlyer9x16 />
        <FlyerSounds />
      </Sequence>
      {/* sound: swoosh when the question docks, music for the ending */}
      <Sequence from={dockAt}>
        <Audio src={staticFile("sfx/air-whoosh.wav")} volume={0.3} />
      </Sequence>
      <Sequence from={interviewEnd}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={interviewEnd} durationInFrames={QUESTION_FRAMES + END_FRAMES}>
        <EndingMusic frames={QUESTION_FRAMES + END_FRAMES} />
      </Sequence>
    </AbsoluteFill>
  );
};
