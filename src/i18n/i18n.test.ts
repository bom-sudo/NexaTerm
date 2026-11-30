// Every t("...") literal in the app must have a Thai translation, and placeholders must match.
import { describe, expect, it } from "vitest";
import { TH } from "./th";
import { format } from "./index";

// Raw text of every app source file (Vite reads them at test time).
const files = import.meta.glob(["../**/*.{ts,tsx}", "!../**/*.test.*", "!../i18n/**"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;

/** First argument of t( / tn( when it is a plain string literal. */
function literals(code: string): string[] {
  const out: string[] = [];
  const re = /\btn?\(\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`([^`$]*)`)/g;
  for (const m of code.matchAll(re)) {
    const raw = m[1] ?? m[2] ?? m[3] ?? "";
    out.push(raw.replace(/\\(["'\\])/g, "$1").replace(/\\n/g, "\n"));
  }
  return out;
}

const used = new Map<string, string>();
for (const [file, code] of Object.entries(files)) for (const s of literals(code)) if (!used.has(s)) used.set(s, file);

describe("Thai translations", () => {
  it("cover every t() text in the app", () => {
    const missing = [...used].filter(([s]) => !(s in TH)).map(([s, f]) => `${f}: ${s}`);
    expect(missing).toEqual([]);
  });
  it("keep the same {placeholders}", () => {
    const names = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    const bad = Object.entries(TH).filter(([en, th]) => names(en) !== names(th)).map(([en]) => en);
    expect(bad).toEqual([]);
  });
  it("are not empty or copied English sentences", () => {
    const bad = Object.entries(TH).filter(([en, th]) => !th.trim() || (th === en && /[a-z]{4,} [a-z]{4,}/i.test(en))).map(([en]) => en);
    expect(bad).toEqual([]);
  });
  it("found the app's source files", () => {
    expect(Object.keys(files).length).toBeGreaterThan(20);
  });
  it("formats placeholders", () => {
    expect(format("Delete {name}?", { name: "web-01" })).toBe("Delete web-01?");
    expect(format("{a} of {b}", { a: 1 })).toBe("1 of {b}");
  });
});
