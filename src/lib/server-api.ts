import { headers } from "next/headers";
import { buildApiUrl } from "@/lib/marketplace";

export async function serverApiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headerStore = await headers();
  const requestHeaders = new Headers(init?.headers);
  const cookie = headerStore.get("cookie");
  if (cookie) requestHeaders.set("cookie", cookie);

  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers: requestHeaders,
    cache: "no-store",
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.error ?? `Request failed with status ${response.status}`);
  }

  return (body?.data ?? body) as T;
}
