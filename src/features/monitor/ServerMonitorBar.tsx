import { ArrowDown, ArrowUp, Clock, Cpu, HardDrive, MemoryStick } from "lucide-react";
import type { ReactNode } from "react";
import { formatKb, formatRate, formatUptime, level, type MonitorView } from "./serverStats";
import type { MonitorState } from "./useServerMonitor";
import { t, useT } from "../../i18n";

const barColor = { ok: "bg-ok", warn: "bg-warn", err: "bg-err" } as const;

function Meter({ icon, label, pct, text, title }: { icon: ReactNode; label: string; pct: number | null; text: string; title: string }) {
  return (
    <div className="flex items-center gap-1.5 border-l border-line px-2.5" title={title}>
      <span className="text-faint">{icon}</span>
      <span className="text-faint">{label}</span>
      <span className="relative h-1.5 w-12 overflow-hidden rounded-full bg-panel-2" aria-hidden="true">
        {pct != null && <span className={`absolute inset-y-0 left-0 rounded-full ${barColor[level(pct)]}`} style={{ width: `${Math.max(2, pct)}%` }} />}
      </span>
      <span className="tabular-nums text-dim">{text}</span>
    </div>
  );
}

function Details(v: MonitorView) {
  const memTitle = t("Memory used {used} of {total}", { used: formatKb(v.memUsedKb), total: formatKb(v.memTotalKb) }) + (v.swapTotalKb > 0 ? ` · ${t("swap {used} of {total}", { used: formatKb(v.swapUsedKb), total: formatKb(v.swapTotalKb) })}` : "");
  return (
    <>
      <Meter
        icon={<Cpu size={12} />}
        label="CPU"
        pct={v.cpuPct}
        text={v.cpuPct == null ? "…" : `${Math.round(v.cpuPct)}%`}
        title={t("CPU usage across {n} core(s) · load average {load}", { n: v.cpus || "?", load: v.load1.toFixed(2) })}
      />
      <Meter icon={<MemoryStick size={12} />} label="RAM" pct={v.memPct} text={`${formatKb(v.memUsedKb)} / ${formatKb(v.memTotalKb)}`} title={memTitle} />
      <Meter
        icon={<HardDrive size={12} />}
        label={t("Disk /")}
        pct={v.diskPct}
        text={`${Math.round(v.diskPct)}%`}
        title={t("Root file system: {used} used of {total}", { used: formatKb(v.diskUsedKb), total: formatKb(v.diskTotalKb) })}
      />
      <div className="flex items-center gap-1.5 border-l border-line px-2.5 tabular-nums text-dim" title={t("Network traffic of the server (all interfaces except loopback)")}>
        <ArrowDown size={12} className="text-faint" />
        {v.rxPerSec == null ? "…" : formatRate(v.rxPerSec)}
        <ArrowUp size={12} className="text-faint" />
        {v.txPerSec == null ? "…" : formatRate(v.txPerSec)}
      </div>
      <div className="flex items-center gap-1.5 border-l border-line px-2.5 text-dim" title={t("Time since the server started")}>
        <Clock size={12} className="text-faint" />
        {formatUptime(v.uptimeSecs)}
      </div>
    </>
  );
}

export function ServerMonitorBar({ state }: { state: MonitorState }) {
  useT(); // re-render on language change
  if (state.kind === "off") return null;
  if (state.kind === "loading") return <div className="border-l border-line px-2.5 text-faint">{t("Reading server stats…")}</div>;
  if (state.kind === "unsupported")
    return (
      <div className="border-l border-line px-2.5 text-faint" title={t("The resource monitor reads /proc, which only Linux servers provide.")}>
        {t("Monitor: not available on {os}", { os: state.os || t("this server") })}
      </div>
    );
  return Details(state.view);
}
