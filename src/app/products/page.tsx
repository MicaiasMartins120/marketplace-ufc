import Link from "next/link";
import { Icon, ProductCard, SiteFooter, SiteHeader } from "@/components/ui";
import { serverApiFetch } from "@/lib/server-api";
import {
  type CategoryRecord,
  type ProductListResponse,
  campusLabel,
  formatCurrency,
} from "@/lib/marketplace";
import type { Campus } from "@/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const CAMPUS_OPTIONS = [
  { value: "", label: "Todos os campi" },
  { value: "PICI", label: "Pici" },
  { value: "BENFICA", label: "Benfica" },
  { value: "PORANGABUCU", label: "Porangabuçu" },
  { value: "RUSSAS", label: "Russas" },
  { value: "QUIXADA", label: "Quixadá" },
  { value: "SOBRAL", label: "Sobral" },
  { value: "CRATEUS", label: "Crateús" },
];

function valueOf(input: string | string[] | undefined) {
  return Array.isArray(input) ? input[0] : input ?? "";
}

async function loadCatalog(searchParams: SearchParams) {
  const params = await searchParams;
  const query = new URLSearchParams();

  for (const key of ["q", "category", "campus", "min", "max", "sort", "page"] as const) {
    const value = valueOf(params[key]);
    if (value) query.set(key, value);
  }

  query.set("limit", "20");

  const [products, categories] = await Promise.all([
    serverApiFetch<ProductListResponse>(`/api/products?${query.toString()}`),
    serverApiFetch<CategoryRecord[]>("/api/categories"),
  ]);

  return { products, categories, params };
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const { products, categories, params } = await loadCatalog(searchParams);
  const total = products.pagination.total;
  const q = valueOf(params.q);
  const category = valueOf(params.category);
  const campus = valueOf(params.campus);
  const min = valueOf(params.min);
  const max = valueOf(params.max);
  const sort = valueOf(params.sort) || "recent";

  return (
    <div className="app-shell">
      <SiteHeader active="products" />

      <main className="page">
        <div className="container">
          <section className="hero">
            <div>
              <p className="section-title">Catálogo</p>
              <h1 className="hero__title">Todos os anúncios em um único lugar.</h1>
              <p className="hero__text">
                Os filtros abaixo consultam a API real. Nada é inventado no frontend: se o banco não retornar, a tela
                mostra estado vazio.
              </p>
            </div>

            <div className="hero__meta">
              <div className="hero__meta-card">
                <Icon name="filter" />
                <span>
                  <strong>{total}</strong> resultados encontrados
                </span>
              </div>
            </div>
          </section>

          <section className="layout-grid">
            <aside className="sidebar">
              <form className="stacked" method="get" action="/products">
                <div className="field">
                  <label className="field__label" htmlFor="q">
                    Busca
                  </label>
                  <input className="input" id="q" name="q" defaultValue={q} placeholder="Pesquisar anúncio..." />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="category">
                    Categoria
                  </label>
                  <select className="select" id="category" name="category" defaultValue={category}>
                    <option value="">Todas</option>
                    {categories.map((item) => (
                      <option key={item.id} value={item.slug}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="campus">
                    Campus
                  </label>
                  <select className="select" id="campus" name="campus" defaultValue={campus}>
                    {CAMPUS_OPTIONS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="min">
                    Preço mínimo
                  </label>
                  <input className="input" id="min" name="min" defaultValue={min} placeholder="0" />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="max">
                    Preço máximo
                  </label>
                  <input className="input" id="max" name="max" defaultValue={max} placeholder="500" />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="sort">
                    Ordenar por
                  </label>
                  <select className="select" id="sort" name="sort" defaultValue={sort}>
                    <option value="recent">Mais recentes</option>
                    <option value="price_asc">Menor preço</option>
                    <option value="price_desc">Maior preço</option>
                  </select>
                </div>

                <button className="button button--primary" type="submit">
                  Aplicar filtros
                </button>
              </form>
            </aside>

            <section className="content">
              <div className="content__header">
                <div>
                  <p className="section-title">Resultados</p>
                  <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.9rem", fontWeight: 800 }}>
                    Exibindo {products.products.length} anúncios
                  </h2>
                  <p>
                    {q ? <>Busca por <strong>{q}</strong>. </> : null}
                    {category ? <>Categoria <strong>{category}</strong>. </> : null}
                    {campus ? <>Campus <strong>{campusLabel(campus as Campus)}</strong>. </> : null}
                  </p>
                </div>
                <Link className="button button--soft" href="/create-product">
                  <Icon name="plus" />
                  Anunciar
                </Link>
              </div>

              {products.products.length ? (
                <div className="cards-grid">
                  {products.products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <article className="mini-card">
                  <h3 className="mini-card__title">Nenhum anúncio encontrado</h3>
                  <p className="muted">Tente ajustar os filtros ou voltar ao catálogo sem restrições.</p>
                  <Link className="button button--secondary" href="/products">
                    Limpar filtros
                  </Link>
                </article>
              )}

              <div className="pagination">
                <span className="muted">
                  Página {products.pagination.page} de {products.pagination.pages || 1}
                </span>
              </div>

              <div className="callout" style={{ marginTop: 24 }}>
                <strong style={{ color: "var(--primary)" }}>Faixa de preço</strong>
                <p className="muted" style={{ marginBottom: 0 }}>
                  {min ? `Mínimo ${formatCurrency(Number(min))}` : "Sem mínimo"} ·{" "}
                  {max ? `Máximo ${formatCurrency(Number(max))}` : "Sem máximo"}
                </p>
              </div>
            </section>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
