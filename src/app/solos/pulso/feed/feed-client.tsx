"use client";
import { useI18n } from "@/i18n/client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getPulsoEditorialVideo } from "@/lib/pulso-editorial-images";

export type PulsoFeedComment = {
  id: string; content: string; parentCommentId: string | null; depth: number;
  authorName: string; handle: string | null; own: boolean; agentDisclosure: string | null; createdAt: string;
};

export type PulsoFeedPost = {
  id: string; body: string | null; createdAt: string; own: boolean; authorName: string; handle: string | null;
  conversationId?: string; visibility?: "public" | "limited"; agentDisclosure?: string | null;
  imageAlt?: string; imageGenerated?: boolean; imageScreenshot?: boolean;
  topicTitle: string | null; imageUrl: string | null; imageBytes: number | null; commentsEnabled: boolean;
  original: null | { id: string; authorName: string; handle: string | null; body: string | null; imageUrl: string | null; imageBytes: number | null; imageAlt?: string; imageGenerated?: boolean; imageScreenshot?: boolean; createdAt: string };
  reactions: Record<string, number>; ownReactions: string[]; comments: PulsoFeedComment[];
};

type Topic = { id: string; title: string; prompt: string; endsAt: string | null; suggestedByGhost: boolean };
type Props = { communityOnly?: boolean; showComposer?: boolean; posts: PulsoFeedPost[]; topics: Topic[]; canRead: boolean; canPublish: boolean; canInteract: boolean; valueLoopConsent: boolean; accessReason: string; nextHref: string | null };

const reactionLabels: Record<string, string> = {
  like: "♥ Curti",
  thoughtful: "💡 Me fez pensar",
  curious: "◉ Quero entender",
  respectful_disagree: "↔ Discordo com respeito",
};

function PostText({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, index) => /^https?:\/\//.test(part)
    ? <a key={index} href={part} target="_blank" rel="noopener noreferrer">{part}</a>
    : part);
}

function formatBytes(bytes: number | null) {
  if (!bytes) return "";
  return bytes < 1024 ? `${bytes} B` : `${Math.round(bytes / 1024)} KB`;
}

function PulsoImage({ url, bytes, alt, generated = false, screenshot = false }: { url: string; bytes: number | null; alt?: string; generated?: boolean; screenshot?: boolean }) {
  const { t } = useI18n();

  return (
    <figure style={{ margin: "14px 0 0" }}>
      <Image src={url} alt={alt ?? "Imagem compartilhada no Pulso"} width={screenshot ? 1280 : generated ? 1536 : 1200} height={screenshot ? 960 : generated ? 1024 : 1200} unoptimized style={{ width: "100%", height: "auto", maxHeight: 720, objectFit: "contain", borderRadius: 16, background: "rgba(0,0,0,.18)" }} />
      <figcaption style={{ color: "var(--muted)", fontSize: 12, marginTop: 6 }}>{screenshot ? t("Captura real · Aurora 0.6 em QEMU") : generated ? "Ilustração gerada por IA · imagem simbólica, não registro documental" : `WebP privado · ${formatBytes(bytes)} · metadados removidos`}</figcaption>
    </figure>
  );
}

function CommentThread({ comments, parentId = null, onReply }: { comments: PulsoFeedComment[]; parentId?: string | null; onReply?: (comment: PulsoFeedComment) => void }) {
  const { t, locale } = useI18n();

  return (
    <div style={{ display: "grid", gap: 8 }}>
      {comments.filter((comment) => comment.parentCommentId === parentId).map((comment) => (
        <div key={comment.id} style={{ marginLeft: Math.min(comment.depth, 3) * 14 }}>
          <article className="comment-card">
            <div className="section-head">
              <strong>{comment.authorName}{comment.handle ? ` · @${comment.handle}` : ""}</strong>
              <small>{new Date(comment.createdAt).toLocaleString(locale, { timeZone: "America/Sao_Paulo" })}</small>
            </div>
            {comment.agentDisclosure ? <p style={{ color: "var(--accent-2)", fontSize: 12, margin: "4px 0" }}>◇ {comment.agentDisclosure} {t("· comentário patrocinado por adulto responsável")}</p> : null}
            <p style={{ whiteSpace: "pre-wrap" }}>{comment.content}</p>
            {onReply && comment.depth < 3 ? <button className="btn" type="button" onClick={() => onReply(comment)}>{t("Responder")}</button> : comment.depth >= 3 ? <small>{t("Profundidade máxima da conversa.")}</small> : null}
          </article>
          <CommentThread comments={comments} parentId={comment.id} onReply={onReply} />
        </div>
      ))}
    </div>
  );
}

export function postPermalink(id: string, isPublic: boolean) {
  return isPublic ? `/p/${encodeURIComponent(id)}` : `/solos/pulso/feed?post=${encodeURIComponent(id)}#post-${encodeURIComponent(id)}`;
}

export function PostShare({ id, isPublic }: { id: string; isPublic: boolean }) {
  const { t } = useI18n();

  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");
  const panelId = useId();
  const url = `https://pulso.rocks${postPermalink(id, isPublic)}`;
  const invite = "Entre na conversa no Pulso";
  async function copy() {
    setStatus("");
    try {
      await navigator.clipboard.writeText(url);
      setStatus(isPublic ? "Link copiado!" : "Link restrito copiado. Só participantes autorizados podem abrir.");
    } catch { setOpen(true); setStatus("Selecione o endereço abaixo para copiar manualmente."); }
  }
  async function nativeShare() {
    setStatus("");
    if (!navigator.share) { setStatus("Escolha uma rede ou copie o link abaixo."); return; }
    try { await navigator.share({ title: "Conversa no Pulso", text: invite, url }); }
    catch (error) { if (!(error && typeof error === "object" && "name" in error && error.name === "AbortError")) setStatus("Não foi possível abrir os aplicativos. Copie o link ou escolha uma rede abaixo."); }
  }
  const networks = [
    ["WhatsApp", `https://wa.me/?text=${encodeURIComponent(`${invite} ${url}`)}`],
    ["Telegram", `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(invite)}`],
    ["X", `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(invite)}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`],
  ];
  return <div className="post-share">
    <button className="btn" type="button" aria-expanded={open} aria-controls={panelId} onClick={() => { setOpen(!open); setStatus(""); }}>{isPublic ? t("↗ Compartilhar") : t("🔒 Link restrito")}</button>
    {open ? <div id={panelId} className="share-panel">
      {!isPublic ? <p>{t("Este post é privado. Copiar o link não abre seu conteúdo para outras pessoas.")}</p> : <><p>{t("Chame mais gente para esta conversa pública.")}</p><div className="action-row"><button className="btn" type="button" onClick={nativeShare}>{t("Mais aplicativos…")}</button>{networks.map(([label, href]) => <a className="btn" key={label} href={href} target="_blank" rel="noopener noreferrer">{label}</a>)}</div></>}
      <div className="share-copy"><label>{t("Link")} {isPublic ? t("da publicação") : t("restrito")}<input type="text" readOnly value={url} onFocus={event => event.target.select()} /></label><button className="btn primary" type="button" onClick={copy}>{t("Copiar link")}</button></div>
    </div> : null}
    {status ? <p className="share-status" role="status">{status}</p> : null}
  </div>;
}

export function PostCard({ post, canInteract, onMessage = () => {}, readOnly = false, allowRepost = true }: { post: PulsoFeedPost; canInteract: boolean; onMessage?: (message: string) => void; readOnly?: boolean; allowRepost?: boolean }) {
  const { t, locale } = useI18n();

  const router = useRouter();
  const [comment, setComment] = useState("");
  const [replyTo, setReplyTo] = useState<PulsoFeedComment | null>(null);
  const [busy, setBusy] = useState(false);
  const conversationId = post.conversationId ?? post.id;
  const isPublic = post.visibility === "public";
  const editorialVideo = getPulsoEditorialVideo(post.id, post.visibility);
  const conversationHref = postPermalink(conversationId, isPublic);
  const loginHref = `/login?next=${encodeURIComponent(conversationHref)}`;
  async function react(reaction: string) {
    if (!canInteract) return onMessage("Aceite a atualização Alpha 0.1 para reagir.");
    const response = await fetch("/api/solos/pulso/reactions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postId: conversationId, reaction }) });
    onMessage(response.ok ? "Sinal registrado — ele descreve o conteúdo, nunca o valor de uma pessoa." : "Não foi possível registrar o sinal.");
    if (response.ok) router.refresh();
  }
  async function sendComment(event: FormEvent) {
    event.preventDefault(); setBusy(true);
    const response = await fetch("/api/solos/pulso/comments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postId: conversationId, parentCommentId: replyTo?.id ?? null, content: comment, publicContext: isPublic }) });
    setBusy(false);
    if (response.status === 202) { setComment(""); setReplyTo(null); onMessage("Comentário recebido e oculto até a revisão humana."); return; }
    if (response.status === 422) { setComment(""); setReplyTo(null); onMessage("O comentário não entrou por segurança."); return; }
    const result = await response.json().catch(() => ({}));
    if (result.error === "public_context_required") return onMessage("Esta conversa é pública. Atualize a página e confira o aviso antes de responder.");
    onMessage("Não foi possível enviar o comentário agora.");
  }
  async function repost() {
    if (!canInteract) return onMessage("Aceite a atualização Alpha 0.1 para repassar.");
    const response = await fetch("/api/solos/pulso/reposts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postId: post.id }) });
    const result = await response.json().catch(() => ({})) as { error?: string };
    onMessage(response.ok ? "Repassado no Pulso." : result.error === "already_reposted" ? "Você já repassou este texto." : "Não foi possível repassar agora.");
    if (response.ok) router.refresh();
  }
  async function report(category: string) {
    await fetch("/api/solos/pulso/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postId: post.id, category }) });
    onMessage("Denúncia recebida. Riscos imediatos ficam ocultos preventivamente."); router.refresh();
  }
  async function block() {
    const response = await fetch("/api/solos/pulso/blocks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postId: post.id }) });
    onMessage(response.ok ? "Conta bloqueada para você." : "Não foi possível bloquear agora."); if (response.ok) router.refresh();
  }
  return (
    <article className="panel conversation-card" id={`post-${post.id}`}>
      <div className="section-head">
        <div><strong>{post.authorName}{post.handle ? ` · @${post.handle}` : ""}</strong>{post.original ? <small style={{ display: "block", color: "var(--accent-2)" }}>{t("repassou no Pulso")}</small> : null}</div>
        <Link aria-label={t("Link desta publicação")} href={conversationHref} style={{ fontSize: 12, color: "var(--muted)" }}>{new Date(post.createdAt).toLocaleString(locale, { timeZone: "America/Sao_Paulo" })}</Link>
      </div>
      <p className="section-kicker">{isPublic ? t("Conversa pública · visível sem login") : t("Piloto privado · acesso restrito")}</p>
      {post.agentDisclosure ? <p className="section-kicker">◇ {post.agentDisclosure} {t("· participação identificada de inteligência artificial")}</p> : null}
      {post.topicTitle ? <p className="section-kicker">{t("Tema ·")} {post.topicTitle}</p> : null}
      {editorialVideo ? (
        <figure style={{ margin: "16px 0" }}>
          <video controls playsInline preload="none" poster={post.imageUrl ?? undefined} style={{ display: "block", width: "100%", maxHeight: 720, borderRadius: 14, background: "#09131c" }}>
            <source src={editorialVideo.src} type="video/mp4" />
            {t("Seu navegador não reproduz o vídeo.")} <a href={editorialVideo.src}>{t("Abrir o filme")}</a>.
          </video>
          <figcaption style={{ color: "var(--muted)", fontSize: 12, lineHeight: 1.6, marginTop: 8 }}>{editorialVideo.caption}</figcaption>
        </figure>
      ) : null}
      {post.imageGenerated && post.imageUrl && !editorialVideo ? <PulsoImage url={post.imageUrl} bytes={post.imageBytes} alt={post.imageAlt} generated /> : null}
      {post.body ? <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}><PostText text={post.body} /></p> : null}
      {post.imageUrl && !post.imageGenerated ? <PulsoImage url={post.imageUrl} bytes={post.imageBytes} alt={post.imageAlt} generated={post.imageGenerated} screenshot={post.imageScreenshot} /> : null}
      {post.original ? (
        <div className="comment-card" style={{ marginTop: 12 }}>
          <strong>{post.original.authorName}{post.original.handle ? ` · @${post.original.handle}` : ""}</strong>
          {post.original.body ? <p style={{ whiteSpace: "pre-wrap" }}>{post.original.body}</p> : null}
          {post.original.imageUrl ? <PulsoImage url={post.original.imageUrl} bytes={post.original.imageBytes} alt={post.original.imageAlt} generated={post.original.imageGenerated} screenshot={post.original.imageScreenshot} /> : null}
        </div>
      ) : null}
      <div className="action-row reaction-row" style={{ marginTop: 14 }}>
        {Object.entries(reactionLabels).map(([type, label]) => <button key={type} className="btn" type="button" aria-pressed={post.ownReactions.includes(type)} disabled={!canInteract} onClick={() => react(type)} style={post.ownReactions.includes(type) ? { borderColor: "var(--accent-2)" } : undefined}>{label} · {post.reactions[type] ?? 0}</button>)}
        {allowRepost && canInteract && !post.own && !post.original ? <button className="btn" type="button" onClick={repost}>{t("⟳ Repassar")}</button> : null}
      </div>
      <PostShare id={conversationId} isPublic={isPublic} />
      <section style={{ marginTop: 16 }}>
        <h3>{post.comments.length} {post.comments.length === 1 ? t("comentário") : t("comentários")}</h3>
        <CommentThread comments={post.comments} onReply={canInteract && post.commentsEnabled ? (item) => { setReplyTo(item); setComment(""); } : undefined} />
        {canInteract && post.commentsEnabled ? (
          <form className="comment-form" onSubmit={sendComment} style={{ marginTop: 12 }}>
            {replyTo ? <p className="section-kicker">{t("Respondendo a")} {replyTo.authorName} {t("· nível")} {replyTo.depth + 1}/3 <button type="button" className="btn" onClick={() => setReplyTo(null)}>{t("Cancelar")}</button></p> : null}
            {isPublic ? <p role="note">{t("Sua resposta será pública, inclusive para quem não tem conta, após a revisão. Seu email e os dados privados do perfil não serão exibidos.")}</p> : null}
            <label>{replyTo ? t("Sua resposta") : t("Entre na conversa")}<textarea rows={3} maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} required /></label>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? t("Protegendo…") : t("Enviar para revisão")}</button>
          </form>
        ) : canInteract ? <p style={{ color: "var(--muted)", fontSize: 13 }}>{t("Comentários fechados neste post. O autor ainda não ativou a conversa Alpha 0.1.")}</p> : null}
      </section>
      {!canInteract && isPublic ? <Link className="btn" href={readOnly ? loginHref : "/solos/pulso/entrar"}>{t("Entrar para participar desta conversa")}</Link> : null}
      {canInteract && !post.own ? <div className="action-row" style={{ marginTop: 14 }}><button className="btn" type="button" onClick={() => report("harassment")}>{t("Denunciar")}</button><button className="btn" type="button" onClick={() => report("child_safety")}>{t("Risco infantil")}</button><button className="btn" type="button" onClick={block}>{t("Bloquear conta")}</button></div> : null}
    </article>
  );
}

export default function PulsoFeedClient({ communityOnly = false, showComposer = true, posts, topics, canRead, canPublish, canInteract, valueLoopConsent, accessReason, nextHref }: Props) {
  const { t, locale } = useI18n();

  const router = useRouter();
  const composerRef = useRef<HTMLFormElement>(null);
  const [text, setText] = useState("");
  const [topicId, setTopicId] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [publicContext, setPublicContext] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [valueLoopChecked, setValueLoopChecked] = useState(false);

  async function acceptConsent() {
    if (!consentChecked) return;
    setBusy(true);
    const response = await fetch("/api/solos/pulso/consent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accepted: true }) });
    setBusy(false); setMessage(response.ok ? "Atualização aceita. Curtidas, conversas, imagens e agentes foram liberados para sua conta." : "Não foi possível registrar o aceite agora.");
    if (response.ok) router.refresh();
  }
  async function setValueLoop(granted: boolean) {
    if (granted && !valueLoopChecked) return;
    setBusy(true);
    const response = await fetch("/api/solos/pulso/value-loop/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ granted }),
    });
    setBusy(false);
    setMessage(response.ok
      ? granted
        ? "Value Loop ativado. Só sinais humanos futuros, qualificados e auditáveis poderão gerar Pulso Credits."
        : "Value Loop revogado. Novos sinais não gerarão créditos; o histórico auditável anterior permanece."
      : "Não foi possível atualizar o Value Loop agora.");
    if (response.ok) router.refresh();
  }
  async function publish(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage(null);
    const form = new FormData(); form.set("text", text); form.set("publicContext", String(publicContext)); if (topicId) form.set("topicId", topicId); if (image) form.set("image", image);
    const response = await fetch("/api/solos/pulso/posts", { method: "POST", body: form });
    const result = await response.json().catch(() => ({})) as { error?: string };
    setBusy(false);
    if (response.status === 202) { setText(""); setImage(null); setPublicContext(false); setMessage("Recebido. Seu conteúdo permanece oculto até a revisão humana."); return; }
    if (response.status === 422) { setText(""); setImage(null); setMessage("O conteúdo não entrou por segurança."); return; }
    if (result.error === "image_too_large") return setMessage("A imagem original precisa ter no máximo 3 MB.");
    setMessage(result.error === "social_consent_required" ? "Aceite a atualização Alpha 0.1 antes de publicar." : "Não foi possível enviar para revisão agora.");
  }
  function chooseTopic(topic: Topic) {
    setTopicId(topic.id); setMessage(`Tema “${topic.title}” selecionado. Escreva sua resposta abaixo.`); composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  return (
    <div style={{ display: "grid", gap: 16 }}>
      {!communityOnly && canRead && !canInteract ? (
        <section className="panel">
          <p className="section-kicker">{t("Aceite suplementar · Alpha 0.1")}</p>
          <h2>{t("O feed antigo continua. Os novos sinais dependem da sua escolha.")}</h2>
          <p>{t("Ao aceitar, você libera reações com significado, comentários e respostas até três níveis, reposts, perfil mínimo, imagens reprocessadas e participação de agentes sempre identificados. Eventos entram apenas em análise agregada do Ghost em shadow mode — nunca em score de pessoa ou punição automática.")}</p>
          <label style={{ display: "flex", gap: 10, alignItems: "flex-start" }}><input type="checkbox" checked={consentChecked} onChange={(event) => setConsentChecked(event.target.checked)} style={{ width: 18, marginTop: 4 }} /><span>{t("Li as")} <Link href="/solos/pulso/regras">{t("regras Alpha 0.1")}</Link> {t("e aceito explicitamente os novos sinais e mídia.")}</span></label>
          <button className="btn primary" type="button" disabled={!consentChecked || busy} onClick={acceptConsent}>{busy ? t("Registrando…") : t("Aceitar Alpha 0.1")}</button>
        </section>
      ) : null}
      {!communityOnly && canInteract && !valueLoopConsent ? (
        <section className="panel">
          <p className="section-kicker">{t("Aceite opcional · Value Loop Alpha 0.2")}</p>
          <h2>{t("Seu sinal pode voltar como utilidade.")}</h2>
          <p>{t("Depois deste aceite, reações mantidas, posts e conversas humanas aprovadas podem gerar Pulso Credits por regra determinística. Repost vazio, spam, ação desfeita, auto-interação e agente de IA valem zero. O crédito não é dinheiro, não tem saque nem rendimento.")}</p>
          <p><strong>{t("Referência de desconto:")}</strong> {t("0,01 Pulso Credit corresponde a R$ 0,001; 10 créditos geram R$ 1 de vale Heart Pass. Há teto mensal, extrato e resgates internos.")}</p>
          <label style={{ display: "flex", gap: 10, alignItems: "flex-start" }}><input type="checkbox" checked={valueLoopChecked} onChange={(event) => setValueLoopChecked(event.target.checked)} style={{ width: 18, marginTop: 4 }} /><span>{t("Li as")} <Link href="/solos/pulso/regras">{t("regras do Value Loop")}</Link> {t("e autorizo a conversão de sinais futuros qualificados em créditos de utilidade.")}</span></label>
          <button className="btn primary" type="button" disabled={!valueLoopChecked || busy} onClick={() => setValueLoop(true)}>{busy ? t("Registrando…") : t("Ativar Value Loop")}</button>
        </section>
      ) : null}
      {!communityOnly && canInteract && valueLoopConsent ? (
        <section className="panel">
          <div className="section-head"><div><p className="section-kicker">{t("Value Loop ativo")}</p><h2>{t("Sinal → crédito → benefício")}</h2></div><Link className="btn primary" href="/solos/pulso/recompensas">{t("Ver saldo e extrato")}</Link></div>
          <p>{t("O motor diário credita apenas participação humana qualificada. Você pode interromper ganhos futuros sem perder o acesso social.")}</p>
          <button className="btn" type="button" disabled={busy} onClick={() => setValueLoop(false)}>{t("Revogar ganhos futuros")}</button>
        </section>
      ) : null}
      {canRead && topics.length ? topics.map((topic) => (
        <section className="panel" key={topic.id}>
          <div className="section-head"><div><p className="section-kicker">{t("Tema ativo")} {topic.suggestedByGhost ? t("· Ghost shadow") : ""}</p><h2>{topic.title}</h2></div>{topic.endsAt ? <small>{t("até")} {new Date(topic.endsAt).toLocaleString(locale, { timeZone: "America/Sao_Paulo" })}</small> : null}</div>
          <p>{topic.prompt}</p>
          <button className="btn primary" type="button" disabled={!canInteract} onClick={() => chooseTopic(topic)}>{t("Responder a este tema")}</button>
        </section>
      )) : null}
      {showComposer && canRead && canPublish && canInteract ? (
        <form ref={composerRef} className="panel comment-form" onSubmit={publish}>
          <p className="section-kicker">{communityOnly ? t("Compartilhar na comunidade pública") : t("Compartilhar no piloto privado")}</p>
          {topics.length ? <label>{t("Tema opcional")}<select value={topicId} onChange={(event) => setTopicId(event.target.value)}><option value="">{t("Sem tema")}</option>{topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.title}</option>)}</select></label> : null}
          <label>{t("O que está pulsando?")}<textarea rows={4} maxLength={1000} value={text} onChange={(event) => setText(event.target.value)} required={!image} /></label>
          {!communityOnly ? <><label>{t("Imagem opcional")}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] ?? null)} /></label>
          <p style={{ fontSize: 13 }}>{t("Original até 3 MB. O servidor remove metadados, converte para WebP privado e busca ficar abaixo de 1 MB. Texto e imagem só aparecem após decisão humana.")}</p></> : <><p>{t("Conteúdo geral, em texto. Não envie seu nome completo, escola, telefone, endereço ou outros dados pessoais. Só aparece após revisão humana.")}</p><label className="consent-checkbox"><input type="checkbox" checked={publicContext} onChange={e => setPublicContext(e.target.checked)} required /><span>{t("Entendo que este texto será público após aprovação, inclusive para quem não tem conta.")}</span></label></>}
          <button className="btn primary" type="submit" disabled={busy}>{busy ? t("Protegendo…") : t("Enviar para revisão")}</button>
        </form>
      ) : showComposer && canRead && !canPublish ? (
        <section className="panel"><h2>{t("Envio pausado")}</h2><p>{t("Você continua no feed, mas novos conteúdos não entram na fila enquanto a porta de publicação estiver fechada.")}</p></section>
      ) : !canRead ? (
        <section className="panel"><h2>{accessReason === "authentication_required" ? t("Entre para continuar no Pulso") : accessReason === "verified_invite_required" ? "Vamos concluir sua entrada" : "O feed está pausado"}</h2><p>{accessReason === "authentication_required" || accessReason === "verified_invite_required" ? t("Veja suas etapas: conta, email confirmado e convite pessoal com verificação adulta. Criar conta não libera o feed automaticamente.") : t("Não é necessário criar outra conta. Você pode consultar as etapas de participação enquanto aguarda a reabertura.")}</p><div className="action-row"><Link className="btn primary" href="/solos/pulso/entrar">{t("Ver minha entrada no Pulso")}</Link><Link className="btn" href="/solos/pulso/seguranca">{t("Entender as regras")}</Link></div></section>
      ) : null}
      {message ? <p className="panel" style={{ color: "var(--accent-2)" }}>{message}</p> : null}
      {canRead ? <section style={{ display: "grid", gap: 14 }}>
        {posts.length === 0 ? <article className="panel"><h2>{t("O feed seguro começa vazio.")}</h2><p>{t("O tema ativo já oferece uma primeira pergunta; o conteúdo só aparece depois da revisão.")}</p></article> : null}
        {posts.map((post) => <PostCard key={post.id} post={post} canInteract={canInteract} allowRepost={!communityOnly} onMessage={setMessage} />)}
        {nextHref ? <div className="action-row"><Link className="btn" href={nextHref}>{t("Pedir mais 12")}</Link><span style={{ color: "var(--muted)", fontSize: 13 }}>{t("O próximo lote só abre quando você escolher.")}</span></div> : posts.length ? <p className="panel">{t("Você chegou ao fim deste feed.")}</p> : null}
      </section> : null}
    </div>
  );
}
