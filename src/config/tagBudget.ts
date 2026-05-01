export const TAG_BUDGET = {
  maxSyncThirdPartyScripts: 3
} as const;

export function enforceTagBudgetInCi(): void {
  // Enforcement is primarily done via Lighthouse CI budget assertions (.lighthouserc.js).
  // This hook exists to make the budget explicit/centralized and ensure build-time visibility.
  if (process.env.CI) {
    // no-op placeholder for future static analysis of script strategies.
  }
}

