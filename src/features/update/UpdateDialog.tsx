import { useEffect, useState } from "react";
import { CheckCircle2, Download, ExternalLink, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { api, toApiError, type UpdateInfo } from "../../services/api";
import { openDialog } from "../../store/ui";
import { useWorkspace } from "../../store/workspace";
import { Button, Modal } from "../../components/ui";
import { useT } from "../../i18n";

type Phase =
  | { kind: "checking" }
  | { kind: "error"; message: string }
  | { kind: "result"; info: UpdateInfo }
  | { kind: "downloading"; info: UpdateInfo; done: number; total: number }
  | { kind: "installing" };

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;

function UpdateBody({ close }: { close: () => void }) {
  const [phase, setPhase] = useState<Phase>({ kind: "checking" });
  const t = useT();

  const check = () => {
    setPhase({ kind: "checking" });
    api
      .updateCheck()
      .then((info) => setPhase({ kind: "result", info }))
      .catch((e) => setPhase({ kind: "error", message: toApiError(e).message }));
  };
  useEffect(check, []);

  const install = async (info: UpdateInfo) => {
    setPhase({ kind: "downloading", info, done: 0, total: info.installerSize ?? 0 });
    try {
      const path = await api.updateDownload((done, total) => setPhase({ kind: "downloading", info, done, total }));
      setPhase({ kind: "installing" });
      await api.updateInstall(path);
    } catch (e) {
      setPhase({ kind: "error", message: toApiError(e).message });
    }
  };

  const openSessions = useWorkspace.getState().allPanes().filter((x) => x.pane.status === "connected").length;

  let body: React.ReactNode;
  let footer: React.ReactNode = <Button onClick={close}>{t("Close")}</Button>;
  switch (phase.kind) {
    case "checking":
      body = (
        <div className="flex items-center gap-2 text-dim">
          <Loader2 size={16} className="animate-spin" /> {t("Checking GitHub for the latest version…")}
        </div>
      );
      break;
    case "error":
      body = <div className="text-err">{phase.message}</div>;
      footer = (
        <>
          <Button onClick={close}>{t("Close")}</Button>
          <Button variant="primary" onClick={check}>
            <RefreshCw size={14} /> {t("Try again")}
          </Button>
        </>
      );
      break;
    case "result": {
      const { info } = phase;
      const date = info.publishedAt ? new Date(info.publishedAt).toLocaleDateString() : null;
      if (!info.newer) {
        body = (
          <div className="flex items-start gap-3">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-ok" />
            <div>
              <div className="font-semibold text-fg">{t("NexaTerm {version} is the latest version.", { version: info.current })}</div>
              <div className="mt-1 text-dim">{date ? t("Checked the releases on GitHub; the latest was published {date}.", { date }) : t("Checked the releases on GitHub.")}</div>
            </div>
          </div>
        );
        break;
      }
      body = (
        <div className="space-y-3">
          <div>
            <div className="text-[15px] font-semibold text-fg">{t("NexaTerm {version} is available", { version: info.latest })}</div>
            <div className="mt-1 text-dim">
              {t("You have {version}", { version: info.current })}
              {date ? ` · ${t("released {date}", { date })}` : ""}.{" "}
              <button type="button" className="text-accent hover:underline" onClick={() => void api.openReleasePage(info.pageUrl)}>
                {t("What's new")}
              </button>
            </div>
          </div>
          {info.canInstall ? (
            <div className="flex items-start gap-2 rounded-lg border border-line bg-panel-2 p-3 text-[12px] text-dim">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-ok" />
              <div>
                {t("NexaTerm downloads the installer from GitHub{size}, checks it against the release's SHA-256 checksum, then closes and installs the update. It opens again by itself when done. Your sessions and settings are kept.", { size: info.installerSize ? ` (${mb(info.installerSize)})` : "" })}
                {openSessions > 0 && <div className="mt-1 text-warn">{t("{n} open connection(s) will be closed.", { n: openSessions })}</div>}
              </div>
            </div>
          ) : (
            <div className="text-[12px] text-dim">{t("Download the new version from the release page (portable and Linux builds are updated by replacing the files or with your package manager).")}</div>
          )}
        </div>
      );
      footer = (
        <>
          <Button onClick={close}>{t("Later")}</Button>
          {info.canInstall ? (
            <Button variant="primary" onClick={() => void install(info)}>
              <Download size={14} /> {t("Download and install")}
            </Button>
          ) : (
            <Button variant="primary" onClick={() => void api.openReleasePage(info.pageUrl)}>
              <ExternalLink size={14} /> {t("Open download page")}
            </Button>
          )}
        </>
      );
      break;
    }
    case "downloading": {
      const pct = phase.total > 0 ? Math.min(100, (phase.done / phase.total) * 100) : 0;
      body = (
        <div className="space-y-2">
          <div className="text-dim">
            {t("Downloading NexaTerm {version}…", { version: phase.info.latest })} {phase.total > 0 && `${mb(phase.done)} / ${mb(phase.total)}`}
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-panel-2">
            <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
          </div>
        </div>
      );
      footer = null;
      break;
    }
    case "installing":
      body = (
        <div className="flex items-center gap-2 text-dim">
          <Loader2 size={16} className="animate-spin" /> {t("Checksum verified. Starting the installer; NexaTerm will close and reopen…")}
        </div>
      );
      footer = null;
      break;
  }

  return (
    <Modal title={t("Check for updates")} onClose={phase.kind === "downloading" || phase.kind === "installing" ? () => {} : close} width={480} footer={footer}>
      <div className="text-[13px]">{body}</div>
    </Modal>
  );
}

export function openUpdateDialog() {
  return openDialog<void>((close) => <UpdateBody close={() => close()} />);
}
