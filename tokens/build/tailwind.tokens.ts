// Path: /Users/lmotati/workspace/Luxe/tokens/build/tailwind.tokens.ts
// Layer: tokens
// Depends on: /Users/lmotati/workspace/Luxe/tokens/luxe.tokens.json
// Generated from `tokens/luxe.tokens.json`.
export const luxeTokens = {
  colors: {
    obsidian: "rgb(var(--luxe-obsidian) / <alpha-value>)",
    bone: "rgb(var(--luxe-bone) / <alpha-value>)",
    warmWhite: "rgb(var(--luxe-warm-white) / <alpha-value>)",
    gold: "rgb(var(--luxe-gold) / <alpha-value>)",
    goldMist: "rgb(var(--luxe-gold-mist) / <alpha-value>)",
    slate: "rgb(var(--luxe-slate) / <alpha-value>)",
    ash: "rgb(var(--luxe-ash) / <alpha-value>)",
    merlot: "rgb(var(--luxe-merlot) / <alpha-value>)",
    sage: "rgb(var(--luxe-sage) / <alpha-value>)"
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
    "2xl": "48px",
    "3xl": "64px",
    1: "4px",
    2: "8px",
    3: "12px",
    4: "16px",
    6: "24px",
    8: "32px",
    12: "48px",
    16: "64px",
    24: "96px",
    32: "128px"
  },
  radii: {
    sm: "2px",
    md: "6px",
    lg: "12px",
    xl: "24px"
  },
  typography: {
    fontFamily: {
      display: ["var(--font-display)"],
      sans: ["var(--font-sans)"],
      mono: ["var(--font-mono)"]
    },
    fontSize: {
      display: ["var(--text-display)", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
      title: ["var(--text-title)", { lineHeight: "1.1", letterSpacing: "-0.01em" }],
      heading: ["var(--text-heading)", { lineHeight: "1.3" }],
      body: ["var(--text-body)", { lineHeight: "1.6" }],
      ui: ["var(--text-ui)", { lineHeight: "1.35", letterSpacing: "0.01em" }],
      micro: ["var(--text-micro)", { lineHeight: "1.3", letterSpacing: "0.02em" }]
    }
  },
  motion: {
    durations: {
      fast: "var(--dur-fast)",
      base: "var(--dur-base)",
      slow: "var(--dur-slow)"
    },
    easing: {
      luxe: "var(--ease-standard)"
    }
  }
} as const;
