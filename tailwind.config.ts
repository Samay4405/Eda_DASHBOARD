import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "#0b0f19",
        foreground: "#e5f0ff",
        primary: {
          DEFAULT: "#60a5fa",
          foreground: "#0b0f19"
        },
        accent: {
          DEFAULT: "#7c3aed",
          foreground: "#ffffff"
        },
        muted: "#1a2234",
        card: "#0f1524"
      },
      boxShadow: {
        glow: "0 0 20px rgba(124, 58, 237, 0.35)",
      },
      borderRadius: {
        xl: "1rem"
      }
    }
  },
  plugins: []
};

export default config;
