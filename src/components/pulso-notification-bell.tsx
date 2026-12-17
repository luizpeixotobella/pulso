"use client";
import { useI18n } from "@/i18n/client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type NotificationItem = {
  id: string; kind: string; title: string; body: string; href: string;
  read_at: string | null; created_at: string; agent_id: string | null;
};

type Preferences = {
  in_app_enabled: boolean; browser_enabled: boolean;
  email_enabled: boolean; email_frequency: "instant" | "daily" | "off";
};

const defaults: Preferences = {
  in_app_enabled: true, browser_enabled: false, email_enabled: false, email_frequency: "daily",
};

export default function PulsoNotificationBell() {
  const { t, locale } = useI18n();

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [preferences, setPreferences] = useState<Preferences>(defaults);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const seenRef = useRef(new Set<string>());
  const initializedRef = useRef(false);

  const load = useCallback(async () => {
    let data: { notifications: NotificationItem[]; preferences: Preferences };
    try {
      const response = await fetch("/api/solos/pulso/notifications?limit=20", { cache: "no-store" });
      if (!response.ok) return;
      data = await response.json() as typeof data;
    } catch { return; }
    setItems(data.notifications);
    setPreferences(data.preferences);
    // On first load, establish a baseline: previously unread items are not new OS alerts.
    // Permission is opt-in and remains separate for each site's origin.
    if (initializedRef.current && data.preferences.browser_enabled && "Notification" in window && Notification.permission === "granted") {
      const fresh = data.notifications.filter((item) => !item.read_at && !seenRef.current.has(item.id));
      fresh.slice(0, 2).forEach((item) => {
        try { new Notification(item.title, { body: item.body, tag: item.id }); }
        catch { /* Keep the in-app notification when OS delivery is unsupported. */ }
      });
    }
    data.notifications.forEach((item) => seenRef.current.add(item.id));
    initializedRef.current = true;
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 45_000);
    return () => { window.clearTimeout(initial); window.clearInterval(timer); };
  }, [load]);

  const unread = items.filter((item) => !item.read_at).length;

  async function savePreferences(next: Partial<Preferences>) {
    const merged = { ...preferences, ...next };
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/solos/pulso/notifications", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences: {
          browserEnabled: merged.browser_enabled,
          emailEnabled: merged.email_enabled,
          emailFrequency: merged.email_frequency,
        } }),
      });
      if (!response.ok) throw new Error("preference_not_saved");
      setPreferences(merged);
      return true;
    } catch {
      setMessage(t("Não foi possível salvar a preferência. Tente novamente."));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function toggleBrowser() {
    if (preferences.browser_enabled) {
      await savePreferences({ browser_enabled: false });
      return;
    }
    if (!("Notification" in window)) {
      setMessage("Este navegador não oferece notificações. O sino continua disponível.");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setMessage("Permissão não concedida neste navegador. O sino continua disponível.");
        return;
      }
      await savePreferences({ browser_enabled: true });
    } catch {
      setMessage("Não foi possível solicitar permissão. O sino continua disponível.");
    }
  }

  async function markAllRead() {
    setMessage("");
    try {
      const response = await fetch("/api/solos/pulso/notifications", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      if (!response.ok) throw new Error("mark_read_failed");
      setItems((current) => current.map((item) => ({ ...item, read_at: item.read_at ?? new Date().toISOString() })));
    } catch {
      setMessage("Não foi possível marcar como lidas. Tente novamente.");
    }
  }

  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      <button className="btn" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={`${t("Notificações do Pulso:")} ${unread} ${t("não lidas")}`}>
        🔔{unread ? ` ${unread}` : ""}
      </button>
      {open ? (
        <section className="panel" style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", zIndex: 50, width: "min(390px, 88vw)", maxHeight: "70vh", overflow: "auto", textAlign: "left" }}>
          <div className="section-head"><strong>{t("Notificações do Pulso")}</strong>{unread ? <button className="btn" type="button" onClick={markAllRead}>{t("Marcar lidas")}</button> : null}</div>
          <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
            {items.length ? items.map((item) => (
              <Link key={item.id} href={item.href} onClick={() => setOpen(false)} className="comment-card" style={{ textDecoration: "none", opacity: item.read_at ? .72 : 1 }}>
                <strong>{item.agent_id ? "◇ " : ""}{item.title}</strong>
                <span style={{ display: "block", color: "var(--muted)", fontSize: 13 }}>{item.body}</span>
                <small>{new Date(item.created_at).toLocaleString(locale)}</small>
              </Link>
            )) : <p style={{ color: "var(--muted)" }}>{t("Nada novo por aqui.")}</p>}
          </div>
          <hr style={{ borderColor: "var(--stroke)", margin: "16px 0" }} />
          <p className="section-kicker">{t("Como avisar")}</p>
          {message ? <p role="status">{message}</p> : null}
          <p style={{ color: "var(--muted)", fontSize: 12 }}>{t("Alertas do navegador funcionam apenas com o site aberto. A permissão é específica deste site; a preferência é compartilhada com sua conta.")}</p>
          <div style={{ display: "grid", gap: 8 }}>
            <button className="btn" type="button" disabled={busy} onClick={toggleBrowser}>
              {preferences.browser_enabled ? t("Desativar notificações do navegador") : t("Permitir notificações neste navegador")}
            </button>
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="checkbox" checked={preferences.email_enabled} disabled={busy} onChange={(event) => void savePreferences({ email_enabled: event.target.checked, email_frequency: event.target.checked ? "daily" : "off" })} />
              {t("Resumo diário por e-mail")}
            </label>
          </div>
        </section>
      ) : null}
    </span>
  );
}
