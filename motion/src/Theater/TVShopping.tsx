import React from "react";
import {
  AbsoluteFill,
  Audio,
  Loop,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CountdownClip, COUNTDOWN_FRAMES } from "./Countdown";

/**
 * "JeschuaTV" teleshopping spot: clips 1-5 (joined and graded in
 * public/tv/clips.mp4), the client's transparent TV overlay looped on top,
 * a CRT "TV off" zap at the end of clip 5, then the countdown.
 */

export const TV_FPS = 25;
export const CLIPS_SECONDS = 89.61; // joined clips incl. 0.4 s crossfades
export const OVERLAY_FRAMES = 994; // overlay loops seamlessly after 994 frames
const ZAP_FRAMES = 14; // CRT collapse at the end of clip 5
const BLACK_FRAMES = 8;

// Background music under clips 1-5 (client-supplied), well below the voices.
const MUSIC_VOLUME = 0.45;

// Moments a caller "rings in": just after the host says "Anrufer", before
// "Mit wem spreche ich hier?" (seconds on the joined clips timeline).
export const RING_TIMES = [3.7, 19.0, 36.85, 53.95];
export const RING_FILE: string | null = "tv/ring-once.wav"; // first ring only, client-supplied

export const TV_DURATION = (fps: number) =>
  Math.round(CLIPS_SECONDS * fps) + BLACK_FRAMES + Math.round((COUNTDOWN_FRAMES / 30) * fps);

/** Whole TV picture (clips + overlay) with the CRT switch-off applied. */
const TVPicture: React.FC<{ clipsFrames: number; startFrom?: number; overlay?: boolean; src?: string }> = ({
  clipsFrames,
  startFrom = 0,
  overlay = true,
  src = "tv/clips.mp4",
}) => {
  const frame = useCurrentFrame();
  const zapStart = clipsFrames - ZAP_FRAMES;
  const z = frame - zapStart;
  // 1) squash to a bright horizontal line, 2) shrink line to a dot
  const sy = interpolate(z, [0, 6], [1, 0.006], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sx = interpolate(z, [6, 12], [1, 0.004], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bright = interpolate(z, [0, 5, 12, 14], [1, 2.4, 3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${sx}, ${sy})`,
          filter: z > 0 ? `brightness(${bright})` : undefined,
        }}
      >
        <OffthreadVideo src={staticFile(src)} startFrom={startFrom} />
        {overlay ? (
          <Loop durationInFrames={OVERLAY_FRAMES}>
            <OffthreadVideo src={staticFile("tv/overlay.webm")} transparent muted />
          </Loop>
        ) : null}
      </AbsoluteFill>
      {z >= 5 && z <= 13 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(200,220,255,0.6) 35%, rgba(0,0,0,0) 70%)",
              opacity: interpolate(z, [5, 10, 13], [0.2, 1, 0]),
              transform: `scale(${interpolate(z, [5, 10, 13], [3, 1.2, 0.2])})`,
            }}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const TVShopping: React.FC = () => {
  const { fps } = useVideoConfig();
  const clipsFrames = Math.round(CLIPS_SECONDS * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence durationInFrames={clipsFrames}>
        <TVPicture clipsFrames={clipsFrames} />
      </Sequence>
      <Sequence durationInFrames={clipsFrames}>
        <Audio
          src={staticFile("tv/bgmusic.mp3")}
          volume={(f) =>
            MUSIC_VOLUME *
            interpolate(f, [0, fps, clipsFrames - ZAP_FRAMES - fps, clipsFrames - ZAP_FRAMES], [0, 1, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>
      {RING_FILE
        ? RING_TIMES.map((t) => (
            <Sequence key={t} from={Math.round(t * fps)}>
              <Audio src={staticFile(RING_FILE)} volume={0.55} />
            </Sequence>
          ))
        : null}
      <Sequence from={clipsFrames - ZAP_FRAMES + 1}>
        <Audio src={staticFile("sfx/tv-zap.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={clipsFrames + BLACK_FRAMES}>
        <CountdownClip />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Stand-alone outro: last moments of clip 5, CRT zap, countdown        */
/* ------------------------------------------------------------------ */

export const OUTRO_LEAD_SECONDS = 1.5;

// original: true uses the untouched clip 5 (no grade), see public/tv/clip5_tail_raw.mp4
export const TVOutro: React.FC<{ overlay: boolean; postTime: string; original?: boolean }> = ({ overlay, postTime, original = false }) => {
  const { fps } = useVideoConfig();
  const lead = Math.round(OUTRO_LEAD_SECONDS * fps);
  const clipsFrames = Math.round(CLIPS_SECONDS * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence durationInFrames={lead}>
        <TVPicture
          clipsFrames={lead}
          startFrom={original ? Math.round(0.1 * fps) : clipsFrames - lead}
          overlay={overlay}
          src={original ? "tv/clip5_tail_raw.mp4" : "tv/clips.mp4"}
        />
      </Sequence>
      <Sequence from={lead - ZAP_FRAMES + 1}>
        <Audio src={staticFile("sfx/tv-zap.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={lead + BLACK_FRAMES}>
        <CountdownClip postTime={postTime} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const OUTRO_DURATION = (fps: number) =>
  Math.round(OUTRO_LEAD_SECONDS * fps) + BLACK_FRAMES + Math.round((COUNTDOWN_FRAMES / 30) * fps);
