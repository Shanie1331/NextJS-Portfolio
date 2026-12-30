/** One day's video. A post is a list of beats; each beat is one screen. */
/** `say` is the narration line. `voice` is filled in by vo/make.py: the audio file for that line. */
type Spoken = { say?: string; voice?: string };

export type Beat = Spoken & (
  | { kind: "hook"; seconds: number; value: number; unit?: string; label: string; line: string }
  | { kind: "text"; seconds: number; kicker?: string; lines: string[] }
  | { kind: "servers"; seconds: number; caption: string; mode: "split" | "shared"; limit: string; verdict: string }
  | { kind: "phone"; seconds: number; title: string; chips: string[] }
  | { kind: "list"; seconds: number; title: string; items: string[] }
  | { kind: "outro"; seconds: number; line: string; next: string }
);

export type Post = {
  /** Shown in the pill at the top, e.g. "Building a startup". */
  series: string;
  /** Shown beside the series, e.g. "Day 365". */
  tag: string;
  accent: "cyan" | "violet";
  author: string;
  /** Small mark kept in the bottom right of every screen. */
  watermark?: string;
  beats: Beat[];
  /** Not drawn. Pasted as the post text on each platform. */
  caption?: string;
};
