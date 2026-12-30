import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { c, display } from "../theme";
import { Card, Count, Label, Rise, Screen, Title } from "./Scene";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const R = 96;
const CIRC = 2 * Math.PI * R;

/** Ring that fills while the payment is "processing", then shows a check mark. */
const PayRing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ position: "relative", width: 240, height: 240, margin: "0 auto" }}>
      <svg width={240} height={240} viewBox="0 0 240 240" style={{ rotate: "-90deg" }}>
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={c.cyan} />
            <stop offset="1" stopColor={c.violet} />
          </linearGradient>
        </defs>
        <circle cx={120} cy={120} r={R} fill="none" stroke={c.line} strokeWidth={12} />
        <circle
          cx={120}
          cy={120}
          r={R}
          fill="none"
          stroke="url(#ring)"
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={interpolate(frame, [0.9 * fps, 2.1 * fps], [CIRC, 0], {
            ...clamp,
            easing: Easing.bezier(0.65, 0, 0.35, 1),
          })}
        />
      </svg>
      <svg
        width={240}
        height={240}
        viewBox="0 0 240 240"
        style={{
          position: "absolute",
          inset: 0,
          opacity: interpolate(frame, [2.1 * fps, 2.3 * fps], [0, 1], clamp),
          scale: interpolate(frame, [2.1 * fps, 2.6 * fps], [0.6, 1], {
            ...clamp,
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
          }),
        }}
      >
        <path d="M84 124 L110 150 L160 96" fill="none" stroke={c.cyan} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Status: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const paid = frame >= 2.1 * fps;

  return (
    <div style={{ textAlign: "center", marginTop: 26, fontFamily: display, fontWeight: 600, fontSize: 30, color: paid ? c.cyan : c.text }}>
      {paid ? "Paid" : "Hold card near phone"}
    </div>
  );
};

export const Checkout: React.FC = () => (
  <Screen durationInSeconds={3.5}>
    <Rise delay={0.1}>
      <Label>Checkout</Label>
      <Title>Tap to Pay</Title>
    </Rise>

    <Rise delay={0.3} style={{ marginTop: 40 }}>
      <Card style={{ padding: "44px 30px" }}>
        <PayRing />
        <Status />
        <div style={{ textAlign: "center", fontSize: 64, marginTop: 14 }}>
          <Count from={0} to={86} start={0.4} seconds={0.8} />
        </div>
      </Card>
    </Rise>

    <Rise delay={0.6} style={{ marginTop: 22 }}>
      <Card style={{ padding: "24px 28px", borderRadius: 24, display: "flex", flexDirection: "column", gap: 14, fontSize: 21 }}>
        {[
          ["Service", "72.00"],
          ["Tip", "12.00"],
          ["Fee", "2.00"],
        ].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: c.muted }}>{k}</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{v}</span>
          </div>
        ))}
      </Card>
    </Rise>
  </Screen>
);
