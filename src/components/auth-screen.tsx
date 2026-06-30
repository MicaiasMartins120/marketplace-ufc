"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { clientApiFetch } from "@/lib/client-api";
import { Icon, SiteFooter, SiteHeader } from "@/components/ui";

type AuthTab = "login" | "register";

type Props = {
  tab?: AuthTab;
  defaultTab?: AuthTab;
  next?: string;
};

function AuthTabs({ value, onChange }: { value: AuthTab; onChange: (tab: AuthTab) => void }) {
  return (
    <div className="tabs">
      <button className={value === "login" ? "is-active" : ""} type="button" onClick={() => onChange("login")}>
        Entrar
      </button>
      <button className={value === "register" ? "is-active" : ""} type="button" onClick={() => onChange("register")}>
        Cadastrar
      </button>
    </div>
  );
}

type AuthError = {
  error?: string;
  message?: string;
};

export function AuthScreen({ tab, defaultTab = "login", next = "/products" }: Props) {
  const router = useRouter();
  const [currentTab, setCurrentTab] = useState<AuthTab>(tab ?? defaultTab);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onLogin(formData: FormData) {
    const payload = {
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
    };

    await clientApiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async function onRegister(formData: FormData) {
    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      whatsapp: String(formData.get("whatsapp") ?? "").replace(/\D/g, ""),
      course: String(formData.get("course") ?? "").trim() || undefined,
      campus: String(formData.get("campus") ?? ""),
      consent: formData.get("consent") === "on",
    };

    await clientApiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  function submitAction(formData: FormData) {
    setError(null);
    setStatus(null);

    startTransition(async () => {
      try {
        if (currentTab === "login") {
          await onLogin(formData);
          router.push(next);
          router.refresh();
          return;
        }

        await onRegister(formData);
        setStatus("Conta criada. Verifique o e-mail institucional para concluir o acesso.");
        setCurrentTab("login");
      } catch (err) {
        const typed = err as AuthError;
        setError(typed.error ?? typed.message ?? "Não foi possível concluir a operação.");
      }
    });
  }

  return (
    <div className="app-shell">
      <SiteHeader />
      <main className="page">
        <div className="container" style={{ maxWidth: 960 }}>
          <section className="auth-layout">
            <aside className="auth-aside">
              <h1 className="auth-aside__title">Marketplace UFC</h1>
              <p className="auth-aside__text">A economia circular acadêmica da Universidade Federal do Ceará.</p>

              <div className="auth-features">
                <div className="auth-feature">
                  <Icon className="auth-feature__icon" name="shield" />
                  <span>Exclusivo para estudantes e servidores com e-mail institucional.</span>
                </div>
                <div className="auth-feature">
                  <Icon className="auth-feature__icon" name="handshake" />
                  <span>Transações diretas e seguras entre a comunidade acadêmica.</span>
                </div>
                <div className="auth-feature">
                  <Icon className="auth-feature__icon" name="school" />
                  <span>Livros, laboratório, eletrônicos e serviços em um só lugar.</span>
                </div>
              </div>

              <div className="auth-illustration" aria-hidden="true">
                <div className="auth-illustration__shape" />
              </div>
            </aside>

            <section className="auth-panel">
              <AuthTabs value={currentTab} onChange={setCurrentTab} />

              <form className="form-stack" action={submitAction}>
                {currentTab === "register" ? (
                  <>
                    <div className="field">
                      <label className="field__label" htmlFor="name">
                        Nome completo
                      </label>
                      <input className="input" id="name" name="name" autoComplete="name" placeholder="Seu nome completo" required />
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="register-email">
                        E-mail institucional
                      </label>
                      <input
                        className="input"
                        id="register-email"
                        name="email"
                        autoComplete="email"
                        placeholder="nome.sobrenome@alu.ufc.br"
                        required
                      />
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="whatsapp">
                        WhatsApp
                      </label>
                      <input
                        className="input"
                        id="whatsapp"
                        name="whatsapp"
                        autoComplete="tel"
                        inputMode="numeric"
                        placeholder="5588999999999"
                        required
                      />
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="course">
                        Curso
                      </label>
                      <input className="input" id="course" name="course" placeholder="Ex.: Engenharia de Computação" />
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="campus">
                        Campus
                      </label>
                      <select className="select" id="campus" name="campus" defaultValue="PICI" required>
                        <option value="PICI">Pici</option>
                        <option value="BENFICA">Benfica</option>
                        <option value="PORANGABUCU">Porangabuçu</option>
                        <option value="RUSSAS">Russas</option>
                        <option value="QUIXADA">Quixadá</option>
                        <option value="SOBRAL">Sobral</option>
                        <option value="CRATEUS">Crateús</option>
                        <option value="OUTRO">Outro</option>
                      </select>
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="register-password">
                        Senha
                      </label>
                      <input
                        className="input"
                        id="register-password"
                        name="password"
                        autoComplete="new-password"
                        type="password"
                        placeholder="Crie uma senha segura"
                        required
                      />
                    </div>
                    <label className="filter-item" style={{ alignItems: "flex-start" }}>
                      <input type="checkbox" name="consent" required />
                      <span>Aceito os termos de uso e a política de privacidade.</span>
                    </label>
                  </>
                ) : (
                  <>
                    <div className="field">
                      <label className="field__label" htmlFor="email">
                        E-mail institucional
                      </label>
                      <input
                        className="input"
                        id="email"
                        name="email"
                        autoComplete="email"
                        placeholder="nome.sobrenome@alu.ufc.br"
                        required
                      />
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="password">
                        <span>Senha</span>
                        <Link className="help-link" href="/reset-password">
                          Esqueci a senha
                        </Link>
                      </label>
                      <input
                        className="input"
                        id="password"
                        name="password"
                        autoComplete="current-password"
                        type="password"
                        placeholder="Digite sua senha"
                        required
                      />
                    </div>
                  </>
                )}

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

                <button className="button button--primary" type="submit" style={{ width: "100%", minHeight: 52, borderRadius: 12 }} disabled={isPending}>
                  {isPending ? <span className="spinner" /> : currentTab === "register" ? "Criar conta" : "Entrar na conta"}
                </button>

                <div className="form-actions">
                  <p className="muted" style={{ margin: 0 }}>
                    {currentTab === "register" ? "Já possui conta?" : "Dificuldades no acesso?"}
                  </p>
                  <Link className="help-link" href={currentTab === "register" ? "/login" : "/legal"}>
                    {currentTab === "register" ? "Entrar" : "Contatar suporte acadêmico"}
                  </Link>
                </div>
              </form>
            </section>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
