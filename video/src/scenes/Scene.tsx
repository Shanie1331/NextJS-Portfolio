import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { c, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** Fades a whole screen in at its start and out at its end, so scenes cross-dissolve. */
export const Screen: React.FC<{ durationInSeconds: number; children: React.ReactNode }> = ({
  durationInSeconds,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = durationInSeconds * fps;

  return (
    <AbsoluteFill
      style={{
        padding: "118px 40px 48px",
        opacity: interpolate(frame, [0, 0.25 * fps, end - 0.25 * fps, end], [0, 1, 1, 0], clamp),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Slides and fades its children up after a delay. */
export const Rise: React.FC<{ delay: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  delay,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        ...style,
        opacity: interpolate(frame, [delay * fps, (delay + 0.5) * fps], [0, 1], clamp),
        translate: interpolate(frame, [delay * fps, (delay + 0.6) * fps], ["0px 28px", "0px 0px"], {
          ...clamp,
          easing: ease,
        }),
      }}
    >
      {children}
    </div>
  );
};

/** A number that counts from one value to another. */
export const Count: React.FC<{ from: number; to: number; start: number; seconds: number; style?: React.CSSProperties }> = ({
  from,
  to,
  start,
  seconds,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const value = interpolate(frame, [start * fps, (start + seconds) * fps], [from, to], { ...clamp, easing: ease });
  const [whole, cents] = value.toFixed(2).split(".");

  return (
    <span style={{ fontFamily: display, fontWeight: 600, fontVariantNumeric: "tabular-nums", ...style }}>
      {Number(whole).toLocaleString("en-US")}
      <span style={{ color: c.muted }}>.{cents}</span>
    </span>
  );
};

export const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 17, letterSpacing: 3, textTransform: "uppercase", color: c.muted }}>{children}</div>
);

export const Title: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: display, fontWeight: 600, fontSize: 40, lineHeight: 1.1, marginTop: 6 }}>{children}</div>
);

export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ border: `1.5px solid ${c.line}`, borderRadius: 30, backgroundColor: c.card, padding: 30, ...style }}>
    {children}
  </div>
);

export const Chip: React.FC<{ children: React.ReactNode; color: string }> = ({ children, color }) => (
  <span
    style={{
      fontSize: 18,
      fontWeight: 500,
      color,
      backgroundColor: `${color}22`,
      borderRadius: 99,
      padding: "8px 18px",
    }}
  >
    {children}
  </span>
);
