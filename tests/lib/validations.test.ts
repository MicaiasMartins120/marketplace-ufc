import { describe, expect, it } from "vitest";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_IMAGES_PER_PRODUCT,
  createProductSchema,
  createReportSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateUserSchema,
} from "@/lib/validations";

describe("validation schemas", () => {
  it("accepts a valid register payload", () => {
    expect(
      registerSchema.parse({
        name: "Ana Maria",
        email: "ana@alu.ufc.br",
        password: "secret123",
        whatsapp: "5588999999999",
        course: "Computação",
        campus: "PICI",
        consent: true,
      })
    ).toMatchObject({
      email: "ana@alu.ufc.br",
      campus: "PICI",
    });
  });

  it("rejects non-institutional emails", () => {
    const result = registerSchema.safeParse({
      name: "Ana Maria",
      email: "ana@gmail.com",
      password: "secret123",
      whatsapp: "5588999999999",
      consent: true,
    });

    expect(result.success).toBe(false);
  });

  it("validates login and reset payloads", () => {
    expect(loginSchema.parse({ email: "user@alu.ufc.br", password: "x" })).toEqual({
      email: "user@alu.ufc.br",
      password: "x",
    });
    expect(resetPasswordSchema.parse({ email: "user@alu.ufc.br" })).toEqual({
      email: "user@alu.ufc.br",
    });
  });

  it("validates profile updates and product creation", () => {
    expect(updateUserSchema.parse({ name: "Novo Nome", campus: "BENFICA" })).toEqual({
      name: "Novo Nome",
      campus: "BENFICA",
    });

    expect(
      createProductSchema.parse({
        title: "Livro de cálculo",
        description: "Livro em bom estado para estudo",
        category_id: "550e8400-e29b-41d4-a716-446655440000",
        price: 30,
        condition: "BOM",
        exchange_allowed: false,
        campus: "PICI",
      })
    ).toMatchObject({
      title: "Livro de cálculo",
      exchange_allowed: false,
    });
  });

  it("validates reports and upload limits", () => {
    expect(
      createReportSchema.parse({
        product_id: "550e8400-e29b-41d4-a716-446655440000",
        reason: "SPAM",
      })
    ).toEqual({
      product_id: "550e8400-e29b-41d4-a716-446655440000",
      reason: "SPAM",
    });

    expect(ALLOWED_IMAGE_TYPES).toEqual(["image/jpeg", "image/png", "image/webp"]);
    expect(MAX_IMAGE_SIZE_BYTES).toBe(5 * 1024 * 1024);
    expect(MAX_IMAGES_PER_PRODUCT).toBe(6);
  });
});
