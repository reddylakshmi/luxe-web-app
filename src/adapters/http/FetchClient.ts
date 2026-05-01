import { context, propagation, trace, type Span } from "@opentelemetry/api";
import { z } from "zod";

import { logger } from "@/lib/logger";
import { jitterMs } from "@/lib/random";
import { sleep } from "@/lib/sleep";

import { CircuitOpenError, HttpError, ResponseValidationError } from "./errors";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type CircuitState = {
  consecutiveFailures: number;
  openUntil: number;
};

type CacheEntry<T> = {
  value: T;
  cachedAt: number;
};

export type FetchClientOptions = {
  baseUrl?: string;
  retries?: number;
  initialBackoffMs?: number;
  circuitFailureThreshold?: number;
  circuitOpenMs?: number;
  cacheMaxStaleMs?: number;
  tracerName?: string;
};

export type FetchRequestOptions<T> = {
  method?: HttpMethod;
  headers?: HeadersInit;
  body?: unknown;
  schema: z.ZodType<T>;
  /**
   * If provided, returns a safe fallback when the circuit is open and there is no stale cache entry.
   */
  fallback?: () => T;
  /**
   * Only dedupe idempotent requests by default; can be forced on/off.
   */
  dedupe?: boolean;
  /**
   * Next.js fetch options (RSC caching is distinct from ISR revalidate).
   */
  next?: { revalidate?: number; tags?: string[] };
  cache?: RequestCache;
  credentials?: RequestCredentials;
  signal?: AbortSignal;
};

function stableStringify(value: unknown): string {
  return JSON.stringify(value, (_k, v) => {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      return Object.keys(v as Record<string, unknown>)
        .sort()
        .reduce<Record<string, unknown>>((acc, key) => {
          acc[key] = (v as Record<string, unknown>)[key];
          return acc;
        }, {});
    }
    return v;
  });
}

function requestKey(input: {
  url: string;
  method: HttpMethod;
  headers?: HeadersInit;
  body?: unknown;
}): string {
  return stableStringify({
    url: input.url,
    method: input.method,
    headers: input.headers ?? {},
    body: input.body ?? null
  });
}

function endpointKey(url: URL, method: HttpMethod): string {
  return `${method} ${url.origin}${url.pathname}`;
}

function isRetryable(status: number): boolean {
  return status === 408 || status === 429 || (status >= 500 && status <= 599);
}

export class FetchClient {
  private readonly baseUrl?: string;
  private readonly retries: number;
  private readonly initialBackoffMs: number;
  private readonly circuitFailureThreshold: number;
  private readonly circuitOpenMs: number;
  private readonly cacheMaxStaleMs: number;
  private tracer = trace.getTracer("app.fetchclient");

  private readonly inflight = new Map<string, Promise<unknown>>();
  private readonly circuit = new Map<string, CircuitState>();
  private readonly staleCache = new Map<string, CacheEntry<unknown>>();

  constructor(opts?: FetchClientOptions) {
    this.baseUrl = opts?.baseUrl;
    this.retries = opts?.retries ?? 3;
    this.initialBackoffMs = opts?.initialBackoffMs ?? 150;
    this.circuitFailureThreshold = opts?.circuitFailureThreshold ?? 5;
    this.circuitOpenMs = opts?.circuitOpenMs ?? 30_000;
    this.cacheMaxStaleMs = opts?.cacheMaxStaleMs ?? 86_400_000; // 24h
    this.tracer = trace.getTracer(opts?.tracerName ?? "app.fetchclient");
  }

  async request<T>(pathOrUrl: string, opts: FetchRequestOptions<T>): Promise<T> {
    const method: HttpMethod = opts.method ?? "GET";
    const url = new URL(pathOrUrl, this.baseUrl);
    const epKey = endpointKey(url, method);
    const now = Date.now();

    const state = this.circuit.get(epKey);
    if (state && state.openUntil > now) {
      const stale = this.getStale<T>(epKey);
      if (stale) return stale;
      if (opts.fallback) return opts.fallback();
      throw new CircuitOpenError("Circuit open", { url: url.toString(), resetAt: state.openUntil });
    }

    const dedupeDefault = method === "GET";
    const dedupe = opts.dedupe ?? dedupeDefault;
    const reqKey = requestKey({ url: url.toString(), method, headers: opts.headers, body: opts.body });
    if (dedupe) {
      const existing = this.inflight.get(reqKey) as Promise<T> | undefined;
      if (existing) return existing;
    }

    const promise = this.doRequest(url, epKey, method, opts);
    if (dedupe) this.inflight.set(reqKey, promise as Promise<unknown>);
    try {
      return await promise;
    } finally {
      if (dedupe) this.inflight.delete(reqKey);
    }
  }

  private getStale<T>(epKey: string): T | null {
    const entry = this.staleCache.get(epKey) as CacheEntry<T> | undefined;
    if (!entry) return null;
    if (Date.now() - entry.cachedAt > this.cacheMaxStaleMs) return null;
    return entry.value;
  }

  private setStale<T>(epKey: string, value: T): void {
    this.staleCache.set(epKey, { value, cachedAt: Date.now() });
  }

  private async doRequest<T>(
    url: URL,
    epKey: string,
    method: HttpMethod,
    opts: FetchRequestOptions<T>
  ): Promise<T> {
    const body =
      opts.body === undefined || opts.body === null
        ? undefined
        : typeof opts.body === "string"
          ? opts.body
          : JSON.stringify(opts.body);

    const headers = new Headers(opts.headers);
    if (body && !headers.has("content-type")) headers.set("content-type", "application/json");
    if (!headers.has("accept")) headers.set("accept", "application/json");

    propagation.inject(context.active(), headers, {
      set: (carrier, key, value) => carrier.set(key, String(value))
    });

    const span = this.tracer.startSpan("http.request", {
      attributes: {
        "http.method": method,
        "url.full": url.toString()
      }
    });

    try {
      let attempt = 0;
      let backoffMs = this.initialBackoffMs;
      let lastError: unknown = null;

      while (attempt < this.retries) {
        attempt += 1;
        try {
          const res = await fetch(url, {
            method,
            headers,
            body,
            cache: opts.cache,
            credentials: opts.credentials,
            signal: opts.signal,
            // @ts-expect-error Next.js extends RequestInit with `next`.
            next: opts.next
          });

          span.setAttribute("http.status_code", res.status);

          if (!res.ok) {
            const text = await res.text().catch(() => "");
            const err = new HttpError(`HTTP ${res.status}`, { status: res.status, url: url.toString() });
            (err as Error).cause = text ? { body: text } : undefined;

            if (isRetryable(res.status) && attempt < this.retries) {
              logger.warn("fetchclient.retry", {
                url: url.toString(),
                status: res.status,
                attempt
              });
              await sleep(jitterMs(backoffMs));
              backoffMs *= 2;
              continue;
            }

            this.noteFailure(epKey);
            throw err;
          }

          const json = (await res.json()) as unknown;
          const parsed = opts.schema.safeParse(json);
          if (!parsed.success) {
            this.noteFailure(epKey);
            throw new ResponseValidationError("Response schema validation failed", { url: url.toString() });
          }

          this.noteSuccess(epKey);
          this.setStale(epKey, parsed.data);
          return parsed.data;
        } catch (err) {
          lastError = err;
          if (attempt >= this.retries) break;
          const isAbort = err instanceof DOMException && err.name === "AbortError";
          if (isAbort) break;

          logger.warn("fetchclient.error", {
            url: url.toString(),
            attempt,
            error: err instanceof Error ? err.message : String(err)
          });
          await sleep(jitterMs(backoffMs));
          backoffMs *= 2;
        }
      }

      this.noteFailure(epKey);
      throw lastError instanceof Error ? lastError : new Error("Fetch failed");
    } finally {
      this.endSpan(span);
    }
  }

  private noteSuccess(epKey: string): void {
    const state = this.circuit.get(epKey);
    if (!state) return;
    state.consecutiveFailures = 0;
    state.openUntil = 0;
    this.circuit.set(epKey, state);
  }

  private noteFailure(epKey: string): void {
    const now = Date.now();
    const state = this.circuit.get(epKey) ?? { consecutiveFailures: 0, openUntil: 0 };
    state.consecutiveFailures += 1;
    if (state.consecutiveFailures >= this.circuitFailureThreshold) {
      state.openUntil = now + this.circuitOpenMs;
      logger.error("fetchclient.circuit_open", { endpoint: epKey, openUntil: state.openUntil });
    }
    this.circuit.set(epKey, state);
  }

  private endSpan(span: Span): void {
    try {
      span.end();
    } catch {
      // no-op
    }
  }
}
