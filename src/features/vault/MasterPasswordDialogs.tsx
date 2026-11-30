import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { api, toApiError } from "../../services/api";
import { openDialog, toast } from "../../store/ui";
import { useVault } from "../../store/vault";
import { Button, Field, Modal } from "../../components/ui";
import { t, useT } from "../../i18n";
import { translateError } from "../../i18n/errors";
import { secretStoreShort } from "../../utils/platform";

type Mode = "enable" | "change" | "disable";

/** One dialog for setting, changing and turning off the master password. */
function MasterPasswordBody({ mode, close }: { mode: Mode; close: () => void }) {
  const t = useT();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const title = mode === "enable" ? t("Set a master password") : mode === "change" ? t("Change the master password") : t("Turn off the master password");

  const submit = async () => {
    setErr(null);
    if (mode !== "disable") {
      if (next.length < 8) return setErr(t("The master password must have at least 8 characters."));
      if (next !== confirm) return setErr(t("The two new passwords are not the same."));
    }
    setBusy(true);
    try {
      if (mode === "enable") await api.vaultEnable(next);
      else if (mode === "change") await api.vaultChange(current, next);
      else await api.vaultDisable(current);
      await useVault.getState().refresh();
      toast(
        "success",
        mode === "enable" ? t("Master password set. Saved passwords are now encrypted.") : mode === "change" ? t("Master password changed.") : t("Master password turned off."),
      );
      close();
    } catch (e) {
      setErr(translateError(toApiError(e).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={title}
      onClose={busy ? () => {} : close}
      width={460}
      footer={
        <>
          <Button onClick={close} disabled={busy}>
            {t("Cancel")}
          </Button>
          <Button variant={mode === "disable" ? "danger" : "primary"} onClick={() => void submit()} disabled={busy}>
            {busy && <Loader2 size={14} className="animate-spin" />}
            {mode === "enable" ? t("Set master password") : mode === "change" ? t("Change") : t("Turn off")}
          </Button>
        </>
      }
    >
      <form
        className="space-y-3 text-[13px]"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        {mode === "enable" && (
          <div className="flex items-start gap-2 rounded-lg border border-line bg-panel-2 p-3 text-[12px] text-dim">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-ok" />
            <div>
              {t("Saved passwords and key passphrases will be encrypted with this password. NexaTerm asks for it when it starts and after the auto-lock time.")}
              <div className="mt-1 text-warn">{t("If you forget it, the saved passwords cannot be recovered (your sessions stay).")}</div>
            </div>
          </div>
        )}
        {mode === "disable" && <div className="text-dim">{t("Saved passwords go back to being protected only by your sign-in to this computer.")}</div>}
        {mode !== "enable" && (
          <Field label={t("Current master password")}>
            <input className="field" type="password" autoFocus autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
          </Field>
        )}
        {mode !== "disable" && (
          <>
            <Field label={t("New master password")} hint={t("At least 8 characters. A short sentence is easy to remember and hard to guess.")}>
              <input className="field" type="password" autoFocus={mode === "enable"} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
            </Field>
            <Field label={t("Type it again")}>
              <input className="field" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </Field>
          </>
        )}
        {err && <div className="text-[12px] text-err">{err}</div>}
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

export function openMasterPasswordDialog(mode: Mode) {
  return openDialog<void>((close) => <MasterPasswordBody mode={mode} close={() => close()} />);
}

/** Settings control: status and the actions that fit it. */
export function MasterPasswordControl() {
  const tt = useT();
  const enabled = useVault((s) => s.enabled);
  if (!enabled) return <Button onClick={() => void openMasterPasswordDialog("enable")}>{tt("Set master password…")}</Button>;
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button onClick={() => void useVault.getState().lock()}>{tt("Lock now")}</Button>
      <Button onClick={() => void openMasterPasswordDialog("change")}>{tt("Change…")}</Button>
      <Button onClick={() => void openMasterPasswordDialog("disable")}>{tt("Turn off…")}</Button>
    </div>
  );
}

/** Text for the settings row hint. */
export function masterPasswordHint(enabled: boolean) {
  return enabled
    ? t("On. Saved passwords and key passphrases are encrypted; NexaTerm asks for the master password when it starts.")
    : t("Off. Saved passwords are protected only by your sign-in to this computer ({store}). Set a master password to encrypt them as well.", { store: t(secretStoreShort) });
}
