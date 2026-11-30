// Master-password state for the UI: whether it is set, whether NexaTerm is unlocked, auto-lock.
import { create } from "zustand";
import { api } from "../services/api";
import { useSettings } from "./settings";

interface VaultStore {
  enabled: boolean;
  unlocked: boolean;
  loaded: boolean;
  refresh: () => Promise<void>;
  lock: () => Promise<void>;
}

export const useVault = create<VaultStore>((set) => ({
  enabled: false,
  unlocked: true,
  loaded: false,
  refresh: async () => {
    const s = await api.vaultStatus();
    set({ enabled: s.enabled, unlocked: !s.enabled || s.unlocked, loaded: true });
  },
  lock: async () => {
    await api.vaultLock();
    set({ unlocked: false });
  },
}));

/** Locks after the configured idle time and when the backend reports it is locked. */
export function installAutoLock(): () => void {
  let last = Date.now();
  const touch = () => {
    last = Date.now();
  };
  const events = ["mousemove", "mousedown", "keydown", "wheel", "touchstart"] as const;
  events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
  const timer = setInterval(() => {
    const { enabled, unlocked, lock } = useVault.getState();
    const minutes = useSettings.getState().settings.autoLockMinutes;
    if (enabled && unlocked && minutes > 0 && Date.now() - last > minutes * 60_000) void lock();
  }, 15_000);
  const onLocked = () => void useVault.getState().refresh();
  window.addEventListener("nexaterm-locked", onLocked);
  return () => {
    events.forEach((e) => window.removeEventListener(e, touch));
    window.removeEventListener("nexaterm-locked", onLocked);
    clearInterval(timer);
  };
}
