import type { Campus, ProductCondition, ProductStatus } from "@/types";

export type ApiListResponse<T> = {
  data: T;
  message?: string;
  error?: string;
};

export type ProductImage = {
  id?: string;
  url: string;
  order?: number;
};

export type CategoryRecord = {
  id: string;
  name: string;
  slug: string;
};

export type UserRecord = {
  id: string;
  name: string;
  avatar_url: string | null;
  course?: string | null;
  campus?: Campus | null;
  bio?: string | null;
  email?: string;
  whatsapp?: string;
  is_admin?: boolean;
  created_at?: string;
};

export type ProductRecord = {
  id: string;
  title: string;
  description: string;
  price: number | null;
  condition: ProductCondition;
  exchange_allowed: boolean;
  campus: Campus | null;
  status: ProductStatus;
  created_at: string;
  seller_id: string;
  category_id: string;
  product_images?: ProductImage[];
  categories?: CategoryRecord | null;
  category?: CategoryRecord | null;
  users?: UserRecord | null;
  seller?: UserRecord | null;
};

export type ProductListResponse = {
  products: ProductRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

const CAMPUS_LABELS: Record<Campus, string> = {
  PICI: "Pici",
  BENFICA: "Benfica",
  PORANGABUCU: "Porangabuçu",
  RUSSAS: "Russas",
  QUIXADA: "Quixadá",
  SOBRAL: "Sobral",
  CRATEUS: "Crateús",
  OUTRO: "Outro",
};

const CONDITION_LABELS: Record<ProductCondition, string> = {
  NOVO: "Novo",
  SEMI_NOVO: "Seminovo",
  BOM: "Usado",
  REGULAR: "Regular",
  RUIM: "Com uso",
};

const STATUS_LABELS: Record<ProductStatus, string> = {
  ACTIVE: "Ativo",
  SOLD: "Vendido",
  INACTIVE: "Pausado",
  BANNED: "Banido",
};

export function formatCurrency(value: number | null | undefined) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(value ?? 0);
}

export function campusLabel(value: Campus | null | undefined) {
  if (!value) return "Campus não informado";
  return CAMPUS_LABELS[value] ?? value;
}

export function conditionLabel(value: ProductCondition) {
  return CONDITION_LABELS[value];
}

export function statusLabel(value: ProductStatus) {
  return STATUS_LABELS[value];
}

export function productCover(product: ProductRecord) {
  return product.product_images?.[0]?.url ?? product.categories?.slug ?? product.category?.slug ?? null;
}

export function productCategory(product: ProductRecord) {
  return product.categories?.name ?? product.category?.name ?? "Sem categoria";
}

export function productSlug(product: ProductRecord) {
  return product.id;
}

export function productSeller(product: ProductRecord) {
  return product.users ?? product.seller ?? null;
}

export function buildFallbackCover(title: string) {
  const safeTitle = title.slice(0, 48);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#001e40"/>
          <stop offset="100%" stop-color="#0a356d"/>
        </linearGradient>
        <radialGradient id="r" cx="30%" cy="20%" r="80%">
          <stop offset="0%" stop-color="#ffe080" stop-opacity="0.24"/>
          <stop offset="100%" stop-color="#ffe080" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="640" height="480" rx="36" fill="url(#g)"/>
      <circle cx="132" cy="120" r="180" fill="url(#r)"/>
      <rect x="96" y="82" width="184" height="256" rx="20" fill="#ffffff" fill-opacity="0.12"/>
      <rect x="132" y="104" width="112" height="168" rx="16" fill="#ffffff" fill-opacity="0.82"/>
      <rect x="148" y="132" width="80" height="10" rx="5" fill="#001e40" fill-opacity="0.65"/>
      <rect x="148" y="156" width="62" height="8" rx="4" fill="#001e40" fill-opacity="0.42"/>
      <rect x="148" y="180" width="92" height="8" rx="4" fill="#001e40" fill-opacity="0.35"/>
      <text x="320" y="198" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="28" font-weight="700">${safeTitle.replaceAll("&", "&amp;")}</text>
      <text x="320" y="240" fill="#d5e3ff" font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="500">Marketplace UFC</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function buildApiUrl(path: string, query?: Record<string, string | number | boolean | null | undefined>) {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const url = new URL(path, base);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === null || value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

export function normalizeProductCover(product: ProductRecord) {
  return productCover(product) ? String(productCover(product)) : buildFallbackCover(product.title);
}
