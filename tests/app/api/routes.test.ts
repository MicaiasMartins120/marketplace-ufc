import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  createClientMock,
  createAdminClientMock,
  createUserProfileMock,
  requireAuthMock,
  requireAdminMock,
  getCurrentUserMock,
  enforceRateLimitMock,
} = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  createAdminClientMock: vi.fn(),
  createUserProfileMock: vi.fn(),
  requireAuthMock: vi.fn(),
  requireAdminMock: vi.fn(),
  getCurrentUserMock: vi.fn(),
  enforceRateLimitMock: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: createClientMock,
  createAdminClient: createAdminClientMock,
}));

vi.mock("@/lib/auth", () => ({
  createUserProfile: createUserProfileMock,
  requireAuth: requireAuthMock,
  requireAdmin: requireAdminMock,
  getCurrentUser: getCurrentUserMock,
}));

vi.mock("@/lib/rate-limit", () => ({
  enforceRateLimit: enforceRateLimitMock,
}));

import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { GET as me } from "@/app/api/auth/me/route";
import { POST as register } from "@/app/api/auth/register/route";
import { POST as resetPassword } from "@/app/api/auth/reset-password/route";
import { GET as listFavorites } from "@/app/api/favorites/route";
import { DELETE as deleteFavorite, POST as addFavorite } from "@/app/api/favorites/[productId]/route";
import { GET as listProducts } from "@/app/api/products/route";
import { POST as createProduct } from "@/app/api/products/route";
import { PATCH as updateProduct } from "@/app/api/products/[id]/route";
import { GET as contactProduct } from "@/app/api/products/[id]/contact/route";
import { PATCH as activateProduct } from "@/app/api/products/[id]/activate/route";
import { PATCH as pauseProduct } from "@/app/api/products/[id]/pause/route";
import { PATCH as markProductSold } from "@/app/api/products/[id]/sold/route";
import { DELETE as deleteProductImage } from "@/app/api/uploads/products/[id]/route";
import { GET as listCategories } from "@/app/api/categories/route";
import { GET as listReports } from "@/app/api/reports/route";
import { POST as createReport } from "@/app/api/reports/route";
import { GET as getUserById, PATCH as updateUser, DELETE as deleteUser } from "@/app/api/users/[id]/route";
import { GET as exportUserData } from "@/app/api/users/me/export/route";
import { GET as listAdminUsers } from "@/app/api/admin/users/route";
import { GET as listAdminReports } from "@/app/api/admin/reports/route";
import { GET as listAdminProducts } from "@/app/api/admin/products/route";
import { DELETE as deleteAdminProduct, PATCH as banAdminProduct } from "@/app/api/admin/products/[id]/route";
import { PATCH as banAdminUser } from "@/app/api/admin/users/[id]/ban/route";
import { POST as uploadProductImages } from "@/app/api/uploads/products/route";
import { GET as docsPage } from "@/app/api/docs/route";
import { GET as openApiJson } from "@/app/api/docs/openapi.json/route";
import { GET as privacyPolicy } from "@/app/api/legal/privacy-policy/route";
import { GET as termsOfUse } from "@/app/api/legal/terms/route";
import { DELETE as deleteProduct } from "@/app/api/products/[id]/route";

function makeJsonRequest(url: string, body: unknown, method = "POST") {
  return new NextRequest(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("route handlers", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.unstubAllEnvs();
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000");
    enforceRateLimitMock.mockReturnValue(null);
  });

  describe("POST /api/auth/register", () => {
    it("creates a user account and profile", async () => {
      const signUpMock = vi.fn().mockResolvedValue({
        data: { user: { id: "user-1" } },
        error: null,
      });

      createClientMock.mockResolvedValue({
        auth: { signUp: signUpMock },
      });
      createUserProfileMock.mockResolvedValue({
        id: "user-1",
        name: "Ana",
        email: "ana@alu.ufc.br",
        whatsapp: "5588999999999",
        course: "Computacao",
        campus: "PICI",
      });

      const response = await register(
        makeJsonRequest("http://localhost/api/auth/register", {
          name: "Ana",
          email: "ana@alu.ufc.br",
          password: "secret123",
          whatsapp: "5588999999999",
          course: "Computacao",
          campus: "PICI",
          consent: true,
        })
      );

      expect(response.status).toBe(201);
      await expect(response.json()).resolves.toEqual({
        data: {
          message: "Conta criada! Verifique seu email para confirmar o cadastro.",
          user: { id: "user-1", email: "ana@alu.ufc.br" },
        },
      });
      expect(signUpMock).toHaveBeenCalledWith({
        email: "ana@alu.ufc.br",
        password: "secret123",
        options: {
          emailRedirectTo: "http://localhost:3000/auth/callback",
          data: { name: "Ana" },
        },
      });
      expect(createUserProfileMock).toHaveBeenCalledWith({
        id: "user-1",
        name: "Ana",
        email: "ana@alu.ufc.br",
        whatsapp: "5588999999999",
        course: "Computacao",
        campus: "PICI",
      });
    });

    it("returns validation errors before hitting Supabase", async () => {
      const response = await register(
        makeJsonRequest("http://localhost/api/auth/register", {
          name: "A",
          email: "ana@gmail.com",
          password: "123",
          whatsapp: "abc",
          consent: false,
        })
      );

      expect(response.status).toBe(422);
      expect(createClientMock).not.toHaveBeenCalled();
      expect(createUserProfileMock).not.toHaveBeenCalled();
    });

    it("returns conflict when the email already exists", async () => {
      createClientMock.mockResolvedValue({
        auth: {
          signUp: vi.fn().mockResolvedValue({
            data: { user: null },
            error: { code: "user_already_exists", message: "duplicate" },
          }),
        },
      });

      const response = await register(
        makeJsonRequest("http://localhost/api/auth/register", {
          name: "Ana",
          email: "ana@alu.ufc.br",
          password: "secret123",
          whatsapp: "5588999999999",
          consent: true,
        })
      );

      expect(response.status).toBe(409);
    });

    it("returns bad request when sign up fails with another auth error", async () => {
      createClientMock.mockResolvedValue({
        auth: {
          signUp: vi.fn().mockResolvedValue({
            data: { user: null },
            error: { code: "invalid_credentials", message: "bad request" },
          }),
        },
      });

      const response = await register(
        makeJsonRequest("http://localhost/api/auth/register", {
          name: "Ana",
          email: "ana@alu.ufc.br",
          password: "secret123",
          whatsapp: "5588999999999",
          consent: true,
        })
      );

      expect(response.status).toBe(400);
    });

    it("returns server error when the auth user is missing", async () => {
      createClientMock.mockResolvedValue({
        auth: {
          signUp: vi.fn().mockResolvedValue({
            data: { user: null },
            error: null,
          }),
        },
      });

      const response = await register(
        makeJsonRequest("http://localhost/api/auth/register", {
          name: "Ana",
          email: "ana@alu.ufc.br",
          password: "secret123",
          whatsapp: "5588999999999",
          consent: true,
        })
      );

      expect(response.status).toBe(500);
    });

    it("returns server error when the client fails", async () => {
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await register(
        makeJsonRequest("http://localhost/api/auth/register", {
          name: "Ana",
          email: "ana@alu.ufc.br",
          password: "secret123",
          whatsapp: "5588999999999",
          consent: true,
        })
      );

      expect(response.status).toBe(500);
    });
  });

  describe("POST /api/auth/login", () => {
    it("returns the current profile and session expiration", async () => {
      const signInMock = vi.fn().mockResolvedValue({
        data: { session: { expires_at: 1234567890 } },
        error: null,
      });
      const profile = {
        id: "user-1",
        name: "Ana",
        email: "ana@alu.ufc.br",
        whatsapp: "5588999999999",
        is_admin: false,
      };

      createClientMock
        .mockResolvedValue({
          auth: { signInWithPassword: signInMock },
        });
      getCurrentUserMock.mockResolvedValue(profile);

      const response = await login(
        makeJsonRequest("http://localhost/api/auth/login", {
          email: "ana@alu.ufc.br",
          password: "secret123",
        })
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: {
          user: profile,
          session: { expires_at: 1234567890 },
        },
      });
      expect(signInMock).toHaveBeenCalledWith({
        email: "ana@alu.ufc.br",
        password: "secret123",
      });
    });

    it("returns unauthorized when credentials are invalid", async () => {
      createClientMock.mockResolvedValue({
        auth: {
          signInWithPassword: vi.fn().mockResolvedValue({
            data: { session: null },
            error: { message: "invalid" },
          }),
        },
      });

      const response = await login(
        makeJsonRequest("http://localhost/api/auth/login", {
          email: "ana@alu.ufc.br",
          password: "wrong",
        })
      );

      expect(response.status).toBe(401);
    });

    it("returns server error when the profile lookup fails", async () => {
      createClientMock.mockResolvedValue({
        auth: {
          signInWithPassword: vi.fn().mockResolvedValue({
            data: { session: { expires_at: 1234567890 } },
            error: null,
          }),
        },
      });
      getCurrentUserMock.mockRejectedValue(new Error("boom"));

      const response = await login(
        makeJsonRequest("http://localhost/api/auth/login", {
          email: "ana@alu.ufc.br",
          password: "secret123",
        })
      );

      expect(response.status).toBe(500);
    });
  });

  describe("POST /api/auth/logout", () => {
    it("signs the user out", async () => {
      const signOutMock = vi.fn().mockResolvedValue({ error: null });
      createClientMock.mockResolvedValue({
        auth: { signOut: signOutMock },
      });

      const response = await logout();

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: { message: "Sessão encerrada" },
      });
      expect(signOutMock).toHaveBeenCalledTimes(1);
    });

    it("returns server error when the client fails", async () => {
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await logout();

      expect(response.status).toBe(500);
    });
  });

  describe("GET /api/auth/me", () => {
    it("returns the current user profile", async () => {
      const profile = {
        id: "user-1",
        name: "Ana",
        email: "ana@alu.ufc.br",
        whatsapp: "5588999999999",
        is_admin: false,
      };
      getCurrentUserMock.mockResolvedValue(profile);

      const response = await me();

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ data: profile });
    });

    it("returns unauthorized when the user is missing", async () => {
      getCurrentUserMock.mockResolvedValue(null);

      const response = await me();

      expect(response.status).toBe(401);
    });
  });

  describe("POST /api/auth/reset-password", () => {
    it("requests a password reset email", async () => {
      const resetMock = vi.fn().mockResolvedValue({ error: null });
      createClientMock.mockResolvedValue({
        auth: { resetPasswordForEmail: resetMock },
      });

      const response = await resetPassword(
        makeJsonRequest("http://localhost/api/auth/reset-password", {
          email: "ana@alu.ufc.br",
        })
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: {
          message:
            "Se o email existir, você receberá as instruções de redefinição.",
        },
      });
      expect(resetMock).toHaveBeenCalledWith("ana@alu.ufc.br", {
        redirectTo: "http://localhost:3000/auth/reset-password/confirm",
      });
    });

    it("falls back to the request origin when the app url env is missing", async () => {
      vi.unstubAllEnvs();

      const resetMock = vi.fn().mockResolvedValue({ error: null });
      createClientMock.mockResolvedValue({
        auth: { resetPasswordForEmail: resetMock },
      });

      const response = await resetPassword(
        makeJsonRequest("http://example.com/api/auth/reset-password", {
          email: "ana@alu.ufc.br",
        })
      );

      expect(response.status).toBe(200);
      expect(resetMock).toHaveBeenCalledWith("ana@alu.ufc.br", {
        redirectTo: "http://example.com/auth/callback?next=/reset-password/confirm",
      });
    });

    it("returns server error when Supabase reports a failure", async () => {
      const resetMock = vi.fn().mockResolvedValue({
        error: { message: "invalid redirect url" },
      });
      createClientMock.mockResolvedValue({
        auth: { resetPasswordForEmail: resetMock },
      });

      const response = await resetPassword(
        makeJsonRequest("http://localhost/api/auth/reset-password", {
          email: "ana@alu.ufc.br",
        })
      );

      expect(response.status).toBe(500);
    });

    it("returns validation errors for invalid emails", async () => {
      const response = await resetPassword(
        makeJsonRequest("http://localhost/api/auth/reset-password", {
          email: "ana@gmail.com",
        })
      );

      expect(response.status).toBe(422);
      expect(createClientMock).not.toHaveBeenCalled();
    });

    it("returns server error when the client fails", async () => {
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await resetPassword(
        makeJsonRequest("http://localhost/api/auth/reset-password", {
          email: "ana@alu.ufc.br",
        })
      );

      expect(response.status).toBe(500);
    });
  });

  describe("GET /api/products", () => {
    it("builds the search query with filters, sort and pagination", async () => {
      const rangeMock = vi.fn().mockResolvedValue({
        data: [{ id: "product-1" }],
        error: null,
        count: 1,
      });
      const queryBuilder = {
        or: vi.fn(() => queryBuilder),
        eq: vi.fn(() => queryBuilder),
        gte: vi.fn(() => queryBuilder),
        lte: vi.fn(() => queryBuilder),
        order: vi.fn(() => queryBuilder),
        range: rangeMock,
      };

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn((selection: string, options: unknown) => {
            expect(selection).toContain("product_images");
            expect(options).toEqual({ count: "exact" });
            return queryBuilder;
          }),
        })),
      });

      const response = await listProducts(
        new NextRequest(
          "http://localhost/api/products?q=livro&category=matematica&campus=pici&min=10&max=50&sort=price_desc&page=2&limit=10"
        )
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: {
          products: [{ id: "product-1" }],
          pagination: {
            page: 2,
            limit: 10,
            total: 1,
            pages: 1,
          },
        },
      });
      expect(queryBuilder.or).toHaveBeenCalledWith(
        "title.ilike.%livro%,description.ilike.%livro%"
      );
      expect(queryBuilder.eq).toHaveBeenCalledWith("categories.slug", "matematica");
      expect(queryBuilder.eq).toHaveBeenCalledWith("campus", "PICI");
      expect(queryBuilder.gte).toHaveBeenCalledWith("price", 10);
      expect(queryBuilder.lte).toHaveBeenCalledWith("price", 50);
      expect(queryBuilder.order).toHaveBeenCalledWith("price", {
        ascending: false,
        nullsFirst: false,
      });
      expect(rangeMock).toHaveBeenCalledWith(10, 19);
    });

    it("returns server error when the query fails", async () => {
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              order: vi.fn().mockResolvedValue({
                data: null,
                error: { message: "db error" },
                count: 0,
              }),
            })),
          })),
        })),
      });

      const response = await listProducts(new NextRequest("http://localhost/api/products"));

      expect(response.status).toBe(500);
    });

    it("returns the first page of products", async () => {
      const rangeMock = vi.fn().mockResolvedValue({
        data: [{ id: "product-1" }],
        error: null,
        count: 1,
      });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              order: vi.fn(() => ({
                range: rangeMock,
              })),
            })),
          })),
        })),
      });

      const response = await listProducts(new NextRequest("http://localhost/api/products"));

      expect(response.status).toBe(200);
    });
  });

  describe("GET /api/products/[id]/contact", () => {
    it("returns a whatsapp contact url for authenticated users", async () => {
      getCurrentUserMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: {
                    whatsapp_contact: "5588999999999",
                    title: "Livro de cálculo",
                    status: "ACTIVE",
                  },
                  error: null,
                }),
              })),
            })),
          })),
        })),
      });

      const response = await contactProduct(
        new NextRequest("http://localhost/api/products/product-1/contact"),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: {
          contact_url:
            "https://wa.me/5588999999999?text=Ol%C3%A1!%20Tenho%20interesse%20no%20seu%20an%C3%BAncio%3A%20Livro%20de%20c%C3%A1lculo",
        },
      });
    });

    it("returns unauthorized when the user is missing", async () => {
      getCurrentUserMock.mockResolvedValue(null);

      const response = await contactProduct(
        new NextRequest("http://localhost/api/products/product-1/contact"),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(401);
    });

    it("returns not found for inactive products", async () => {
      getCurrentUserMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: null,
                  error: null,
                }),
              })),
            })),
          })),
        })),
      });

      const response = await contactProduct(
        new NextRequest("http://localhost/api/products/product-1/contact"),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("returns server error when the lookup throws", async () => {
      getCurrentUserMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await contactProduct(
        new NextRequest("http://localhost/api/products/product-1/contact"),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("GET /api/products/[id]", () => {
    it("returns the product details", async () => {
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              neq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: {
                    id: "product-1",
                    title: "Livro",
                  },
                  error: null,
                }),
              })),
            })),
          })),
        })),
      });

      const response = await (await import("@/app/api/products/[id]/route")).GET(
        new NextRequest("http://localhost/api/products/product-1"),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toMatchObject({
        data: {
          id: "product-1",
          title: "Livro",
        },
      });
    });

    it("returns not found when the product does not exist", async () => {
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              neq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: null,
                  error: { message: "missing" },
                }),
              })),
            })),
          })),
        })),
      });

      const response = await (await import("@/app/api/products/[id]/route")).GET(
        new NextRequest("http://localhost/api/products/product-1"),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("returns server error when the lookup fails", async () => {
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await (await import("@/app/api/products/[id]/route")).GET(
        new NextRequest("http://localhost/api/products/product-1"),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("PATCH /api/products/[id]/activate", () => {
    it("activates the product for the owner", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });
      const updateMock = vi.fn().mockResolvedValue({
        data: { id: "product-1", status: "ACTIVE" },
        error: null,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table !== "products") throw new Error(`Unexpected table: ${table}`);
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: { seller_id: "seller-1", status: "INACTIVE" },
                  error: null,
                }),
              })),
            })),
            update: vi.fn(() => ({
              eq: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: updateMock,
                })),
              })),
            })),
          };
        }),
      });

      const response = await activateProduct(
        new NextRequest("http://localhost/api/products/product-1/activate", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: { id: "product-1", status: "ACTIVE" },
      });
    });

    it("returns unauthorized when the user is missing", async () => {
      getCurrentUserMock.mockResolvedValue(null);

      const response = await activateProduct(
        new NextRequest("http://localhost/api/products/product-1/activate", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(401);
    });

    it("returns not found when the product does not exist", async () => {
      getCurrentUserMock.mockResolvedValue({ id: "seller-1", is_admin: false });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({ data: null, error: null }),
            })),
          })),
        })),
      });

      const response = await activateProduct(
        new NextRequest("http://localhost/api/products/product-1/activate", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("returns server error when the update fails", async () => {
      getCurrentUserMock.mockResolvedValue({ id: "seller-1", is_admin: false });
      createClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table !== "products") throw new Error(`Unexpected table: ${table}`);
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: { seller_id: "seller-1", status: "INACTIVE" },
                  error: null,
                }),
              })),
            })),
            update: vi.fn(() => ({
              eq: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: null,
                    error: { message: "db error" },
                  }),
                })),
              })),
            })),
          };
        }),
      });

      const response = await activateProduct(
        new NextRequest("http://localhost/api/products/product-1/activate", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("PATCH /api/products/[id]/pause", () => {
    it("pauses the product for the owner", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });
      const updateMock = vi.fn().mockResolvedValue({
        data: { id: "product-1", status: "INACTIVE" },
        error: null,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table !== "products") throw new Error(`Unexpected table: ${table}`);
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: { seller_id: "seller-1" },
                  error: null,
                }),
              })),
            })),
            update: vi.fn(() => ({
              eq: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: updateMock,
                })),
              })),
            })),
          };
        }),
      });

      const response = await pauseProduct(
        new NextRequest("http://localhost/api/products/product-1/pause", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: { id: "product-1", status: "INACTIVE" },
      });
    });

    it("returns unauthorized when the user is missing", async () => {
      getCurrentUserMock.mockResolvedValue(null);

      const response = await pauseProduct(
        new NextRequest("http://localhost/api/products/product-1/pause", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(401);
    });

    it("returns not found when the product does not exist", async () => {
      getCurrentUserMock.mockResolvedValue({ id: "seller-1", is_admin: false });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({ data: null, error: null }),
            })),
          })),
        })),
      });

      const response = await pauseProduct(
        new NextRequest("http://localhost/api/products/product-1/pause", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("returns server error when the update fails", async () => {
      getCurrentUserMock.mockResolvedValue({ id: "seller-1", is_admin: false });
      createClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table !== "products") throw new Error(`Unexpected table: ${table}`);
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: { seller_id: "seller-1" },
                  error: null,
                }),
              })),
            })),
            update: vi.fn(() => ({
              eq: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: null,
                    error: { message: "db error" },
                  }),
                })),
              })),
            })),
          };
        }),
      });

      const response = await pauseProduct(
        new NextRequest("http://localhost/api/products/product-1/pause", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("GET /api/favorites", () => {
    it("returns the current user's favorites", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });

      const favorites = [{ id: "fav-1", created_at: "2026-06-16T00:00:00Z" }];
      const queryBuilder = {
        eq: vi.fn(() => queryBuilder),
        order: vi.fn().mockResolvedValue({ data: favorites, error: null }),
      };

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => queryBuilder),
        })),
      });

      const response = await listFavorites();

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ data: favorites });
    });

    it("returns forbidden when the user is missing", async () => {
      requireAuthMock.mockRejectedValue(new Error("UNAUTHORIZED"));

      const response = await listFavorites();

      expect(response.status).toBe(403);
    });

    it("returns server error when the query fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              order: vi.fn().mockResolvedValue({
                data: null,
                error: { message: "db error" },
              }),
            })),
          })),
        })),
      });

      const response = await listFavorites();

      expect(response.status).toBe(500);
    });

    it("returns server error when the client fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await listFavorites();

      expect(response.status).toBe(500);
    });
  });

  describe("GET /api/categories", () => {
    it("returns categories", async () => {
      const categories = [{ id: "cat-1", name: "Livros", slug: "livros" }];
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            order: vi.fn().mockResolvedValue({ data: categories, error: null }),
          })),
        })),
      });

      const response = await listCategories();

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ data: categories });
    });

    it("returns server error when the query fails", async () => {
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            order: vi.fn().mockResolvedValue({
              data: null,
              error: { message: "db error" },
            }),
          })),
        })),
      });

      const response = await listCategories();

      expect(response.status).toBe(500);
    });

    it("returns server error when the client fails", async () => {
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await listCategories();

      expect(response.status).toBe(500);
    });
  });

  describe("POST /api/favorites/[productId]", () => {
    it("creates a favorite when it does not exist", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      const singleMock = vi.fn()
        .mockResolvedValueOnce({ data: null, error: null })
        .mockResolvedValueOnce({
          data: { id: "fav-1", user_id: "user-1", product_id: "product-1" },
          error: null,
        });

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: singleMock,
              })),
            })),
          })),
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: singleMock,
            })),
          })),
        })),
      });

      const response = await addFavorite(
        new NextRequest("http://localhost/api/favorites/product-1", {
          method: "POST",
        }),
        { params: Promise.resolve({ productId: "product-1" }) }
      );

      expect(response.status).toBe(201);
    });

    it("returns conflict when already favorited", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({ data: { id: "fav-1" }, error: null }),
              })),
            })),
          })),
        })),
      });

      const response = await addFavorite(
        new NextRequest("http://localhost/api/favorites/product-1", {
          method: "POST",
        }),
        { params: Promise.resolve({ productId: "product-1" }) }
      );

      expect(response.status).toBe(409);
    });

    it("returns forbidden when the user is missing", async () => {
      requireAuthMock.mockRejectedValue(new Error("UNAUTHORIZED"));

      const response = await addFavorite(
        new NextRequest("http://localhost/api/favorites/product-1", {
          method: "POST",
        }),
        { params: Promise.resolve({ productId: "product-1" }) }
      );

      expect(response.status).toBe(403);
    });

    it("returns server error when inserting fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({ data: null, error: null }),
              })),
            })),
          })),
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: { message: "db error" },
              }),
            })),
          })),
        })),
      });

      const response = await addFavorite(
        new NextRequest("http://localhost/api/favorites/product-1", {
          method: "POST",
        }),
        { params: Promise.resolve({ productId: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });

    it("returns server error when the client fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await addFavorite(
        new NextRequest("http://localhost/api/favorites/product-1", {
          method: "POST",
        }),
        { params: Promise.resolve({ productId: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("DELETE /api/favorites/[productId]", () => {
    it("removes a favorite", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      const deleteMock = vi.fn().mockResolvedValue({ error: null });

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          delete: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: deleteMock,
            })),
          })),
        })),
      });

      const response = await deleteFavorite(
        new NextRequest("http://localhost/api/favorites/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ productId: "product-1" }) }
      );

      expect(response.status).toBe(204);
    });

    it("returns not found when the favorite is missing", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          delete: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn().mockResolvedValue({ error: { message: "missing" } }),
            })),
          })),
        })),
      });

      const response = await deleteFavorite(
        new NextRequest("http://localhost/api/favorites/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ productId: "product-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("returns forbidden when the user is missing", async () => {
      requireAuthMock.mockRejectedValue(new Error("UNAUTHORIZED"));

      const response = await deleteFavorite(
        new NextRequest("http://localhost/api/favorites/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ productId: "product-1" }) }
      );

      expect(response.status).toBe(403);
    });

    it("returns server error when the delete fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await deleteFavorite(
        new NextRequest("http://localhost/api/favorites/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ productId: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });

    it("returns server error when the client fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await deleteFavorite(
        new NextRequest("http://localhost/api/favorites/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ productId: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("PATCH /api/products/[id]/sold", () => {
    it("marks a product as sold when the seller owns it", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });

      const updateMock = vi.fn().mockResolvedValue({
        data: { id: "product-1", status: "SOLD" },
        error: null,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table !== "products") throw new Error(`Unexpected table: ${table}`);
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: { seller_id: "seller-1" },
                  error: null,
                }),
              })),
            })),
            update: vi.fn(() => ({
              eq: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: updateMock,
                })),
              })),
            })),
          };
        }),
      });

      const response = await markProductSold(
        new NextRequest("http://localhost/api/products/product-1/sold", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: { id: "product-1", status: "SOLD" },
      });
    });

    it("returns unauthorized when the user is missing", async () => {
      getCurrentUserMock.mockResolvedValue(null);

      const response = await markProductSold(
        new NextRequest("http://localhost/api/products/product-1/sold", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(401);
    });

    it("returns not found when the product does not exist", async () => {
      getCurrentUserMock.mockResolvedValue({ id: "seller-1", is_admin: false });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({ data: null, error: null }),
            })),
          })),
        })),
      });

      const response = await markProductSold(
        new NextRequest("http://localhost/api/products/product-1/sold", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("returns server error when the update fails", async () => {
      getCurrentUserMock.mockResolvedValue({ id: "seller-1", is_admin: false });
      createClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table !== "products") throw new Error(`Unexpected table: ${table}`);
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: { seller_id: "seller-1" },
                  error: null,
                }),
              })),
            })),
            update: vi.fn(() => ({
              eq: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: null,
                    error: { message: "db error" },
                  }),
                })),
              })),
            })),
          };
        }),
      });

      const response = await markProductSold(
        new NextRequest("http://localhost/api/products/product-1/sold", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("GET /api/reports", () => {
    it("returns the current user's reports", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      const reports = [{ id: "report-1" }];
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              order: vi.fn().mockResolvedValue({ data: reports, error: null }),
            })),
          })),
        })),
      });

      const response = await listReports();

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ data: reports });
    });

    it("returns forbidden when the user is missing", async () => {
      requireAuthMock.mockRejectedValue(new Error("UNAUTHORIZED"));

      const response = await listReports();

      expect(response.status).toBe(403);
    });

    it("returns server error when the query fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              order: vi.fn().mockResolvedValue({
                data: null,
                error: { message: "db error" },
              }),
            })),
          })),
        })),
      });

      const response = await listReports();

      expect(response.status).toBe(500);
    });

    it("returns server error when the client fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await listReports();

      expect(response.status).toBe(500);
    });
  });

  describe("POST /api/reports", () => {
    it("creates a report", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      const insertMock = vi.fn().mockResolvedValue({
        data: { id: "report-1", product_id: "product-1", reporter_id: "user-1" },
        error: null,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table !== "reports") throw new Error(`Unexpected table: ${table}`);
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                eq: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({ data: null, error: null }),
                })),
              })),
            })),
            insert: vi.fn(() => ({
              select: vi.fn(() => ({
                single: insertMock,
              })),
            })),
          };
        }),
      });

      const response = await createReport(
        makeJsonRequest("http://localhost/api/reports", {
          product_id: "550e8400-e29b-41d4-a716-446655440000",
          reason: "SPAM",
        })
      );

      expect(response.status).toBe(201);
      await expect(response.json()).resolves.toEqual({
        data: { id: "report-1", product_id: "product-1", reporter_id: "user-1" },
      });
    });

    it("returns conflict for duplicate reports", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({ data: { id: "report-1" }, error: null }),
              })),
            })),
          })),
        })),
      });

      const response = await createReport(
        makeJsonRequest("http://localhost/api/reports", {
          product_id: "550e8400-e29b-41d4-a716-446655440000",
          reason: "SPAM",
        })
      );

      expect(response.status).toBe(409);
    });

    it("returns server error when inserting fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({ data: null, error: null }),
              })),
            })),
          })),
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: { message: "db error" },
              }),
            })),
          })),
        })),
      });

      const response = await createReport(
        makeJsonRequest("http://localhost/api/reports", {
          product_id: "550e8400-e29b-41d4-a716-446655440000",
          reason: "SPAM",
        })
      );

      expect(response.status).toBe(500);
    });

    it("returns validation errors for invalid payloads", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });

      const response = await createReport(
        makeJsonRequest("http://localhost/api/reports", {
          product_id: "not-a-uuid",
          reason: "",
        })
      );

      expect(response.status).toBe(422);
    });
  });

  describe("GET /api/users/[id]", () => {
    it("returns a public user profile", async () => {
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: {
                  id: "user-1",
                  name: "Ana",
                  campus: "PICI",
                },
                error: null,
              }),
            })),
          })),
        })),
      });

      const response = await getUserById(
        new NextRequest("http://localhost/api/users/user-1"),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: {
          id: "user-1",
          name: "Ana",
          campus: "PICI",
        },
      });
    });

    it("returns not found for a missing user", async () => {
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: { message: "missing" },
              }),
            })),
          })),
        })),
      });

      const response = await getUserById(
        new NextRequest("http://localhost/api/users/user-1"),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("returns server error when the lookup fails", async () => {
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await getUserById(
        new NextRequest("http://localhost/api/users/user-1"),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("PATCH /api/users/[id]", () => {
    it("updates the current user profile", async () => {
      requireAuthMock.mockResolvedValue({
        id: "user-1",
      });
      const updateMock = vi.fn().mockResolvedValue({
        data: { id: "user-1", name: "Ana Maria" },
        error: null,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          update: vi.fn(() => ({
            eq: vi.fn(() => ({
              select: vi.fn(() => ({
                single: updateMock,
              })),
            })),
          })),
        })),
      });

      const response = await updateUser(
        makeJsonRequest("http://localhost/api/users/user-1", {
          name: "Ana Maria",
          campus: "PICI",
        }),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: { id: "user-1", name: "Ana Maria" },
      });
    });

    it("returns forbidden when the user is missing", async () => {
      requireAuthMock.mockRejectedValue(new Error("UNAUTHORIZED"));

      const response = await updateUser(
        makeJsonRequest("http://localhost/api/users/user-1", {
          name: "Ana Maria",
        }),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(403);
    });

    it("returns validation errors for invalid payloads", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });

      const response = await updateUser(
        makeJsonRequest("http://localhost/api/users/user-1", {
          name: "A",
        }),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(422);
    });

    it("returns server error when the update fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          update: vi.fn(() => ({
            eq: vi.fn(() => ({
              select: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: null,
                  error: { message: "db error" },
                }),
              })),
            })),
          })),
        })),
      });

      const response = await updateUser(
        makeJsonRequest("http://localhost/api/users/user-1", {
          name: "Ana Maria",
        }),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(500);
    });

    it("returns server error when the handler throws", async () => {
      requireAuthMock.mockResolvedValue({ id: "user-1" });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await updateUser(
        makeJsonRequest("http://localhost/api/users/user-1", {
          name: "Ana Maria",
        }),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("GET /api/users/me/export", () => {
    it("exports the current user's data", async () => {
      requireAuthMock.mockResolvedValue({
        id: "user-1",
      });

      const usersSelect = vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn().mockResolvedValue({
            data: { id: "user-1", name: "Ana" },
            error: null,
          }),
        })),
      }));
      const productsSelect = vi.fn(() => ({
        eq: vi.fn().mockResolvedValue({
          data: [{ id: "product-1" }],
          error: null,
        }),
      }));
      const favoritesSelect = vi.fn(() => ({
        eq: vi.fn().mockResolvedValue({
          data: [{ id: "fav-1" }],
          error: null,
        }),
      }));
      const reportsSelect = vi.fn(() => ({
        eq: vi.fn().mockResolvedValue({
          data: [{ id: "report-1" }],
          error: null,
        }),
      }));

      createClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table === "users") return { select: usersSelect };
          if (table === "products") return { select: productsSelect };
          if (table === "favorites") return { select: favoritesSelect };
          if (table === "reports") return { select: reportsSelect };
          throw new Error(`Unexpected table: ${table}`);
        }),
      });

      const response = await exportUserData();

      expect(response.status).toBe(200);
      const payload = await response.json();
      expect(payload.data.profile).toEqual({ id: "user-1", name: "Ana" });
      expect(payload.data.products).toEqual([{ id: "product-1" }]);
      expect(payload.data.favorites).toEqual([{ id: "fav-1" }]);
      expect(payload.data.reports).toEqual([{ id: "report-1" }]);
      expect(typeof payload.data.exported_at).toBe("string");
    });

    it("returns forbidden when the user is missing", async () => {
      requireAuthMock.mockRejectedValue(new Error("UNAUTHORIZED"));

      const response = await exportUserData();

      expect(response.status).toBe(403);
    });

    it("returns server error when the export fails", async () => {
      requireAuthMock.mockResolvedValue({
        id: "user-1",
      });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await exportUserData();

      expect(response.status).toBe(500);
    });
  });

  describe("DELETE /api/users/[id]", () => {
    it("deletes the current user account and storage assets", async () => {
      requireAuthMock.mockResolvedValue({
        id: "user-1",
        avatar_url:
          "https://example.supabase.co/storage/v1/object/public/avatars/user-1/avatar.png",
      });

      const removeAvatarMock = vi.fn().mockResolvedValue({ data: null, error: null });
      const removeProductMock = vi.fn().mockResolvedValue({ data: null, error: null });
      const deleteUserMock = vi.fn().mockResolvedValue({ data: null, error: null });
      const deleteAuthMock = vi.fn().mockResolvedValue({ error: null });

      createAdminClientMock.mockResolvedValue({
        storage: {
          from: vi.fn((bucket: string) => {
            if (bucket === "avatars") return { remove: removeAvatarMock };
            if (bucket === "products") return { remove: removeProductMock };
            throw new Error(`Unexpected bucket: ${bucket}`);
          }),
        },
        from: vi.fn((table: string) => {
          if (table === "products") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  data: [{ id: "product-1" }],
                })),
              })),
            };
          }
          if (table === "product_images") {
            return {
              select: vi.fn(() => ({
                in: vi.fn().mockResolvedValue({
                  data: [
                    {
                      url: "https://example.supabase.co/storage/v1/object/public/products/user-1/product-1/image.png",
                      product_id: "product-1",
                    },
                  ],
                }),
              })),
            };
          }
          if (table === "users") {
            return {
              delete: vi.fn(() => ({
                eq: deleteUserMock,
              })),
            };
          }
          throw new Error(`Unexpected table: ${table}`);
        }),
        auth: {
          admin: {
            deleteUser: deleteAuthMock,
          },
        },
      });

      const response = await deleteUser();

      expect(response.status).toBe(204);
      expect(removeAvatarMock).toHaveBeenCalledWith(["user-1/avatar.png"]);
      expect(removeProductMock).toHaveBeenCalledWith(["user-1/product-1/image.png"]);
      expect(deleteAuthMock).toHaveBeenCalledWith("user-1");
    });

    it("returns forbidden when the user is missing", async () => {
      requireAuthMock.mockRejectedValue(new Error("UNAUTHORIZED"));

      const response = await deleteUser();

      expect(response.status).toBe(403);
    });

    it("returns server error when the deletion fails", async () => {
      requireAuthMock.mockResolvedValue({
        id: "user-1",
        avatar_url:
          "https://example.supabase.co/storage/v1/object/public/avatars/user-1/avatar.png",
      });

      createAdminClientMock.mockResolvedValue({
        storage: {
          from: vi.fn(() => ({
            remove: vi.fn().mockResolvedValue({ data: null, error: null }),
          })),
        },
        from: vi.fn((table: string) => {
          if (table === "products") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  data: [{ id: "product-1" }],
                })),
              })),
            };
          }
          if (table === "product_images") {
            return {
              select: vi.fn(() => ({
                in: vi.fn().mockResolvedValue({
                  data: [
                    {
                      url: "https://example.supabase.co/storage/v1/object/public/products/user-1/product-1/image.png",
                      product_id: "product-1",
                    },
                  ],
                }),
              })),
            };
          }
          if (table === "users") {
            return {
              delete: vi.fn(() => ({
                eq: vi.fn().mockRejectedValue(new Error("db error")),
              })),
            };
          }
          throw new Error(`Unexpected table: ${table}`);
        }),
        auth: {
          admin: {
            deleteUser: vi.fn(),
          },
        },
      });

      const response = await deleteUser();

      expect(response.status).toBe(500);
    });

    it("deletes a user with no avatar or uploaded images", async () => {
      requireAuthMock.mockResolvedValue({
        id: "user-1",
      });

      const deleteUserMock = vi.fn().mockResolvedValue({ data: null, error: null });

      createAdminClientMock.mockResolvedValue({
        storage: {
          from: vi.fn(() => ({
            remove: vi.fn().mockResolvedValue({ data: null, error: null }),
          })),
        },
        from: vi.fn((table: string) => {
          if (table === "products") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  data: [],
                })),
              })),
            };
          }
          if (table === "product_images") {
            return {
              select: vi.fn(() => ({
                in: vi.fn().mockResolvedValue({
                  data: [],
                }),
              })),
            };
          }
          if (table === "users") {
            return {
              delete: vi.fn(() => ({
                eq: deleteUserMock,
              })),
            };
          }
          throw new Error(`Unexpected table: ${table}`);
        }),
        auth: {
          admin: {
            deleteUser: vi.fn().mockResolvedValue({ error: null }),
          },
        },
      });

      const response = await deleteUser();

      expect(response.status).toBe(204);
      expect(deleteUserMock).toHaveBeenCalledWith("id", "user-1");
    });
  });

  describe("DELETE /api/uploads/products/[id]", () => {
    it("deletes an uploaded product image", async () => {
      requireAuthMock.mockResolvedValue({ id: "seller-1" });
      const removeMock = vi.fn().mockResolvedValue({ data: null, error: null });
      const deleteMock = vi.fn().mockResolvedValue({ data: null, error: null });

      createClientMock.mockResolvedValue({
        storage: {
          from: vi.fn(() => ({
            remove: removeMock,
          })),
        },
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: {
                  url: "https://example.supabase.co/storage/v1/object/public/products/seller-1/product-1/image.png",
                  products: { seller_id: "seller-1" },
                },
                error: null,
              }),
            })),
          })),
          delete: vi.fn(() => ({
            eq: deleteMock,
          })),
        })),
      });

      const response = await deleteProductImage(
        new NextRequest("http://localhost/api/uploads/products/image-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "image-1" }) }
      );

      expect(response.status).toBe(204);
      expect(removeMock).toHaveBeenCalledWith(["seller-1/product-1/image.png"]);
    });

    it("returns bad request when the image is missing", async () => {
      requireAuthMock.mockResolvedValue({ id: "seller-1" });
      createClientMock.mockResolvedValue({
        storage: {
          from: vi.fn(() => ({
            remove: vi.fn(),
          })),
        },
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: null,
              }),
            })),
          })),
        })),
      });

      const response = await deleteProductImage(
        new NextRequest("http://localhost/api/uploads/products/image-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "image-1" }) }
      );

      expect(response.status).toBe(400);
    });

    it("returns forbidden when the image belongs to another user", async () => {
      requireAuthMock.mockResolvedValue({ id: "seller-1" });
      createClientMock.mockResolvedValue({
        storage: {
          from: vi.fn(() => ({
            remove: vi.fn(),
          })),
        },
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: {
                  url: "https://example.supabase.co/storage/v1/object/public/products/seller-2/product-1/image.png",
                  products: { seller_id: "seller-2" },
                },
                error: null,
              }),
            })),
          })),
        })),
      });

      const response = await deleteProductImage(
        new NextRequest("http://localhost/api/uploads/products/image-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "image-1" }) }
      );

      expect(response.status).toBe(403);
    });

    it("returns server error when the lookup throws", async () => {
      requireAuthMock.mockResolvedValue({ id: "seller-1" });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await deleteProductImage(
        new NextRequest("http://localhost/api/uploads/products/image-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "image-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("GET /api/admin/users", () => {
    it("returns paginated users for admins", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      const rangeMock = vi.fn().mockResolvedValue({
        data: [{ id: "user-1" }],
        error: null,
        count: 1,
      });

      createAdminClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            order: vi.fn(() => ({
              range: rangeMock,
            })),
          })),
        })),
      });

      const response = await listAdminUsers(
        new NextRequest("http://localhost/api/admin/users?page=2")
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: {
          users: [{ id: "user-1" }],
          pagination: { page: 2, limit: 50, total: 1 },
        },
      });
    });

    it("returns unauthorized when the admin check fails", async () => {
      requireAdminMock.mockRejectedValue(new Error("UNAUTHORIZED"));

      const response = await listAdminUsers(
        new NextRequest("http://localhost/api/admin/users?page=2")
      );

      expect(response.status).toBe(401);
    });

    it("returns server error when the query fails", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      createAdminClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            order: vi.fn(() => ({
              range: vi.fn().mockResolvedValue({
                data: null,
                error: { message: "db error" },
                count: 0,
              }),
            })),
          })),
        })),
      });

      const response = await listAdminUsers(
        new NextRequest("http://localhost/api/admin/users?page=2")
      );

      expect(response.status).toBe(500);
    });

    it("returns forbidden when the admin check fails with FORBIDDEN", async () => {
      requireAdminMock.mockRejectedValue(new Error("FORBIDDEN"));

      const response = await listAdminUsers(
        new NextRequest("http://localhost/api/admin/users?page=2")
      );

      expect(response.status).toBe(403);
    });
  });

  describe("GET /api/admin/reports", () => {
    it("returns paginated reports for admins", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      const rangeMock = vi.fn().mockResolvedValue({
        data: [{ id: "report-1" }],
        error: null,
        count: 1,
      });

      createAdminClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            order: vi.fn(() => ({
              range: rangeMock,
            })),
          })),
        })),
      });

      const response = await listAdminReports(
        new NextRequest("http://localhost/api/admin/reports?page=1")
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: {
          reports: [{ id: "report-1" }],
          pagination: { page: 1, limit: 50, total: 1 },
        },
      });
    });

    it("returns unauthorized when the admin check fails", async () => {
      requireAdminMock.mockRejectedValue(new Error("UNAUTHORIZED"));

      const response = await listAdminReports(
        new NextRequest("http://localhost/api/admin/reports?page=1")
      );

      expect(response.status).toBe(401);
    });

    it("returns server error when the query fails", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      createAdminClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            order: vi.fn(() => ({
              range: vi.fn().mockResolvedValue({
                data: null,
                error: { message: "db error" },
                count: 0,
              }),
            })),
          })),
        })),
      });

      const response = await listAdminReports(
        new NextRequest("http://localhost/api/admin/reports?page=1")
      );

      expect(response.status).toBe(500);
    });

    it("returns forbidden when the admin check fails with FORBIDDEN", async () => {
      requireAdminMock.mockRejectedValue(new Error("FORBIDDEN"));

      const response = await listAdminReports(
        new NextRequest("http://localhost/api/admin/reports?page=1")
      );

      expect(response.status).toBe(403);
    });
  });

  describe("GET /api/admin/products", () => {
    it("returns paginated products for admins", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      const queryResult = {
        data: [{ id: "product-1" }],
        error: null,
        count: 1,
      };
      const queryBuilder = {
        eq: vi.fn(() => queryBuilder),
        order: vi.fn(() => queryBuilder),
        range: vi.fn(() => queryBuilder),
        then: (resolve: (value: typeof queryResult) => void) => resolve(queryResult),
      };

      createAdminClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => queryBuilder),
        })),
      });

      const response = await listAdminProducts(
        new NextRequest("http://localhost/api/admin/products?status=active&page=2")
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: {
          products: [{ id: "product-1" }],
          pagination: { page: 2, limit: 50, total: 1 },
        },
      });
    });

    it("returns server error when the query fails", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      createAdminClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            order: vi.fn(() => ({
              range: vi.fn().mockResolvedValue({
                data: null,
                error: { message: "db error" },
                count: 0,
              }),
            })),
          })),
        })),
      });

      const response = await listAdminProducts(
        new NextRequest("http://localhost/api/admin/products?status=active&page=2")
      );

      expect(response.status).toBe(500);
    });

    it("returns forbidden when the admin check fails with FORBIDDEN", async () => {
      requireAdminMock.mockRejectedValue(new Error("FORBIDDEN"));

      const response = await listAdminProducts(
        new NextRequest("http://localhost/api/admin/products?status=active&page=2")
      );

      expect(response.status).toBe(403);
    });
  });

  describe("PATCH /api/admin/products/[id]", () => {
    it("bans a product", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      const updateMock = vi.fn().mockResolvedValue({
        data: { id: "product-1", status: "BANNED" },
        error: null,
      });

      createAdminClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table !== "products") throw new Error(`Unexpected table: ${table}`);
          return {
            update: vi.fn(() => ({
              eq: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: updateMock,
                })),
              })),
            })),
          };
        }),
      });

      const response = await banAdminProduct(
        new NextRequest("http://localhost/api/admin/products/product-1", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(204);
    });

    it("returns not found when the update fails", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });

      createAdminClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          update: vi.fn(() => ({
            eq: vi.fn(() => ({
              select: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: null,
                  error: { message: "missing" },
                }),
              })),
            })),
          })),
        })),
      });

      const response = await banAdminProduct(
        new NextRequest("http://localhost/api/admin/products/product-1", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("returns forbidden when the admin check fails with FORBIDDEN", async () => {
      requireAdminMock.mockRejectedValue(new Error("FORBIDDEN"));

      const response = await banAdminProduct(
        new NextRequest("http://localhost/api/admin/products/product-1", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(403);
    });
  });

  describe("DELETE /api/admin/products/[id]", () => {
    it("deletes a product", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      const deleteMock = vi.fn().mockResolvedValue({ data: null, error: null });

      createAdminClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table !== "products") throw new Error(`Unexpected table: ${table}`);
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: { id: "product-1" },
                  error: null,
                }),
              })),
            })),
            delete: vi.fn(() => ({
              eq: deleteMock,
            })),
          };
        }),
      });

      const response = await deleteAdminProduct(
        new NextRequest("http://localhost/api/admin/products/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(204);
      expect(deleteMock).toHaveBeenCalledWith("id", "product-1");
    });

    it("returns not found when the product is missing", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      createAdminClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: null,
              }),
            })),
          })),
        })),
      });

      const response = await deleteAdminProduct(
        new NextRequest("http://localhost/api/admin/products/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("returns forbidden when the admin check fails with FORBIDDEN", async () => {
      requireAdminMock.mockRejectedValue(new Error("FORBIDDEN"));

      const response = await deleteAdminProduct(
        new NextRequest("http://localhost/api/admin/products/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(403);
    });
  });

  describe("PATCH /api/admin/users/[id]/ban", () => {
    it("bans the user and their products", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      const updateUserMock = vi.fn().mockResolvedValue({ error: null });

      createAdminClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table === "users") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: { id: "user-1" },
                    error: null,
                  }),
                })),
              })),
            };
          }
          if (table === "products") {
            return {
              update: vi.fn(() => ({
                eq: vi.fn(() => ({
                  in: vi.fn().mockResolvedValue({ data: null, error: null }),
                })),
              })),
            };
          }
          throw new Error(`Unexpected table: ${table}`);
        }),
        auth: {
          admin: {
            updateUserById: updateUserMock,
          },
        },
      });

      const response = await banAdminUser(
        new NextRequest("http://localhost/api/admin/users/user-1/ban", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: { message: "Usuário banido com sucesso" },
      });
      expect(updateUserMock).toHaveBeenCalledWith("user-1", {
        ban_duration: "876600h",
      });
    });

    it("returns not found when the user does not exist", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      createAdminClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table === "users") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: null,
                    error: null,
                  }),
                })),
              })),
            };
          }
          if (table === "products") {
            return {
              update: vi.fn(() => ({
                eq: vi.fn(() => ({
                  in: vi.fn().mockResolvedValue({ data: null, error: null }),
                })),
              })),
            };
          }
          throw new Error(`Unexpected table: ${table}`);
        }),
        auth: {
          admin: {
            updateUserById: vi.fn(),
          },
        },
      });

      const response = await banAdminUser(
        new NextRequest("http://localhost/api/admin/users/user-1/ban", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("returns server error when the auth update fails", async () => {
      requireAdminMock.mockResolvedValue({ id: "admin-1", is_admin: true });
      createAdminClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table === "users") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: { id: "user-1" },
                    error: null,
                  }),
                })),
              })),
            };
          }
          if (table === "products") {
            return {
              update: vi.fn(() => ({
                eq: vi.fn(() => ({
                  in: vi.fn().mockResolvedValue({ data: null, error: null }),
                })),
              })),
            };
          }
          throw new Error(`Unexpected table: ${table}`);
        }),
        auth: {
          admin: {
            updateUserById: vi.fn().mockResolvedValue({
              error: { message: "db error" },
            }),
          },
        },
      });

      const response = await banAdminUser(
        new NextRequest("http://localhost/api/admin/users/user-1/ban", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(500);
    });

    it("returns forbidden when the admin check fails with FORBIDDEN", async () => {
      requireAdminMock.mockRejectedValue(new Error("FORBIDDEN"));

      const response = await banAdminUser(
        new NextRequest("http://localhost/api/admin/users/user-1/ban", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "user-1" }) }
      );

      expect(response.status).toBe(403);
    });
  });

  describe("POST /api/uploads/products", () => {
    it("uploads product images for the owner", async () => {
      requireAuthMock.mockResolvedValue({ id: "seller-1" });

      const uploadMock = vi.fn().mockResolvedValue({ error: null });
      const insertMock = vi.fn().mockResolvedValue({
        data: {
          id: "img-1",
          product_id: "product-1",
          url: "https://example.supabase.co/storage/v1/object/public/products/seller-1/product-1/image.png",
          order: 0,
          created_at: "2026-06-16T00:00:00Z",
        },
        error: null,
      });

      createClientMock.mockResolvedValue({
        storage: {
          from: vi.fn(() => ({
            upload: uploadMock,
            getPublicUrl: vi.fn(() => ({
              data: {
                publicUrl:
                  "https://example.supabase.co/storage/v1/object/public/products/seller-1/product-1/image.png",
              },
            })),
          })),
        },
        from: vi.fn((table: string) => {
          if (table === "products") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: { seller_id: "seller-1" },
                    error: null,
                  }),
                })),
              })),
            };
          }
          if (table === "product_images") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  single: vi.fn(),
                })),
              })),
              insert: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: insertMock,
                })),
              })),
            };
          }
          throw new Error(`Unexpected table: ${table}`);
        }),
      });

      const file = {
        name: "image.png",
        type: "image/png",
        size: 1000,
        arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
      } as File;
      const request = new NextRequest("http://localhost/api/uploads/products", {
        method: "POST",
      });
      (request as NextRequest & { formData: () => Promise<{ get: (key: string) => string | null; getAll: (key: string) => File[] }> }).formData =
        async () => ({
          get: (key: string) => (key === "product_id" ? "product-1" : null),
          getAll: (key: string) => (key === "files" ? [file] : []),
        });

      const response = await uploadProductImages(
        request
      );

      expect(response.status).toBe(201);
      await expect(response.json()).resolves.toMatchObject({
        data: [
          {
            id: "img-1",
            product_id: "product-1",
          },
        ],
      });
      expect(uploadMock).toHaveBeenCalledTimes(1);
    });

    it("returns server error when storage upload fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "seller-1" });

      createClientMock.mockResolvedValue({
        storage: {
          from: vi.fn(() => ({
            upload: vi.fn().mockResolvedValue({
              error: { message: "upload failed" },
            }),
            getPublicUrl: vi.fn(),
          })),
        },
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: { seller_id: "seller-1" },
                error: null,
              }),
            })),
          })),
        })),
      });

      const file = {
        name: "image.png",
        type: "image/png",
        size: 1000,
        arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
      } as File;
      const request = new NextRequest("http://localhost/api/uploads/products", {
        method: "POST",
      });
      (request as NextRequest & { formData: () => Promise<{ get: (key: string) => string | null; getAll: (key: string) => File[] }> }).formData =
        async () => ({
          get: (key: string) => (key === "product_id" ? "product-1" : null),
          getAll: (key: string) => (key === "files" ? [file] : []),
        });

      const response = await uploadProductImages(request);

      expect(response.status).toBe(500);
    });

    it("returns server error when saving the image row fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "seller-1" });

      createClientMock.mockResolvedValue({
        storage: {
          from: vi.fn(() => ({
            upload: vi.fn().mockResolvedValue({ error: null }),
            getPublicUrl: vi.fn(() => ({
              data: {
                publicUrl:
                  "https://example.supabase.co/storage/v1/object/public/products/seller-1/product-1/image.png",
              },
            })),
          })),
        },
        from: vi.fn((table: string) => {
          if (table === "products") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: { seller_id: "seller-1" },
                    error: null,
                  }),
                })),
              })),
            };
          }
          if (table === "product_images") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  single: vi.fn(),
                })),
              })),
              insert: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: null,
                    error: { message: "db error" },
                  }),
                })),
              })),
            };
          }
          throw new Error(`Unexpected table: ${table}`);
        }),
      });

      const file = {
        name: "image.png",
        type: "image/png",
        size: 1000,
        arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
      } as File;
      const request = new NextRequest("http://localhost/api/uploads/products", {
        method: "POST",
      });
      (request as NextRequest & { formData: () => Promise<{ get: (key: string) => string | null; getAll: (key: string) => File[] }> }).formData =
        async () => ({
          get: (key: string) => (key === "product_id" ? "product-1" : null),
          getAll: (key: string) => (key === "files" ? [file] : []),
        });

      const response = await uploadProductImages(request);

      expect(response.status).toBe(500);
    });

    it("returns bad request for invalid file types", async () => {
      requireAuthMock.mockResolvedValue({ id: "seller-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: { seller_id: "seller-1" },
                error: null,
              }),
            })),
          })),
        })),
      });

      const file = {
        name: "image.txt",
        type: "text/plain",
        size: 1000,
        arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
      } as File;
      const request = new NextRequest("http://localhost/api/uploads/products", {
        method: "POST",
      });
      (request as NextRequest & { formData: () => Promise<{ get: (key: string) => string | null; getAll: (key: string) => File[] }> }).formData =
        async () => ({
          get: (key: string) => (key === "product_id" ? "product-1" : null),
          getAll: (key: string) => (key === "files" ? [file] : []),
        });

      const response = await uploadProductImages(request);

      expect(response.status).toBe(400);
    });

    it("returns bad request for oversized files", async () => {
      requireAuthMock.mockResolvedValue({ id: "seller-1" });
      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: { seller_id: "seller-1" },
                error: null,
              }),
            })),
          })),
        })),
      });

      const file = {
        name: "image.png",
        type: "image/png",
        size: 6 * 1024 * 1024,
        arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
      } as File;
      const request = new NextRequest("http://localhost/api/uploads/products", {
        method: "POST",
      });
      (request as NextRequest & { formData: () => Promise<{ get: (key: string) => string | null; getAll: (key: string) => File[] }> }).formData =
        async () => ({
          get: (key: string) => (key === "product_id" ? "product-1" : null),
          getAll: (key: string) => (key === "files" ? [file] : []),
        });

      const response = await uploadProductImages(request);

      expect(response.status).toBe(400);
    });

    it("returns server error when the client fails", async () => {
      requireAuthMock.mockResolvedValue({ id: "seller-1" });
      createClientMock.mockRejectedValue(new Error("boom"));

      const file = {
        name: "image.png",
        type: "image/png",
        size: 1000,
        arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
      } as File;
      const request = new NextRequest("http://localhost/api/uploads/products", {
        method: "POST",
      });
      (request as NextRequest & { formData: () => Promise<{ get: (key: string) => string | null; getAll: (key: string) => File[] }> }).formData =
        async () => ({
          get: (key: string) => (key === "product_id" ? "product-1" : null),
          getAll: (key: string) => (key === "files" ? [file] : []),
        });

      const response = await uploadProductImages(request);

      expect(response.status).toBe(500);
    });
  });

  describe("GET /api/docs", () => {
    it("returns the swagger html page", () => {
      const response = docsPage();
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain("text/html");
    });
  });

  describe("GET /api/docs/openapi.json", () => {
    it("returns the openapi spec json", async () => {
      const response = openApiJson();
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain("application/json");
      await expect(response.json()).resolves.toHaveProperty("openapi");
    });
  });

  describe("GET /api/legal/privacy-policy", () => {
    it("returns the privacy policy payload", async () => {
      const response = await privacyPolicy();
      expect(response.status).toBe(200);
      const payload = await response.json();
      expect(payload.data.version).toBe("1.0.0");
      expect(payload.data.sections).toHaveLength(9);
    });
  });

  describe("GET /api/legal/terms", () => {
    it("returns the terms payload", async () => {
      const response = await termsOfUse();
      expect(response.status).toBe(200);
      const payload = await response.json();
      expect(payload.data.version).toBe("1.0.0");
      expect(payload.data.sections).toHaveLength(8);
    });
  });

  describe("POST /api/products", () => {
    it("creates a product for the authenticated user", async () => {
      requireAuthMock.mockResolvedValue({
        id: "seller-1",
        whatsapp: "5588999999999",
        is_admin: false,
      });

      const insertMock = vi.fn().mockResolvedValue({
        data: {
          id: "product-1",
          title: "Livro de calculo",
          status: "ACTIVE",
        },
        error: null,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: insertMock,
            })),
          })),
        })),
      });

      const response = await createProduct(
        makeJsonRequest("http://localhost/api/products", {
          title: "Livro de calculo",
          description: "Livro em bom estado para estudo",
          category_id: "550e8400-e29b-41d4-a716-446655440000",
          price: 30,
          condition: "BOM",
          exchange_allowed: false,
          campus: "PICI",
        })
      );

      expect(response.status).toBe(201);
      await expect(response.json()).resolves.toEqual({
        data: {
          id: "product-1",
          title: "Livro de calculo",
          status: "ACTIVE",
        },
      });
      expect(insertMock).toHaveBeenCalledTimes(1);
      expect(createClientMock).toHaveBeenCalledTimes(1);
    });

    it("returns forbidden when the request is not authenticated", async () => {
      requireAuthMock.mockRejectedValue(new Error("UNAUTHORIZED"));

      const response = await createProduct(
        makeJsonRequest("http://localhost/api/products", {
          title: "Livro de calculo",
          description: "Livro em bom estado para estudo",
          category_id: "550e8400-e29b-41d4-a716-446655440000",
          price: 30,
          condition: "BOM",
          exchange_allowed: false,
          campus: "PICI",
        })
      );

      expect(response.status).toBe(403);
    });

    it("returns server error when inserting the product fails", async () => {
      requireAuthMock.mockResolvedValue({
        id: "seller-1",
        whatsapp: "5588999999999",
        is_admin: false,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: { message: "db error" },
              }),
            })),
          })),
        })),
      });

      const response = await createProduct(
        makeJsonRequest("http://localhost/api/products", {
          title: "Livro de calculo",
          description: "Livro em bom estado para estudo",
          category_id: "550e8400-e29b-41d4-a716-446655440000",
          price: 30,
          condition: "BOM",
          exchange_allowed: false,
          campus: "PICI",
        })
      );

      expect(response.status).toBe(500);
    });
  });

  describe("PATCH /api/products/[id]", () => {
    it("returns unauthorized when the user is missing", async () => {
      getCurrentUserMock.mockResolvedValue(null);

      const response = await updateProduct(
        makeJsonRequest("http://localhost/api/products/product-1", {
          title: "Novo titulo",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(401);
    });

    it("blocks updates from non-owners", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: { seller_id: "seller-2" },
                error: null,
              }),
            })),
          })),
        })),
      });

      const response = await updateProduct(
        makeJsonRequest(
          "http://localhost/api/products/product-1",
          { title: "Novo titulo" },
          "PATCH"
        ),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(403);
    });

    it("returns not found when the product does not exist", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: null,
              }),
            })),
          })),
        })),
      });

      const response = await updateProduct(
        makeJsonRequest("http://localhost/api/products/product-1", {
          title: "Novo titulo",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(404);
    });

    it("updates the product when the authenticated user owns it", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });

      const updateMock = vi.fn().mockResolvedValue({
        data: {
          id: "product-1",
          title: "Novo titulo",
        },
        error: null,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn((table: string) => {
          if (table !== "products") throw new Error(`Unexpected table: ${table}`);

          return {
            select: vi.fn((selection: string) => {
              if (selection === "seller_id") {
                return {
                  eq: vi.fn(() => ({
                    single: vi.fn().mockResolvedValue({
                      data: { seller_id: "seller-1" },
                      error: null,
                    }),
                  })),
                };
              }

              return {
                update: vi.fn(() => ({
                  eq: vi.fn(() => ({
                    select: vi.fn(() => ({
                      single: updateMock,
                    })),
                  })),
                })),
              };
            }),
            update: vi.fn(() => ({
              eq: vi.fn(() => ({
                select: vi.fn(() => ({
                  single: updateMock,
                })),
              })),
            })),
          };
        }),
      });

      const response = await updateProduct(
        makeJsonRequest(
          "http://localhost/api/products/product-1",
          {
            title: "Novo titulo",
            description: "Descricao atualizada",
          },
          "PATCH"
        ),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        data: {
          id: "product-1",
          title: "Novo titulo",
        },
      });
      expect(updateMock).toHaveBeenCalledTimes(1);
    });

    it("returns server error when the update fails", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn((selection: string) => {
            if (selection === "seller_id") {
              return {
                eq: vi.fn(() => ({
                  single: vi.fn().mockResolvedValue({
                    data: { seller_id: "seller-1" },
                    error: null,
                  }),
                })),
              };
            }

            return {
              update: vi.fn(() => ({
                eq: vi.fn(() => ({
                  select: vi.fn(() => ({
                    single: vi.fn().mockResolvedValue({
                      data: null,
                      error: { message: "db error" },
                    }),
                  })),
                })),
              })),
            };
          }),
          update: vi.fn(() => ({
            eq: vi.fn(() => ({
              select: vi.fn(() => ({
                single: vi.fn().mockResolvedValue({
                  data: null,
                  error: { message: "db error" },
                }),
              })),
            })),
          })),
        })),
      });

      const response = await updateProduct(
        makeJsonRequest(
          "http://localhost/api/products/product-1",
          { title: "Novo titulo" },
          "PATCH"
        ),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });

    it("returns server error when the handler throws", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await updateProduct(
        makeJsonRequest(
          "http://localhost/api/products/product-1",
          { title: "Novo titulo" },
          "PATCH"
        ),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("DELETE /api/products/[id]", () => {
    it("returns unauthorized when the user is missing", async () => {
      getCurrentUserMock.mockResolvedValue(null);

      const response = await deleteProduct(
        new NextRequest("http://localhost/api/products/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(401);
    });

    it("deletes a product owned by the user", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });
      const deleteMock = vi.fn().mockResolvedValue({ data: null, error: null });

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: { seller_id: "seller-1" },
                error: null,
              }),
            })),
          })),
          delete: vi.fn(() => ({
            eq: deleteMock,
          })),
        })),
      });

      const response = await deleteProduct(
        new NextRequest("http://localhost/api/products/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(204);
      expect(deleteMock).toHaveBeenCalledWith("id", "product-1");
    });

    it("returns forbidden when another user owns the product", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });

      createClientMock.mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: { seller_id: "seller-2" },
                error: null,
              }),
            })),
          })),
        })),
      });

      const response = await deleteProduct(
        new NextRequest("http://localhost/api/products/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(403);
    });

    it("returns server error when the lookup throws", async () => {
      getCurrentUserMock.mockResolvedValue({
        id: "seller-1",
        is_admin: false,
      });
      createClientMock.mockRejectedValue(new Error("boom"));

      const response = await deleteProduct(
        new NextRequest("http://localhost/api/products/product-1", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: "product-1" }) }
      );

      expect(response.status).toBe(500);
    });
  });
});
