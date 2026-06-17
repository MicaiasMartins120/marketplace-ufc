import { describe, expect, it } from "vitest";
import { badRequest, formatZodErrors, tooManyRequests, unprocessable } from "@/lib/api-response";

describe("api-response helpers", () => {
  it("flattens zod issues into field messages", () => {
    const errors = formatZodErrors([
      { path: ["user", "email"], message: "Email inválido" },
      { path: ["user", "email"], message: "Obrigatório" },
      { path: ["_root"], message: "Falha geral" },
    ]);

    expect(errors).toEqual({
      "user.email": ["Email inválido", "Obrigatório"],
      _root: ["Falha geral"],
    });
  });

  it("creates consistent error responses", async () => {
    const response = badRequest("Dados inválidos", "BAD_INPUT");
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Dados inválidos",
      code: "BAD_INPUT",
    });
  });

  it("returns a 422 response for validation errors", async () => {
    const response = unprocessable({ email: ["Email inválido"] });
    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toEqual({
      error: "Dados inválidos",
      errors: { email: ["Email inválido"] },
    });
  });

  it("returns a rate limit response", async () => {
    const response = tooManyRequests();
    expect(response.status).toBe(429);
    await expect(response.json()).resolves.toEqual({
      error: "Muitas requisições. Tente novamente em breve.",
    });
  });
});
