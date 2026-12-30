import { Composition } from "remotion";
import { PhoneDemo } from "./PhoneDemo";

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
    </>
  );
};
