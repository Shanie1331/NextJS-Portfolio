import type { AppProps } from "next/app";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "../styles/globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <div className={`${sans.variable} ${display.variable} ${mono.variable} font-sans`}>
      <Component {...pageProps} />
    </div>
  );
}
