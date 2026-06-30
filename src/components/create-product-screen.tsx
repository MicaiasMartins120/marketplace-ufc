"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { clientApiFetch } from "@/lib/client-api";
import { Icon, SiteFooter, SiteHeader } from "@/components/ui";
import { formatCurrency, type CategoryRecord, type ProductRecord } from "@/lib/marketplace";

type Props = {
  categories: CategoryRecord[];
};

const CONDITION_OPTIONS = [
  { value: "NOVO", label: "Novo" },
  { value: "SEMI_NOVO", label: "Seminovo" },
  { value: "BOM", label: "Bom" },
  { value: "REGULAR", label: "Regular" },
  { value: "RUIM", label: "Ruim" },
] as const;

const CAMPUS_OPTIONS = [
  { value: "", label: "Sem campus" },
  { value: "PICI", label: "Pici" },
  { value: "BENFICA", label: "Benfica" },
  { value: "PORANGABUCU", label: "Porangabuçu" },
  { value: "RUSSAS", label: "Russas" },
  { value: "QUIXADA", label: "Quixadá" },
  { value: "SOBRAL", label: "Sobral" },
  { value: "CRATEUS", label: "Crateús" },
  { value: "OUTRO", label: "Outro" },
] as const;

type CreateError = {
  error?: string;
  message?: string;
};

export function CreateProductScreen({ categories }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function submitAction(formData: FormData) {
    setError(null);
    setStatus(null);

    startTransition(async () => {
      try {
        const priceValue = String(formData.get("price") ?? "")
          .trim()
          .replace(",", ".");
        const payload = {
          title: String(formData.get("title") ?? "").trim(),
          description: String(formData.get("description") ?? "").trim(),
          category_id: String(formData.get("category_id") ?? ""),
          price: priceValue ? Number(priceValue) : null,
          condition: String(formData.get("condition") ?? "BOM"),
          exchange_allowed: formData.get("exchange_allowed") === "on",
          campus: String(formData.get("campus") ?? "") || null,
        };

        const created = await clientApiFetch<ProductRecord>("/api/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setStatus("Anúncio publicado com sucesso.");
        router.push(`/products/${created.id}`);
        router.refresh();
      } catch (err) {
        const typed = err as CreateError;
        setError(typed.error ?? typed.message ?? "Não foi possível publicar o anúncio.");
      }
    });
  }

  return (
    <div className="app-shell">
      <SiteHeader active="create" />
      <main className="page">
        <div className="container" style={{ maxWidth: 1000 }}>
          <section className="hero">
            <div>
              <p className="section-title">Criar anúncio</p>
              <h1 className="hero__title">Publique um item real no banco de dados.</h1>
              <p className="hero__text">
                O formulário grava o anúncio na API, valida os campos e leva direto para a página do produto criado.
              </p>
            </div>

            <div className="hero__meta">
              <div className="hero__meta-card">
                <Icon name="upload" />
                <span>
                  <strong>{categories.length}</strong> categorias carregadas da API
                </span>
              </div>
            </div>
          </section>

          <section className="layout-grid">
            <aside className="sidebar">
              <article className="mini-card">
                <h2 className="mini-card__title">Regras rápidas</h2>
                <ul className="stacked" style={{ paddingLeft: 18, margin: 0 }}>
                  <li>Use título claro e descrição objetiva.</li>
                  <li>Preço vazio significa anúncio sem valor fixo.</li>
                  <li>Fotos podem ser adicionadas depois via upload da API.</li>
                </ul>
              </article>
              <article className="mini-card">
                <h2 className="mini-card__title">Faixa de referência</h2>
                <p className="muted" style={{ marginBottom: 0 }}>
                  Exemplo: {formatCurrency(35)} para material usado, ou {formatCurrency(180)} para equipamentos.
                </p>
              </article>
            </aside>

            <section className="content">
              <form className="form-stack" action={submitAction}>
                <div className="field">
                  <label className="field__label" htmlFor="title">
                    Título
                  </label>
                  <input className="input" id="title" name="title" placeholder="Ex.: Cálculo 1, notebook, bicicleta..." required />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="description">
                    Descrição
                  </label>
                  <textarea
                    className="input"
                    id="description"
                    name="description"
                    rows={7}
                    placeholder="Descreva estado, detalhes, defeitos, retirada e forma de contato."
                    required
                  />
                </div>

                <div className="dashboard-grid">
                  <div className="field">
                    <label className="field__label" htmlFor="category_id">
                      Categoria
                    </label>
                    <select className="select" id="category_id" name="category_id" required defaultValue="">
                      <option value="" disabled>
                        Selecione
                      </option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label className="field__label" htmlFor="condition">
                      Condição
                    </label>
                    <select className="select" id="condition" name="condition" defaultValue="BOM">
                      {CONDITION_OPTIONS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label className="field__label" htmlFor="price">
                      Preço
                    </label>
                    <input className="input" id="price" name="price" inputMode="decimal" placeholder="0,00" />
                  </div>

                  <div className="field">
                    <label className="field__label" htmlFor="campus">
                      Campus
                    </label>
                    <select className="select" id="campus" name="campus" defaultValue="">
                      {CAMPUS_OPTIONS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="filter-item">
                  <input type="checkbox" name="exchange_allowed" />
                  <span>Aceito troca.</span>
                </label>

                {error ? (
                  <div className="callout" style={{ background: "var(--error-soft)", borderColor: "rgba(186,26,26,0.15)" }}>
                    <strong style={{ color: "var(--error)" }}>{error}</strong>
                  </div>
                ) : null}

                {status ? (
                  <div className="callout">
                    <strong style={{ color: "var(--primary)" }}>{status}</strong>
                  </div>
                ) : null}

                <button className="button button--primary" type="submit" disabled={isPending}>
                  {isPending ? "Publicando..." : "Publicar anúncio"}
                </button>
              </form>
            </section>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
