import { loadFont as loadDisplay } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";

export const display = loadDisplay("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;
export const sans = loadSans("normal", { weights: ["400", "500", "600"], subsets: ["latin"] }).fontFamily;

export const c = {
  bg: "#06070b",
  card: "#10131c",
  line: "rgba(255,255,255,0.10)",
  text: "#ffffff",
  muted: "#8b94a7",
  cyan: "#5eead4",
  blue: "#60a5fa",
  violet: "#a78bfa",
};
