import { z } from "zod";

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const registerSchema = z.object({
  name: z.string().min(2, "Nome deve ter ao menos 2 caracteres").max(100),
  email: z
    .string()
    .email("Email inválido")
    .refine((e) => e.endsWith("@alu.ufc.br"), {
      message: "Apenas emails @alu.ufc.br são permitidos",
    }),
  password: z
    .string()
    .min(8, "Senha deve ter ao menos 8 caracteres")
    .max(72),
  whatsapp: z
    .string()
    .regex(/^\d{10,13}$/, "WhatsApp inválido — apenas números (ex: 5588999999999)"),
  course: z.string().max(100).optional(),
  campus: z
    .enum([
      "PICI",
      "BENFICA",
      "PORANGABUÇU",
      "RUSSAS",
      "QUIXADÁ",
      "SOBRAL",
      "CRATEÚS",
      "OUTRO",
    ])
    .optional(),
  consent: z.literal(true, {
    message: "Você deve aceitar os Termos de Uso e a Política de Privacidade",
  }),
}).strict();

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Informe a senha"),
});

export const resetPasswordSchema = z.object({
  email: z
    .string()
    .email("Email inválido")
    .refine((e) => e.endsWith("@alu.ufc.br"), {
      message: "Apenas emails @alu.ufc.br são permitidos",
    }),
});

// ─── User ─────────────────────────────────────────────────────────────────────

export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  whatsapp: z
    .string()
    .regex(/^\d{10,13}$/, "WhatsApp inválido")
    .optional(),
  course: z.string().max(100).optional(),
  campus: z
    .enum([
      "PICI",
      "BENFICA",
      "PORANGABUÇU",
      "RUSSAS",
      "QUIXADÁ",
      "SOBRAL",
      "CRATEÚS",
      "OUTRO",
    ])
    .optional(),
  bio: z.string().max(500).optional(),
}).strict();

// ─── Product ──────────────────────────────────────────────────────────────────

export const createProductSchema = z.object({
  title: z.string().min(3, "Título muito curto").max(120),
  description: z.string().min(10, "Descrição muito curta").max(2000),
  category_id: z.string().uuid("Categoria inválida"),
  price: z.number().min(0).max(99999).nullable(),
  condition: z.enum(["NOVO", "SEMI_NOVO", "BOM", "REGULAR", "RUIM"]),
  exchange_allowed: z.boolean().default(false),
  campus: z
    .enum([
      "PICI",
      "BENFICA",
      "PORANGABUÇU",
      "RUSSAS",
      "QUIXADÁ",
      "SOBRAL",
      "CRATEÚS",
      "OUTRO",
    ])
    .nullable()
    .optional(),
});

export const updateProductSchema = createProductSchema.partial();

// ─── Report ───────────────────────────────────────────────────────────────────

export const createReportSchema = z.object({
  product_id: z.string().uuid("ID de produto inválido"),
  reason: z.enum([
    "FRAUDE",
    "SPAM",
    "CONTEUDO_IMPROPRIO",
    "PRODUTO_INEXISTENTE",
  ]),
  description: z.string().max(1000).optional(),
});

// ─── Upload ───────────────────────────────────────────────────────────────────

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGES_PER_PRODUCT = 6;
