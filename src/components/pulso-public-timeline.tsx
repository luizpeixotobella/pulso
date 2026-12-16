import { getI18n } from "@/i18n/server";
import Link from "next/link";
import { PostCard } from "@/app/solos/pulso/feed/feed-client";
import { getPublicPulsoPosts } from "@/lib/pulso-public";
import { LBArtesDiscovery } from "@/components/pulso-brand";

export default async function PulsoPublicTimeline({ before }: { before?: string }) {
  const { t } = await getI18n();

  let feed: Awaited<ReturnType<typeof getPublicPulsoPosts>> | null = null;
  try { feed = await getPublicPulsoPosts(before); } catch { /* explicit unavailable state below */ }
  return <main className="container">
    <section className="panel conversation-hero">
      <p className="section-kicker"><span className="presence-dot" aria-hidden="true" /> {t("Pulso · conversa aberta")}</p>
      <h1>{t("O que está pulsando?")}</h1>
      <p className="hero-description">{t("Ideias que encontram gente. Conversas que ganham ritmo.")}</p>
      <p>{t("Leia sem criar conta e participe com seu perfil. É a mesma conversa, dentro e fora da sua conta. O que é privado continua privado.")}</p>
      <div className="action-row"><Link className="btn primary" href="/solos/pulso/entrar">{t("Quero participar")} <span aria-hidden="true">→</span></Link><Link className="btn" href="/login?next=/solos/pulso/feed">{t("Já tenho conta")}</Link></div>
    </section>
    <div className="conversation-layout"><div>
    <div className="feed-heading"><h2>{t("Na conversa")}</h2><span>{t("Mais recentes primeiro")}</span></div>
    <section aria-label={t("Publicações públicas")} style={{ display: "grid", gap: 16 }}>
      {!feed ? <article className="panel" role="status"><h2>{t("Não foi possível carregar a timeline agora.")}</h2><p>{t("Tente novamente em instantes.")}</p><Link className="btn" href="/timeline">{t("Atualizar timeline")}</Link></article> : null}
      {feed && !feed.posts.length ? <article className="panel"><h2>{before ? t("Fim deste lote") : t("A conversa pública começa aqui.")}</h2><p>{before ? t("Não há mais publicações neste período.") : t("As publicações aparecerão aqui quando forem liberadas para leitura pública.")}</p></article> : null}
      {feed?.posts.map(post => <PostCard key={post.id} post={post} canInteract={false} readOnly />)}
    </section>
    <div className="action-row" style={{ marginTop: 16 }}>{feed?.nextCursor ? <Link className="btn" href={`/timeline?before=${encodeURIComponent(feed.nextCursor)}`}>{t("Ver publicações anteriores")}</Link> : feed?.posts.length ? <p>{t("Você chegou ao fim da timeline pública.")}</p> : null}{before ? <Link className="btn" href="/timeline">{t("Voltar às mais recentes")}</Link> : null}</div>
    </div><aside className="conversation-aside" aria-label={t("Além da conversa")}>
      <LBArtesDiscovery />
      <div className="conversation-note"><p className="section-kicker">{t("No seu ritmo")}</p><p>{t("Feed cronológico, sem rolagem infinita. Respostas passam por revisão humana.")}</p><Link href="/solos/pulso/regras">{t("Nossas regras")} <span aria-hidden="true">→</span></Link></div>
    </aside></div>
  </main>;
}
