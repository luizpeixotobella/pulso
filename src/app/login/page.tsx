import { getI18n } from "@/i18n/server";
import Link from "next/link";
import { safeAuthNext } from "@/lib/auth-next";
import LoginForm from "./login-form";

export const metadata = {
  title: "Entrar",
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { t } = await getI18n();

  const { next } = await searchParams;
  const nextPath = safeAuthNext(next ?? "/solos/pulso/feed");
  return (
    <main className="container auth-page">
      <section className="panel auth-panel">
        <p className="section-kicker">{t("Pulso · acesso seguro")}</p>
        <h1>{t("Entrar no Pulso")}</h1>
        <p>{t("Use sua conta LBArtes. Depois do login, você volta para a etapa em que estava.")}</p>
        <LoginForm nextPath={nextPath} />
        <div className="action-row" style={{ marginTop: 12 }}>
          <Link className="btn" href={`/cadastro?next=${encodeURIComponent(nextPath)}`}>{t("Criar conta")}</Link>
          <Link className="btn" href="/solos/pulso/regras">{t("Ler regras")}</Link>
        </div>
      </section>
    </main>
  );
}
