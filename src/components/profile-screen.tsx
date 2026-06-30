"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { clientApiFetch } from "@/lib/client-api";
import { Icon, ProductCard, SiteFooter, SiteHeader, UserAvatar } from "@/components/ui";
import { campusLabel, formatCurrency, statusLabel, type ProductRecord, type UserRecord } from "@/lib/marketplace";

type ExportPayload = {
  exported_at: string;
  profile: UserRecord;
  products: ProductRecord[];
  favorites: Array<{
    id: string;
    created_at: string;
    products: ProductRecord | null;
  }>;
  reports: Array<{
    id: string;
    created_at: string;
    reason: string;
    description: string | null;
    products: Pick<ProductRecord, "id" | "title" | "status"> | null;
  }>;
};

type Props = {
  payload: ExportPayload;
};

export function ProfileScreen({ payload }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function logout() {
    setError(null);

    startTransition(async () => {
      try {
        await clientApiFetch("/api/auth/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Não foi possível sair da conta.");
      }
    });
  }

  const totalValue = payload.products.reduce((sum, product) => sum + (product.price ?? 0), 0);

  return (
    <div className="app-shell">
      <SiteHeader active="profile" />
      <main className="page">
        <div className="container" style={{ maxWidth: 1000 }}>
          <section className="hero">
            <div>
              <p className="section-title">Meu perfil</p>
              <h1 className="hero__title">{payload.profile.name}</h1>
              <p className="hero__text">
                Dados e histórico puxados diretamente do banco: anúncios, favoritos, denúncias e exportação LGPD.
              </p>
            </div>

            <div className="hero__meta">
              <div className="hero__meta-card">
                <UserAvatar user={payload.profile} size={72} />
                <span>
                  <strong>{campusLabel(payload.profile.campus)}</strong>
                  <br />
                  {payload.profile.course ?? "Curso não informado"}
                </span>
              </div>
            </div>
          </section>

          <section className="stats-grid section">
            <article className="stat-card">
              <p className="stat-card__label">Anúncios</p>
              <p className="stat-card__value">{payload.products.length}</p>
              <p className="muted">itens associados ao seu usuário</p>
            </article>
            <article className="stat-card">
              <p className="stat-card__label">Favoritos</p>
              <p className="stat-card__value">{payload.favorites.length}</p>
              <p className="muted">salvos na sua conta</p>
            </article>
            <article className="stat-card">
              <p className="stat-card__label">Denúncias</p>
              <p className="stat-card__value">{payload.reports.length}</p>
              <p className="muted">registradas no sistema</p>
            </article>
            <article className="stat-card">
              <p className="stat-card__label">Valor total</p>
              <p className="stat-card__value">{formatCurrency(totalValue)}</p>
              <p className="muted">soma simples dos seus anúncios</p>
            </article>
          </section>

          <section className="section">
            <div className="content__header">
              <div>
                <p className="section-title">Conta</p>
                <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.9rem", fontWeight: 800 }}>Ações da conta</h2>
              </div>
              <div className="toolbar">
                {payload.profile.is_admin && (
                  <Link className="button button--secondary" href="/admin" style={{ display: "inline-flex", gap: 8 }}>
                    <Icon name="shield" /> Painel Admin
                  </Link>
                )}
                <Link className="button button--soft" href="/api/users/me/export">
                  Exportar dados
                </Link>
                <button className="button button--primary" type="button" onClick={logout} disabled={isPending}>
                  {isPending ? "Saindo..." : "Sair"}
                </button>
              </div>
            </div>

            {error ? (
              <div className="callout" style={{ background: "var(--error-soft)", borderColor: "rgba(186,26,26,0.15)" }}>
                <strong style={{ color: "var(--error)" }}>{error}</strong>
              </div>
            ) : null}

            <div className="dashboard-grid">
              <article className="mini-card">
                <h3 className="mini-card__title">Dados públicos</h3>
                <div className="stacked">
                  <p className="muted">E-mail: {payload.profile.email ?? "Não informado"}</p>
                  <p className="muted">WhatsApp: {payload.profile.whatsapp ?? "Não informado"}</p>
                  <p className="muted">Campus: {campusLabel(payload.profile.campus)}</p>
                  <p className="muted">Bio: {payload.profile.bio ?? "Sem bio cadastrada"}</p>
                </div>
              </article>

              <article className="mini-card">
                <h3 className="mini-card__title">Favoritos recentes</h3>
                <div className="stacked">
                  {payload.favorites.length ? (
                    payload.favorites.slice(0, 4).map((favorite) => (
                      <div key={favorite.id} className="callout">
                        <strong>{favorite.products?.title ?? "Produto indisponível"}</strong>
                        <p className="muted" style={{ marginBottom: 0 }}>
                          {favorite.products ? statusLabel(favorite.products.status) : "Sem dados do produto"}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="muted">Nenhum favorito salvo ainda.</p>
                  )}
                </div>
              </article>
            </div>
          </section>

          <section className="section">
            <div className="content__header">
              <div>
                <p className="section-title">Meus anúncios</p>
                <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.9rem", fontWeight: 800 }}>
                  Publicações vinculadas à sua conta
                </h2>
              </div>
              <Link className="button button--primary" href="/create-product">
                <Icon name="plus" />
                Novo anúncio
              </Link>
            </div>

            {payload.products.length ? (
              <div className="cards-grid">
                {payload.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <article className="mini-card">
                <h3 className="mini-card__title">Sem anúncios</h3>
                <p className="muted">Crie seu primeiro anúncio para aparecer no catálogo.</p>
              </article>
            )}
          </section>

          <section className="section">
            <div className="content__header">
              <div>
                <p className="section-title">Denúncias</p>
                <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.9rem", fontWeight: 800 }}>Histórico</h2>
              </div>
            </div>

            {payload.reports.length ? (
              <div className="dashboard-grid">
                {payload.reports.map((report) => (
                  <article key={report.id} className="mini-card">
                    <h3 className="mini-card__title">{report.products?.title ?? "Produto removido"}</h3>
                    <p className="muted">{report.reason}</p>
                    <p className="muted">{report.description ?? "Sem descrição"}</p>
                  </article>
                ))}
              </div>
            ) : (
              <article className="mini-card">
                <p className="muted">Nenhuma denúncia registrada.</p>
              </article>
            )}
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
