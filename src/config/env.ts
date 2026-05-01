import { z } from "zod";

const EnvSchema = z.object({
  // NEXT_PUBLIC_ prefix makes this available in both RSC and client components
  NEXT_PUBLIC_GRAPHQL_URL: z.string().url().optional(),
  // Server-side-only fallback (for environments that don't use NEXT_PUBLIC_ prefix)
  GRAPHQL_URL: z.string().url().optional()
});

export const env = EnvSchema.parse({
  NEXT_PUBLIC_GRAPHQL_URL: process.env.NEXT_PUBLIC_GRAPHQL_URL,
  GRAPHQL_URL: process.env.GRAPHQL_URL
});

export const GRAPHQL_ENDPOINT =
  env.NEXT_PUBLIC_GRAPHQL_URL ??
  env.GRAPHQL_URL ??
  "http://localhost:4000/graphql";
