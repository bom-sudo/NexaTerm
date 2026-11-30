import { useEffect, useState } from "react";
import { open, save } from "@tauri-apps/plugin-dialog";
import { Search } from "lucide-react";
import { api, toApiError } from "../../services/api";
import { useSettings, TERMINAL_THEMES, type Settings } from "../../store/settings";
import { useSessions } from "../../store/sessions";
import { useWorkspace } from "../../store/workspace";
import { toast } from "../../store/ui";
import { Button, confirmDialog } from "../../components/ui";
import { openUpdateDialog } from "../update/UpdateDialog";
import type { AppInfo } from "../../types";
import { secretStoreShort } from "../../utils/platform";
import { useVault } from "../../store/vault";
import { MasterPasswordControl, masterPasswordHint } from "../vault/MasterPasswordDialogs";
import { FontPicker } from "./FontPicker";
import { useT } from "../../i18n";

interface Row {
  /** English section name: groups rows, translated when shown. */
  section: string;
  label: string;
  hint?: string;
  control: React.ReactNode;
}

export function SettingsView() {
  const { settings, set } = useSettings();
  const shells = useSessions((s) => s.shells);
  const t = useT();
  const vaultEnabled = useVault((s) => s.enabled);
  const [q, setQ] = useState("");
  const [info, setInfo] = useState<AppInfo | null>(null);
  useEffect(() => {
    api.appInfo().then(setInfo).catch(() => {});
  }, []);

  const sel = <K extends keyof Settings>(k: K, options: [string, string][]) => (
    <select className="field !w-64" value={String(settings[k])} onChange={(e) => set(k, e.target.value as Settings[K])}>
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
  const num = <K extends keyof Settings>(k: K, min: number, max: number, step = 1) => (
    <input className="field !w-32" type="number" min={min} max={max} step={step} value={Number(settings[k])} onChange={(e) => { const v = Number(e.target.value); if (v >= min && v <= max) set(k, v as Settings[K]); }} />
  );
  const chk = <K extends keyof Settings>(k: K) => <input type="checkbox" className="h-4 w-4" checked={Boolean(settings[k])} onChange={(e) => set(k, e.target.checked as Settings[K])} />;

  // Built on every render so labels follow the language setting.
  const rows: Row[] = [
    // ชื่อภาษาแสดงเป็นภาษานั้นเอง (ไทย / English) เพื่อให้ผู้ใช้หาเจอแม้อ่านภาษาที่ตั้งอยู่ไม่ออก
    { section: "Appearance", label: t("Language"), control: sel("language", [["system", t("Same as system")], ["th", "ไทย"], ["en", "English"]]) },
    { section: "Appearance", label: t("Application theme"), control: sel("theme", [["dark", t("Dark (default)")], ["light", t("Light")]]) },
    { section: "Appearance", label: t("Show button names in the toolbar"), hint: t("Turn off to show icons only (a narrower toolbar)."), control: chk("toolbarLabels") },
    { section: "Appearance", label: t("Terminal color theme"), control: sel("terminalTheme", Object.entries(TERMINAL_THEMES).map(([k, v]) => [k, v.name])) },
    { section: "Terminal", label: t("Font family"), hint: t("Monospace fonts installed on this computer. Choose Custom to type a CSS font list."), control: <FontPicker value={settings.fontFamily} onChange={(v) => set("fontFamily", v)} /> },
    { section: "Terminal", label: t("Font size"), hint: "Ctrl+Plus / Ctrl+Minus / Ctrl+0", control: num("fontSize", 8, 32) },
    { section: "Terminal", label: t("Line height"), control: num("lineHeight", 1, 2, 0.05) },
    { section: "Terminal", label: t("Cursor style"), control: sel("cursorStyle", [["block", t("Block")], ["bar", t("Bar")], ["underline", t("Underline")]]) },
    { section: "Terminal", label: t("Blinking cursor"), control: chk("cursorBlink") },
    { section: "Terminal", label: t("Scrollback lines"), hint: t("Applies to newly written output."), control: num("scrollback", 100, 200000, 100) },
    { section: "Terminal", label: t("Copy on select"), control: chk("copyOnSelect") },
    { section: "Terminal", label: t("Right-click copies selection / pastes"), control: chk("rightClickPaste") },
    { section: "Terminal", label: t("Highlight errors, warnings and IP addresses in output"), hint: t("Colours words like error, failed, warning, ok and IPv4 addresses. Never applied inside full-screen programs (vim, less, htop) or to text a program already coloured."), control: chk("highlightOutput") },
    { section: "Terminal", label: t("Show server CPU, memory and disk in the status bar"), hint: t("For SSH sessions to Linux servers. Read every 3 seconds over the existing connection; nothing is typed into your terminal."), control: chk("serverMonitor") },
    { section: "Terminal", label: t("Confirm before pasting several lines"), hint: t("Multi-line text may run several commands at once."), control: chk("confirmMultilinePaste") },
    { section: "Terminal", label: t("Send Ctrl+W / Ctrl+T to the shell"), hint: t("When on, use Ctrl+Shift+W / Ctrl+Shift+T for tabs while a terminal has focus (bash uses Ctrl+W to delete a word)."), control: chk("shellKeysPassThrough") },
    { section: "Local shells", label: t("Default shell"), control: sel("defaultShellId", shells.map((s) => [s.id, s.name])) },
    { section: "Connections", label: t("Confirm before closing connected SSH tabs"), control: chk("confirmCloseConnected") },
    { section: "Security", label: t("Master password"), hint: masterPasswordHint(vaultEnabled), control: <MasterPasswordControl /> },
    ...(vaultEnabled
      ? [
          {
            section: "Security",
            label: t("Lock automatically when idle"),
            hint: t("NexaTerm asks for the master password again after this time without keyboard or mouse use. Open connections keep running."),
            control: (
              <select className="field !w-64" value={settings.autoLockMinutes} onChange={(e) => set("autoLockMinutes", Number(e.target.value))}>
                <option value={0}>{t("Never")}</option>
                {[5, 15, 30].map((n) => (
                  <option key={n} value={n}>{t("After {n} minutes", { n })}</option>
                ))}
                <option value={60}>{t("After 1 hour")}</option>
              </select>
            ),
          },
        ]
      : []),
    {
      section: "Data",
      label: t("Back up database"),
      hint: t("Copies sessions, folders, snippets, tunnels and known hosts. Passwords stay in {store} and are not in the backup.", { store: secretStoreShort }),
      control: <Button onClick={async () => { const p = await save({ title: t("Back up NexaTerm database"), defaultPath: `nexaterm-backup-${new Date().toISOString().slice(0, 10)}.db`, filters: [{ name: t("Database"), extensions: ["db"] }] }); if (p) api.dbBackup(p).then(() => toast("success", t("Backup written to {path}", { path: p }))).catch((e) => toast("error", toApiError(e).message)); }}>{t("Back up…")}</Button>,
    },
    {
      section: "Data",
      label: t("Restore database"),
      hint: t("Replaces current data. A safety copy of the current database is saved first."),
      control: (
        <Button onClick={async () => {
          const p = await open({ title: t("Restore NexaTerm backup"), filters: [{ name: t("Database"), extensions: ["db"] }] });
          if (typeof p !== "string") return;
          if (!(await confirmDialog({ title: t("Restore backup?"), message: t("All current sessions, snippets and tunnels will be replaced by the backup's content. Open tabs are not affected."), confirmText: t("Restore"), danger: true }))) return;
          try {
            await api.dbRestore(p);
            await Promise.all([useSessions.getState().refresh(), useSettings.getState().load()]);
            toast("success", t("Backup restored"));
          } catch (e) {
            toast("error", toApiError(e).message);
          }
        }}>{t("Restore…")}</Button>
      ),
    },
    { section: "Data", label: t("Known hosts"), control: <Button onClick={() => useWorkspace.getState().openTool("knownHosts", "Known Hosts")}>{t("Manage known hosts…")}</Button> },
    { section: "Data", label: t("Show welcome screen again"), control: <Button onClick={() => set("onboarded", false)}>{t("Show")}</Button> },
  ];

  // Search matches the shown (translated) text and the English section name.
  const needle = q.toLowerCase();
  const filtered = rows.filter((r) => !q || `${t(r.section)} ${r.section} ${r.label} ${r.hint ?? ""}`.toLowerCase().includes(needle));
  const sections = [...new Set(filtered.map((r) => r.section))];

  return (
    <div className="flex h-full flex-col rounded-lg border border-line bg-panel">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <div className="text-[14px] font-semibold">{t("Settings")}</div>
        <div className="relative ml-auto">
          <Search size={13} className="absolute top-2.5 left-2.5 text-faint" />
          <input autoFocus className="field !w-72 !pl-8" placeholder={t("Search settings…")} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-6 py-4">
        {sections.map((s) => (
          <div key={s} className="mb-6 max-w-3xl">
            <div className="mb-2 text-[11.5px] font-semibold tracking-wide text-accent uppercase">{t(s)}</div>
            <div className="divide-y divide-line rounded-lg border border-line">
              {filtered.filter((r) => r.section === s).map((r) => (
                <div key={r.label} className="flex items-center gap-4 px-4 py-3">
                  <div className="flex-1">
                    <div className="text-[13px]">{r.label}</div>
                    {r.hint && <div className="text-[11.5px] text-faint">{r.hint}</div>}
                  </div>
                  {r.control}
                </div>
              ))}
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-dim">{t("No settings match “{q}”.", { q })}</div>}
        {info && (
          <div className="mt-2 max-w-3xl rounded-lg border border-line p-4 text-[12px] text-dim select-text">
            <div className="mb-1 flex items-center gap-3">
              <span className="font-semibold text-fg">{t("About NexaTerm {version}", { version: info.version })}</span>
              <Button onClick={() => void openUpdateDialog()}>{t("Check for updates")}</Button>
            </div>
            {t("Free and open-source (MIT). No telemetry, no accounts, no paid tiers.")}
            <div className="mt-2 font-mono text-[11px]">{t("Data")}: {info.dataDir}{info.portable ? ` (${t("portable mode")})` : ""} · schema v{info.schemaVersion} · {info.os}</div>
          </div>
        )}
      </div>
    </div>
  );
}
