"use client";

import { useActionState } from "react";
import { Logo } from "@/components/brand/Logo";
import { signIn, type LoginState } from "../actions/auth";

export default function LoginPage() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, { error: null });
  const field = "mt-1 w-full border border-ink/25 bg-white px-3 py-3 text-base focus:border-ink focus:outline-none";
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5">
      <div className="mb-10 text-center"><Logo size="md" /></div>
      <h1 className="title-serif text-center text-3xl">Painel da loja</h1>
      <form action={action} className="mt-8 space-y-4">
        <div>
          <label htmlFor="email" className="eyebrow text-ink-soft">E-mail</label>
          <input id="email" name="email" type="email" autoComplete="email" required className={field} />
        </div>
        <div>
          <label htmlFor="password" className="eyebrow text-ink-soft">Senha</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className={field} />
        </div>
        {state.error && <p role="alert" className="text-sm font-semibold text-[#9b2c1f]">{state.error}</p>}
        <button type="submit" disabled={pending} className="h-12 w-full bg-ink text-xs font-semibold uppercase tracking-[0.2em] text-cream disabled:opacity-50">
          {pending ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </main>
  );
}
