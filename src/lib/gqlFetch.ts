// Thin fetch wrapper for GraphQL POST requests.
// Preserves Next.js extended fetch options (cache, next.revalidate) so RSC
// pages keep ISR and server-side deduplication without an extra client library.

export type GqlFetchOptions = {
  variables?: Record<string, unknown>;
  cache?: RequestCache;
  next?: { revalidate?: number; tags?: string[] };
  signal?: AbortSignal;
  token?: string;
};

export async function gqlFetch<T>(
  url: string,
  query: string,
  options: GqlFetchOptions = {}
): Promise<T> {
  const { variables = {}, cache, next, signal, token } = options;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
    cache,
    signal,
    next
  });

  if (!res.ok) throw new Error(`GraphQL HTTP error ${res.status}`);

  const json = (await res.json()) as {
    data?: T;
    errors?: Array<{ message: string; extensions?: Record<string, unknown> }>;
  };

  if (json.errors?.length) {
    throw new Error(json.errors[0]!.message);
  }
  if (json.data == null) throw new Error("Empty data in GraphQL response");

  return json.data;
}
