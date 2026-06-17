// ─── Enums ────────────────────────────────────────────────────────────────────

export type ProductStatus = "ACTIVE" | "SOLD" | "INACTIVE" | "BANNED";

export type ProductCondition = "NOVO" | "SEMI_NOVO" | "BOM" | "REGULAR" | "RUIM";

export type ReportReason =
  | "FRAUDE"
  | "SPAM"
  | "CONTEUDO_IMPROPRIO"
  | "PRODUTO_INEXISTENTE";

export type Campus =
  | "PICI"
  | "BENFICA"
  | "PORANGABUÇU"
  | "RUSSAS"
  | "QUIXADÁ"
  | "SOBRAL"
  | "CRATEÚS"
  | "OUTRO";

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  avatar_url: string | null;
  course: string | null;
  campus: Campus | null;
  bio: string | null;
  is_admin: boolean;
  created_at: string;
}

export type UserPublic = Omit<User, "email" | "whatsapp" | "is_admin">;

// ─── Category ─────────────────────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
}

// ─── Product ──────────────────────────────────────────────────────────────────

export interface Product {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  category_id: string;
  price: number | null;
  condition: ProductCondition;
  images: ProductImage[];
  whatsapp_contact: string;
  exchange_allowed: boolean;
  campus: Campus | null;
  status: ProductStatus;
  created_at: string;
  updated_at: string;
  // Joined
  seller?: UserPublic;
  category?: Category;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  order: number;
}

// ─── Favorite ─────────────────────────────────────────────────────────────────

export interface Favorite {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
  product?: Product;
}

// ─── Report ───────────────────────────────────────────────────────────────────

export interface Report {
  id: string;
  reporter_id: string;
  product_id: string;
  reason: ReportReason;
  description: string | null;
  created_at: string;
  product?: Pick<Product, "id" | "title" | "status">;
}

// ─── API helpers ──────────────────────────────────────────────────────────────

export interface ApiSuccess<T = unknown> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  code?: string;
}

export type ApiResponse<T = unknown> = ApiSuccess<T> | ApiError;

// ─── Query params ─────────────────────────────────────────────────────────────

export interface ProductsQuery {
  q?: string;
  category?: string;
  campus?: Campus;
  min?: number;
  max?: number;
  sort?: "recent" | "price_asc" | "price_desc";
  page?: number;
  limit?: number;
}
