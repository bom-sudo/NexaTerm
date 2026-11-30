import { useMemo, useState } from "react";
import { Button } from "../../components/ui";
import { Cable, Globe, Laptop, Monitor, Plus, Search, Terminal, X, Zap } from "lucide-react";
import { useSessions } from "../../store/sessions";
import { useWorkspace, type Pane } from "../../store/workspace";
import { connectSessionInPane, newSessionDialog, quickConnectDialog, shellSpec } from "../../app/actions";
import type { Protocol, Session } from "../../types";
import { useT } from "../../i18n";

const ORDER: Protocol[] = ["ssh", "local", "telnet", "serial", "rdp", "vnc"];

function detailOf(s: Session): string {
  if (s.protocol === "serial") return s.options.serial ? `${s.options.serial.port} · ${s.options.serial.baud}` : "";
  if (s.protocol === "local") return s.options.shellPath ?? "";
  if (!s.host) return "";
  return `${s.username ? `${s.username}@` : ""}${s.host}${s.port ? `:${s.port}` : ""}`;
}

function ProtoIcon({ protocol }: { protocol: Protocol }) {
  const cls = "shrink-0 text-accent";
  if (protocol === "rdp" || protocol === "vnc") return <Monitor size={14} className={cls} />;
  if (protocol === "serial") return <Cable size={14} className={cls} />;
  if (protocol === "telnet") return <Globe size={14} className={cls} />;
  if (protocol === "local") return <Laptop size={14} className={cls} />;
  return <Terminal size={14} className={cls} />;
}

/** Shown in an empty pane: choose a local shell or a saved SSH / Telnet / Serial / RDP session to open here. */
export function PaneLauncher({ tabId, pane, active }: { tabId: string; pane: Pane; active: boolean }) {
  const t = useT();
  const { sessions, shells } = useSessions();
  const replacePane = useWorkspace((s) => s.replacePane);
  const closePane = useWorkspace((s) => s.closePane);
  const setActivePane = useWorkspace((s) => s.setActivePane);
  const paneCount = useWorkspace((s) => {
    const x = s.tabs.find((y) => y.id === tabId);
    return x && x.kind === "terminal" ? x.panes.length : 1;
  });
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const match = (s: Session) => !needle || [s.name, s.host ?? "", s.username ?? "", s.protocol].some((v) => v.toLowerCase().includes(needle));
    const list = sessions.filter(match).sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name));
    return ORDER.map((p) => ({ protocol: p, items: list.filter((s) => s.protocol === p) })).filter((g) => g.items.length > 0);
  }, [sessions, q]);

  const visibleShells = shells.filter((s) => !q.trim() || s.name.toLowerCase().includes(q.trim().toLowerCase()));

  const createAndOpen = async () => {
    const s = await newSessionDialog();
    if (s) connectSessionInPane(pane.id, s);
  };

  return (
    <div
      className={`relative flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-lg border bg-panel ${active ? "border-accent/60" : "border-line"}`}
      onMouseDown={() => setActivePane(tabId, pane.id)}
    >
      <div className="flex items-center gap-2 border-b border-line px-3 py-2">
        <span className="text-[12px] font-semibold">{t("Open in this pane")}</span>
        <div className="relative ml-auto w-48 max-w-[50%]">
          <Search size={13} className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-faint" />
          <input className="field !py-1 !pl-7 text-[12px]" placeholder={t("Search sessions…")} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {paneCount > 1 && (
          <button
            type="button"
            className="rounded-md p-1 text-dim hover:text-err"
            title={t("Close this pane")}
            aria-label={t("Close this pane")}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={() => closePane(tabId, pane.id)}
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-3">
        <div className="mb-3 flex flex-wrap gap-2">
          <Button className="!px-2 !py-1 text-[12px]" onClick={() => quickConnectDialog(pane.id)}>
            <Zap size={13} className="text-accent" /> {t("Quick connect")}
          </Button>
          <Button className="!px-2 !py-1 text-[12px]" onClick={() => void createAndOpen()}>
            <Plus size={13} className="text-accent" /> {t("New session")}
          </Button>
        </div>

        {visibleShells.length > 0 && (
          <Section title={t("Local terminal")}>
            {visibleShells.map((sh) => (
              <Item key={sh.id} icon={<Laptop size={14} className="shrink-0 text-accent" />} name={sh.name} detail={sh.path} onOpen={() => replacePane(pane.id, shellSpec(sh))} />
            ))}
          </Section>
        )}

        {groups.map((g) => (
          <Section key={g.protocol} title={g.protocol === "local" ? t("Saved local sessions") : g.protocol.toUpperCase()}>
            {g.items.map((s) => (
              <Item
                key={s.id}
                icon={<ProtoIcon protocol={s.protocol} />}
                name={s.name}
                detail={detailOf(s)}
                note={s.protocol === "rdp" ? t("opens in its own window") : undefined}
                onOpen={() => connectSessionInPane(pane.id, s)}
              />
            ))}
          </Section>
        ))}

        {groups.length === 0 && visibleShells.length === 0 && (
          <div className="py-6 text-center text-[12px] text-faint">{q ? t("No sessions match your search.") : t("No saved sessions yet.")}</div>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <div className="mb-1 text-[11px] font-semibold tracking-wide text-faint uppercase">{title}</div>
      <div className="grid gap-1 [grid-template-columns:repeat(auto-fill,minmax(200px,1fr))]">{children}</div>
    </div>
  );
}

function Item({ icon, name, detail, note, onOpen }: { icon: React.ReactNode; name: string; detail?: string; note?: string; onOpen: () => void }) {
  return (
    <button
      type="button"
      className="flex min-w-0 items-center gap-2 rounded-md border border-line px-2 py-1.5 text-left hover:border-accent/60 hover:bg-hover"
      onClick={onOpen}
      title={[name, detail, note].filter(Boolean).join(" · ")}
    >
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12px]">{name}</span>
        {(detail || note) && <span className="block truncate text-[11px] text-faint">{[detail, note].filter(Boolean).join(" · ")}</span>}
      </span>
    </button>
  );
}
