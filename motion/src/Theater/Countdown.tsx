import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { cinzel } from "../Jeschua/theme";
import { FlyerCanvas } from "./AnimatedFlyer";

/** Premiere: 05.12.2026, 18:00 in Munich (CET, UTC+1). */
export const SHOW_TIME = Date.parse("2026-12-05T18:00:00+01:00");

/**
 * Moment the countdown starts from. The video is a recording, so set this to
 * the time the clip goes online and re-render; the clock then runs down live
 * second by second from there.
 */
export const DEFAULT_POST_TIME = "2026-11-29T12:00:00+01:00";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD_GRAD = "linear-gradient(180deg, #FFF0C2 0%, #E8B95A 52%, #F6D88E 70%, #A8741F 100%)";

const split = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
};

/** One number box; the value slides in from above whenever it changes. */
const Unit: React.FC<{
  value: number;
  label: string;
  size: number;
  changedAt: number; // frame (local) of the last change
}> = ({ value, label, size, changedAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - changedAt, fps, config: { damping: 14, mass: 0.4 } });
  const text = String(value).padStart(2, "0");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: size * 0.08 }}>
      <div
        style={{
          width: size * 1.45,
          height: size * 1.25,
          borderRadius: size * 0.16,
          background: "linear-gradient(180deg, rgba(30,18,6,0.92), rgba(8,5,2,0.95))",
          border: `${Math.max(2, size * 0.03)}px solid rgba(232,185,90,0.75)`,
          boxShadow: `0 ${size * 0.1}px ${size * 0.35}px rgba(0,0,0,0.6), inset 0 0 ${size * 0.25}px rgba(255,190,90,0.12)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            fontFamily: "Tinos",
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1,
            backgroundImage: GOLD_GRAD,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            transform: `translateY(${(1 - p) * -size * 0.6}px)`,
            opacity: Math.min(1, 0.2 + p),
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {text}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 1, background: "rgba(0,0,0,0.45)" }} />
      </div>
      <div
        style={{
          fontFamily: cinzel,
          fontWeight: 600,
          fontSize: size * 0.24,
          letterSpacing: "0.18em",
          color: "#F4ECE0",
          marginRight: "-0.18em",
        }}
      >
        {label}
      </div>
    </div>
  );
};

/**
 * Live countdown to the premiere. Ticks every second with a loud tick/tock.
 * `postTime` is the wall-clock time at local frame 0.
 */
export const CountdownClock: React.FC<{
  postTime?: string;
  size?: number;
  sound?: boolean;
  volume?: number;
}> = ({ postTime = DEFAULT_POST_TIME, size = 110, sound = true, volume = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = Date.parse(postTime);
  const now = start + (frame / fps) * 1000;
  const r = split(SHOW_TIME - now);
  const remaining = Math.max(0, Math.floor((SHOW_TIME - now) / 1000));
  // frame at which the current second started (for the slide animation)
  const secStart = frame - (frame % fps);
  // a unit with period P seconds last changed ((P - 1) - remaining % P) seconds ago
  const lastChange = (period: number) =>
    secStart - ((period - 1) - (remaining % period)) * fps;
  const units = [
    { v: r.d, l: "TAGE", c: lastChange(86400) },
    { v: r.h, l: "STUNDEN", c: lastChange(3600) },
    { v: r.m, l: "MINUTEN", c: lastChange(60) },
    { v: r.s, l: "SEKUNDEN", c: secStart },
  ];
  // only the seconds really tick every second; others keep their last change
  const pulse = interpolate(frame % fps, [0, 6], [1.04, 1], clamp);

  // Client-supplied clock recording: one tick per second, first tick at
  // 0.132 s. Play the 8 s from that tick in a loop so every tick lands on a
  // second change of the clock.
  const ticks = sound ? (
    <Audio src={staticFile("sfx/clock-ticking.mp3")} startFrom={Math.round(0.132 * fps)} endAt={Math.round(0.132 * fps) + 8 * fps} loop volume={volume} />
  ) : null;

  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: size * 0.22,
          transform: `scale(${pulse})`,
        }}
      >
        {units.map((u, i) => (
          <React.Fragment key={u.l}>
            <Unit value={u.v} label={u.l} size={size} changedAt={u.c} />
            {i < 3 ? (
              <div
                style={{
                  fontFamily: "Tinos",
                  fontWeight: 700,
                  fontSize: size * 0.8,
                  lineHeight: `${size * 1.25}px`,
                  color: "#E8B95A",
                  opacity: frame % fps < fps / 2 ? 1 : 0.35,
                }}
              >
                :
              </div>
            ) : null}
          </React.Fragment>
        ))}
      </div>
      {ticks}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Standalone countdown clip (9:16 and 16:9)                           */
/* ------------------------------------------------------------------ */

export const COUNTDOWN_FRAMES = 15 * 30;

export const CountdownClip: React.FC<{ postTime?: string }> = ({ postTime = DEFAULT_POST_TIME }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const portrait = height > width;
  const inP = spring({ frame: frame - 4, fps, config: { damping: 13 } });
  const t = (at: number) => interpolate(frame, [at, at + 20], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const flash = interpolate(frame, [0, 4, 24], [0, 0.5, 0], clamp);
  const s = (portrait ? 1080 : 1100) / 1920;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Img
        src={staticFile("flyer/plate.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "blur(16px) brightness(0.38)",
          transform: `scale(${1.2 - 0.08 * (frame / COUNTDOWN_FRAMES)})`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,170,60,0.18) 0%, rgba(0,0,0,0) 55%)" }} />

      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: portrait ? 70 : 34 }}>
        <div
          style={{
            fontFamily: cinzel,
            fontWeight: 600,
            fontSize: portrait ? 120 : 96,
            letterSpacing: "0.12em",
            marginRight: "-0.12em",
            backgroundImage: GOLD_GRAD,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            transform: `scale(${0.6 + 0.4 * inP})`,
            opacity: Math.min(1, inP * 1.5),
            filter: "drop-shadow(0 6px 30px rgba(255,170,60,0.45))",
          }}
        >
          NOCH
        </div>
        <div style={{ opacity: t(10), transform: `translateY(${(1 - t(10)) * 30}px)` }}>
          <CountdownClock postTime={postTime} size={portrait ? 112 : 150} />
        </div>
        <div
          style={{
            width: 1920 * s,
            height: 1080 * s,
            position: "relative",
            opacity: t(30),
            transform: `translateY(${(1 - t(30)) * 40}px)`,
            boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
            display: portrait ? "block" : "none",
          }}
        >
          <div style={{ width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0" }}>
            <FlyerCanvas />
          </div>
        </div>
        <div
          style={{
            fontFamily: "Tinos",
            fontWeight: 700,
            fontSize: portrait ? 58 : 52,
            color: "#F6F1E8",
            textAlign: "center",
            opacity: t(portrait ? 60 : 30),
            textShadow: "0 3px 12px rgba(0,0,0,0.8)",
          }}
        >
          bis „Für das Leben meines besten Freundes“
          <div style={{ fontSize: portrait ? 44 : 40, marginTop: 10, color: "#E8B95A" }}>
            05.12.26 · 18:00 Uhr · Hanauer Straße 54, München
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#FFE6B0", opacity: flash, mixBlendMode: "screen" }} />
      <Audio src={staticFile("sfx/hit.wav")} volume={0.9} />
    </AbsoluteFill>
  );
};
