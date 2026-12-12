import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const v = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;
// Tokens that turn into see-through "glass" in dark mode, so the page gradient
// shows through (globals.css sets --a-<name> there; it is 1 in light mode).
const glass = (name: string) => `rgb(var(--c-${name}) / calc(<alpha-value> * var(--a-${name}, 1)))`;

export default {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1.25rem", sm: "1.5rem", lg: "2rem" } },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      colors: {
        // Semantic tokens; values switch between light and dark in globals.css.
        bg: v("bg"),
        subtle: glass("subtle"),
        surface: glass("surface"),
        line: glass("line"),
        ink: v("ink"),
        muted: v("muted"),
        soft: v("soft"),
        brand: v("brand"),
        "brand-strong": v("brand-strong"),
        "brand-tint": glass("brand-tint"),
        accent: v("accent"),
        // Chaindustry palette (chainappclient-v2.0 tailwind config).
        primary: {
          0: "#f9f5fe", 10: "#e4d3fd", 20: "#c5a3fa", 30: "#a772f8", 40: "#8842f5", 50: "#6810f2",
          60: "#540ac7", 70: "#400896", 80: "#2b0566", 90: "#170335", 100: "#0a0118",
        },
        secondary: {
          0: "#fef6f8", 10: "#fdd8e2", 20: "#feaec3", 30: "#f881a0", 40: "#ed5a80", 50: "#de3561",
          60: "#c11f49", 70: "#951839", 80: "#691128", 90: "#3d0a17", 100: "#120307",
        },
      },
      maxWidth: { prose: "68ch" },
      typography: () => ({
        blog: {
          css: {
            "--tw-prose-body": "rgb(var(--c-ink) / 0.92)",
            "--tw-prose-headings": "rgb(var(--c-ink))",
            "--tw-prose-lead": "rgb(var(--c-muted))",
            "--tw-prose-links": "rgb(var(--c-brand))",
            "--tw-prose-bold": "rgb(var(--c-ink))",
            "--tw-prose-counters": "rgb(var(--c-soft))",
            "--tw-prose-bullets": "rgb(var(--c-brand) / 0.6)",
            "--tw-prose-hr": "rgb(var(--c-line))",
            "--tw-prose-quotes": "rgb(var(--c-ink))",
            "--tw-prose-quote-borders": "rgb(var(--c-brand))",
            "--tw-prose-captions": "rgb(var(--c-soft))",
            "--tw-prose-code": "rgb(var(--c-ink))",
            "--tw-prose-pre-code": "#ece9f1",
            "--tw-prose-pre-bg": "#151024",
            "--tw-prose-th-borders": "rgb(var(--c-line))",
            "--tw-prose-td-borders": "rgb(var(--c-line))",
          },
        },
      }),
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
      },
      animation: { "fade-in": "fade-in .25s ease-out" },
    },
  },
  plugins: [typography],
} satisfies Config;
