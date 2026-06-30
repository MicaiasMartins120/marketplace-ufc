import Link from "next/link";
import { Icon, SiteFooter, SiteHeader } from "@/components/ui";

export default function HomePage() {
  return (
    <div className="app-shell">
      <SiteHeader active="home" />

      <main className="page">
        <div className="container">
          {/* Hero */}
          <section className="hero">
            <div>
              <p className="section-title">Marketplace UFC</p>
              <h1 className="hero__title">Um espaço da UFC para comprar, vender e trocar com confiança.</h1>
              <p className="hero__text">
                A plataforma foi pensada para a comunidade acadêmica, com acesso institucional, comunicação direta e
                regras claras de uso.
              </p>

              <div className="section section--tight" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <Link className="button button--primary" href="/register" style={{ minWidth: 160, justifyContent: "center" }}>
                  Criar conta
                </Link>
                <Link className="button button--secondary" href="/login" style={{ minWidth: 120, justifyContent: "center" }}>
                  Entrar
                </Link>
              </div>
            </div>

            <div className="hero__meta">
              <div className="hero__meta-card">
                <Icon name="shield" />
                <span>
                  <strong>Comunidade UFC</strong>
                  <br />
                  Entrada com e-mail institucional
                </span>
              </div>
              <div className="hero__meta-card">
                <Icon name="handshake" />
                <span>
                  <strong>Login obrigatório</strong>
                  <br />
                  Anúncios liberados após autenticação
                </span>
              </div>
            </div>
          </section>

          {/* Como funciona */}
          <section className="section">
            <div className="content__header">
              <div>
                <p className="section-title">Como funciona</p>
                <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.7rem", fontWeight: 800 }}>De forma simples</h2>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18 }}>
              <article className="mini-card animate-in animate-delay-1">
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--primary-soft)", display: "grid", placeItems: "center", color: "var(--primary-strong)", marginBottom: 14 }}>
                  <Icon name="user" />
                </div>
                <h3 className="mini-card__title">1. Crie sua conta</h3>
                <p className="muted" style={{ marginBottom: 0 }}>
                  Use seu e-mail institucional da UFC para liberar o acesso ao sistema.
                </p>
              </article>
              <article className="mini-card animate-in animate-delay-2">
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--secondary-soft)", display: "grid", placeItems: "center", color: "var(--secondary-soft-text)", marginBottom: 14 }}>
                  <Icon name="search" />
                </div>
                <h3 className="mini-card__title">2. Entre no ambiente</h3>
                <p className="muted" style={{ marginBottom: 0 }}>
                  Após o login, você acessa o catálogo, seu perfil e as ferramentas da conta.
                </p>
              </article>
              <article className="mini-card animate-in animate-delay-3">
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--success-soft)", display: "grid", placeItems: "center", color: "var(--success-soft-text)", marginBottom: 14 }}>
                  <Icon name="handshake" />
                </div>
                <h3 className="mini-card__title">3. Negocie com segurança</h3>
                <p className="muted" style={{ marginBottom: 0 }}>
                  O contato fica centralizado e a plataforma mantém moderação e histórico da conta.
                </p>
              </article>
            </div>
          </section>

          {/* Info */}
          <section className="section">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18 }}>
              <article className="mini-card animate-in animate-delay-1">
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--primary-soft)", display: "grid", placeItems: "center", color: "var(--primary-strong)", marginBottom: 14 }}>
                  <Icon name="school" />
                </div>
                <h3 className="mini-card__title">Quem pode usar</h3>
                <p className="muted" style={{ marginBottom: 0 }}>
                  Estudantes e servidores vinculados à UFC, com acesso mediante autenticação.
                </p>
              </article>
              <article className="mini-card animate-in animate-delay-2">
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--secondary-soft)", display: "grid", placeItems: "center", color: "var(--secondary-soft-text)", marginBottom: 14 }}>
                  <Icon name="star" />
                </div>
                <h3 className="mini-card__title">O que existe no sistema</h3>
                <p className="muted" style={{ marginBottom: 0 }}>
                  Login, cadastro, perfil, criação de anúncio, moderação e páginas legais.
                </p>
              </article>
            </div>
          </section>

          {/* CTA */}
          <section className="section" style={{ textAlign: "center", padding: "48px 0 24px" }}>
            <p className="section-title">Pronto para começar?</p>
            <h2 style={{ margin: "0 0 8px", color: "var(--primary)", fontSize: "1.7rem", fontWeight: 800 }}>
              Junte-se à comunidade acadêmica
            </h2>
            <p className="muted" style={{ marginBottom: 20, maxWidth: "44ch", marginInline: "auto" }}>
              Crie sua conta gratuitamente e comece a negociar com estudantes e servidores da UFC.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
              <Link className="button button--primary" href="/register" style={{ minWidth: 180, justifyContent: "center" }}>
                Criar minha conta
              </Link>
              <Link className="button button--soft" href="/products" style={{ minWidth: 160, justifyContent: "center" }}>
                Ver anúncios
              </Link>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
