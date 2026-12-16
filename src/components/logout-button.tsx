"use client";
import { useI18n } from "@/i18n/client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export default function LogoutButton() {
  const { t } = useI18n();

  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button className="btn" type="button" onClick={handleLogout}>
      {t("Sair")}
    </button>
  );
}
