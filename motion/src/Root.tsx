import { Composition, Folder } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import { TheaterEndCard } from "./Theater/EndCard";
import { TheaterTeaser, TEASER_SECONDS } from "./Theater/Teaser";
import { TheaterTeaser3, T3_SECONDS } from "./Theater/Teaser3";
import { Disclaimer, DISCLAIMER_FRAMES } from "./Theater/Disclaimer";
import { TVOutro, OUTRO_DURATION, TVShopping, TV_DURATION, TV_FPS } from "./Theater/TVShopping";
import { CountdownClip, COUNTDOWN_FRAMES, DEFAULT_POST_TIME } from "./Theater/Countdown";
import { AnimatedFlyer16x9, AnimatedFlyer9x16, FLYER_FRAMES } from "./Theater/AnimatedFlyer";
import { END_FRAMES, InterviewTikTok, Manifest, QUESTION_FRAMES } from "./Theater/Interview";
import { staticFile } from "remotion";
import { JeschuaFilm, JeschuaLogoIntro, JESCHUA_DURATION } from "./Jeschua/Film";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Theater">
        <Composition id="Disclaimer-16x9" component={Disclaimer} durationInFrames={DISCLAIMER_FRAMES(25)} fps={25} width={1920} height={1080} />
        <Composition id="Disclaimer-9x16" component={Disclaimer} durationInFrames={DISCLAIMER_FRAMES(30)} fps={30} width={1080} height={1920} />
        <Composition id="JeschuaTV-Outro" component={TVOutro} durationInFrames={OUTRO_DURATION(TV_FPS)} fps={TV_FPS} width={1920} height={1080} defaultProps={{ overlay: true, postTime: "2026-11-29T23:00:00+01:00" }} />
        <Composition id="JeschuaTV-Teleshopping" component={TVShopping} durationInFrames={TV_DURATION(TV_FPS)} fps={TV_FPS} width={1920} height={1080} />
        <Composition id="Theater-Teaser3-9x16" component={TheaterTeaser3} durationInFrames={Math.round(T3_SECONDS * 30)} fps={30} width={1080} height={1920} />
        <Composition id="Theater-Teaser3-16x9" component={TheaterTeaser3} durationInFrames={Math.round(T3_SECONDS * 30)} fps={30} width={1920} height={1080} />
        <Composition id="Theater-Countdown-9x16" component={CountdownClip} durationInFrames={COUNTDOWN_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ postTime: DEFAULT_POST_TIME }} />
        <Composition id="Theater-Countdown-16x9" component={CountdownClip} durationInFrames={COUNTDOWN_FRAMES} fps={30} width={1920} height={1080} defaultProps={{ postTime: DEFAULT_POST_TIME }} />
        <Composition id="Theater-Teaser-9x16" component={TheaterTeaser} durationInFrames={TEASER_SECONDS * 30} fps={30} width={1080} height={1920} />
        <Composition id="Theater-Teaser-16x9" component={TheaterTeaser} durationInFrames={TEASER_SECONDS * 30} fps={30} width={1920} height={1080} />
        <Composition id="Theater-Flyer-16x9" component={AnimatedFlyer16x9} durationInFrames={FLYER_FRAMES} fps={30} width={1920} height={1080} />
        <Composition id="Theater-Flyer-9x16" component={AnimatedFlyer9x16} durationInFrames={FLYER_FRAMES} fps={30} width={1080} height={1920} />
        <Composition
          id="Theater-Interview-TikTok"
          component={InterviewTikTok}
          fps={30}
          width={1080}
          height={1920}
          durationInFrames={300}
          defaultProps={{ manifest: { fps: 30, frames: 0, pieces: [] } as Manifest }}
          calculateMetadata={async () => {
            const manifest: Manifest = await (await fetch(staticFile("interview/manifest.json"))).json();
            return {
              durationInFrames: manifest.frames + QUESTION_FRAMES + END_FRAMES,
              props: { manifest },
            };
          }}
        />
        <Composition id="Theater-EndCard-9x16" component={TheaterEndCard} durationInFrames={210} fps={30} width={1080} height={1920} />
        <Composition id="Theater-EndCard-16x9" component={TheaterEndCard} durationInFrames={210} fps={30} width={1920} height={1080} />
      </Folder>
      <Folder name="Jeschua">
        <Composition id="Jeschua-16x9" component={JeschuaFilm} durationInFrames={JESCHUA_DURATION} fps={30} width={1920} height={1080} />
        <Composition id="Jeschua-9x16" component={JeschuaFilm} durationInFrames={JESCHUA_DURATION} fps={30} width={1080} height={1920} />
        <Composition id="Jeschua-Intro-16x9" component={JeschuaLogoIntro} durationInFrames={240} fps={30} width={1920} height={1080} />
        <Composition id="Jeschua-Intro-9x16" component={JeschuaLogoIntro} durationInFrames={240} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="Elements">
        <Composition
          id="Logo"
          component={Logo}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            logoColor1: "#91EAE4",
            logoColor2: "#86A8E7",
          }}
        />
        <Composition
          id="Title"
          component={Title}
          durationInFrames={115}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
      <Composition
        // You can take the "id" to render a video:
        // bunx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
        }}
      />

    </>
  );
};
