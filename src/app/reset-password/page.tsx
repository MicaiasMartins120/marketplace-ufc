"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useState, useTransition } from "react";
import { clientApiFetch } from "@/lib/client-api";
import { SiteFooter, SiteHeader } from "@/components/ui";

export default function ResetPasswordPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submitAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    setError(null);
    setMessage(null);

    startTransition(async () => {
      try {
        await clientApiFetch("/api/auth/reset-password", {
          method: "POST",
          body: JSON.stringify({
            email: String(formData.get("email") ?? "").trim(),
          }),
        });

        setMessage("Se o e-mail existir, você receberá instruções para redefinir a senha.");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Não foi possível iniciar a recuperação.");
      }
    });
  }

  return (
    <div className="app-shell">
      <SiteHeader />
      <main className="page">
        <div className="container" style={{ maxWidth: 600 }}>
          <section className="auth-panel" style={{ margin: "0 auto" }}>
            <p className="section-title">Recuperar senha</p>
            <h1 className="hero__title" style={{ fontSize: "2.2rem" }}>
              Envie o link para seu e-mail institucional.
            </h1>
            <p className="hero__text">
              Informe o e-mail cadastrado e aguarde as instruções de redefinição. Se a conta existir, você receberá
              o próximo passo por e-mail.
            </p>

            <form className="form-stack" onSubmit={submitAction}>
              <div className="field">
                <label className="field__label" htmlFor="email">
                  E-mail institucional
                </label>
                <input
                  className="input"
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nome.sobrenome@alu.ufc.br"
                  required
                />
              </div>

              {error ? (
                <div className="callout" style={{ background: "var(--error-soft)", borderColor: "rgba(186,26,26,0.15)" }}>
                  <strong style={{ color: "var(--error)" }}>{error}</strong>
                </div>
              ) : null}

              {message ? (
                <div className="callout">
                  <strong style={{ color: "var(--primary)" }}>{message}</strong>
                </div>
              ) : null}

              <button className="button button--primary" type="submit" disabled={isPending}>
                {isPending ? "Enviando..." : "Enviar instruções"}
              </button>

              <div className="form-actions">
                <Link className="help-link" href="/login">
                  Voltar para o login
                </Link>
              </div>
            </form>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
