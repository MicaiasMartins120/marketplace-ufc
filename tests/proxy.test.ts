import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { createServerClientMock } = vi.hoisted(() => ({
  createServerClientMock: vi.fn(),
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: createServerClientMock,
}));

import { proxy } from "@/proxy";

function makeSupabaseClient(options: { user: unknown; isAdmin?: boolean }) {
  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: options.user ?? null },
        error: null,
      }),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn().mockResolvedValue({
            data: options.user ? { is_admin: options.isAdmin ?? false } : null,
            error: null,
          }),
        })),
      })),
    })),
  };
}

describe("proxy guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
  });

  it("redirects anonymous users away from private pages", async () => {
    createServerClientMock.mockReturnValue(makeSupabaseClient({ user: null }));
    const request = new NextRequest("http://localhost/profile");

    const response = await proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/login?next=%2Fprofile");
  });

  it("returns 401 for anonymous private API routes", async () => {
    createServerClientMock.mockReturnValue(makeSupabaseClient({ user: null }));
    const request = new NextRequest("http://localhost/api/products");

    const response = await proxy(request);

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: "Não autenticado" });
  });

  it("redirects non-admin users from admin pages", async () => {
    createServerClientMock.mockReturnValue(makeSupabaseClient({ user: { id: "u1" }, isAdmin: false }));
    const request = new NextRequest("http://localhost/admin");

    const response = await proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost/");
  });

  it("allows admin users through", async () => {
    createServerClientMock.mockReturnValue(makeSupabaseClient({ user: { id: "u1" }, isAdmin: true }));
    const request = new NextRequest("http://localhost/admin");

    const response = await proxy(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });
});
