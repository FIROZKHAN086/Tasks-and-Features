import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "#0B0F19",
        surface: "#111827",
        violetGlow: "#8B5CF6",
        emeraldGlow: "#34D399"
      },
      boxShadow: {
        neon: "0 0 30px rgba(139,92,246,0.25)",
        emerald: "0 0 24px rgba(52,211,153,0.20)"
      }
    }
  },
  plugins: [animate]
};

export default config;
