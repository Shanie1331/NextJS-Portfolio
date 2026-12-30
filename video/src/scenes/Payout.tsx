import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { c } from "../theme";
import { Card, Chip, Count, Label, Rise, Screen, Title } from "./Scene";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const week = [0.42, 0.58, 0.5, 0.74, 0.66, 0.9, 1];
const days = ["M", "T", "W", "T", "F", "S", "S"];

/** One bar of the weekly chart; grows after its own delay. */
const Bar: React.FC<{ index: number; value: number }> = ({ index, value }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = (0.7 + index * 0.08) * fps;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ height: 190, width: "100%", display: "flex", alignItems: "flex-end" }}>
        <div
          style={{
            width: "100%",
            borderRadius: 10,
            background: index === week.length - 1 ? `linear-gradient(180deg, ${c.cyan}, ${c.blue})` : "rgba(255,255,255,0.16)",
            height: interpolate(frame, [start, start + 0.7 * fps], [0, value * 190], {
              ...clamp,
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        />
      </div>
      <span style={{ fontSize: 17, color: c.muted }}>{days[index]}</span>
    </div>
  );
};

export const Payout: React.FC = () => (
  <Screen durationInSeconds={3.4}>
    <Rise delay={0.1}>
      <Label>Earnings</Label>
      <Title>This week</Title>
    </Rise>

    <Rise delay={0.3} style={{ marginTop: 40 }}>
      <Card>
        <Label>Available</Label>
        <div style={{ fontSize: 58, marginTop: 6 }}>
          <Count from={1240} to={1326} start={0.5} seconds={1.2} />
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
          <Chip color={c.cyan}>+86.00 just now</Chip>
        </div>
      </Card>
    </Rise>

    <Rise delay={0.5} style={{ marginTop: 22 }}>
      <Card>
        <div style={{ display: "flex", gap: 14 }}>
          {week.map((v, i) => (
            <Bar key={i} index={i} value={v} />
          ))}
        </div>
      </Card>
    </Rise>

    <Rise delay={1.9} style={{ marginTop: 22 }}>
      <Card style={{ padding: "24px 28px", borderRadius: 24, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 22 }}>
        <span>Payout to bank</span>
        <Chip color={c.violet}>Sent</Chip>
      </Card>
    </Rise>
  </Screen>
);
