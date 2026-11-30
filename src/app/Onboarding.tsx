import { FileInput, Lock, Monitor, Server, ShieldCheck, WifiOff } from "lucide-react";
import { Button, Modal } from "../components/ui";
import { useSettings } from "../store/settings";
import { newLocalTerminal, newSessionDialog } from "./actions";
import { api } from "../services/api";
import { toast } from "../store/ui";
import { useSessions } from "../store/sessions";
import { isWindows, secretStore } from "../utils/platform";
import { useT } from "../i18n";

export function Onboarding() {
  const t = useT();
  const done = () => useSettings.getState().set("onboarded", true);
  const point = (icon: React.ReactNode, title: string, text: string) => (
    <div className="flex gap-3">
      <div className="mt-0.5 text-accent">{icon}</div>
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-[12.5px] text-dim">{text}</div>
      </div>
    </div>
  );
  return (
    <Modal title={t("Welcome to NexaTerm")} onClose={done} width={560}>
      <div className="space-y-4 text-[13px]">
        <p className="text-dim">{t("A free, open-source workspace for terminals, SSH, SFTP, tunnels and network diagnostics. A few things worth knowing:")}</p>
        {point(<WifiOff size={18} />, t("Offline & private"), t("No account, no telemetry, no background network traffic. Everything is stored locally."))}
        {point(
          <Lock size={18} />,
          isWindows ? t("Secrets stay in Windows") : t("Secrets stay in your keyring"),
          t("Passwords and passphrases go to {store} — never into the database, exports or logs.", { store: t(secretStore) }),
        )}
        {point(<ShieldCheck size={18} />, t("Host keys are verified"), t("You confirm each server's fingerprint on first connect; changed keys are blocked until you decide."))}
        <div className="grid grid-cols-3 gap-2 pt-2">
          <Button
            onClick={() => {
              done();
              newLocalTerminal();
            }}
          >
            <Monitor size={14} /> {t("Open terminal")}
          </Button>
          <Button
            onClick={() => {
              done();
              newSessionDialog();
            }}
          >
            <Server size={14} /> {t("Add SSH session")}
          </Button>
          <Button
            onClick={async () => {
              done();
              try {
                const n = await api.importOpenSshConfig(null);
                await useSessions.getState().refresh();
                toast("success", t("Imported {n} host(s) from ~/.ssh/config", { n }));
              } catch (e) {
                toast("info", t("No ~/.ssh/config found to import."));
              }
            }}
          >
            <FileInput size={14} /> {t("Import ~/.ssh/config")}
          </Button>
        </div>
        <div className="flex justify-end">
          <Button variant="primary" onClick={done}>
            {t("Get started")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
