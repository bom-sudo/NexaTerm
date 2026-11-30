import { useEffect, useState } from "react";
import { useWorkspace } from "../store/workspace";
import { api } from "../services/api";
import type { AppInfo } from "../types";
import { useSettings } from "../store/settings";
import { useServerMonitor } from "../features/monitor/useServerMonitor";
import { ServerMonitorBar } from "../features/monitor/ServerMonitorBar";
import { openUpdateDialog } from "../features/update/UpdateDialog";
import { useT } from "../i18n";

export function StatusBar() {
  const ws = useWorkspace();
  const t = useT();
  const [info, setInfo] = useState<AppInfo | null>(null);
  useEffect(() => {
    api.appInfo().then(setInfo).catch(() => {});
  }, []);
  const pane = ws.activePane();
  const all = ws.allPanes();
  const connected = all.filter((x) => x.pane.status === "connected");
  const sshCount = connected.filter((x) => x.pane.spec.kind === "ssh").length;
  const monitorOn = useSettings((s) => s.settings.serverMonitor);
  const monitorTarget = pane && pane.spec.kind === "ssh" && pane.status === "connected" ? pane.terminalId : undefined;
  const monitor = useServerMonitor(monitorTarget, monitorOn);
  const compact = monitor.kind !== "off";

  const stateColor = !pane ? "bg-faint" : pane.status === "connected" ? "bg-ok" : pane.status === "connecting" ? "bg-warn" : pane.status === "exited" ? "bg-faint" : "bg-err";
  const stateText = !pane ? t("No active terminal") : { idle: t("Empty pane"), connected: t("Connected"), connecting: t("Connecting…"), exited: t("Exited"), lost: t("Connection lost"), error: t("Error") }[pane.status];

  const item = (label: string, value: React.ReactNode, title?: string) => (
    <div className="flex items-center gap-1 border-l border-line px-2.5" title={title}>
      <span className="text-faint">{label}</span>
      <span className="text-dim">{value}</span>
    </div>
  );

  return (
    <div className="flex h-6 shrink-0 items-center overflow-hidden whitespace-nowrap border-t border-line bg-elev text-[11px]">
      <div className="flex items-center gap-1.5 px-2.5">
        <span className={`h-2 w-2 rounded-full ${stateColor}`} />
        <span className="text-dim">{stateText}</span>
      </div>
      {pane && pane.spec.kind === "ssh" && (
        <>
          {item(t("Host"), pane.host ?? "—", [pane.connectMs != null ? t("Connected in {ms} ms", { ms: pane.connectMs }) : "", pane.status === "connected" ? t("SSH host key verified") : ""].filter(Boolean).join(" · "))}
          {item(t("User"), pane.username ?? "—")}
          {!compact && pane.connectMs != null && item(t("Connect"), `${pane.connectMs} ms`, t("Time to establish and authenticate the SSH connection"))}
          {!compact && pane.status === "connected" && item("SSH", t("host key verified"))}
          <ServerMonitorBar state={monitor} />
        </>
      )}
      {pane && pane.spec.kind === "local" && item(t("Shell"), pane.spec.label)}
      {pane?.logging && item(t("Logging"), t("on"), pane.logging)}
      {ws.multiExec.enabled && <div className="border-l border-line bg-warn/20 px-2.5 font-semibold text-warn">{t("MULTI-EXEC ({n})", { n: ws.multiExec.selected.length })}</div>}
      <div className="flex-1" />
      {item(t("Sessions"), t("{n} active · {m} SSH", { n: connected.length, m: sshCount }))}
      {!compact && item(t("Encoding"), "UTF-8")}
      {info && (
        <button type="button" className="flex items-center border-l border-line px-2.5 text-dim hover:bg-hover hover:text-fg" title={t("Check for updates")} onClick={() => void openUpdateDialog()}>
          NexaTerm {info.version}
          {info.portable ? ` (${t("portable")})` : ""}
        </button>
      )}
    </div>
  );
}
