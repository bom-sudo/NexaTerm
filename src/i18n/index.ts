// App translations. English text is the key: t("New session") returns the Thai text when the UI
// language is Thai and a translation exists, otherwise the English text itself (never blank).
// ข้อความภาษาไทยอยู่ใน src/i18n/th/*.ts แยกตามหน้าจอ
import { useSettings } from "../store/settings";
import { TH } from "./th";

export type Lang = "en" | "th";
export type Vars = Record<string, string | number>;

/** The language actually shown: the Settings choice, or the system language for "system". */
export function currentLang(): Lang {
  const pref = useSettings.getState().settings.language;
  if (pref === "th" || pref === "en") return pref;
  const sys = typeof navigator !== "undefined" ? navigator.language.toLowerCase() : "";
  return sys.startsWith("th") ? "th" : "en";
}

/** Replace {name} placeholders. */
export function format(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export function translate(lang: Lang, text: string, vars?: Vars): string {
  const s = lang === "th" ? (TH[text] ?? text) : text;
  return format(s, vars);
}

/** Translate for the current language. Safe outside React (toasts, menus, dialogs). */
export function t(text: string, vars?: Vars): string {
  return translate(currentLang(), text, vars);
}

/** Use inside components: re-renders when the language setting changes. */
export function useT(): typeof t {
  useSettings((s) => s.settings.language);
  return t;
}

/** Plural-free count helper: "{n} item(s)" style strings keep working in both languages. */
export const tn = (text: string, n: number, vars?: Vars) => t(text, { n, ...vars });
