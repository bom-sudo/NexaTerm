import { useState } from "react";
import { ChevronDown, FileText, FolderSync, Monitor, Network, Server, Settings, ShieldCheck, KeyRound, Waypoints, X } from "lucide-react";
import { useWorkspace, type Tab } from "../store/workspace";
import { promptDialog, useContextMenu, confirmDialog } from "../components/ui";
import { useSettings } from "../store/settings";
import { t, useT } from "../i18n";

/** Tool tabs keep their English title as a key; show it in the current language. */
export function tabTitle(tab: Tab): string {
  return tab.kind === "tool" ? t(tab.title) : tab.title;
}

export function tabIcon(t: Tab) {
  const cls = "shrink-0";
  if (t.kind === "terminal") {
    const ssh = t.panes.some((p) => p.spec.kind === "ssh");
    return ssh ? <Server size={13} className={`${cls} text-accent`} /> : <Monitor size={13} className={`${cls} text-accent-2`} />;
  }
  if (t.kind === "sftp") return <FolderSync size={13} className={`${cls} text-accent`} />;
  if (t.kind === "editor") return <FileText size={13} className={cls} />;
  const m = { tunnels: Waypoints, network: Network, keys: KeyRound, settings: Settings, knownHosts: ShieldCheck };
  const I = m[t.tool];
  return <I size={13} className={cls} />;
}

function statusDot(t: Tab) {
  if (t.kind !== "terminal") return null;
  const states = t.panes.map((p) => p.status);
  const color = states.includes("error") || states.includes("lost") ? "bg-err" : states.includes("connecting") ? "bg-warn" : states.every((s) => s === "exited") ? "bg-faint" : "bg-ok";
  return <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${color}`} />;
}

export async function closeTabWithConfirm(tab: Tab) {
  const ws = useWorkspace.getState();
  const live = tab.kind === "terminal" && tab.panes.some((p) => p.spec.kind === "ssh" && p.status === "connected");
  if (live && useSettings.getState().settings.confirmCloseConnected) {
    const ok = await confirmDialog({ title: t("Close connected session?"), message: t("“{title}” has an active SSH connection. Closing the tab disconnects it.", { title: tabTitle(tab) }), confirmText: t("Disconnect & close") });
    if (!ok) return;
  }
  ws.closeTab(tab.id);
}

export function TabBar() {
  const { tabs, activeTab, activate, renameTab, closeTab } = useWorkspace();
  const [listOpen, setListOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const menu = useContextMenu();
  const t = useT();

  const rename = async (tab: Tab) => {
    const r = await promptDialog({ title: t("Rename tab"), label: t("Title"), initial: tabTitle(tab) });
    if (r?.value) renameTab(tab.id, r.value);
  };

  return (
    <div className="flex h-9 shrink-0 items-end gap-0.5 border-b border-line bg-elev px-1">
      <div className="flex min-w-0 flex-1 items-end gap-0.5 overflow-x-auto">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            onMouseDown={(e) => {
              if (e.button === 1) {
                e.preventDefault();
                closeTabWithConfirm(tab);
              } else activate(tab.id);
            }}
            onDoubleClick={() => rename(tab)}
            onContextMenu={(e) =>
              menu.open(e, [
                { label: t("Rename…"), onClick: () => rename(tab) },
                { label: t("Close"), onClick: () => closeTabWithConfirm(tab) },
                { label: t("Close other tabs"), onClick: () => tabs.filter((x) => x.id !== tab.id).forEach((x) => closeTab(x.id)) },
              ])
            }
            className={`group flex h-8 max-w-[220px] min-w-[110px] cursor-default items-center gap-1.5 rounded-t-lg border border-b-0 px-2.5 text-[12.5px] ${
              tab.id === activeTab ? "border-line bg-bg text-fg" : "border-transparent text-dim hover:bg-hover"
            }`}
            title={tabTitle(tab)}
          >
            {tabIcon(tab)}
            <span className="min-w-0 flex-1 truncate">{tabTitle(tab)}</span>
            {statusDot(tab)}
            <button
              className="rounded p-0.5 text-faint opacity-0 group-hover:opacity-100 hover:bg-hover hover:text-fg"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => closeTabWithConfirm(tab)}
              title={t("Close tab (Ctrl+W)")}
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
      {tabs.length > 0 && (
        <div className="relative mb-1">
          <button className="flex h-7 items-center gap-1 rounded-md px-2 text-[12px] text-dim hover:bg-hover" title={t("Search open tabs")} onClick={() => setListOpen((v) => !v)}>
            {tabs.length} <ChevronDown size={13} />
          </button>
          {listOpen && (
            <div className="absolute top-8 right-0 z-40 w-72 rounded-lg border border-line-strong bg-panel p-1 shadow-2xl" onMouseLeave={() => setListOpen(false)}>
              <input autoFocus className="field mb-1" placeholder={t("Filter tabs…")} value={filter} onChange={(e) => setFilter(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setListOpen(false)} />
              <div className="max-h-80 overflow-auto">
                {tabs
                  .filter((tab) => tabTitle(tab).toLowerCase().includes(filter.toLowerCase()))
                  .map((tab) => (
                    <button
                      key={tab.id}
                      className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[12.5px] hover:bg-hover ${tab.id === activeTab ? "text-accent" : ""}`}
                      onClick={() => {
                        activate(tab.id);
                        setListOpen(false);
                        setFilter("");
                      }}
                    >
                      {tabIcon(tab)} <span className="truncate">{tabTitle(tab)}</span>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
      {menu.node}
    </div>
  );
}
