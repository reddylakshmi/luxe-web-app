import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import { decodeJwt, isTokenExpired, msUntilExpiry } from "@/lib/auth/jwt";
import { makeJwt, makeValidJwt, makeExpiredJwt } from "../helpers/factories";

// ── decodeJwt ─────────────────────────────────────────────────────────────────

describe("decodeJwt", () => {
  it("decodes a well-formed JWT and returns claims", () => {
    const token = makeJwt({
      sub: "user_abc",
      email: "user@example.com",
      given_name: "Jane",
      family_name: "Doe",
      exp: 9999999999,
      iat: 1000000000,
    });
    const claims = decodeJwt(token);
    expect(claims).not.toBeNull();
    expect(claims!.sub).toBe("user_abc");
    expect(claims!.email).toBe("user@example.com");
    expect(claims!.given_name).toBe("Jane");
  });

  it("handles base64url characters (- and _) without throwing", () => {
    // Manually construct a payload that will produce + and / in base64 after encoding
    const claims = { sub: ">>???~~", exp: 9999999999, iat: 1 };
    const token = makeJwt(claims);
    expect(() => decodeJwt(token)).not.toThrow();
    const decoded = decodeJwt(token);
    expect(decoded).not.toBeNull();
  });

  it("returns null for a token with fewer than 3 parts", () => {
    expect(decodeJwt("only.two")).toBeNull();
    expect(decodeJwt("one")).toBeNull();
  });

  it("returns null when the payload is invalid base64", () => {
    expect(decodeJwt("header.!!!invalid!!!.sig")).toBeNull();
  });

  it("returns null for an empty string", () => {
    expect(decodeJwt("")).toBeNull();
  });
});

// ── isTokenExpired ────────────────────────────────────────────────────────────

describe("isTokenExpired", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("returns false for a token that expires well in the future", () => {
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    const exp = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
    const token = makeJwt({ exp });
    expect(isTokenExpired(token)).toBe(false);
  });

  it("returns true for a token whose exp is in the past", () => {
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    const exp = Math.floor(Date.now() / 1000) - 60; // 1 minute ago
    const token = makeJwt({ exp });
    expect(isTokenExpired(token)).toBe(true);
  });

  it("returns true when expiry is within the 30-second buffer", () => {
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    const exp = Math.floor(Date.now() / 1000) + 20; // only 20s left — within 30s buffer
    const token = makeJwt({ exp });
    expect(isTokenExpired(token)).toBe(true);
  });

  it("returns false when expiry is exactly 31 seconds away (outside buffer)", () => {
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    const exp = Math.floor(Date.now() / 1000) + 31;
    const token = makeJwt({ exp });
    expect(isTokenExpired(token)).toBe(false);
  });

  it("returns true for an unparseable token", () => {
    expect(isTokenExpired("not.a.token")).toBe(true);
  });

  it("returns true when claims have no exp field", () => {
    const token = makeJwt({ sub: "user_1" }); // no exp
    expect(isTokenExpired(token)).toBe(true);
  });
});

// ── msUntilExpiry ─────────────────────────────────────────────────────────────

describe("msUntilExpiry", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("returns the correct milliseconds for a future expiry", () => {
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    const exp = Math.floor(Date.now() / 1000) + 300; // 300 seconds = 300_000 ms
    const token = makeJwt({ exp });
    expect(msUntilExpiry(token)).toBe(300_000);
  });

  it("returns 0 for an already-expired token", () => {
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
    const exp = Math.floor(Date.now() / 1000) - 60;
    const token = makeJwt({ exp });
    expect(msUntilExpiry(token)).toBe(0);
  });

  it("returns 0 for an unparseable token", () => {
    expect(msUntilExpiry("bad.token")).toBe(0);
  });

  it("returns 0 for a token with no exp field", () => {
    const token = makeJwt({ sub: "user_1" });
    expect(msUntilExpiry(token)).toBe(0);
  });

  it("never returns a negative value", () => {
    const expired = makeExpiredJwt();
    expect(msUntilExpiry(expired)).toBeGreaterThanOrEqual(0);
  });
});
