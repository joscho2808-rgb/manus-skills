import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { cinzel } from "../Jeschua/theme";

/**
 * Cinema/TV-style disclaimer shown before the satire video. Plain German,
 * two calm title cards on black.
 */

export const DISCLAIMER_CARDS: { title: string; lines: string[]; note?: string }[] = [
  {
    title: "HINWEIS",
    lines: [
      "Das folgende Video ist Satire.",
      "Es ist absichtlich übertrieben",
      "und zum Schmunzeln gemacht.",
      "Es macht sich lustig über",
      "Wahrsager-Sendungen im Fernsehen.",
    ],
  },
  {
    title: "WICHTIG",
    lines: [
      "Die Freie Christen Gemeinde Jeschua",
      "distanziert sich von Wahrsagerei,",
      "Kartenlegen und Horoskopen.",
      "Alle Personen spielen nur eine Rolle.",
      "Die Telefonnummern sind ausgedacht.",
    ],
    note: "„Es soll niemand unter dir gefunden werden, der Wahrsagerei treibt.“ – 5. Mose 18,10",
  },
];

export const CARD_SECONDS = 5.5;

const Card: React.FC<{ title: string; lines: string[]; note?: string; frames: number }> = ({
  title,
  lines,
  note,
  frames,
}) => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const portrait = height > width;
  const u = Math.min(width, height) / 1080;
  const fade = interpolate(f, [0, fps * 0.6, frames - fps * 0.6, frames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rule = interpolate(f, [fps * 0.2, fps * 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: fade, padding: 60 * u }}>
      <div
        style={{
          fontFamily: cinzel,
          fontWeight: 600,
          fontSize: (portrait ? 72 : 56) * u,
          letterSpacing: "0.35em",
          marginRight: "-0.35em",
          color: "#FFFFFF",
        }}
      >
        {title}
      </div>
      <div style={{ width: 360 * u * rule, height: 2, background: "#D9B25E", margin: `${30 * u}px 0 ${38 * u}px` }} />
      <div
        style={{
          fontFamily: "Tinos",
          fontWeight: 700,
          fontSize: (portrait ? 62 : 48) * u,
          lineHeight: 1.45,
          color: "#F2F2F2",
          textAlign: "center",
        }}
      >
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
      {note ? (
        <div
          style={{
            marginTop: 40 * u,
            maxWidth: (portrait ? 900 : 1400) * u,
            fontFamily: "Tinos",
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: (portrait ? 44 : 32) * u,
            lineHeight: 1.4,
            color: "#D9B25E",
            textAlign: "center",
          }}
        >
          {note}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Disclaimer: React.FC = () => {
  const { fps } = useVideoConfig();
  const frames = Math.round(CARD_SECONDS * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {DISCLAIMER_CARDS.map((c, i) => (
        <Sequence key={c.title} from={i * frames} durationInFrames={frames}>
          <Card {...c} frames={frames} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const DISCLAIMER_FRAMES = (fps: number) => Math.round(CARD_SECONDS * fps) * DISCLAIMER_CARDS.length;
