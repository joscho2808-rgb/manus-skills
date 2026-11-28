import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FULL, GoldLogo } from "../Jeschua/GoldLogo";
import { cinzel, cormorant, goldTextStyle } from "../Jeschua/theme";

export const PLAY = {
  kicker: "THEATERSTÜCK",
  sub: "MIT DER JUGEND AUS MÜNCHEN",
  titleTop: "FÜR DAS LEBEN MEINES",
  titleMain: ["BESTEN", "FREUNDES"],
  date: "05.12.26",
  time: "", // e.g. "18:00 Uhr" once known
  street: "Hanauer Straße 54",
  city: "80992 München",
  church: ["FREIE GEMEINDE", "JESCHUA"],
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const In: React.FC<{
  at: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  from?: number;
}> = ({ at, children, style, from = 40 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 22], [0, 1], { ...clamp, easing: ease });
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * from}px)`,
        filter: `blur(${(1 - p) * 10}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Sparks: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <>
      {new Array(60).fill(0).map((_, i) => {
        const x = random(`ex${i}`) * width;
        const speed = 0.6 + random(`es${i}`) * 1.6;
        const y = ((random(`ey${i}`) * height - f * speed) % height + height) % height;
        const s = 2 + random(`ez${i}`) * 4;
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(f / 15 + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(f / 30 + i) * 12,
              top: y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: "#FFD98A",
              opacity: tw * 0.8,
              boxShadow: "0 0 10px 3px rgba(255,190,90,0.6)",
            }}
          />
        );
      })}
    </>
  );
};

/** Closing card with the play's title, date and address (9:16 or 16:9). */
export const TheaterEndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const portrait = height > width;
  const u = Math.min(width, height) / 1080;

  const zoom = interpolate(f, [0, 200], [1.15, 1.05], clamp);
  const titlePop = spring({ frame: f - 30, fps, config: { damping: 12 } });
  const shine = interpolate(f, [60, 110], [-30, 130], clamp);

  const big = (portrait ? 170 : 150) * u;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0603" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Img
          src={staticFile("theater-flyer.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: portrait ? "8% 50%" : "50% 50%",
            filter: "blur(30px) brightness(0.38) saturate(1.25)",
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(255,170,60,0.18) 0%, rgba(0,0,0,0) 55%), linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.8) 100%)",
        }}
      />
      <Sparks />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          textAlign: "center",
          gap: (portrait ? 34 : 18) * u,
          padding: 60 * u,
        }}
      >
        <In at={0}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 * u }}>
            <GoldLogo height={(portrait ? 120 : 90) * u} anim={{ ...FULL, glow: 0.6 }} />
            <div style={{ textAlign: "left", fontFamily: cinzel, fontWeight: 600, lineHeight: 1.05 }}>
              <div style={{ fontSize: 26 * u, letterSpacing: "0.12em", ...goldTextStyle }}>
                {PLAY.church[0]}
              </div>
              <div style={{ fontSize: 46 * u, letterSpacing: "0.08em", ...goldTextStyle }}>
                {PLAY.church[1]}
              </div>
            </div>
          </div>
        </In>

        <In at={10}>
          <div
            style={{
              fontFamily: cinzel,
              fontWeight: 600,
              fontSize: (portrait ? 54 : 46) * u,
              letterSpacing: "0.1em",
              ...goldTextStyle,
            }}
          >
            — {PLAY.kicker} —
          </div>
          <div
            style={{
              fontFamily: cinzel,
              fontSize: (portrait ? 30 : 26) * u,
              letterSpacing: "0.08em",
              color: "#F3E3C3",
              marginTop: 6 * u,
            }}
          >
            {PLAY.sub}
          </div>
        </In>

        <In at={22}>
          <div
            style={{
              fontFamily: cinzel,
              fontWeight: 600,
              fontSize: (portrait ? 62 : 58) * u,
              ...goldTextStyle,
            }}
          >
            {PLAY.titleTop}
          </div>
        </In>

        <div
          style={{
            transform: `scale(${0.7 + 0.3 * titlePop})`,
            opacity: Math.min(1, titlePop * 1.5),
            position: "relative",
            filter: "drop-shadow(0 6px 30px rgba(255,170,60,0.45))",
          }}
        >
          {PLAY.titleMain.map((w) => (
            <div
              key={w}
              style={{
                fontFamily: cinzel,
                fontWeight: 600,
                fontSize: big,
                lineHeight: 0.98,
                backgroundImage: `linear-gradient(100deg, rgba(255,255,255,0) ${shine - 12}%, rgba(255,255,240,0.95) ${shine}%, rgba(255,255,255,0) ${shine + 12}%), linear-gradient(180deg, #FFF0C2 0%, #E8B95A 50%, #F6D88E 70%, #A8741F 100%)`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {w}
            </div>
          ))}
        </div>

        <In at={70} style={{ marginTop: (portrait ? 30 : 6) * u }}>
          <div
            style={{
              display: "flex",
              flexDirection: portrait ? "column" : "row",
              alignItems: "center",
              justifyContent: "center",
              gap: (portrait ? 26 : 60) * u,
              padding: `${26 * u}px ${44 * u}px`,
              border: "1.5px solid rgba(230,190,110,0.55)",
              borderRadius: 18 * u,
              background: "rgba(10,6,3,0.55)",
            }}
          >
            <div>
              <div style={{ fontFamily: cormorant, fontStyle: "italic", fontSize: 34 * u, color: "#E8B95A" }}>
                Datum
              </div>
              <div style={{ fontFamily: cinzel, fontWeight: 600, fontSize: 64 * u, color: "#FFF3DC" }}>
                {PLAY.date}
              </div>
              {PLAY.time ? (
                <div style={{ fontFamily: cinzel, fontSize: 36 * u, color: "#FFF3DC" }}>{PLAY.time}</div>
              ) : null}
            </div>
            <div
              style={
                portrait
                  ? { width: 260 * u, height: 1.5, background: "rgba(230,190,110,0.55)" }
                  : { width: 1.5, height: 110 * u, background: "rgba(230,190,110,0.55)" }
              }
            />
            <div>
              <div style={{ fontFamily: cormorant, fontStyle: "italic", fontSize: 34 * u, color: "#E8B95A" }}>
                Ort
              </div>
              <div style={{ fontFamily: cinzel, fontWeight: 600, fontSize: 44 * u, color: "#FFF3DC", lineHeight: 1.2 }}>
                {PLAY.street}
                <br />
                {PLAY.city}
              </div>
            </div>
          </div>
        </In>

        <In at={95}>
          <div style={{ fontFamily: cormorant, fontStyle: "italic", fontSize: (portrait ? 50 : 42) * u, ...goldTextStyle }}>
            Komm vorbei – wir freuen uns auf dich!
          </div>
        </In>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
