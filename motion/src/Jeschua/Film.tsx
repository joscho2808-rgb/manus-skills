import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Background } from "./Background";
import {
  IntroScene,
  NameScene,
  OutroScene,
  SYMBOL_INTRO,
  SYMBOL_LEN,
  SYMBOLS,
  SymbolsScene,
} from "./Scenes";

const T = 20; // crossfade length in frames
const INTRO = 240;
const NAME = 170;
const SYMBOLS_LEN = SYMBOL_INTRO + SYMBOL_LEN * SYMBOLS.length + 10;
const OUTRO = 210;

export const JESCHUA_DURATION = INTRO + NAME + SYMBOLS_LEN + OUTRO - 3 * T;

const timing = linearTiming({ durationInFrames: T });

/** Logo intro + explainer for the Freie Christen Gemeinde Jeschua. */
export const JeschuaFilm: React.FC = () => {
  return (
    <AbsoluteFill>
      <Background />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={INTRO}>
          <IntroScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={timing} />
        <TransitionSeries.Sequence durationInFrames={NAME}>
          <NameScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={timing} />
        <TransitionSeries.Sequence durationInFrames={SYMBOLS_LEN}>
          <SymbolsScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={timing} />
        <TransitionSeries.Sequence durationInFrames={OUTRO}>
          <OutroScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};

/** Just the logo reveal, for use at the start of other videos. */
export const JeschuaLogoIntro: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <IntroScene />
  </AbsoluteFill>
);
