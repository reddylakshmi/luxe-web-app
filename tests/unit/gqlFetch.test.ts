import { describe, it, expect, vi, afterEach } from "vitest";

import { gqlFetch } from "@/lib/gqlFetch";

const ENDPOINT = "http://localhost:4000/graphql";
const QUERY = "query { test }";

function mockFetch(response: {
  ok?: boolean;
  status?: number;
  json?: unknown;
}) {
  return vi.spyOn(global, "fetch").mockResolvedValueOnce({
    ok: response.ok ?? true,
    status: response.status ?? 200,
    json: async () => response.json,
  } as Response);
}

describe("gqlFetch", () => {
  afterEach(() => vi.restoreAllMocks());

  // ── Success paths ───────────────────────────────────────────────────────────

  it("returns data from a successful response", async () => {
    mockFetch({ json: { data: { hello: "world" } } });
    const result = await gqlFetch<{ hello: string }>(ENDPOINT, QUERY);
    expect(result).toEqual({ hello: "world" });
  });

  it("sends a POST request with Content-Type application/json", async () => {
    const spy = mockFetch({ json: { data: { ok: true } } });
    await gqlFetch(ENDPOINT, QUERY);
    expect(spy).toHaveBeenCalledWith(
      ENDPOINT,
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ "Content-Type": "application/json" }),
      })
    );
  });

  it("serialises variables into the request body", async () => {
    const spy = mockFetch({ json: { data: {} } });
    await gqlFetch(ENDPOINT, QUERY, { variables: { id: "p_1" } });
    const body = JSON.parse((spy.mock.calls[0]![1] as RequestInit).body as string);
    expect(body.variables).toEqual({ id: "p_1" });
  });

  it("includes Authorization header when token is provided", async () => {
    const spy = mockFetch({ json: { data: {} } });
    await gqlFetch(ENDPOINT, QUERY, { token: "my-jwt" });
    expect(spy).toHaveBeenCalledWith(
      ENDPOINT,
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer my-jwt" }),
      })
    );
  });

  it("omits Authorization header when no token is provided", async () => {
    const spy = mockFetch({ json: { data: {} } });
    await gqlFetch(ENDPOINT, QUERY);
    const headers = (spy.mock.calls[0]![1]! as RequestInit).headers as Record<string, string>;
    expect(headers["Authorization"]).toBeUndefined();
  });

  it("passes next.revalidate to the fetch call", async () => {
    const spy = mockFetch({ json: { data: {} } });
    await gqlFetch(ENDPOINT, QUERY, { next: { revalidate: 60 } });
    expect(spy).toHaveBeenCalledWith(
      ENDPOINT,
      expect.objectContaining({ next: { revalidate: 60 } })
    );
  });

  it("passes the AbortSignal through to fetch", async () => {
    const controller = new AbortController();
    const spy = mockFetch({ json: { data: {} } });
    await gqlFetch(ENDPOINT, QUERY, { signal: controller.signal });
    expect(spy).toHaveBeenCalledWith(
      ENDPOINT,
      expect.objectContaining({ signal: controller.signal })
    );
  });

  // ── Error paths ─────────────────────────────────────────────────────────────

  it("throws on a non-2xx HTTP status", async () => {
    mockFetch({ ok: false, status: 500 });
    await expect(gqlFetch(ENDPOINT, QUERY)).rejects.toThrow("GraphQL HTTP error 500");
  });

  it("throws on 401 Unauthorized", async () => {
    mockFetch({ ok: false, status: 401 });
    await expect(gqlFetch(ENDPOINT, QUERY)).rejects.toThrow("GraphQL HTTP error 401");
  });

  it("throws with the first GraphQL error message", async () => {
    mockFetch({
      json: { errors: [{ message: "Not found" }, { message: "Another error" }] },
    });
    await expect(gqlFetch(ENDPOINT, QUERY)).rejects.toThrow("Not found");
  });

  it("throws when data is null", async () => {
    mockFetch({ json: { data: null } });
    await expect(gqlFetch(ENDPOINT, QUERY)).rejects.toThrow("Empty data in GraphQL response");
  });

  it("throws when data is absent from the response body", async () => {
    mockFetch({ json: {} });
    await expect(gqlFetch(ENDPOINT, QUERY)).rejects.toThrow("Empty data in GraphQL response");
  });

  it("propagates network errors as-is", async () => {
    vi.spyOn(global, "fetch").mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(gqlFetch(ENDPOINT, QUERY)).rejects.toThrow("Failed to fetch");
  });
});
