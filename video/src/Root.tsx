import { Composition } from "remotion";
import { PhoneDemo } from "./PhoneDemo";
import { Daily, totalSeconds } from "./daily/Daily";
import type { Post } from "./daily/types";
import sample from "../posts/2026-12-30-startup.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PhoneDemo"
        component={PhoneDemo}
        durationInFrames={300}
        fps={30}
        width={540}
        height={1080}
      />
      {/* One vertical video per day. `sh daily.sh posts/<file>.json` renders it with that file as props. */}
      <Composition
        id="Daily"
        component={Daily}
        defaultProps={sample as Post}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.round(totalSeconds(props) * 30) })}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
