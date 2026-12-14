import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;

describe.skipIf(!email || !password)("Storage para admin", () => {
  it("admin consegue apagar de verdade uma foto que enviou", async () => {
    const admin = createClient(url, key, { auth: { persistSession: false } });
    const { error: loginError } = await admin.auth.signInWithPassword({ email: email!, password: password! });
    expect(loginError).toBeNull();

    const path = `teste-integracao/${Date.now()}.png`;
    const png = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
    const { error: upError } = await admin.storage.from("product-images").upload(path, png, { contentType: "image/png" });
    expect(upError).toBeNull();

    const { data: removed, error: rmError } = await admin.storage.from("product-images").remove([path]);
    expect(rmError).toBeNull();
    expect(removed).toHaveLength(1);

    const { data: listed } = await admin.storage.from("product-images").list("teste-integracao");
    expect((listed ?? []).some((o) => path.endsWith(o.name))).toBe(false);
  });
});
