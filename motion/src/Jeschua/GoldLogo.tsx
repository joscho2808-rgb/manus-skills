import React from "react";
import { Img, staticFile } from "remotion";

// Source artwork is 1266 x 1368 px. All part images share that canvas.
export const LOGO_RATIO = 1266 / 1368;

export type Part = "figure" | "heart" | "ladder" | "pillar-left" | "pillar-right";
export type Focus = "arms" | "cross" | "heart" | "ladder" | null;

export type LogoAnim = {
  pillars: number; // 0..1 grow from bottom
  ladder: number; // 0..1 grow from bottom
  heart: number; // 0..1 (spring, may overshoot)
  figure: number; // 0..1
  glow: number; // 0..1
};

export const FULL: LogoAnim = {
  pillars: 1,
  ladder: 1,
  heart: 1,
  figure: 1,
  glow: 0.5,
};

const PART_FOCUS: Record<Part, Focus> = {
  figure: "arms",
  heart: "heart",
  ladder: "ladder",
  "pillar-left": null,
  "pillar-right": null,
};

// Top edge of the lower parts as a share of the canvas height.
const LOWER_TOP = 51.6;

export const GoldLogo: React.FC<{
  height: number;
  anim?: LogoAnim;
  focus?: Focus;
  focusAmount?: number; // 0..1
  pulse?: number; // 0..1, heartbeat for the heart focus
}> = ({ height, anim = FULL, focus = null, focusAmount = 0, pulse = 0 }) => {
  const width = height * LOGO_RATIO;

  const dimFor = (part: Part) => {
    if (!focus) return 1;
    const lit = PART_FOCUS[part] === focus;
    return lit ? 1 : 1 - 0.75 * focusAmount;
  };

  const grow = (p: number) =>
    `inset(${100 - Math.max(0, Math.min(1, p)) * (100 - LOWER_TOP)}% 0 0 0)`;

  const img = (part: Part, style: React.CSSProperties) => (
    <Img
      src={staticFile(`gold-${part}.png`)}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        ...style,
      }}
    />
  );

  const crossOn = focus === "cross" ? focusAmount : 0;
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const crossRect = (x0: number, y0: number, x1: number, y1: number, r = 0) => (
    <div
      style={{
        position: "absolute",
        left: pct(x0, 1266),
        top: pct(y0, 1368),
        width: pct(x1 - x0, 1266),
        height: pct(y1 - y0, 1368),
        borderRadius: r,
        background:
          "linear-gradient(180deg, rgba(255,246,214,0.95), rgba(255,226,150,0.75))",
      }}
    />
  );

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        filter: `drop-shadow(0 0 ${height * 0.02 * (0.6 + anim.glow)}px rgba(255,205,110,${0.35 + 0.45 * anim.glow}))`,
      }}
    >
      {/* Light behind the cross-shaped gap in the logo */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: crossOn * 0.85,
          filter: `blur(${height * 0.005}px)`,
        }}
      >
        {crossRect(540, 292, 728, 1362, height * 0.02)}
        {crossRect(245, 505, 1022, 700)}
      </div>
      {img("pillar-left", {
        clipPath: grow(anim.pillars),
        opacity: dimFor("pillar-left"),
      })}
      {img("pillar-right", {
        clipPath: grow(anim.pillars),
        opacity: dimFor("pillar-right"),
      })}
      {img("ladder", {
        clipPath: grow(anim.ladder),
        opacity: dimFor("ladder"),
        filter:
          focus === "ladder"
            ? `brightness(${1 + 0.35 * focusAmount})`
            : undefined,
      })}
      {img("heart", {
        transform: `scale(${Math.max(0, anim.heart) * (focus === "heart" ? 1 + 0.1 * focusAmount * pulse : 1)})`,
        transformOrigin: "50% 46%",
        opacity: Math.min(1, Math.max(0, anim.heart * 3)) * dimFor("heart"),
      })}
      {img("figure", {
        opacity: Math.min(1, anim.figure * 1.4) * dimFor("figure"),
        transform: `translateY(${(1 - anim.figure) * height * 0.04}px) scaleX(${0.55 + 0.45 * anim.figure})`,
        transformOrigin: "50% 30%",
        filter:
          focus === "arms" ? `brightness(${1 + 0.3 * focusAmount})` : undefined,
      })}
    </div>
  );
};
