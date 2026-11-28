import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Focus, FULL, GoldLogo } from "./GoldLogo";
import { CREAM, cinzel, cormorant, goldTextStyle, hebrew } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const useLayout = () => {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  // Base unit: 1px at 1080 on the short side.
  const u = Math.min(width, height) / 1080;
  return { width, height, portrait, u };
};

/** Fades, lifts and un-blurs its children starting at `delay`. */
const Reveal: React.FC<{
  delay: number;
  duration?: number;
  distance?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay, duration = 24, distance = 30, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + duration], [0, 1], {
    ...clamp,
    easing: ease,
  });
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * distance}px)`,
        filter: `blur(${(1 - p) * 8}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Gold, widely spaced letters that settle in one by one. */
const SpacedWord: React.FC<{
  text: string;
  delay: number;
  size: number;
  spacing: number;
  stagger?: number;
  font?: string;
  weight?: number;
}> = ({ text, delay, size, spacing, stagger = 3, font = cinzel, weight = 600 }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: `${spacing}em`,
        marginRight: `-${spacing}em`,
        whiteSpace: "pre",
        display: "flex",
        justifyContent: "center",
        lineHeight: 1.1,
      }}
    >
      {text.split("").map((ch, i) => {
        const p = interpolate(
          frame,
          [delay + i * stagger, delay + i * stagger + 22],
          [0, 1],
          { ...clamp, easing: ease },
        );
        return (
          <span
            key={i}
            style={{
              ...goldTextStyle,
              display: "inline-block",
              opacity: p,
              transform: `translateY(${(1 - p) * size * 0.35}px)`,
              filter: `blur(${(1 - p) * 6}px)`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

const GoldRule: React.FC<{ delay: number; width: number }> = ({
  delay,
  width,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 30], [0, 1], {
    ...clamp,
    easing: ease,
  });
  return (
    <div
      style={{
        width: width * p,
        height: 2,
        margin: "0 auto",
        background:
          "linear-gradient(90deg, rgba(230,199,122,0), #E6C77A 50%, rgba(230,199,122,0))",
      }}
    />
  );
};

/* ------------------------------------------------------------------ */
/* 1. Logo intro                                                       */
/* ------------------------------------------------------------------ */

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { portrait, u } = useLayout();

  const pillars = interpolate(frame, [12, 48], [0, 1], { ...clamp, easing: ease });
  const ladder = interpolate(frame, [30, 82], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const heart = spring({ frame: frame - 80, fps, config: { damping: 9, mass: 0.6 } });
  const figure = interpolate(frame, [98, 138], [0, 1], { ...clamp, easing: ease });
  const flash = interpolate(frame, [132, 150, 200], [0, 1, 0.45], clamp);
  const settle = interpolate(frame, [0, 240], [1.06, 1], clamp);

  const logoH = portrait ? 700 * u : 560 * u;

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: portrait ? 70 * u : 34 * u,
      }}
    >
      {/* halo */}
      <div
        style={{
          position: "absolute",
          width: logoH * 1.7,
          height: logoH * 1.7,
          top: "50%",
          left: "50%",
          transform: `translate(-50%, ${portrait ? -72 : -64}%)`,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,214,140,0.28) 0%, rgba(255,214,140,0.08) 40%, rgba(0,0,0,0) 68%)",
          opacity: flash,
        }}
      />
      <div style={{ transform: `scale(${settle})` }}>
        <GoldLogo
          height={logoH}
          anim={{ pillars, ladder, heart, figure, glow: flash }}
        />
      </div>
      <div style={{ textAlign: "center" }}>
        <SpacedWord
          text="FREIE CHRISTEN GEMEINDE"
          delay={140}
          size={(portrait ? 40 : 34) * u}
          spacing={0.32}
          stagger={1.2}
          weight={400}
        />
        <div style={{ height: 14 * u }} />
        <SpacedWord
          text="JESCHUA"
          delay={160}
          size={(portrait ? 150 : 118) * u}
          spacing={0.22}
          stagger={4}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2. What "Jeschua" means                                             */
/* ------------------------------------------------------------------ */

export const NameScene: React.FC = () => {
  const { portrait, u } = useLayout();
  const frame = useCurrentFrame();
  const hebrewGlow = interpolate(frame, [0, 40, 180], [0, 1, 0.6], clamp);
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: 80 * u,
      }}
    >
      <Reveal delay={4}>
        <div
          style={{
            fontFamily: cinzel,
            fontSize: (portrait ? 34 : 30) * u,
            letterSpacing: "0.4em",
            marginRight: "-0.4em",
            color: CREAM,
            opacity: 0.8,
          }}
        >
          UNSER NAME
        </div>
      </Reveal>
      <div style={{ height: 40 * u }} />
      <Reveal delay={12} distance={20}>
        <div
          dir="rtl"
          style={{
            fontFamily: hebrew,
            fontSize: (portrait ? 190 : 170) * u,
            lineHeight: 1.1,
            ...goldTextStyle,
            filter: `drop-shadow(0 0 ${24 * u * hebrewGlow}px rgba(255,205,110,0.55))`,
          }}
        >
          יֵשׁוּעַ
        </div>
      </Reveal>
      <div style={{ height: 30 * u }} />
      <SpacedWord
        text="JESCHUA"
        delay={30}
        size={(portrait ? 96 : 80) * u}
        spacing={0.22}
      />
      <div style={{ height: 36 * u }} />
      <GoldRule delay={52} width={(portrait ? 520 : 460) * u} />
      <div style={{ height: 36 * u }} />
      <Reveal delay={62}>
        <div
          style={{
            fontFamily: cormorant,
            fontSize: (portrait ? 54 : 46) * u,
            color: CREAM,
            lineHeight: 1.3,
          }}
        >
          ist der hebräische Name von Jesus
        </div>
      </Reveal>
      <div style={{ height: 14 * u }} />
      <Reveal delay={90}>
        <div
          style={{
            fontFamily: cormorant,
            fontStyle: "italic",
            fontSize: (portrait ? 66 : 56) * u,
            lineHeight: 1.3,
            ...goldTextStyle,
          }}
        >
          und bedeutet: „Gott rettet“
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Logo symbols                                                     */
/* ------------------------------------------------------------------ */

type Symbol = {
  focus: Focus;
  title: string;
  text: string;
  verse: string;
};

export const SYMBOLS: Symbol[] = [
  {
    focus: "arms",
    title: "Offene Arme",
    text: "Jesus lädt jeden ein – so wie du bist.",
    verse: "Matthäus 11,28",
  },
  {
    focus: "cross",
    title: "Das Kreuz",
    text: "Im Mittelpunkt steht das Kreuz: Vergebung und neues Leben.",
    verse: "1. Korinther 1,18",
  },
  {
    focus: "heart",
    title: "Das Herz",
    text: "Gottes Liebe gilt jedem Menschen.",
    verse: "Johannes 3,16",
  },
  {
    focus: "ladder",
    title: "Die Leiter",
    text: "Jesus ist der Weg zu Gott, dem Vater.",
    verse: "Johannes 14,6",
  },
];

export const SYMBOL_INTRO = 40;
export const SYMBOL_LEN = 120;

export const SymbolsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { portrait, u } = useLayout();

  const local = frame - SYMBOL_INTRO;
  const idx = Math.max(0, Math.min(SYMBOLS.length - 1, Math.floor(local / SYMBOL_LEN)));
  const t = local - idx * SYMBOL_LEN;
  const active = local >= 0 ? SYMBOLS[idx] : null;

  const focusIn = interpolate(t, [0, 18], [0, 1], { ...clamp, easing: ease });
  const focusOut =
    idx === SYMBOLS.length - 1
      ? interpolate(t, [SYMBOL_LEN - 25, SYMBOL_LEN], [1, 0], clamp)
      : 1;
  const focusAmount = local >= 0 ? (idx === 0 ? focusIn : 1) * focusOut : 0;
  const beat = Math.max(0, Math.sin((frame / 30) * Math.PI * 2 * 1.1)) ** 6;

  const textIn = interpolate(t, [4, 26], [0, 1], { ...clamp, easing: ease });
  const textOut = interpolate(t, [SYMBOL_LEN - 16, SYMBOL_LEN], [1, 0], clamp);
  const textP = local >= 0 ? textIn * textOut : 0;

  const logoH = portrait ? 760 * u : 780 * u;
  const headerP = interpolate(frame, [0, 24], [0, 1], { ...clamp, easing: ease });

  const card = active && (
    <div
      style={{
        opacity: textP,
        transform: `translateY(${(1 - textP) * 26 * u}px)`,
        filter: `blur(${(1 - textP) * 6}px)`,
        textAlign: portrait ? "center" : "left",
        width: portrait ? 900 * u : 820 * u,
      }}
    >
      <div
        style={{
          fontFamily: cinzel,
          fontSize: (portrait ? 30 : 26) * u,
          letterSpacing: "0.35em",
          color: CREAM,
          opacity: 0.75,
        }}
      >
        {String(idx + 1).padStart(2, "0")} / {String(SYMBOLS.length).padStart(2, "0")}
      </div>
      <div style={{ height: 18 * u }} />
      <div
        style={{
          fontFamily: cinzel,
          fontWeight: 600,
          fontSize: (portrait ? 86 : 74) * u,
          letterSpacing: "0.08em",
          lineHeight: 1.1,
          ...goldTextStyle,
        }}
      >
        {active.title.toUpperCase()}
      </div>
      <div
        style={{
          height: 2,
          width: 220 * u,
          margin: portrait ? `${28 * u}px auto` : `${28 * u}px 0`,
          background: "linear-gradient(90deg, #E6C77A, rgba(230,199,122,0))",
        }}
      />
      <div
        style={{
          fontFamily: cormorant,
          fontWeight: 500,
          fontSize: (portrait ? 58 : 50) * u,
          lineHeight: 1.3,
          color: CREAM,
        }}
      >
        {active.text}
      </div>
      <div style={{ height: 22 * u }} />
      <div
        style={{
          fontFamily: cormorant,
          fontStyle: "italic",
          fontSize: (portrait ? 42 : 36) * u,
          color: "#E6C77A",
          opacity: 0.9,
        }}
      >
        {active.verse}
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        flexDirection: portrait ? "column" : "row",
        alignItems: "center",
        justifyContent: "center",
        gap: portrait ? 90 * u : 130 * u,
        paddingTop: portrait ? 60 * u : 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: (portrait ? 150 : 70) * u,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: cinzel,
          fontSize: (portrait ? 34 : 28) * u,
          letterSpacing: "0.4em",
          color: CREAM,
          opacity: 0.8 * headerP,
        }}
      >
        UNSER LOGO
      </div>
      <GoldLogo
        height={logoH}
        anim={{ ...FULL, glow: 0.35 + 0.4 * focusAmount }}
        focus={active?.focus ?? null}
        focusAmount={focusAmount}
        pulse={beat}
      />
      <div
        style={{
          width: portrait ? 900 * u : 820 * u,
          minHeight: portrait ? 520 * u : undefined,
        }}
      >
        {card}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Outro                                                            */
/* ------------------------------------------------------------------ */

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { portrait, u } = useLayout();
  const pop = spring({ frame: frame - 4, fps, config: { damping: 14 } });
  const glow = 0.4 + 0.25 * Math.sin(frame / 18);

  const lockup = portrait ? (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 * u }}>
      <div style={{ transform: `scale(${0.8 + 0.2 * pop})`, opacity: pop }}>
        <GoldLogo height={460 * u} anim={{ ...FULL, glow }} />
      </div>
      <div style={{ textAlign: "center" }}>
        <SpacedWord text="FREIE CHRISTEN GEMEINDE" delay={12} size={38 * u} spacing={0.3} stagger={1} weight={400} />
        <div style={{ height: 12 * u }} />
        <SpacedWord text="JESCHUA" delay={22} size={140 * u} spacing={0.2} />
      </div>
    </div>
  ) : (
    <div style={{ display: "flex", alignItems: "center", gap: 46 * u }}>
      <div style={{ transform: `scale(${0.8 + 0.2 * pop})`, opacity: pop }}>
        <GoldLogo height={300 * u} anim={{ ...FULL, glow }} />
      </div>
      <div>
        <SpacedWord text="FREIE CHRISTEN GEMEINDE" delay={12} size={36 * u} spacing={0.3} stagger={1} weight={400} />
        <div style={{ height: 6 * u }} />
        <SpacedWord text="JESCHUA" delay={22} size={128 * u} spacing={0.2} />
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: (portrait ? 110 : 70) * u,
      }}
    >
      {lockup}
      <div style={{ textAlign: "center" }}>
        <Reveal delay={60}>
          <div
            style={{
              fontFamily: cormorant,
              fontStyle: "italic",
              fontSize: (portrait ? 76 : 64) * u,
              ...goldTextStyle,
            }}
          >
            Herzlich willkommen!
          </div>
        </Reveal>
        <div style={{ height: 10 * u }} />
        <Reveal delay={80}>
          <div
            style={{
              fontFamily: cormorant,
              fontSize: (portrait ? 48 : 42) * u,
              color: CREAM,
              opacity: 0.9,
            }}
          >
            Du bist eingeladen – so wie du bist.
          </div>
        </Reveal>
      </div>
    </AbsoluteFill>
  );
};
