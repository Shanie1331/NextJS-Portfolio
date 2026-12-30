import { c, display } from "../theme";
import { Card, Chip, Count, Label, Rise, Screen, Title } from "./Scene";

const bookings = [
  { time: "09:30", name: "Full service", who: "A. Rivera", color: c.cyan },
  { time: "11:00", name: "Consultation", who: "M. Chen", color: c.blue },
  { time: "14:15", name: "Follow-up", who: "S. Patel", color: c.violet },
];

export const Schedule: React.FC = () => (
  <Screen durationInSeconds={3.5}>
    <Rise delay={0.1} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div>
        <Label>Today</Label>
        <Title>3 bookings</Title>
      </div>
      <div
        style={{
          width: 68,
          height: 68,
          borderRadius: 99,
          background: `linear-gradient(135deg, ${c.cyan}, ${c.violet})`,
        }}
      />
    </Rise>

    <Rise delay={0.3} style={{ marginTop: 40 }}>
      <Card>
        <Label>Available</Label>
        <div style={{ fontSize: 58, marginTop: 6 }}>
          <Count from={1180} to={1240} start={0.5} seconds={1.4} />
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
          <Chip color={c.cyan}>Payout ready</Chip>
          <Chip color={c.muted}>2 on hold</Chip>
        </div>
      </Card>
    </Rise>

    <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 16 }}>
      {bookings.map((b, i) => (
        <Rise key={b.time} delay={0.7 + i * 0.18}>
          <Card style={{ padding: "22px 26px", display: "flex", alignItems: "center", gap: 20, borderRadius: 24 }}>
            <span style={{ fontSize: 20, color: c.muted, fontVariantNumeric: "tabular-nums" }}>{b.time}</span>
            <span style={{ width: 5, height: 46, borderRadius: 9, backgroundColor: b.color }} />
            <span style={{ flex: 1 }}>
              <span style={{ display: "block", fontFamily: display, fontWeight: 600, fontSize: 24 }}>{b.name}</span>
              <span style={{ display: "block", fontSize: 18, color: c.muted, marginTop: 2 }}>{b.who}</span>
            </span>
            <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: b.color }} />
          </Card>
        </Rise>
      ))}
    </div>
  </Screen>
);
