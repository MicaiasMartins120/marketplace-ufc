"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { clientApiFetch } from "@/lib/client-api";
import { Icon, SiteFooter, SiteHeader } from "@/components/ui";
import {
  campusLabel,
  formatCurrency,
  normalizeProductCover,
  productCategory,
  statusLabel,
  type ProductRecord,
  type UserRecord,
} from "@/lib/marketplace";

type AdminUser = UserRecord & {
  email?: string;
  whatsapp?: string;
  is_admin?: boolean;
  created_at?: string;
};

type ReportRecord = {
  id: string;
  created_at: string;
  reason: string;
  description: string | null;
  products: Pick<ProductRecord, "id" | "title" | "status"> | null;
  users?: Pick<UserRecord, "id" | "name" | "email"> | null;
};

type AdminPayload = {
  users: AdminUser[];
  reports: ReportRecord[];
  products: ProductRecord[];
};

type Props = {
  payload: AdminPayload;
};

const PRODUCT_STATUS_ACTIONS: Array<{ label: string; action: "activate" | "pause" | "sold" }> = [
  { label: "Ativar", action: "activate" },
  { label: "Pausar", action: "pause" },
  { label: "Vendido", action: "sold" },
];

export function AdminScreen({ payload }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function runAction(path: string, key: string) {
    setBusy(key);
    setError(null);

    startTransition(async () => {
      try {
        await clientApiFetch(path, { method: "PATCH" });
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Ação administrativa falhou.");
      } finally {
        setBusy(null);
      }
    });
  }

  return (
    <div className="app-shell">
      <SiteHeader active="dashboard" admin />
      <main className="page">
        <div className="container" style={{ maxWidth: 1000 }}>
          <section className="hero">
            <div>
              <p className="section-title">Painel admin</p>
              <h1 className="hero__title">Moderação em tempo real com dados da API.</h1>
              <p className="hero__text">
                Usuários, denúncias e anúncios são carregados do banco. As ações de banir, pausar e ativar usam os
                endpoints reais da plataforma.
              </p>
            </div>

            <div className="hero__meta">
              <div className="hero__meta-card">
                <Icon name="shield" />
                <span>
                  <strong>{payload.users.length}</strong> usuários
                </span>
              </div>
            </div>
          </section>

          {error ? (
            <div className="callout" style={{ background: "var(--error-soft)", borderColor: "rgba(186,26,26,0.15)" }}>
              <strong style={{ color: "var(--error)" }}>{error}</strong>
            </div>
          ) : null}

          <section className="stats-grid section">
            <article className="stat-card">
              <p className="stat-card__label">Usuários</p>
              <p className="stat-card__value">{payload.users.length}</p>
            </article>
            <article className="stat-card">
              <p className="stat-card__label">Anúncios</p>
              <p className="stat-card__value">{payload.products.length}</p>
            </article>
            <article className="stat-card">
              <p className="stat-card__label">Denúncias</p>
              <p className="stat-card__value">{payload.reports.length}</p>
            </article>
            <article className="stat-card">
              <p className="stat-card__label">Valor catálogo</p>
              <p className="stat-card__value">{formatCurrency(payload.products.reduce((sum, item) => sum + (item.price ?? 0), 0))}</p>
            </article>
          </section>

          <section className="section">
            <div className="content__header" id="reports">
              <div>
                <p className="section-title">Denúncias</p>
                <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.9rem", fontWeight: 800 }}>Fila de moderação</h2>
              </div>
            </div>

            {payload.reports.length ? (
              <div className="dashboard-grid">
                {payload.reports.map((report) => (
                  <article className="mini-card" key={report.id}>
                    <div className="stacked">
                      <strong>{report.products?.title ?? "Produto removido"}</strong>
                      <span className="muted">{report.reason}</span>
                      <p className="muted">{report.description ?? "Sem descrição"}</p>
                      <span className="muted">Repórter: {report.users?.name ?? "Desconhecido"}</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <article className="mini-card">
                <p className="muted">Não há denúncias abertas.</p>
              </article>
            )}
          </section>

          <section className="section">
            <div className="content__header">
              <div>
                <p className="section-title">Usuários</p>
                <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.9rem", fontWeight: 800 }}>Controle da comunidade</h2>
              </div>
            </div>

            {payload.users.length ? (
              <div className="dashboard-grid">
                {payload.users.map((user) => (
                  <article className="mini-card" key={user.id}>
                    <div className="stacked">
                      <strong>{user.name}</strong>
                      <span className="muted">{user.email ?? "Sem e-mail"}</span>
                      <span className="muted">{campusLabel(user.campus)}</span>
                      <span className="muted">{user.course ?? "Sem curso informado"}</span>
                      <div className="toolbar">
                        <button
                          className="button button--secondary"
                          type="button"
                          disabled={isPending || busy === `ban-${user.id}`}
                          onClick={() => runAction(`/api/admin/users/${user.id}/ban`, `ban-${user.id}`)}
                        >
                          Banir
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <article className="mini-card">
                <p className="muted">Nenhum usuário carregado.</p>
              </article>
            )}
          </section>

          <section className="section">
            <div className="content__header">
              <div>
                <p className="section-title">Anúncios</p>
                <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.9rem", fontWeight: 800 }}>
                  Operações de status
                </h2>
              </div>
              <Link className="button button--soft" href="/products">
                Abrir catálogo
              </Link>
            </div>

            {payload.products.length ? (
              <div className="cards-grid">
                {payload.products.map((product) => (
                    <article className="product-card" key={product.id} style={{ cursor: "default" }}>
                      <div className="product-card__media">
                        <img src={normalizeProductCover(product)} alt={product.title} />
                      </div>
                    <div className="product-card__content">
                      <h3 className="product-card__title">{product.title}</h3>
                      <div className="product-card__price">{formatCurrency(product.price)}</div>
                      <p className="muted">Categoria: {productCategory(product)}</p>
                      <p className="muted">Status atual: {statusLabel(product.status)}</p>
                      <div className="toolbar">
                        {PRODUCT_STATUS_ACTIONS.map((item) => (
                          <button
                            key={item.action}
                            className="button button--secondary"
                            type="button"
                            disabled={isPending || busy === `${item.action}-${product.id}`}
                            onClick={() => runAction(`/api/products/${product.id}/${item.action}`, `${item.action}-${product.id}`)}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <article className="mini-card">
                <p className="muted">Nenhum anúncio para moderar.</p>
              </article>
            )}
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
