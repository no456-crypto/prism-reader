export type Theme = "dark" | "light" | "girly" | "ai";

const KEY = "aether-theme";

export function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  const v = localStorage.getItem(KEY) as Theme | null;
  return v === "light" || v === "girly" || v === "dark" || v === "ai" ? v : "dark";
}

export function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.remove("light", "dark", "girly", "ai");
  root.classList.add(theme);
  localStorage.setItem(KEY, theme);
}
