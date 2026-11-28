import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const BEAMS = [
  { x: 0.08, w: 0.1, tilt: -0.22, hue: "190,120,255" },
  { x: 0.38, w: 0.06, tilt: -0.12, hue: "170,140,255" },
  { x: 0.62, w: 0.05, tilt: 0.04, hue: "150,150,255" },
  { x: 0.9, w: 0.08, tilt: 0.2, hue: "110,140,255" },
];

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const unit = Math.min(width, height);
  const fadeIn = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 25, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" },
  );

  const bokeh = new Array(26).fill(0).map((_, i) => {
    const r = (6 + random(`r${i}`) * 9) * (unit / 100);
    const x = random(`x${i}`) * width;
    const y0 = random(`y${i}`) * height;
    const drift = (random(`d${i}`) - 0.5) * 0.4;
    const y = ((y0 - frame * (0.3 + random(`s${i}`) * 0.5)) % height + height) % height;
    const pulse = 0.5 + 0.5 * Math.sin(frame / 40 + i);
    const purple = x < width * 0.55;
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x + frame * drift - r,
          top: y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          background: purple
            ? "radial-gradient(circle, rgba(170,80,230,0.55) 0%, rgba(150,60,210,0.25) 55%, rgba(0,0,0,0) 72%)"
            : "radial-gradient(circle, rgba(80,100,255,0.55) 0%, rgba(70,80,230,0.25) 55%, rgba(0,0,0,0) 72%)",
          opacity: 0.25 + pulse * 0.35,
          filter: `blur(${unit * 0.006}px)`,
        }}
      />
    );
  });

  const stars = new Array(170).fill(0).map((_, i) => {
    const x = random(`sx${i}`) * width;
    const y = ((random(`sy${i}`) * height - frame * 0.15 * random(`ss${i}`)) % height + height) % height;
    const s = 1 + random(`sz${i}`) * 2.2;
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(frame / (12 + random(`st${i}`) * 30) + i));
    return (
      <div
        key={`s${i}`}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: s,
          height: s,
          borderRadius: "50%",
          background: "#fff",
          opacity: tw * 0.7,
          boxShadow: "0 0 4px rgba(255,255,255,0.8)",
        }}
      />
    );
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0626" }}>
      <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(100deg, #5A1E9C 0%, #3D1D8F 45%, #1F2C9A 100%)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(12,5,40,0.75) 100%)",
          }}
        />
        {BEAMS.map((b, i) => {
          const sway = Math.sin(frame / 70 + i * 1.7) * 0.015;
          const op = 0.12 + 0.06 * Math.sin(frame / 45 + i);
          const top = (b.x + sway) * 100;
          const bottomL = (b.x + sway + b.tilt - b.w * 2) * 100;
          const bottomR = (b.x + sway + b.tilt + b.w * 2) * 100;
          return (
            <AbsoluteFill
              key={i}
              style={{
                clipPath: `polygon(${top - 1.2}% 0%, ${top + 1.2}% 0%, ${bottomR}% 100%, ${bottomL}% 100%)`,
                background: `linear-gradient(180deg, rgba(${b.hue},${op * 2.2}) 0%, rgba(${b.hue},${op}) 45%, rgba(${b.hue},0) 95%)`,
                filter: "blur(6px)",
              }}
            />
          );
        })}
        {bokeh}
        {stars}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(5,2,20,0.55) 100%)",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
