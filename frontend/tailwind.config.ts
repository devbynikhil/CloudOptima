import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0b0f1a",
        card: "#111827",
        accent: "#22d3ee",
        border: "#1f2937",
        muted: "#6b7280",
      },
    },
  },
  plugins: [],
};

export default config;
