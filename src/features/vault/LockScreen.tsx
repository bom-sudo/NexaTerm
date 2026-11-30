import { useEffect, useRef, useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { api, toApiError } from "../../services/api";
import { useVault } from "../../store/vault";
import { Button, confirmDialog } from "../../components/ui";
import { toast } from "../../store/ui";
import { useT } from "../../i18n";
import { translateError } from "../../i18n/errors";

/** Covers the whole window while NexaTerm is locked by the master password. */
export function LockScreen() {
  const t = useT();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  const unlock = async () => {
    if (!pw) return;
    setBusy(true);
    setErr(null);
    try {
      await api.vaultUnlock(pw);
      setPw("");
      await useVault.getState().refresh();
    } catch (e) {
      setErr(translateError(toApiError(e).message));
      input.current?.select();
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    const ok = await confirmDialog({
      title: t("Reset the master password?"),
      message: t("Saved passwords and key passphrases are encrypted with the master password and cannot be recovered without it. Resetting deletes them; your sessions, folders and settings stay. You will be asked for passwords again when you connect."),
      confirmText: t("Delete saved passwords and reset"),
      danger: true,
    });
    if (!ok) return;
    try {
      const n = await api.vaultReset();
      await useVault.getState().refresh();
      toast("warn", t("Master password removed. {n} saved password(s) were deleted.", { n }), 0);
    } catch (e) {
      setErr(translateError(toApiError(e).message));
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/95 backdrop-blur-sm">
      <form
        className="w-[380px] rounded-xl border border-line bg-panel p-6 shadow-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          void unlock();
        }}
      >
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Lock size={20} />
          </div>
          <div>
            <div className="text-[15px] font-semibold text-fg">{t("NexaTerm is locked")}</div>
            <div className="text-[12px] text-dim">{t("Enter the master password to continue.")}</div>
          </div>
        </div>
        <input
          ref={input}
          className="field"
          type="password"
          autoComplete="current-password"
          placeholder={t("Master password")}
          value={pw}
          onChange={(e) => setPw(e.target.value)}
        />
        {err && <div className="mt-2 text-[12px] text-err">{err}</div>}
        <Button variant="primary" type="submit" className="mt-4 w-full justify-center" disabled={busy || !pw}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Lock size={14} />} {t("Unlock")}
        </Button>
        <button type="button" className="mt-3 w-full text-center text-[12px] text-dim hover:text-accent hover:underline" onClick={() => void forgot()}>
          {t("Forgot the master password?")}
        </button>
      </form>
    </div>
  );
}
