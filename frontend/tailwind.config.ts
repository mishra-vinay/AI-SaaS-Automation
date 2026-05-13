import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
      },
      colors: {
        ink: "#111827",
        paper: "#fbf6ed",
        night: "#07111f",
        teal: "#047d83",
        clay: "#d65a31",
        amber: "#f2a93b",
      },
      boxShadow: {
        soft: "0 18px 50px rgba(10, 22, 40, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
