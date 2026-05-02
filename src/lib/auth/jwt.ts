// Client-side JWT utilities — decode only (no signature verification).
// The GraphQL API verifies signatures; the browser only needs to read claims
// and check the expiry so it can auto sign-out at the right time.

export type JwtClaims = {
  sub: string;
  email: string;
  given_name: string;
  family_name: string;
  name: string;
  iss: string;
  aud: string | string[];
  iat: number;
  exp: number;
};

export function decodeJwt(token: string): JwtClaims | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1]!;
    // JWT uses base64url (- and _ instead of + and /). atob needs standard base64.
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(padded)) as JwtClaims;
  } catch {
    return null;
  }
}

// Returns true when the token is expired or unparseable.
// Uses a 30-second buffer to account for clock skew.
export function isTokenExpired(token: string): boolean {
  const claims = decodeJwt(token);
  if (!claims?.exp) return true;
  return Date.now() / 1000 >= claims.exp - 30;
}

// Milliseconds until the token expires (0 if already expired).
export function msUntilExpiry(token: string): number {
  const claims = decodeJwt(token);
  if (!claims?.exp) return 0;
  return Math.max(0, claims.exp * 1000 - Date.now());
}
