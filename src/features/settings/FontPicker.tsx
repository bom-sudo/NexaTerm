import { useMemo, useState } from "react";
import { useT } from "../../i18n";
import { DEFAULT_SETTINGS } from "../../store/settings";

/** Monospace fonts commonly found on Windows and Linux; only the installed ones are offered. */
const CANDIDATES = [
  "Cascadia Mono",
  "Cascadia Code",
  "Consolas",
  "JetBrains Mono",
  "Fira Code",
  "Fira Mono",
  "Source Code Pro",
  "IBM Plex Mono",
  "Hack",
  "Roboto Mono",
  "Inconsolata",
  "Ubuntu Mono",
  "DejaVu Sans Mono",
  "Liberation Mono",
  "Noto Sans Mono",
  "Lucida Console",
  "Courier New",
];

/** A font is installed when text drawn with it differs in width from every generic fallback. */
function isInstalled(name: string): boolean {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return false;
  const sample = "mmmmmmmmmmlliWW00OO{}[]";
  return ["monospace", "serif", "sans-serif"].some((base) => {
    ctx.font = `72px ${base}`;
    const w0 = ctx.measureText(sample).width;
    ctx.font = `72px "${name}", ${base}`;
    return ctx.measureText(sample).width !== w0;
  });
}

const css = (name: string) => `"${name}", monospace`;

export function FontPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const t = useT();
  const installed = useMemo(() => CANDIDATES.filter(isInstalled), []);
  const current = value.trim() || DEFAULT_SETTINGS.fontFamily;
  const known = current === DEFAULT_SETTINGS.fontFamily ? "default" : installed.find((n) => css(n) === current);
  const [custom, setCustom] = useState(!known);
  const choice = custom ? "custom" : (known ?? "custom");

  return (
    <div className="flex w-80 flex-col gap-2">
      <select
        className="field"
        value={choice}
        onChange={(e) => {
          const v = e.target.value;
          if (v === "custom") return setCustom(true);
          setCustom(false);
          onChange(v === "default" ? DEFAULT_SETTINGS.fontFamily : css(v));
        }}
      >
        <option value="default">Cascadia Mono {t("(default)")}</option>
        {installed
          .filter((n) => n !== "Cascadia Mono")
          .map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        <option value="custom">{t("Custom…")}</option>
      </select>
      {choice === "custom" && (
        <input className="field font-mono" value={value} placeholder={DEFAULT_SETTINGS.fontFamily} onChange={(e) => onChange(e.target.value)} />
      )}
      <div className="truncate rounded-md border border-line bg-bg px-2 py-1 text-[13px] text-fg" style={{ fontFamily: current }}>
        $ ls -la 0O 1lI {"{}"} =&gt; กขค ภาษาไทย
      </div>
    </div>
  );
}
