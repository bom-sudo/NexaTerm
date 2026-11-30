import type { MouseEvent, ReactNode } from "react";
import {
  ArrowDownToLine, ChevronDown, CircleDot, Clapperboard, Columns2, Eraser, FileDown, FolderSync, Grid2x2, LayoutPanelLeft, Minus,
  PanelRight, Plus, Radio, RotateCcw, Rows2, Search, Settings, SquarePlus, SquareTerminal, TerminalSquare, TextSelect, Zap,
} from "lucide-react";
import { useWorkspace } from "../store/workspace";
import { useSessions } from "../store/sessions";
import { useSettings } from "../store/settings";
import { useMacroRecorder } from "../store/macros";
import { toggleMacroRecording } from "../features/macros/MacrosPanel";
import { useContextMenu, type MenuItem } from "../components/ui";
import { useT } from "../i18n";
import { newLocalTerminal, newSessionDialog, openSftpForActivePane, quickConnectDialog, splitIntoEmptyPanes, terminalActions } from "../app/actions";

/** Toolbar button: icon with its name underneath (or icon only, per Settings). */
function ToolButton({
  icon, label, title, onClick, disabled, active, menu, labels,
}: {
  icon: ReactNode;
  label: string;
  title: string;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  active?: boolean;
  /** Shows a small arrow: the button opens a menu. */
  menu?: boolean;
  labels: boolean;
}) {
  const tone = active ? "bg-accent-soft text-accent" : "text-dim hover:bg-hover hover:text-fg";
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-md transition-colors disabled:opacity-40 ${tone} ${
        labels ? "h-[50px] min-w-[58px] flex-col gap-1 px-1.5" : "h-7 w-7"
      }`}
    >
      <span className="flex items-center">
        {icon}
        {menu && <ChevronDown size={11} className={labels ? "ml-0.5" : "absolute right-0 bottom-0"} />}
      </span>
      {labels && <span className="max-w-[78px] truncate text-[10.5px] leading-none">{label}</span>}
    </button>
  );
}

function Sep({ labels }: { labels: boolean }) {
  return <div className={`mx-1 w-px shrink-0 bg-line ${labels ? "h-9" : "h-5"}`} />;
}

export function Toolbar() {
  const ws = useWorkspace();
  const shells = useSessions((s) => s.shells);
  const labels = useSettings((s) => s.settings.toolbarLabels);
  const active = ws.tabs.find((x) => x.id === ws.activeTab);
  const term = active?.kind === "terminal" ? active : undefined;
  const pane = ws.activePane();
  const menu = useContextMenu();
  const recording = useMacroRecorder((s) => s.paneId);
  const t = useT();
  const size = labels ? 19 : 16;

  // Menus open under their button.
  const openMenu = (e: MouseEvent<HTMLButtonElement>, items: MenuItem[]) => {
    const r = e.currentTarget.getBoundingClientRect();
    menu.open({ clientX: r.left, clientY: r.bottom + 2, preventDefault: () => {} }, items);
  };

  const shellMenu = (e: MouseEvent<HTMLButtonElement>) =>
    openMenu(e, [
      ...shells.map((s): MenuItem => ({ label: s.name, onClick: () => newLocalTerminal({ shell: s }) })),
      ...(term
        ? [{ label: "", separator: true, onClick: () => {} } as MenuItem, ...shells.map((s): MenuItem => ({ label: t("Split: {name}", { name: s.name }), onClick: () => newLocalTerminal({ shell: s, split: true }) }))]
        : []),
    ]);

  const layoutMenu = (e: MouseEvent<HTMLButtonElement>) =>
    openMenu(e, [
      // ช่องที่เพิ่มใหม่จะว่างไว้ ให้ผู้ใช้เลือกเปิด SSH / Local / Telnet / Serial / RDP แยกกันได้ทีละช่อง
      {
        label: t("Two panes side by side"),
        icon: <Columns2 size={14} />,
        disabled: !!term && term.panes.length > 2,
        onClick: () => splitIntoEmptyPanes(2, "columns"),
      },
      {
        label: t("Two panes stacked"),
        icon: <Rows2 size={14} />,
        disabled: !!term && term.panes.length > 2,
        onClick: () => splitIntoEmptyPanes(2, "rows"),
      },
      {
        label: t("Four-pane grid (choose what opens in each pane)"),
        icon: <Grid2x2 size={14} />,
        disabled: !!term && term.panes.length >= 4,
        onClick: () => splitIntoEmptyPanes(4, "grid"),
      },
      { label: "", separator: true, onClick: () => {} },
      { label: t("Add an empty pane"), icon: <Plus size={14} />, disabled: !!term && term.panes.length >= 4, onClick: () => splitIntoEmptyPanes((term?.panes.length ?? 0) + 1) },
    ]);

  const terminalMenu = (e: MouseEvent<HTMLButtonElement>) =>
    openMenu(e, [
      { label: t("Clear terminal"), icon: <Eraser size={14} />, disabled: !pane, onClick: terminalActions.clear },
      { label: t("Reset terminal"), icon: <RotateCcw size={14} />, disabled: !pane, onClick: terminalActions.reset },
      { label: t("Select all"), icon: <TextSelect size={14} />, disabled: !pane, onClick: terminalActions.selectAll },
      { label: t("Scroll to bottom"), icon: <ArrowDownToLine size={14} />, disabled: !pane, onClick: terminalActions.scrollBottom },
      { label: "", separator: true, onClick: () => {} },
      { label: t("Export terminal output to a file"), icon: <FileDown size={14} />, disabled: !pane, onClick: terminalActions.exportOutput },
      {
        label: pane?.logging ? t("Stop logging ({file})", { file: pane.logging }) : t("Start session logging"),
        icon: <CircleDot size={14} />,
        disabled: !pane?.terminalId,
        onClick: terminalActions.toggleLogging,
      },
    ]);

  return (
    <div className={`flex shrink-0 items-center gap-0.5 overflow-x-auto border-b border-line bg-panel px-2 ${labels ? "h-[58px]" : "h-10"}`}>
      <ToolButton labels={labels} icon={<SquarePlus size={size} />} label={t("New session")} title={t("New session (Ctrl+Shift+N)")} onClick={() => newSessionDialog()} />
      <ToolButton labels={labels} icon={<Zap size={size} />} label={t("Quick connect")} title={t("Quick connect")} onClick={() => quickConnectDialog()} />
      <ToolButton labels={labels} icon={<SquareTerminal size={size} />} label={t("Terminal")} title={t("New local terminal (Ctrl+T)")} onClick={() => newLocalTerminal()} />
      <ToolButton labels={labels} icon={<TerminalSquare size={size} />} label={t("Shells")} title={t("Choose shell")} menu onClick={shellMenu} />
      <Sep labels={labels} />
      <ToolButton labels={labels} icon={<Columns2 size={size} />} label={t("Split")} title={t("Split: add a local terminal pane to this tab")} onClick={() => newLocalTerminal({ split: true })} />
      <ToolButton labels={labels} icon={<LayoutPanelLeft size={size} />} label={t("Layout")} title={t("Layout")} menu onClick={layoutMenu} />
      <ToolButton labels={labels} icon={<Radio size={size} />} label={t("MultiExec")} title={t("Multi-execution: send input to several terminals")} active={ws.multiExec.enabled} onClick={() => ws.setMultiExec({ enabled: !ws.multiExec.enabled })} />
      <Sep labels={labels} />
      <ToolButton labels={labels} icon={<FolderSync size={size} />} label="SFTP" title={t("Open SFTP for the active SSH terminal")} disabled={pane?.spec.kind !== "ssh"} onClick={openSftpForActivePane} />
      <ToolButton
        labels={labels}
        icon={<PanelRight size={size} />}
        label={t("SFTP panel")}
        title={t("SFTP side panel next to the terminal (follows the shell folder when enabled for the session)")}
        disabled={!term || pane?.spec.kind !== "ssh"}
        active={!!term?.sftpDock}
        onClick={() => term && ws.toggleSftpDock(term.id)}
      />
      <ToolButton
        labels={labels}
        icon={<Clapperboard size={size} className={recording ? "text-err" : ""} />}
        label={recording ? t("Stop macro") : t("Macro")}
        title={recording ? t("Stop macro recording and save") : t("Record a macro from the active terminal")}
        active={!!recording}
        onClick={() => toggleMacroRecording()}
      />
      <Sep labels={labels} />
      <ToolButton labels={labels} icon={<Search size={size} />} label={t("Find")} title={t("Search terminal (Ctrl+F)")} disabled={!pane} onClick={() => ws.requestTerminalSearch()} />
      <ToolButton labels={labels} icon={<TextSelect size={size} />} label={t("More")} title={t("Terminal actions")} menu disabled={!pane} onClick={terminalMenu} />
      <ToolButton labels={labels} icon={<Minus size={size} />} label={t("Smaller")} title={t("Decrease font size (Ctrl+-)")} onClick={() => terminalActions.fontSize(-1)} />
      <ToolButton labels={labels} icon={<Plus size={size} />} label={t("Larger")} title={t("Increase font size (Ctrl++)")} onClick={() => terminalActions.fontSize(1)} />
      <div className="flex-1" />
      <ToolButton labels={labels} icon={<Settings size={size} />} label={t("Settings")} title={t("Settings")} onClick={() => ws.openTool("settings", "Settings")} />
      {menu.node}
    </div>
  );
}
