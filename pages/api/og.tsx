import { ImageResponse } from "next/server";

// Share-preview image (1200×630) shown when the site link is pasted into LinkedIn, WhatsApp, Slack, etc.
export const config = { runtime: "edge" };

export default function handler() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#06070b",
          backgroundImage:
            "radial-gradient(circle at 15% 0%, rgba(94,234,212,0.28), transparent 45%), radial-gradient(circle at 95% 100%, rgba(167,139,250,0.28), transparent 45%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#5eead4" }}>
          PRINCIPAL / LEAD MOBILE ENGINEER
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>
            Shashank Malviya
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 38, color: "#cbd5e1", lineHeight: 1.3 }}>
            Mobile products, from architecture to the App Store.
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 28, color: "#94a3b8" }}>
          React Native · Expo · React · Next.js · Node.js · TypeScript
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
