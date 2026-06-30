import type { NextRequest } from "next/server";

const DEFAULT_APP_URL = "http://localhost:3000";

export function getAppBaseUrl(request?: NextRequest) {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (envUrl) return envUrl.replace(/\/$/, "");
  if (request) return request.nextUrl.origin;

  return DEFAULT_APP_URL;
}

export function buildAppUrl(path: string, request?: NextRequest) {
  return new URL(path, getAppBaseUrl(request)).toString();
}
