// Path: /Users/lmotati/workspace/Luxe/middleware.ts
// Layer: edge
// Depends on: Next.js middleware, session cookie `luxe_session`
import { NextResponse, type NextRequest } from "next/server";

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};

type RateLimitState = {
  hits: number[];
};

const DEV_BUCKETS = new Map<string, RateLimitState>();

const LIMITS: Array<{ prefix: string; windowMs: number; limit: number; key: "ip" | "session" }> = [
  { prefix: "/api/cart", windowMs: 60_000, limit: 30, key: "session" },
  { prefix: "/api/checkout", windowMs: 60_000, limit: 10, key: "session" },
  { prefix: "/auth/login", windowMs: 15 * 60_000, limit: 5, key: "ip" },
  { prefix: "/auth/register", windowMs: 60 * 60_000, limit: 3, key: "ip" },
  { prefix: "/api/search", windowMs: 60_000, limit: 60, key: "session" }
];

function nonce(): string {
  return crypto.randomUUID();
}

const isDev = process.env.NODE_ENV === "development";

function cspHeader(n: string): string {
  // Development: permissive policy so Next.js HMR, React hydration, and
  // local GraphQL calls all work. 'strict-dynamic' is intentionally omitted
  // because it overrides 'self' in modern browsers and blocks every <script>
  // tag that doesn't carry the matching nonce — which Next.js dev never adds.
  if (isDev) {
    return [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "object-src 'none'",
      "img-src 'self' data: https://placehold.co https://cdn.luxe.com https://images.ctfassets.net",
      "connect-src 'self' http://localhost:4000 ws://localhost:3000 ws://localhost:3001",
    ].join("; ");
  }

  // Production: strict nonce-based policy.
  // Next.js 14 applies the nonce from the x-nonce response header to its own
  // <script> tags automatically, so 'strict-dynamic' works correctly here.
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${n}' 'strict-dynamic' https://js.stripe.com`,
    `style-src 'self' 'nonce-${n}' https://fonts.googleapis.com`,
    "font-src 'self' https://fonts.gstatic.com",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data: https://cdn.luxe.com https://images.ctfassets.net",
    "connect-src 'self' https://api.luxe.com https://*.algolia.net",
    "frame-src https://js.stripe.com",
  ].join("; ");
}

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

function getSessionId(req: NextRequest): string | null {
  return req.cookies.get("luxe_session")?.value ?? null;
}

function matchLimit(pathname: string) {
  for (const l of LIMITS) if (pathname.startsWith(l.prefix)) return l;
  return null;
}

function slidingWindowCheckDev(key: string, windowMs: number, limit: number, now: number) {
  const state = DEV_BUCKETS.get(key) ?? { hits: [] };
  const filtered = state.hits.filter((t) => now - t < windowMs);
  filtered.push(now);
  DEV_BUCKETS.set(key, { hits: filtered });
  return { allowed: filtered.length <= limit, remaining: Math.max(0, limit - filtered.length) };
}

export function middleware(req: NextRequest) {
  const n = nonce();
  const url = req.nextUrl;

  const res = NextResponse.next();

  // Nonce provided to app via header; layout reads `x-nonce`.
  res.headers.set("X-Nonce", n);
  res.headers.set("x-nonce", n);
  res.headers.set("Content-Security-Policy", cspHeader(n));
  res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");

  // Bot-score passthrough (Cloudflare or Vercel).
  const cfBot = req.headers.get("cf-bot-score");
  const vercelBot = req.headers.get("x-vercel-bot-score");
  if (cfBot) res.headers.set("x-bot-score", cfBot);
  if (vercelBot) res.headers.set("x-bot-score", vercelBot);

  const matched = matchLimit(url.pathname);
  if (matched) {
    const now = Date.now();
    const ip = getClientIp(req);
    const rateKey =
      matched.key === "ip"
        ? `ip:${ip}:${matched.prefix}`
        : `session:${getSessionId(req) ?? "anonymous"}:${matched.prefix}`;

    const result = slidingWindowCheckDev(rateKey, matched.windowMs, matched.limit, now);
    res.headers.set("X-RateLimit-Limit", String(matched.limit));
    res.headers.set("X-RateLimit-Remaining", String(result.remaining));
    if (!result.allowed) {
      const retryAfter = Math.max(0, Math.ceil(matched.windowMs / 1000));
      return NextResponse.json(
        { error: "rate_limited" },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      );
    }
  }

  return res;
}
