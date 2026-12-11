import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        lg: "2rem",
      },
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        brand: {
          DEFAULT: "rgb(var(--brand) / <alpha-value>)",
          hover: "rgb(var(--brand-hover) / <alpha-value>)",
          tint: "rgb(var(--brand-tint) / <alpha-value>)",
          ink: "rgb(var(--brand-ink) / <alpha-value>)",
        },
        grow: {
          DEFAULT: "rgb(var(--grow) / <alpha-value>)",
          hover: "rgb(var(--grow-hover) / <alpha-value>)",
          tint: "rgb(var(--grow-tint) / <alpha-value>)",
          ink: "rgb(var(--grow-ink) / <alpha-value>)",
        },
        gold: {
          DEFAULT: "rgb(var(--gold) / <alpha-value>)",
          hover: "rgb(var(--gold-hover) / <alpha-value>)",
        },
        danger: "rgb(var(--danger) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        alt: "rgb(var(--alt) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        heading: "rgb(var(--heading) / <alpha-value>)",
        body: "rgb(var(--body) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        footer: {
          DEFAULT: "rgb(var(--footer) / <alpha-value>)",
          text: "rgb(var(--footer-text) / <alpha-value>)",
        },
        onaccent: "rgb(var(--on-accent) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        nepali: ["var(--font-nepali)", "var(--font-sans)", "sans-serif"],
      },
      boxShadow: {
        card: "var(--shadow-card)",
        lift: "var(--shadow-lift)",
        header: "var(--shadow-header)",
      },
      borderRadius: {
        card: "14px",
      },
      maxWidth: {
        "8xl": "88rem",
      },
      backgroundImage: {
        "hero-overlay":
          "linear-gradient(120deg, rgba(9,36,23,.92), rgba(15,81,50,.62))",
        "brand-gradient":
          "linear-gradient(135deg, #0a3d26 0%, #0f5132 55%, #2e9e5b 100%)",
        "gold-sheen":
          "linear-gradient(120deg, transparent 20%, rgba(255,255,255,.28) 45%, transparent 70%)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "nav-in": {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(.9)", opacity: ".7" },
          "70%, 100%": { transform: "scale(1.6)", opacity: "0" },
        },
      },
      animation: {
        marquee: "marquee 38s linear infinite",
        "fade-up": "fade-up .6s ease both",
        "fade-in": "fade-in .5s ease both",
        "nav-in": "nav-in .5s cubic-bezier(0.22, 1, 0.36, 1) both",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 1.8s infinite",
        "pulse-ring": "pulse-ring 2.2s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
