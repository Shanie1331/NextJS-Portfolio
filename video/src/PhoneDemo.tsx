import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { Checkout } from "./scenes/Checkout";
import { Payout } from "./scenes/Payout";
import { Schedule } from "./scenes/Schedule";
import { c, sans } from "./theme";

// A 10-second loop of an abstract booking-and-payments app: schedule → tap to pay → payout.
// It plays inside the phone frame on the portfolio's hero.
export const PhoneDemo: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: c.bg, fontFamily: sans, color: c.text }}>
      <Sequence name="Schedule" durationInFrames={3.5 * fps}>
        <Schedule />
      </Sequence>
      <Sequence name="Checkout" from={3.3 * fps} durationInFrames={3.5 * fps}>
        <Checkout />
      </Sequence>
      <Sequence name="Payout" from={6.6 * fps} durationInFrames={3.4 * fps}>
        <Payout />
      </Sequence>
    </AbsoluteFill>
  );
};
