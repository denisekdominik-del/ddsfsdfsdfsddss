import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        gain: {
          DEFAULT: "#10b981",
          soft: "#34d39922",
        },
        loss: {
          DEFAULT: "#f43f5e",
          soft: "#f43f5e22",
        },
        neutral: {
          DEFAULT: "#a78bfa",
        },
      },
      backgroundImage: {
        "mesh-gradient":
          "radial-gradient(at 20% 20%, rgba(99,102,241,0.25) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(168,85,247,0.25) 0px, transparent 50%), radial-gradient(at 0% 100%, rgba(34,211,238,0.18) 0px, transparent 50%), radial-gradient(at 100% 80%, rgba(236,72,153,0.18) 0px, transparent 50%)",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0,0,0,0.37)",
        glow: "0 0 40px rgba(167,139,250,0.35)",
      },
      animation: {
        "blob-1": "blob 22s ease-in-out infinite",
        "blob-2": "blob 28s ease-in-out infinite reverse",
        "blob-3": "blob 32s ease-in-out infinite",
        shimmer: "shimmer 2.4s linear infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        blob: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(40px, -50px) scale(1.1)" },
          "66%": { transform: "translate(-30px, 30px) scale(0.95)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-700px 0" },
          "100%": { backgroundPosition: "700px 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
