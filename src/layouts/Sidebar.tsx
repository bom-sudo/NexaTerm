import { Clapperboard, History, KeyRound, Network, Server, Settings, ShieldCheck, SquareCode, Waypoints, Zap } from "lucide-react";
import { useUi } from "../store/ui";
import { useWorkspace } from "../store/workspace";
import { SessionsPanel } from "../features/sessions/SessionsPanel";
import { HistoryPanel } from "../features/sessions/HistoryPanel";
import { SnippetsPanel } from "../features/snippets/SnippetsPanel";
import { MacrosPanel } from "../features/macros/MacrosPanel";
import { quickConnectDialog } from "../app/actions";
import { useT } from "../i18n";
import { useSettings } from "../store/settings";

function RailButton({ title, label, active, onClick, children }: { title: string; label: string; active?: boolean; onClick: () => void; children: React.ReactNode }) {
  const labels = useSettings((s) => s.settings.toolbarLabels);
  return (
    <button
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`relative flex shrink-0 flex-col items-center justify-center rounded-lg transition-colors ${labels ? "h-[46px] w-[60px] gap-0.5" : "h-10 w-10"} ${active ? "bg-accent-soft text-accent" : "text-dim hover:bg-hover hover:text-fg"}`}
    >
      {active && <span className={`absolute top-2 bottom-2 w-[3px] rounded-r bg-accent ${labels ? "-left-[3px]" : "-left-[7px]"}`} />}
      {children}
      {labels && <span className="max-w-[58px] truncate text-[9.5px] leading-tight">{label}</span>}
    </button>
  );
}

export function Sidebar() {
  const { sidebarView, setSidebarView } = useUi();
  const openTool = useWorkspace((s) => s.openTool);
  const t = useT();
  const labelsOn = useSettings((st) => st.settings.toolbarLabels);
  const titles = { sessions: t("Sessions"), snippets: t("Command Snippets"), history: t("Recent Connections"), macros: t("Macros") };
  return (
    <div className="flex h-full shrink-0">
      <div className={`flex flex-col items-center gap-1 overflow-y-auto border-r border-line bg-elev py-2 ${labelsOn ? "w-[66px]" : "w-[52px]"}`}>
        <img src="/nexaterm-icon.svg" alt="NexaTerm" className="mb-2 h-9 w-9" title="NexaTerm" />
        <RailButton title={t("Quick connect")} label={t("Connect")} onClick={() => quickConnectDialog()}>
          <Zap size={18} />
        </RailButton>
        <RailButton title={t("Sessions, favorites and folders")} label={t("Sessions")} active={sidebarView === "sessions"} onClick={() => setSidebarView("sessions")}>
          <Server size={18} />
        </RailButton>
        <RailButton title={t("Recent connections")} label={t("History")} active={sidebarView === "history"} onClick={() => setSidebarView("history")}>
          <History size={18} />
        </RailButton>
        <RailButton title={t("Command snippets")} label={t("Snippets")} active={sidebarView === "snippets"} onClick={() => setSidebarView("snippets")}>
          <SquareCode size={18} />
        </RailButton>
        <RailButton title={t("Macros (record and replay keystrokes)")} label={t("Macros")} active={sidebarView === "macros"} onClick={() => setSidebarView("macros")}>
          <Clapperboard size={18} />
        </RailButton>
        <div className="my-1 h-px w-6 bg-line" />
        <RailButton title={t("SSH tunnels")} label={t("Tunnels")} onClick={() => openTool("tunnels", "SSH Tunnels")}>
          <Waypoints size={18} />
        </RailButton>
        <RailButton title={t("SSH keys")} label={t("Keys")} onClick={() => openTool("keys", "SSH Keys")}>
          <KeyRound size={18} />
        </RailButton>
        <RailButton title={t("Network tools")} label={t("Network")} onClick={() => openTool("network", "Network Tools")}>
          <Network size={18} />
        </RailButton>
        <RailButton title={t("Known hosts")} label={t("Host keys")} onClick={() => openTool("knownHosts", "Known Hosts")}>
          <ShieldCheck size={18} />
        </RailButton>
        <div className="flex-1" />
        <RailButton title={t("Settings")} label={t("Settings")} onClick={() => openTool("settings", "Settings")}>
          <Settings size={18} />
        </RailButton>
      </div>
      <div className="flex w-[264px] flex-col border-r border-line bg-panel">
        <div className="flex h-10 shrink-0 items-center border-b border-line px-3 text-[12px] font-semibold tracking-wide text-dim uppercase">{titles[sidebarView]}</div>
        <div className="min-h-0 flex-1">
          {sidebarView === "sessions" && <SessionsPanel />}
          {sidebarView === "history" && <HistoryPanel />}
          {sidebarView === "snippets" && <SnippetsPanel />}
          {sidebarView === "macros" && <MacrosPanel />}
        </div>
      </div>
    </div>
  );
}
