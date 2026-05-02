// Path: /Users/lmotati/workspace/Luxe/tailwind.config.ts
// Layer: config
// Depends on: /Users/lmotati/workspace/Luxe/tokens/build/tailwind.tokens.ts
import type { Config } from "tailwindcss";

import { luxeTokens } from "./tokens/build/tailwind.tokens";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./src/ui/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: luxeTokens.colors,
      spacing: luxeTokens.spacing,
      borderRadius: luxeTokens.radii,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      fontSize: luxeTokens.typography.fontSize as any,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      fontFamily: luxeTokens.typography.fontFamily as any,
      transitionDuration: luxeTokens.motion.durations,
      transitionTimingFunction: luxeTokens.motion.easing
    }
  },
  plugins: []
};

export default config;
