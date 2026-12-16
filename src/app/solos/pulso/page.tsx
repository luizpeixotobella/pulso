import { getI18n } from "@/i18n/server";
import Link from "next/link";
import { LBArtesDiscovery } from "@/components/pulso-brand";
export const metadata = { title: "Conheça o Pulso", description: "Uma comunidade de conteúdo geral com cadastro autônomo, conversa cronológica e revisão humana.", alternates: { canonical: "/solos/pulso" } };
export default async function PulsoPage() {
  const { t } = await getI18n();
 return <main className="container">
<section className="panel conversation-hero"><p className="section-kicker">{t("Pulso · uma iniciativa LBArtes Luiz")}</p><h1>{t("Gente, ideias e uma conversa que vale a pena.")}</h1><p>{t("Uma comunidade de conteúdo geral. Leia sem conta; para participar, crie sua conta, confirme o email e aceite as regras. Sem convite ou aprovação individual.")}</p><div className="action-row"><Link className="btn primary" href="/solos/pulso/entrar">{t("Quero participar")}</Link><Link className="btn" href="/timeline">{t("Ler a timeline")}</Link></div></section>
<div className="grid" style={{ marginBottom: 24 }}><section className="panel"><h2>{t("Entrada simples")}</h2><p>{t("Cadastro independente de 17 anos ou mais, por declaração e aceite registrado. Para até 16 anos, o vínculo com responsável ainda precisa ser implementado; não declare uma idade diferente da sua.")}</p></section><section className="panel"><h2>{t("Publicação com cuidado")}</h2><p>{t("Posts e comentários só aparecem após revisão humana. Não há conteúdo adulto, mensagens privadas ou rolagem infinita na comunidade.")}</p></section><section className="panel"><h2>{t("Uma conversa só")}</h2><p>{t("Os mesmos posts públicos, respostas e reações dentro e fora da conta. O piloto privado antigo continua separado e protegido.")}</p></section></div>
<div className="action-row" style={{ marginBottom: 24 }}><Link className="btn" href="/solos/pulso/regras">{t("Regras")}</Link><Link className="btn" href="/solos/pulso/seguranca">{t("Centro de Segurança")}</Link><Link className="btn" href="/privacy-policy">{t("Privacidade")}</Link></div><LBArtesDiscovery />
</main>; }
