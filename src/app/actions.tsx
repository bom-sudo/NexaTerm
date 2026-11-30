// User-level actions shared by toolbar, menus, sidebar and shortcuts.
import { save } from "@tauri-apps/plugin-dialog";
import { api, toApiError } from "../services/api";
import { translateError } from "../i18n/errors";
import { useSessions } from "../store/sessions";
import { useSettings } from "../store/settings";
import { toast, openDialog } from "../store/ui";
import { useWorkspace, type PaneSpec } from "../store/workspace";
import { terminals, bufferText } from "../features/terminal/registry";
import type { Session, ShellProfile } from "../types";
import { SessionDialog } from "../features/sessions/SessionDialog";
import { QuickConnectDialog } from "../features/sessions/QuickConnect";
import { t } from "../i18n";

export function shellSpec(shell: ShellProfile, cwd: string | null = null): PaneSpec {
  return { kind: "local", program: shell.path, args: shell.args, cwd, label: shell.name, sessionId: null };
}

export function defaultShell(): ShellProfile | undefined {
  const { shells } = useSessions.getState();
  const id = useSettings.getState().settings.defaultShellId;
  return shells.find((s) => s.id === id) ?? shells[0];
}

export function newLocalTerminal(opts: { split?: boolean; shell?: ShellProfile } = {}) {
  const shell = opts.shell ?? defaultShell();
  if (!shell) return toast("error", t("No local shell was detected on this system."));
  const spec = shellSpec(shell);
  const ws = useWorkspace.getState();
  if (opts.split) {
    if (!ws.splitActive(spec)) toast("warn", t("A tab can hold at most 4 panes."));
  } else ws.openTerminal(spec);
}

export function sessionSpec(s: Session): PaneSpec | null {
  if (s.protocol === "ssh") return { kind: "ssh", sessionId: s.id, label: s.name };
  if (s.protocol === "telnet" || s.protocol === "serial") return { kind: "session", sessionId: s.id, label: s.name, protocol: s.protocol };
  if (s.protocol === "local") {
    const fallback = defaultShell();
    const program = s.options.shellPath || fallback?.path;
    if (!program) return null;
    return { kind: "local", program, args: s.options.shellArgs ?? (s.options.shellPath ? [] : (fallback?.args ?? [])), cwd: s.options.cwd ?? null, label: s.name, sessionId: s.id };
  }
  return null;
}

/** Open a saved session in an existing (empty) pane. Returns false when nothing was opened there. */
export function connectSessionInPane(paneId: string, s: Session): boolean {
  if (s.protocol === "rdp") {
    // RDP เปิดในหน้าต่าง Remote Desktop ของ Windows เอง ช่องนี้จึงยังว่างไว้ให้เลือกอย่างอื่น
    connectSession(s);
    return false;
  }
  const spec = sessionSpec(s);
  if (!spec) {
    toast("warn", t("{protocol} sessions are not implemented yet in this version.", { protocol: s.protocol.toUpperCase() }));
    return false;
  }
  useWorkspace.getState().replacePane(paneId, spec);
  setTimeout(() => useSessions.getState().refresh().catch(() => {}), 1500);
  return true;
}

/** Open the active tab as a grid of `count` panes; new panes start empty so each can open something different. */
export function splitIntoEmptyPanes(count: number, layout?: "columns" | "rows" | "grid") {
  const ws = useWorkspace.getState();
  const tab = ws.tabs.find((x) => x.id === ws.activeTab);
  if (!tab || tab.kind !== "terminal") ws.openTerminal({ kind: "empty", label: t("New tab") });
  useWorkspace.getState().fillEmpty(count, layout);
}

export function connectSession(s: Session, opts: { split?: boolean } = {}) {
  if (s.protocol === "rdp") {
    // RDP opens in the system Remote Desktop window, not in a terminal pane.
    api
      .rdpOpen(s.id)
      .then(() => toast("success", t("Remote Desktop for {name} is opening in its own window.", { name: s.name })))
      .catch((e) => toast("error", translateError(toApiError(e).message)))
      .finally(() => setTimeout(() => useSessions.getState().refresh().catch(() => {}), 1000));
    return;
  }
  const spec = sessionSpec(s);
  if (!spec) return toast("warn", t("{protocol} sessions are not implemented yet in this version.", { protocol: s.protocol.toUpperCase() }));
  const ws = useWorkspace.getState();
  if (opts.split) {
    if (!ws.splitActive(spec)) toast("warn", t("A tab can hold at most 4 panes."));
  } else ws.openTerminal(spec);
  setTimeout(() => useSessions.getState().refresh().catch(() => {}), 1500);
}

export async function newSessionDialog(initial?: Partial<Session>) {
  const created = await openDialog<Session | null>((close) => <SessionDialog initial={initial} onClose={close} />);
  if (created) await useSessions.getState().refresh();
  return created;
}

export async function editSessionDialog(s: Session) {
  const updated = await openDialog<Session | null>((close) => <SessionDialog session={s} onClose={close} />);
  if (updated) await useSessions.getState().refresh();
}

export function quickConnectDialog(paneId?: string) {
  return openDialog<null>((close) => (
    <QuickConnectDialog onClose={() => close(null)} onConnect={paneId ? (s) => connectSessionInPane(paneId, s) : undefined} />
  ));
}

export function openSftpForActivePane() {
  const ws = useWorkspace.getState();
  const p = ws.activePane();
  if (p?.spec.kind === "ssh" && p.terminalId && p.status === "connected") {
    ws.openSftp({ terminalId: p.terminalId, sessionId: p.spec.sessionId, title: `SFTP · ${p.spec.label}` });
  } else toast("info", t("Select a connected SSH terminal first, or right-click an SSH session → Open SFTP browser."));
}

function activeHandle() {
  const p = useWorkspace.getState().activePane();
  return p ? terminals.get(p.id) : undefined;
}

export const terminalActions = {
  clear: () => activeHandle()?.term.clear(),
  reset: () => activeHandle()?.term.reset(),
  selectAll: () => activeHandle()?.term.selectAll(),
  scrollBottom: () => activeHandle()?.term.scrollToBottom(),
  async exportOutput() {
    const h = activeHandle();
    if (!h) return toast("info", t("No active terminal."));
    const path = await save({ title: t("Export terminal output"), defaultPath: "terminal-output.txt", filters: [{ name: t("Text"), extensions: ["txt", "log"] }] });
    if (!path) return;
    await api.writeTextFile(path, bufferText(h.term));
    toast("success", t("Saved {path}", { path }));
  },
  async toggleLogging() {
    const ws = useWorkspace.getState();
    const p = ws.activePane();
    if (!p?.terminalId) return toast("info", t("No active terminal."));
    if (p.logging) {
      const path = await api.logStop(p.terminalId);
      ws.updatePane(p.id, { logging: null });
      toast("success", path ? t("Logging stopped: {path}", { path }) : t("Logging stopped"));
    } else {
      const path = await api.logStart(p.terminalId);
      ws.updatePane(p.id, { logging: path });
      toast("success", t("Logging to {path}", { path }));
    }
  },
  fontSize(delta: number) {
    const s = useSettings.getState();
    const next = delta === 0 ? 14 : Math.max(8, Math.min(32, s.settings.fontSize + delta));
    s.set("fontSize", next);
  },
};

export async function sendToActiveTerminal(text: string) {
  const p = useWorkspace.getState().activePane();
  if (!p?.terminalId || p.status !== "connected") {
    toast("info", t("Open or select a connected terminal first."));
    return false;
  }
  await api.write(p.terminalId, text);
  terminals.get(p.id)?.term.focus();
  return true;
}
