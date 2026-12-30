module.exports = {
  content: ["./pages/**/*.tsx", "./components/**/*.tsx"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        ink: { DEFAULT: "#06070b", 800: "#0b0d14", 700: "#11141d", 600: "#181c28" },
        line: "rgba(255,255,255,0.09)",
        // Quiet label text that still clears 4.5:1 contrast on the dark background.
        dim: "#8490a3",
        glow: { cyan: "#5eead4", blue: "#60a5fa", violet: "#a78bfa" },
      },
      maxWidth: { page: "72rem" },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        pulseDot: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.35" } },
      },
      animation: { float: "float 7s ease-in-out infinite", pulseDot: "pulseDot 2.4s ease-in-out infinite" },
    },
  },
  plugins: [],
};
