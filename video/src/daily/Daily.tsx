import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, Series, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { c, display, sans } from "../theme";
import { AmbientScene, PhoneScene, ServersScene } from "./Stage3D";
import type { Beat, Post } from "./types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Instagram, Shorts and LinkedIn cover the top and bottom of a 9:16 video with their own buttons.
const SAFE = { top: 250, bottom: 400, side: 80 };

export const totalSeconds = (post: Post) => post.beats.reduce((sum, beat) => sum + beat.seconds, 0);

/** Slides and fades its children up, `delay` seconds into the beat. */
const Rise: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  delay = 0,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        ...style,
        opacity: interpolate(frame, [delay * fps, (delay + 0.45) * fps], [0, 1], clamp),
        translate: interpolate(frame, [delay * fps, (delay + 0.6) * fps], ["0px 60px", "0px 0px"], { ...clamp, easing: ease }),
      }}
    >
      {children}
    </div>
  );
};

/** Cross-fades a beat in and out and keeps its content inside the safe area. */
const Screen: React.FC<{ seconds: number; children: React.ReactNode; scene: React.ReactNode }> = ({
  seconds,
  children,
  scene,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = seconds * fps;
  return (
    <AbsoluteFill style={{ opacity: interpolate(frame, [0, 0.25 * fps, end - 0.25 * fps, end], [0, 1, 1, 0], clamp) }}>
      <AbsoluteFill>{scene}</AbsoluteFill>
      <AbsoluteFill
        style={{
          padding: `${SAFE.top + 130}px ${SAFE.side}px ${SAFE.bottom}px`,
          fontFamily: sans,
          color: c.text,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Title: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 76 }) => (
  <div style={{ fontFamily: display, fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: -1.5 }}>{children}</div>
);

const Hook: React.FC<{ beat: Extract<Beat, { kind: "hook" }>; accent: string }> = ({ beat, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shown = Math.round(interpolate(frame, [0.15 * fps, 1.3 * fps], [0, beat.value], { ...clamp, easing: ease }));
  return (
    <div style={{ marginTop: 150 }}>
      <div style={{ fontFamily: display, fontWeight: 700, fontSize: 250, lineHeight: 1, letterSpacing: -8, color: accent }}>
        {shown.toLocaleString("en-US")}
        {beat.unit ? <span style={{ fontSize: 96, letterSpacing: -2, marginLeft: 18 }}>{beat.unit}</span> : null}
      </div>
      <Rise delay={0.5} style={{ fontSize: 64, fontWeight: 600, marginTop: 8 }}>
        {beat.label}
      </Rise>
      <Rise delay={1.5} style={{ marginTop: 90 }}>
        <Title>{beat.line}</Title>
      </Rise>
    </div>
  );
};

const Lines: React.FC<{ beat: Extract<Beat, { kind: "text" }>; accent: string }> = ({ beat, accent }) => (
  <div style={{ marginTop: 200 }}>
    {beat.kicker ? (
      <Rise style={{ fontSize: 40, fontWeight: 600, letterSpacing: 6, textTransform: "uppercase", color: accent, marginBottom: 40 }}>
        {beat.kicker}
      </Rise>
    ) : null}
    {beat.lines.map((line, i) => (
      <Rise key={line} delay={0.25 + i * 0.9} style={{ marginBottom: 48 }}>
        <Title>{line}</Title>
      </Rise>
    ))}
  </div>
);

const Servers: React.FC<{ beat: Extract<Beat, { kind: "servers" }>; accent: string }> = ({ beat, accent }) => {
  const shared = beat.mode === "shared";
  const pill: React.CSSProperties = {
    fontFamily: display,
    fontWeight: 700,
    fontSize: 40,
    padding: "10px 26px",
    borderRadius: 999,
    border: `2px solid ${accent}`,
    background: "rgba(6,7,11,0.7)",
  };
  return (
    <>
      <Rise>
        <Title size={66}>{beat.caption}</Title>
      </Rise>
      {/* Sits over the two 3D servers. */}
      <Rise delay={0.8} style={{ position: "absolute", top: 575, left: 0, right: 0, display: "flex", justifyContent: "center", gap: shared ? 0 : 130 }}>
        {shared ? <div style={pill}>{beat.limit}</div> : [0, 1].map((i) => <div key={i} style={pill}>{beat.limit}</div>)}
      </Rise>
      <Rise
        delay={beat.seconds * 0.5}
        style={{
          position: "absolute",
          top: 1085,
          left: SAFE.side,
          right: SAFE.side,
          textAlign: "center",
          fontFamily: display,
          fontWeight: 700,
          fontSize: 58,
          color: shared ? "#fb7185" : accent,
          textShadow: `0 0 30px ${c.bg}, 0 0 12px ${c.bg}`,
        }}
      >
        {beat.verdict}
      </Rise>
    </>
  );
};

const Phone: React.FC<{ beat: Extract<Beat, { kind: "phone" }>; accent: string }> = ({ beat, accent }) => (
  <>
    <Rise>
      <Title size={66}>{beat.title}</Title>
    </Rise>
    <div style={{ position: "absolute", top: 1090, left: SAFE.side, right: SAFE.side }}>
      {beat.chips.map((chip, i) => (
        <Rise
          key={chip}
          delay={0.9 + i * 0.9}
          style={{
            fontSize: 46,
            fontWeight: 600,
            padding: "22px 32px",
            marginBottom: 22,
            borderRadius: 28,
            background: "rgba(16,19,28,0.86)",
            border: `2px solid ${c.line}`,
            borderLeft: `10px solid ${accent}`,
          }}
        >
          {chip}
        </Rise>
      ))}
    </div>
  </>
);

const List: React.FC<{ beat: Extract<Beat, { kind: "list" }>; accent: string }> = ({ beat, accent }) => (
  <>
    <Rise>
      <Title>{beat.title}</Title>
    </Rise>
    <div style={{ marginTop: 70 }}>
      {beat.items.map((item, i) => (
        <Rise key={item} delay={0.5 + i * 0.85} style={{ display: "flex", gap: 30, alignItems: "flex-start", marginBottom: 46 }}>
          <div
            style={{
              flex: "none",
              width: 76,
              height: 76,
              borderRadius: 999,
              background: accent,
              color: c.bg,
              fontFamily: display,
              fontWeight: 700,
              fontSize: 44,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {i + 1}
          </div>
          <div style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.15, paddingTop: 4 }}>{item}</div>
        </Rise>
      ))}
    </div>
  </>
);

const Outro: React.FC<{ beat: Extract<Beat, { kind: "outro" }>; accent: string; author: string }> = ({ beat, accent, author }) => (
  <div style={{ marginTop: 190 }}>
    <Rise>
      <Title size={84}>{beat.line}</Title>
    </Rise>
    <Rise delay={1.3} style={{ marginTop: 110, fontSize: 50, fontWeight: 600, color: accent }}>
      {beat.next}
    </Rise>
    <Rise delay={1.6} style={{ marginTop: 14, fontSize: 42, color: c.muted }}>
      {author}
    </Rise>
  </div>
);

const BeatView: React.FC<{ beat: Beat; accent: string; author: string }> = ({ beat, accent, author }) => {
  const ambient = <AmbientScene accent={accent} />;
  switch (beat.kind) {
    case "hook":
      return <Screen seconds={beat.seconds} scene={ambient}><Hook beat={beat} accent={accent} /></Screen>;
    case "text":
      return <Screen seconds={beat.seconds} scene={ambient}><Lines beat={beat} accent={accent} /></Screen>;
    case "servers":
      return (
        <Screen seconds={beat.seconds} scene={<ServersScene mode={beat.mode} accent={accent} seconds={beat.seconds} />}>
          <Servers beat={beat} accent={accent} />
        </Screen>
      );
    case "phone":
      return <Screen seconds={beat.seconds} scene={<PhoneScene accent={accent} />}><Phone beat={beat} accent={accent} /></Screen>;
    case "list":
      return <Screen seconds={beat.seconds} scene={ambient}><List beat={beat} accent={accent} /></Screen>;
    case "outro":
      return <Screen seconds={beat.seconds} scene={ambient}><Outro beat={beat} accent={accent} author={author} /></Screen>;
  }
};

/** The author's mark, bottom right on every screen. It sits just above and left of the apps' own buttons. */
const Watermark: React.FC<{ text: string; accent: string }> = ({ text, accent }) => (
  <div
    style={{
      position: "absolute",
      right: 170,
      // Below the content area (which ends at SAFE.bottom), so it never sits on a beat's own text.
      bottom: SAFE.bottom - 76,
      display: "flex",
      alignItems: "center",
      gap: 12,
      fontFamily: display,
      fontWeight: 600,
      fontSize: 28,
      letterSpacing: 1,
      color: c.text,
      opacity: 0.62,
    }}
  >
    <span style={{ width: 12, height: 12, borderRadius: 999, background: accent }} />
    {text}
  </div>
);

/** Series pill and progress bar: the only things on screen for the whole video. */
const Chrome: React.FC<{ post: Post; accent: string }> = ({ post, accent }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ padding: `${SAFE.top}px ${SAFE.side}px 0`, fontFamily: display }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 36, fontWeight: 600, letterSpacing: 3, textTransform: "uppercase" }}>
        <span style={{ color: c.bg, background: accent, padding: "8px 22px", borderRadius: 999 }}>{post.tag}</span>
        <span style={{ color: c.text }}>{post.series}</span>
      </div>
      <div style={{ marginTop: 28, height: 6, borderRadius: 6, background: c.line }}>
        <div
          style={{
            height: 6,
            borderRadius: 6,
            background: accent,
            width: `${interpolate(frame, [0, durationInFrames], [0, 100], clamp)}%`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const Daily: React.FC<Post> = (post) => {
  const { fps } = useVideoConfig();
  const accent = c[post.accent];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 0%, #121a2e 0%, ${c.bg} 62%)` }}>
      <Series>
        {post.beats.map((beat, i) => (
          <Series.Sequence key={i} durationInFrames={Math.round(beat.seconds * fps)}>
            <BeatView beat={beat} accent={accent} author={post.author} />
            {beat.voice ? (
              <Sequence from={Math.round(0.3 * fps)} layout="none">
                <Audio src={staticFile(beat.voice)} />
              </Sequence>
            ) : null}
          </Series.Sequence>
        ))}
      </Series>
      <Chrome post={post} accent={accent} />
      <Watermark text={post.watermark ?? post.author} accent={accent} />
    </AbsoluteFill>
  );
};
