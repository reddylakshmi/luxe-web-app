import { defineConfig } from "vitest/config";
// Use React's automatic JSX runtime so components don't need to import React manually

export default defineConfig({
  esbuild: {
    jsx: "automatic",
  },
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    exclude: ["tests/e2e/**", "node_modules/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: [
        "src/lib/**/*.ts",
        "src/entities/**/*.ts",
        "src/use-cases/**/*.ts",
        "src/adapters/**/*.ts",
        "src/ui/atoms/**/*.tsx",
        "src/ui/molecules/**/*.tsx",
        "src/ui/organisms/**/*.tsx",
        "src/ui/hooks/**/*.ts",
      ],
      exclude: [
        "src/**/*.d.ts",
        "src/**/index.ts",
        "src/config/**",
        "src/lib/gql/**",   // pure string constants — no logic to cover
        "src/lib/logger.ts",
        "src/lib/random.ts",
        "src/lib/sleep.ts",
      ],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 65,
        statements: 70,
      },
    },
  },
});
