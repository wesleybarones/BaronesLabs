"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Result = { ok: true } | { ok: false; error: string };

/** Roda uma server action, mostra o resultado e recarrega os dados da página. */
export function useAdminAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const run = (fn: () => Promise<Result>, okText: string, after?: () => void) => {
    setMsg(null);
    start(async () => {
      try {
        const res = await fn();
        if (!res.ok) return setMsg({ ok: false, text: res.error });
        after?.();
        router.refresh();
        setMsg({ ok: true, text: okText });
      } catch {
        setMsg({ ok: false, text: "Algo deu errado. Verifique a conexão e tente de novo." });
      }
    });
  };
  const message = msg && (
    <p role={msg.ok ? "status" : "alert"} className={`border p-3 text-sm ${msg.ok ? "border-green-700 bg-green-50 text-green-800" : "border-red-700 bg-red-50 text-red-800"}`}>{msg.text}</p>
  );
  return { run, pending, message, setMsg };
}
