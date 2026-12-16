import { LanguagePicker } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import Link from "next/link";
import Image from "next/image";

const cms = "https://luiz-bella-artes.net";

export async function PulsoHeader() {
  const { t } = await getI18n();

  return <header className="site-header container">
    <PulsoBrand />
    <nav aria-label={t("Navegação principal")}>
      <Link href="/timeline">{t("Conversas")}</Link>
      <Link href="/nova-fase">{t("Nova fase")}</Link>
      <Link href="/solos/pulso/feed">{t("Minha conta")}</Link>
      <a className="cms-nav-link" href={`${cms}/?utm_source=pulso&utm_medium=referral&utm_campaign=universo_lbartes&utm_content=header`}>{t("Universo LBArtes")} <span aria-hidden="true">↗</span></a>
      <LanguagePicker />
    </nav>
  </header>;
}

export async function LBArtesDiscovery() {
  const { t } = await getI18n();

  return <section className="lbartes-discovery" aria-labelledby="lbartes-discovery-title">
    <p className="section-kicker">{t("Do mesmo universo")}</p>
    <span className="discovery-monogram" aria-hidden="true">LB<span>Artes</span><i>↗</i></span>
    <h2 id="lbartes-discovery-title">{t("A conversa vira criação.")}</h2>
    <p>{t("Estampas, livros e arte de Luiz. Colab55 no Brasil e Zazzle no exterior.")}</p>
    <a className="btn discovery-cta" href={`${cms}/?utm_source=pulso&utm_medium=referral&utm_campaign=universo_lbartes&utm_content=discovery`}>{t("Explorar a LBArtes")} <span aria-hidden="true">↗</span></a>
    <a className="discovery-note" href={`${cms}/blog-alternativo?utm_source=pulso&utm_medium=referral&utm_campaign=universo_lbartes&utm_content=blog`}>{t("Uma pausa para o blog")} <span aria-hidden="true">→</span></a>
  </section>;
}

export async function PulsoBrand() {
  const { t } = await getI18n();

  return (
    <Link className="pulso-brand" href="/" aria-label={t("Pulso — página inicial")}>
      <Image className="pulso-brand-mark" src="/pulso-logo.svg" alt="" width={48} height={48} unoptimized priority />
      <span>
        <strong>Pulso</strong>
        <small>{t("LBArtes Luiz · cultura e conversa")}</small>
      </span>
    </Link>
  );
}

export async function PulsoCredits() {
  const { t } = await getI18n();

  return (
    <footer className="pulso-credits">
      <a href={`${cms}/?utm_source=pulso&utm_medium=referral&utm_campaign=universo_lbartes&utm_content=footer`}>{t("Um projeto LBArtes Luiz ↗")}</a>
      <Link href="/ajuda">{t("Ajuda e atendimento")}</Link>
      <span aria-hidden="true">·</span>
      <span>{t("Co-participação técnica e criativa: Luigi, inteligência artificial da OpenClaw")}</span>
    </footer>
  );
}
