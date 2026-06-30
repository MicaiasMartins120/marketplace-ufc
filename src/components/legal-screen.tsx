import Link from "next/link";
import { SiteFooter } from "@/components/ui";

type LegalSection = {
  title: string;
  content: string;
};

type LegalDocument = {
  version: string;
  updated_at: string;
  sections: LegalSection[];
};

type Props = {
  terms: LegalDocument;
  privacy: LegalDocument;
};

function DocumentBlock({ id, title, doc }: { id: string; title: string; doc: LegalDocument }) {
  return (
    <section className="section" id={id}>
      <div className="content__header">
        <div>
          <p className="section-title">{title}</p>
          <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.9rem", fontWeight: 800 }}>
            Versao {doc.version}
          </h2>
          <p className="muted">Atualizado em {doc.updated_at}</p>
        </div>
      </div>

      <div className="dashboard-grid">
        {doc.sections.map((section) => (
          <article className="mini-card" key={section.title}>
            <h3 className="mini-card__title">{section.title}</h3>
            <p className="muted" style={{ marginBottom: 0 }}>
              {section.content}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function LegalScreen({ terms, privacy }: Props) {
  return (
    <div className="app-shell">
      <main className="page">
        <div className="container">
          <section className="hero">
            <div>
              <p className="section-title">Termos e privacidade</p>
              <h1 className="hero__title">Documentos legais carregados pela API.</h1>
              <p className="hero__text">
                A pagina consolida os endpoints publicos de termos e privacidade, sem texto fixo mockado no frontend.
              </p>
            </div>

            <div className="hero__meta">
              <div className="hero__meta-card">
                <span>
                  <strong>2</strong> documentos
                </span>
              </div>
            </div>
          </section>

          <div className="toolbar" style={{ marginBottom: 24 }}>
            <Link className="button button--soft" href="#terms">
              Termos
            </Link>
            <Link className="button button--soft" href="#privacy">
              Privacidade
            </Link>
          </div>

          <DocumentBlock id="terms" title="Termos de uso" doc={terms} />
          <DocumentBlock id="privacy" title="Politica de privacidade" doc={privacy} />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
