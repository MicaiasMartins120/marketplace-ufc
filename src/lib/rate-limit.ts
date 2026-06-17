import { NextRequest } from "next/server";
import { tooManyRequests } from "@/lib/api-response";

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

type RateLimitOptions = {
  key: string;
  limit: number;
  windowMs: number;
  identity?: string;
};

type RateLimitGlobal = typeof globalThis & {
  __rateLimitStore?: Map<string, RateLimitBucket>;
  __rateLimitLastSweep?: number;
};

const rateLimitGlobal = globalThis as RateLimitGlobal;
const rateLimitStore = rateLimitGlobal.__rateLimitStore ??= new Map<string, RateLimitBucket>();

function getClientIdentity(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    "unknown"
  );
}

function sweepExpiredEntries(now: number) {
  const lastSweep = rateLimitGlobal.__rateLimitLastSweep ?? 0;
  if (now - lastSweep < 60_000) return;

  rateLimitGlobal.__rateLimitLastSweep = now;
  for (const [key, bucket] of rateLimitStore.entries()) {
    if (bucket.resetAt <= now) {
      rateLimitStore.delete(key);
    }
  }
}

export function enforceRateLimit(request: NextRequest, options: RateLimitOptions) {
  const now = Date.now();
  sweepExpiredEntries(now);

  const identity = (options.identity?.trim() || getClientIdentity(request)).toLowerCase();
  const key = `${options.key}:${identity}`;

  let bucket = rateLimitStore.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = {
      count: 0,
      resetAt: now + options.windowMs,
    };
  }

  bucket.count += 1;
  rateLimitStore.set(key, bucket);

  if (bucket.count > options.limit) {
    return tooManyRequests("Muitas requisições. Tente novamente em breve.");
  }

  return null;
}
