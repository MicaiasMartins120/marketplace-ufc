import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Icon, ProductCard, ProductVisual, SiteFooter, SiteHeader } from "@/components/ui";
import { serverApiFetch } from "@/lib/server-api";
import {
  campusLabel,
  conditionLabel,
  formatCurrency,
  normalizeProductCover,
  type ProductListResponse,
  type ProductRecord,
} from "@/lib/marketplace";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  try {
    const product = await serverApiFetch<ProductRecord>(`/api/products/${id}`);
    return {
      title: `${product.title} | Marketplace UFC`,
      description: product.description,
    };
  } catch {
    return { title: "Produto | Marketplace UFC" };
  }
}

async function loadProduct(id: string) {
  const product = await serverApiFetch<ProductRecord>(`/api/products/${id}`);
  const related = await serverApiFetch<ProductListResponse>(`/api/products?category=${product.categories?.slug ?? product.category?.slug ?? ""}&limit=4`).catch(
    () => ({ products: [], pagination: { page: 1, limit: 4, total: 0, pages: 0 } })
  );

  return { product, related: related.products.filter((item) => item.id !== id) };
}

export default async function ProductDetailPage({ params }: { params: Params }) {
  const { id } = await params;

  let product: ProductRecord;
  let related: ProductRecord[] = [];

  try {
    ({ product, related } = await loadProduct(id));
  } catch {
    notFound();
  }

  const seller = product.users ?? product.seller ?? null;
  const artwork = normalizeProductCover(product);

  return (
    <div className="app-shell">
      <SiteHeader active="products" />

      <main className="page">
        <div className="container">
          <div className="section-title">Detalhes do produto</div>

          <div className="detail-grid">
            <ProductVisual
              artwork={artwork}
              condition={product.condition}
              price={product.price ?? 0}
              status={product.status}
              title={product.title}
            />

            <section className="detail-info">
              <div className="detail-meta">
                <span className="pill">
                  <Icon name="location" />
                  {campusLabel(product.campus)}
                </span>
                <span className="pill">
                  <Icon name="star" />
                  {conditionLabel(product.condition)}
                </span>
                <span className="pill">
                  <Icon name="shield" />
                  Moderado pela UFC
                </span>
              </div>

              <h2>{product.title}</h2>
              <p className="price">{formatCurrency(product.price)}</p>

              <p className="detail-body">{product.description}</p>

              <div className="info-grid">
                <div className="info-card">
                  <span className="info-card__label">Categoria</span>
                  <span className="info-card__value">{product.categories?.name ?? product.category?.name ?? "Sem categoria"}</span>
                </div>
                <div className="info-card">
                  <span className="info-card__label">Condição</span>
                  <span className="info-card__value">{conditionLabel(product.condition)}</span>
                </div>
                <div className="info-card">
                  <span className="info-card__label">Troca</span>
                  <span className="info-card__value">{product.exchange_allowed ? "Aceita" : "Não aceita"}</span>
                </div>
                <div className="info-card">
                  <span className="info-card__label">Publicado</span>
                  <span className="info-card__value">{new Date(product.created_at).toLocaleDateString("pt-BR")}</span>
                </div>
              </div>

              <div className="form-actions" style={{ marginTop: 22 }}>
                <Link className="button button--success" href="/profile">
                  Entrar em contato
                </Link>
                <Link className="button button--secondary" href="/login">
                  Favoritar e denunciar
                </Link>
              </div>

              <div className="seller-card">
                <div className="seller-card__row">
                  <div className="seller-card__avatar">
                    {seller?.name
                      ?.split(" ")
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase() ?? "")
                      .join("")
                      .slice(0, 2) || "U"}
                  </div>
                  <div>
                    <p className="seller-card__name">{seller?.name ?? "Vendedor anônimo"}</p>
                    <p className="seller-card__text">{campusLabel(seller?.campus)} • resposta por contato autenticado</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <section className="section">
            <div className="content__header">
              <div>
                <p className="section-title">Relacionados</p>
                <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.9rem", fontWeight: 800 }}>Outros anúncios da mesma categoria</h2>
              </div>
              <Link className="button button--soft" href="/products">
                Ver catálogo
              </Link>
            </div>

            {related.length ? (
              <div className="cards-grid">
                {related.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            ) : (
              <article className="mini-card">
                <p className="muted">Sem anúncios relacionados encontrados pela API.</p>
              </article>
            )}
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
