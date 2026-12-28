import { Composition } from "remotion";
import { DURATION, Passwordy } from "./Passwordy";

export const Root = () => (
  <Composition
    id="Passwordy"
    component={Passwordy}
    durationInFrames={DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);
