import {redirect} from "next/navigation";
import {LoginForm} from "@/components/admin/LoginForm";
import {hasSession} from "@/lib/auth/session";

export default async function LoginPage() {
  if (await hasSession()) redirect("/admin");

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-5 py-16">
      <p className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-muted">Soléa</p>
      <h1 className="mt-3 font-display text-5xl text-sage">Contenu du site</h1>
      <p className="mt-4 text-lg">Entrez le mot de passe pour modifier les textes et les photos.</p>
      <div className="mt-8">
        <LoginForm />
      </div>
    </main>
  );
}
