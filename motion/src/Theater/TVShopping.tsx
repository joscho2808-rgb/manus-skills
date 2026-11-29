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
export const CLIPS_SECONDS = 97.86; // joined clips incl. 0.4 s crossfades
export const OVERLAY_FRAMES = 994; // overlay loops seamlessly after 994 frames
const ZAP_FRAMES = 14; // CRT collapse at the end of clip 5
const BLACK_FRAMES = 8;

export const TV_DURATION = (fps: number) =>
  Math.round(CLIPS_SECONDS * fps) + BLACK_FRAMES + Math.round((COUNTDOWN_FRAMES / 30) * fps);

/** Whole TV picture (clips + overlay) with the CRT switch-off applied. */
const TVPicture: React.FC<{ clipsFrames: number }> = ({ clipsFrames }) => {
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
        <OffthreadVideo src={staticFile("tv/clips.mp4")} />
        <Loop durationInFrames={OVERLAY_FRAMES}>
          <OffthreadVideo src={staticFile("tv/overlay.webm")} transparent muted />
        </Loop>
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
      <Sequence from={clipsFrames - ZAP_FRAMES + 1}>
        <Audio src={staticFile("sfx/tv-zap.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={clipsFrames + BLACK_FRAMES}>
        <CountdownClip />
      </Sequence>
    </AbsoluteFill>
  );
};
