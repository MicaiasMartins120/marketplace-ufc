import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { enforceRateLimit } from "@/lib/rate-limit";

function clearRateLimitStore() {
  const globalAny = globalThis as typeof globalThis & {
    __rateLimitStore?: Map<string, unknown>;
    __rateLimitLastSweep?: number;
  };
  globalAny.__rateLimitStore?.clear();
  globalAny.__rateLimitLastSweep = 0;
}

describe("rate limiting", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-16T00:00:00Z"));
    clearRateLimitStore();
  });

  afterEach(() => {
    clearRateLimitStore();
    vi.useRealTimers();
  });

  it("blocks requests after the limit is exceeded", async () => {
    const request = new NextRequest("http://localhost/api/auth/login", {
      headers: { "x-forwarded-for": "203.0.113.10" },
    });

    expect(enforceRateLimit(request, { key: "auth:login", limit: 2, windowMs: 1000 })).toBeNull();
    expect(enforceRateLimit(request, { key: "auth:login", limit: 2, windowMs: 1000 })).toBeNull();

    const response = enforceRateLimit(request, { key: "auth:login", limit: 2, windowMs: 1000 });
    expect(response?.status).toBe(429);
    await expect(response?.json()).resolves.toEqual({
      error: "Muitas requisições. Tente novamente em breve.",
    });
  });

  it("uses the explicit identity and normalizes it", () => {
    const request = new NextRequest("http://localhost/api/auth/login");

    expect(
      enforceRateLimit(request, {
        key: "auth:login",
        limit: 1,
        windowMs: 1000,
        identity: "  Student@UFC.Br  ",
      })
    ).toBeNull();

    const response = enforceRateLimit(request, {
      key: "auth:login",
      limit: 1,
      windowMs: 1000,
      identity: "student@ufc.br",
    });

    expect(response?.status).toBe(429);
  });

  it("resets the bucket after the window expires", () => {
    const request = new NextRequest("http://localhost/api/products", {
      headers: { "x-real-ip": "198.51.100.2" },
    });

    expect(enforceRateLimit(request, { key: "products:list", limit: 1, windowMs: 1000 })).toBeNull();
    expect(enforceRateLimit(request, { key: "products:list", limit: 1, windowMs: 1000 })?.status).toBe(429);

    vi.advanceTimersByTime(1001);
    expect(enforceRateLimit(request, { key: "products:list", limit: 1, windowMs: 1000 })).toBeNull();
  });
});
