import { getI18n } from "@/i18n/server";
import Link from "next/link";
import { getPulsoAlphaAccess } from "@/lib/pulso-alpha";
import { createClient } from "@/lib/supabase/server";
import SafetyProfileClient from "./safety-profile-client";

export const metadata = {
  title: "Centro de Segurança do Pulso",
  description: "Conheça as proteções, limites de acesso e canais de revisão humana da Alpha do Pulso.",
  alternates: { canonical: "/solos/pulso/seguranca" },
};

const protections = [
  "A comunidade é de conteúdo geral. Cadastro independente: declaração de 17 anos ou mais; até 16 anos depende de vínculo com responsável, ainda não disponível.",
  "Na comunidade, conta com email confirmado e aceite registrado libera a entrada sem convite ou aprovação individual. Isso não é verificação de idade; o piloto privado antigo continua restrito.",
  "Mensagens privadas ficam desativadas para todos. Não há compartilhamento de localização nem descoberta irrestrita.",
  "Recomendação personalizada e perfilamento comercial ficam desligados por padrão.",
  "Regras locais barram aliciamento, contato externo, dados pessoais, ameaças e risco sexual infantil antes da IA.",
  "A IA faz triagem, mas todo post espera pré-moderação humana. Se qualquer camada falhar, o conteúdo não é liberado.",
  "Bloqueio, denúncia, exclusão e minimização de dados fazem parte do núcleo do produto.",
];

export default async function PulsoSafetyPage() {
  const { t } = await getI18n();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const access = user ? await getPulsoAlphaAccess(user.id) : null;
  const { data: profile } = user ? await supabase.from("pulso_safety_profiles").select("age_band,age_assurance,status,can_publish,safety_mode").eq("user_id", user.id).maybeSingle() : { data: null };

  return (
    <main className="container">
      <section className="panel solos-hero" style={{ marginBottom: 16 }}><p className="section-kicker">{t("Security first")}</p><h1>{t("Centro de Segurança do Pulso")}</h1><p>{t("Proteção integral, melhor interesse e privacidade por padrão. Comunidade de conteúdo geral com cadastro autônomo, revisão humana e piloto privado separado.")}</p><div className="action-row"><Link className="btn" href="/solos/pulso/feed">{t("Abrir feed seguro")}</Link><Link className="btn" href="/solos/pulso/regras">{t("Regras da comunidade")}</Link><Link className="btn" href="/privacy-policy">{t("Privacidade")}</Link><Link className="btn primary" href="/admin/pulso/seguranca">{t("Console do operador · autorizar publicações")}</Link></div></section>
      <section className="grid" style={{ marginBottom: 16 }}>{protections.map((item) => <article className="panel" key={item}><p>{item}</p></article>)}</section>
      {profile && access?.isVerifiedMember ? <section className="panel" style={{ marginBottom: 16 }}><h2>{t("Seu modo atual")}</h2><p>{t("Aferição:")} {profile.age_assurance} {t("· modo:")} {profile.safety_mode} {t("· participação social:")} {profile.can_publish && profile.age_assurance === "verified_adult" ? t("adulto verificado") : t("não habilitada")}.</p></section> : null}
      {user ? <SafetyProfileClient communityOnly={!access?.isVerifiedMember} /> : <section className="panel"><h2>{t("Entre para configurar sua proteção")}</h2><Link className="btn primary" href="/login?next=/solos/pulso/seguranca">{t("Entrar")}</Link></section>}
      <section className="panel" style={{ marginTop: 16 }}><h2>{t("Ajuda imediata")}</h2><p>{t("Se houver perigo atual, procure os serviços de emergência locais. No Brasil: Disque 100 para violações de direitos humanos; 190 em emergência policial; 188 para apoio emocional do CVV. Denúncias dentro do Pulso ocultam preventivamente riscos infantis graves.")}</p></section>
    </main>
  );
}
