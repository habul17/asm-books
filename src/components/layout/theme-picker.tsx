"use client";

import { MonitorIcon, MoonIcon, SparklesIcon, SquareIcon, SunIcon } from "lucide-react";
import { useSyncExternalStore } from "react";

import { ChoiceList } from "./choice-list";
import { LOOK_KEY, THEME_KEY, type Look, type ThemeChoice } from "./theme";

/** A stored choice, or the default when nothing (or something unknown) is stored. */
function read<T extends string>(key: string, allowed: T[], fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return allowed.includes(v as T) ? (v as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Remembers a choice on this device; the default is stored as nothing. The theme script repaints. */
function save(key: string, value: string, fallback: string) {
  try {
    if (value === fallback) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage blocked (private mode): the change still works until the page reloads.
  }
  window.dispatchEvent(new Event("themechange"));
}

function subscribe(onChange: () => void) {
  window.addEventListener("themechange", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("themechange", onChange);
    window.removeEventListener("storage", onChange);
  };
}

const THEMES = [
  { value: "system", label: "Same as device", icon: MonitorIcon },
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
] satisfies { value: ThemeChoice; label: string; icon: unknown }[];

const LOOKS = [
  { value: "glass", label: "Colourful glass", icon: SparklesIcon },
  { value: "plain", label: "Plain", icon: SquareIcon },
] satisfies { value: Look; label: string; icon: unknown }[];

const readTheme = () => read<ThemeChoice>(THEME_KEY, ["light", "dark"], "system");
const readLook = () => read<Look>(LOOK_KEY, ["plain"], "glass");

/** Colourful glass or plain. Remembered on this device. */
export function LookPicker() {
  const current = useSyncExternalStore(subscribe, readLook, () => null) ?? "glass";
  return (
    <ChoiceList
      title="Look"
      note="Colourful glass has soft colours behind see-through cards. Plain has solid cards on a calm background, easier to read in bright light. Both work in light and dark."
      choices={LOOKS}
      value={current}
      onChange={(v) => save(LOOK_KEY, v, "glass")}
    />
  );
}

/** Light, dark or same as the device, as a list. Remembered on this device. */
export function ThemePicker() {
  const current = useSyncExternalStore(subscribe, readTheme, () => null) ?? "system";
  return <ChoiceList title="Light or dark" choices={THEMES} value={current} onChange={(v) => save(THEME_KEY, v, "system")} />;
}
