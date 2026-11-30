import { beforeEach, describe, expect, it } from "vitest";
import { useWorkspace, type PaneSpec } from "./workspace";

const local: PaneSpec = { kind: "local", program: "cmd.exe", args: [], cwd: null, label: "cmd", sessionId: null };
const ssh: PaneSpec = { kind: "ssh", sessionId: "s1", label: "web01" };
const telnet: PaneSpec = { kind: "session", sessionId: "s2", label: "switch", protocol: "telnet" };

function tab() {
  const s = useWorkspace.getState();
  const t = s.tabs.find((x) => x.id === s.activeTab);
  if (!t || t.kind !== "terminal") throw new Error("no terminal tab");
  return t;
}

describe("empty panes", () => {
  beforeEach(() => useWorkspace.setState({ tabs: [], activeTab: null }));

  it("fills the active tab to a 4-pane grid of empty panes", () => {
    useWorkspace.getState().openTerminal(local);
    useWorkspace.getState().fillEmpty(4, "grid");
    const t = tab();
    expect(t.layout).toBe("grid");
    expect(t.panes.map((p) => p.spec.kind)).toEqual(["local", "empty", "empty", "empty"]);
    expect(t.panes.slice(1).every((p) => p.status === "idle")).toBe(true);
  });

  it("never goes past 4 panes", () => {
    useWorkspace.getState().openTerminal(local);
    useWorkspace.getState().fillEmpty(9);
    expect(tab().panes).toHaveLength(4);
  });

  it("opens a different session in each empty pane", () => {
    useWorkspace.getState().openTerminal({ kind: "empty", label: "New tab" });
    useWorkspace.getState().fillEmpty(4, "grid");
    const ids = tab().panes.map((p) => p.id);
    useWorkspace.getState().replacePane(ids[0], ssh);
    useWorkspace.getState().replacePane(ids[1], telnet);
    useWorkspace.getState().replacePane(ids[2], local);
    const t = tab();
    expect(t.panes.map((p) => p.spec.kind)).toEqual(["ssh", "session", "local", "empty"]);
    expect(t.panes[0].status).toBe("connecting");
    expect(t.panes.map((p) => p.id)).toEqual(ids);
    expect(t.title).toBe("web01");
    expect(t.activePane).toBe(ids[2]);
  });

  it("keeps two panes in the chosen orientation", () => {
    useWorkspace.getState().openTerminal(local);
    useWorkspace.getState().fillEmpty(2, "rows");
    expect(tab().layout).toBe("rows");
  });
});
