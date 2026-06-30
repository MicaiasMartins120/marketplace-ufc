"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { SiteFooter, SiteHeader } from "@/components/ui";

export default function ResetPasswordConfirmPage() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submitAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "").trim();
    const confirm = String(formData.get("confirm") ?? "").trim();

    setError(null);
    setMessage(null);

    if (password.length < 8) {
      setError("A nova senha precisa ter ao menos 8 caracteres.");
      return;
    }

    if (password !== confirm) {
      setError("As senhas não coincidem.");
      return;
    }

    startTransition(async () => {
      try {
        const supabase = createClient();
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;

        setMessage("Senha alterada com sucesso. Você pode entrar novamente.");
        router.push("/login");
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Não foi possível alterar a senha.");
      }
    });
  }

  return (
    <div className="app-shell">
      <SiteHeader />
      <main className="page">
        <div className="container" style={{ maxWidth: 600 }}>
          <section className="auth-panel" style={{ margin: "0 auto" }}>
            <p className="section-title">Nova senha</p>
            <h1 className="hero__title" style={{ fontSize: "2.2rem" }}>
              Defina a sua nova senha.
            </h1>
            <p className="hero__text">
              Depois de clicar no link enviado por e-mail, use esta tela para criar uma nova senha para sua conta.
            </p>

            <form className="form-stack" onSubmit={submitAction}>
              <div className="field">
                <label className="field__label" htmlFor="password">
                  Nova senha
                </label>
                <input className="input" id="password" name="password" type="password" minLength={8} required />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="confirm">
                  Confirmar nova senha
                </label>
                <input className="input" id="confirm" name="confirm" type="password" minLength={8} required />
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
                {isPending ? "Salvando..." : "Salvar nova senha"}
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
