/** Data de hoje (AAAA-MM-DD) no fuso de São Paulo. */
export function todayInSaoPaulo(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
}

/** O aviso vale até o fim do dia `until` em São Paulo; sem data, vale sempre. */
export function isSpecialHoursActive(until: string | null, now: Date): boolean {
  if (!until) return true;
  return todayInSaoPaulo(now) <= until;
}
