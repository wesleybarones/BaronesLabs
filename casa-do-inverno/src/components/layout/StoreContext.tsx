"use client";

import { createContext, useContext } from "react";
import { SITE } from "@/lib/site";

const StoreContext = createContext<{ whatsapp: string }>({ whatsapp: SITE.whatsapp });

export function StoreProvider({ whatsapp, children }: { whatsapp: string; children: React.ReactNode }) {
  return <StoreContext.Provider value={{ whatsapp }}>{children}</StoreContext.Provider>;
}

/** Número de WhatsApp da loja (das configurações do painel). */
export function useStoreWhatsApp() {
  return useContext(StoreContext).whatsapp;
}
