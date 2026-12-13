import { signOut } from "../actions/auth";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { Logo } from "@/components/brand/Logo";
import { getAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

function SignOutButton() {
  return (
    <form action={signOut}>
      <button type="submit" className="border border-ink/30 px-3 py-2 text-xs uppercase tracking-widest">Sair</button>
    </form>
  );
}

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  if (!admin) {
    return (
      <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 px-5 text-center">
        <h1 className="title-serif text-3xl">Acesso não autorizado</h1>
        <p className="text-ink-soft">Esta conta não tem permissão para gerenciar a loja. Fale com quem administra o site.</p>
        <SignOutButton />
      </main>
    );
  }
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Logo size="sm" />
          <SignOutButton />
        </div>
        <AdminTabs />
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6 pb-24">{children}</main>
    </>
  );
}
