"use client";
import { useI18n } from "@/i18n/client";

import { useActionState } from "react";
import {
  createPulsoAlphaInvite,
  updatePulsoAlphaGates,
  type AlphaActionState,
} from "./alpha-actions";

type Settings = {
  alpha_enabled: boolean;
  registrations_open: boolean;
  feed_open: boolean;
  posting_open: boolean;
  kill_switch: boolean;
  max_members: number;
  feed_batch_size: number;
  policy_version: string;
};

const initialState: AlphaActionState = { ok: false, message: "" };

export default function AlphaControlPanel({ settings, runtimeEnabled }: { settings: Settings; runtimeEnabled: boolean }) {
  const { t } = useI18n();

  const [inviteState, inviteAction, invitePending] = useActionState(createPulsoAlphaInvite, initialState);
  const [gateState, gateAction, gatePending] = useActionState(updatePulsoAlphaGates, initialState);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="panel">
        <p className="section-kicker">{t("Portas fail-closed")}</p>
        <h2>{t("Operação da Alpha 0")}</h2>
        <p>{t("Ambiente:")} <strong>{runtimeEnabled ? "PULSO_ALPHA_ENABLED ativo" : t("fechado por variável de ambiente")}</strong>{t(". Banco e ambiente precisam concordar para abrir.")}</p>
        <form action={gateAction} className="comment-form">
          <div className="grid">
            <label><input name="alpha_enabled" type="checkbox" defaultChecked={settings.alpha_enabled} style={{ width: 18 }} /> {t("Alpha habilitada")}</label>
            <label><input name="registrations_open" type="checkbox" defaultChecked={settings.registrations_open} style={{ width: 18 }} /> {t("Resgate de convites")}</label>
            <label><input name="feed_open" type="checkbox" defaultChecked={settings.feed_open} style={{ width: 18 }} /> {t("Feed")}</label>
            <label><input name="posting_open" type="checkbox" defaultChecked={settings.posting_open} style={{ width: 18 }} /> {t("Envio para revisão")}</label>
            <label><input name="kill_switch" type="checkbox" defaultChecked={settings.kill_switch} style={{ width: 18 }} /> {t("Kill switch")}</label>
          </div>
          <label>{t("Confirmação operacional")}<input name="confirmation" placeholder={t("PULSO ALPHA 0")} autoComplete="off" required /></label>
          <button className="btn primary" type="submit" disabled={gatePending}>{gatePending ? t("Registrando…") : t("Aplicar portas")}</button>
        </form>
        {gateState.message ? <p style={{ color: gateState.ok ? "#9ff7c2" : "#ff9ea8" }}>{gateState.message}</p> : null}
        <p><small>{t("Limites fixos:")} {settings.max_members} {t("participantes ·")} {settings.feed_batch_size} {t("posts por lote · política")} {settings.policy_version}.</small></p>
      </section>

      <section className="panel">
        <p className="section-kicker">{t("Allowlist adulta")}</p>
        <h2>{t("Criar convite pessoal")}</h2>
        <p>{t("O banco recebe apenas HMAC do email e hash do token. A data de nascimento e o documento não entram no Pulso.")}</p>
        <form action={inviteAction} className="comment-form">
          <label>{t("Email exato da pessoa convidada")}<input name="email" type="email" required autoComplete="off" /></label>
          <div className="grid">
            <label>{t("Método")}<select name="assurance_method" defaultValue="operator_known_adult"><option value="operator_known_adult">{t("Pessoa adulta conhecida")}</option><option value="external_age_check">{t("Aferição adulta externa")}</option></select></label>
            <label>{t("Validade em horas")}<input name="expires_hours" type="number" min="1" max="168" defaultValue="48" required /></label>
          </div>
          <label style={{ display: "flex", gap: 10, alignItems: "flex-start" }}><input name="adult_attested" type="checkbox" required style={{ width: 18, marginTop: 4 }} /><span>{t("Confirmo que a condição adulta foi aferida fora do Pulso e que este convite não será emitido a criança ou adolescente.")}</span></label>
          <button className="btn primary" type="submit" disabled={invitePending}>{invitePending ? t("Criando…") : t("Criar convite de uso único")}</button>
        </form>
        {inviteState.message ? <p style={{ color: inviteState.ok ? "#9ff7c2" : "#ff9ea8" }}>{inviteState.message}</p> : null}
        {inviteState.inviteUrl ? <p className="comment-card" style={{ wordBreak: "break-all" }}><strong>{t("Copiar agora:")}</strong><br />{inviteState.inviteUrl}</p> : null}
      </section>
    </div>
  );
}
