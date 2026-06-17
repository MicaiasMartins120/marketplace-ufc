import { describe, expect, it, vi, beforeEach } from "vitest";

const { createClientMock, createAdminClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  createAdminClientMock: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: createClientMock,
  createAdminClient: createAdminClientMock,
}));

import {
  createUserProfile,
  getCurrentUser,
  getSessionUser,
  isAdmin,
  requireAdmin,
  requireAuth,
} from "@/lib/auth";

function makeClient(options: {
  authUser?: unknown;
  authError?: unknown;
  profile?: unknown;
  profileError?: unknown;
  inserted?: unknown;
  insertError?: unknown;
}) {
  const profileSelect = vi.fn(() => ({
    eq: vi.fn(() => ({
      single: vi.fn().mockResolvedValue({
        data: options.profile ?? null,
        error: options.profileError ?? null,
      }),
    })),
  }));

  const insertSelect = vi.fn(() => ({
    single: vi.fn().mockResolvedValue({
      data: options.inserted ?? null,
      error: options.insertError ?? null,
    }),
  }));

  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: options.authUser ?? null },
        error: options.authError ?? null,
      }),
    },
    from: vi.fn((table: string) => {
      if (table !== "users") throw new Error(`Unexpected table: ${table}`);
      return {
        select: profileSelect,
        insert: vi.fn(() => ({ select: insertSelect })),
      };
    }),
  };
}

describe("auth helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the Supabase session user", async () => {
    createClientMock.mockResolvedValue(makeClient({ authUser: { id: "u1" } }));

    await expect(getSessionUser()).resolves.toEqual({ id: "u1" });
  });

  it("returns null when the session user is missing", async () => {
    createClientMock.mockResolvedValue(makeClient({}));

    await expect(getSessionUser()).resolves.toBeNull();
  });

  it("loads the full current profile", async () => {
    const profile = { id: "u1", is_admin: true, created_at: "2026-06-16T00:00:00Z" };
    createClientMock.mockResolvedValue(makeClient({ authUser: { id: "u1" }, profile }));

    await expect(getCurrentUser()).resolves.toEqual(profile);
  });

  it("throws when authentication is missing", async () => {
    createClientMock.mockResolvedValue(makeClient({}));

    await expect(requireAuth()).rejects.toThrow("UNAUTHORIZED");
  });

  it("throws when admin privileges are missing", async () => {
    createClientMock.mockResolvedValue(
      makeClient({
        authUser: { id: "u1" },
        profile: { id: "u1", is_admin: false, created_at: "2026-06-16T00:00:00Z" },
      })
    );

    await expect(requireAdmin()).rejects.toThrow("FORBIDDEN");
  });

  it("detects admin users", async () => {
    createClientMock.mockResolvedValue(
      makeClient({
        authUser: { id: "u1" },
        profile: { id: "u1", is_admin: true, created_at: "2026-06-16T00:00:00Z" },
      })
    );

    await expect(isAdmin()).resolves.toBe(true);
  });

  it("creates a user profile with defaults", async () => {
    const inserted = {
      id: "u1",
      name: "Ana",
      email: "ana@alu.ufc.br",
      whatsapp: "5588999999999",
      course: null,
      campus: null,
      is_admin: false,
    };
    const insertSpy = vi.fn(() => ({
      select: vi.fn(() => ({
        single: vi.fn().mockResolvedValue({ data: inserted, error: null }),
      })),
    }));
    createAdminClientMock.mockResolvedValue({
      from: vi.fn(() => ({ insert: insertSpy })),
    });

    await expect(
      createUserProfile({
        id: "u1",
        name: "Ana",
        email: "ana@alu.ufc.br",
        whatsapp: "5588999999999",
      })
    ).resolves.toEqual(inserted);

    expect(insertSpy).toHaveBeenCalledWith({
      id: "u1",
      name: "Ana",
      email: "ana@alu.ufc.br",
      whatsapp: "5588999999999",
      course: null,
      campus: null,
      is_admin: false,
    });
  });
});
