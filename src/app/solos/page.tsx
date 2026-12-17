import { getI18n } from "@/i18n/server";
import Link from "next/link";

export const metadata = {
  title: "SolOS e Pulso",
  description: "Conheça o SolOS e o Pulso: um ecossistema experimental com foco em agência humana, participação consentida e segurança.",
  alternates: { canonical: "/solos" },
};

export default async function SolosPage() {
  const { t } = await getI18n();

  return (
    <main className="container">
      <section className="panel solos-hero" style={{ marginBottom: 16 }}>
        <p className="section-kicker">{t("SolOS · Pulso")}</p>
        <h1>{t("Um ambiente vivo para agência, cuidado e participação humana.")}</h1>
        <p>
          {t("O Pulso é a superfície social experimental do ecossistema SolOS: uma comunidade de conteúdo geral, com entrada autônoma e consentido e pré-moderado para transformar conversa humana em contexto útil.")}
        </p>
        <div className="action-row" style={{ marginTop: 14 }}>
          <Link className="btn primary" href="/solos/pulso">{t("Abrir o Pulso")}</Link>
          <Link className="btn" href="/solos/pulso/entrar">{t("Ver como participar")}</Link>
          <Link className="btn" href="/solos/pulso/regras">{t("Ler as regras")}</Link>
        </div>
      </section>

      <section className="grid" style={{ marginBottom: 16 }}>
        <article className="panel">
          <p className="section-kicker">SolOS</p>
          <h2>{t("Operating layer com limites legíveis")}</h2>
          <p>{t("Identidade, aprovações, agentes e aplicações evoluem juntos, com decisões humanas auditáveis.")}</p>
          <a className="btn" href="https://github.com/luizpeixotobella/solos" target="_blank" rel="noreferrer">
            {t("Ver o repositório SolOS")}
          </a>
        </article>
        <article className="panel">
          <p className="section-kicker">Pulso</p>
          <h2>{t("Sinais com consentimento")}</h2>
          <p>{t("Posts, imagens leves, comentários e reações ficam sujeitos a regras, consentimento e revisão humana.")}</p>
          <div className="action-row">
            <Link className="btn" href="/solos/pulso/seguranca">{t("Centro de Segurança")}</Link>
            <Link className="btn" href="/privacy-policy">{t("Privacidade")}</Link>
          </div>
        </article>
      </section>

      <section className="panel">
        <p className="section-kicker">{t("Integração")}</p>
        <h2>{t("Coeso por fora, modular por dentro")}</h2>
        <p>
          {t("O Pulso permanece uma experiência própria, mas conversa com a visão do SolOS por meio de contratos explícitos: consentimento, value loop, créditos de utilidade, agentes identificados e trilhas de segurança.")}
        </p>
        <div className="action-row">
          <Link className="btn primary" href="/solos/pulso/feed">{t("Abrir feed")}</Link>
          <Link className="btn" href="/solos/pulso/recompensas">{t("Ver Pulso Credits")}</Link>
          <Link className="btn" href="/roadmap">{t("Ver roadmap")}</Link>
        </div>
      </section>
    </main>
  );
}
