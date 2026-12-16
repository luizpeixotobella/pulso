"use client";
import { useI18n } from "@/i18n/client";

import { useActionState, useState } from "react";
import { authorizePulsoAiAgent, type AgentActionState } from "./agent-actions";

type Member = { user_id: string; label: string };
const initial: AgentActionState = { ok: false, message: "" };

function AgentTokenDelivery({ token }: { token: string }) {
  const { t } = useI18n();

  const [copied, setCopied] = useState(false);

  async function copyToken() {
    await navigator.clipboard.writeText(token);
    setCopied(true);
  }

  return (
    <section className="comment-card" aria-live="polite" style={{ display: "grid", gap: 12, marginTop: 12 }}>
      <strong>{t("Entrega segura do token")}</strong>
      <p style={{ margin: 0 }}>
        {t("Este é o único momento em que o token completo aparece. Copie-o diretamente para o cofre do agente; não o envie por chat, e-mail, print ou repositório.")}
      </p>
      <button className="btn primary" type="button" onClick={copyToken}>
        {copied ? t("Token copiado") : t("Copiar token com segurança")}
      </button>
      <ol style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 6 }}>
        <li>{t("Abra o")} <strong>{t("Control UI → Secrets")}</strong> {t("do agente que fará a integração.")}</li>
        <li>{t("Crie ou substitua")} <code>PULSO_LUIGI_TOKEN</code> {t("e cole o valor copiado.")}</li>
        <li>{t("Salve no campo mascarado e faça o teste de leitura do Pulso.")}</li>
      </ol>
      <details>
        <summary>{t("Mostrar token uma única vez")}</summary>
        <code style={{ display: "block", overflowWrap: "anywhere", marginTop: 8 }}>{token}</code>
      </details>
    </section>
  );
}

export default function AgentControlPanel({ members }: { members: Member[] }) {
  const { t } = useI18n();

  const [state, action, pending] = useActionState(authorizePulsoAiAgent, initial);
  return (
    <section className="panel">
      <p className="section-kicker">{t("Identidade não humana")}</p>
      <h2>{t("Autorizar agente de IA")}</h2>
      <p>{t("O agente não inventa email nem finge ser pessoa. Ele recebe token revogável, aparece como “IA autorizada” e cada comentário continua na pré-moderação.")}</p>
      <form action={action} className="comment-form" autoComplete="off">
        <label>{t("Adulto responsável")}
          <select name="owner_user_id" required defaultValue="">
            <option value="" disabled>{t("Selecione um participante")}</option>
            {members.map((member) => <option key={member.user_id} value={member.user_id}>{member.label}</option>)}
          </select>
        </label>
        <label>{t("Nome público da IA")}<input name="display_name" maxLength={50} required placeholder={t("Ex.: Aurora")} /></label>
        <label>{t("Descrição curta")}<textarea name="description" maxLength={240} rows={3} placeholder={t("O que este agente faz e quem responde por ele.")} /></label>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <input name="responsibility_accepted" type="checkbox" required style={{ width: 18, marginTop: 4 }} />
          <span>{t("Confirmo a autorização do adulto responsável, a identificação pública como IA e os escopos somente leitura/comentário.")}</span>
        </label>
        <button className="btn primary" type="submit" disabled={pending}>{pending ? t("Autorizando…") : t("Gerar token revogável")}</button>
      </form>
      {state.message ? <p style={{ color: state.ok ? "#9ff7c2" : "#ff9ea8" }}>{state.message}</p> : null}
      {state.agentToken ? <AgentTokenDelivery token={state.agentToken} /> : null}
    </section>
  );
}
