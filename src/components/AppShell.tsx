import { useEffect, useState } from "react";
import { Link, useLocation, useRouter } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Library,
  Highlighter,
  StickyNote,
  Settings as SettingsIcon,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Hexagon,
  Cpu,
} from "lucide-react";
import { applyTheme, getStoredTheme, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Library", icon: Library, code: "01" },
  { to: "/highlights", label: "Highlights", icon: Highlighter, code: "02" },
  { to: "/notes", label: "Notes", icon: StickyNote, code: "03" },
  { to: "/settings", label: "Settings", icon: SettingsIcon, code: "04" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = getStoredTheme();
    setTheme(t);
    applyTheme(t);
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const order: Theme[] = ["dark", "light", "girly", "ai"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    applyTheme(next);
  };

  const isReader = location.pathname.startsWith("/read/");

  return (
    <div className="flex min-h-screen w-full">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 248 }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="glass-strong sticky top-0 z-30 hidden h-screen flex-col border-r border-primary/15 md:flex"
      >
        <div className="flex h-16 items-center gap-3 px-5">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
            <Hexagon
              className="absolute inset-0 h-full w-full text-primary-glow opacity-40 animate-spin"
              strokeWidth={1}
              style={{ animationDuration: "20s" }}
            />
            <div className="relative flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-primary to-primary-glow shadow-[0_0_20px_-2px_var(--primary-glow)]">
              <span className="font-mono text-[10px] font-bold text-primary-foreground">AV</span>
            </div>
          </div>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                className="overflow-hidden"
              >
                <div className="font-display text-xl font-semibold leading-none tracking-tight text-foreground">
                  Aether
                </div>
                <div className="font-mono text-[9px] uppercase tracking-[0.3em] text-primary-glow">
                  ▸ vault.exe
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!collapsed && (
          <div className="px-5 pb-3">
            <div className="divider-tech" />
          </div>
        )}

        <nav className="flex-1 space-y-1 px-3 py-2">
          {!collapsed && (
            <div className="px-3 pb-2 font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground">
              ◆ MODULES
            </div>
          )}
          {NAV.map((item) => {
            const active =
              item.to === "/"
                ? location.pathname === "/" || location.pathname.startsWith("/read/")
                : location.pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-primary/15 text-foreground"
                    : "text-muted-foreground hover:bg-accent/30 hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl ring-1 ring-primary-glow/60 shadow-[0_0_20px_-6px_var(--primary-glow)] bg-gradient-to-r from-primary/20 to-transparent"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                {active && (
                  <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 bg-primary-glow shadow-[0_0_8px_var(--primary-glow)]" />
                )}
                <Icon
                  className={cn(
                    "relative h-4.5 w-4.5 shrink-0 transition-colors",
                    active && "text-primary-glow",
                  )}
                  strokeWidth={2}
                />
                <AnimatePresence initial={false}>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -6 }}
                      className="relative flex flex-1 items-center justify-between"
                    >
                      <span className="truncate">{item.label}</span>
                      <span
                        className={cn(
                          "font-mono text-[9px] tracking-widest",
                          active ? "text-primary-glow" : "text-muted-foreground/60",
                        )}
                      >
                        {item.code}
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </nav>

        {/* System status block */}
        {!collapsed && (
          <div className="mx-3 mb-3 rounded-xl border border-primary/15 bg-primary/5 p-3">
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.3em]">
              <span className="text-muted-foreground">SYS</span>
              <span className="flex items-center gap-1.5 text-primary-glow">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-glow opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary-glow" />
                </span>
                ONLINE
              </span>
            </div>
            <div className="mt-2 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              local · encrypted
            </div>
          </div>
        )}

        <div className="border-t border-primary/15 p-3">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main */}
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="glass sticky top-0 z-20 flex h-14 items-center justify-between border-b border-primary/15 px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.history.back()}
              className="rounded-lg border border-border/40 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground md:hidden"
            >
              ← BACK
            </button>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              <span className="text-primary-glow">▸</span>{" "}
              {isReader ? "READING_MODE" : "PERSONAL_LIBRARY"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground sm:inline">
              THEME / {theme.toUpperCase()}
            </span>
            <button
              onClick={toggleTheme}
              title={`Theme: ${theme}`}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 bg-glass backdrop-blur transition-all hover:scale-105 hover:border-primary-glow/60 hover:shadow-[0_0_20px_-4px_var(--primary-glow)]"
              aria-label="Toggle theme"
            >
              {mounted && theme === "dark" && <Sun className="h-4 w-4 text-primary-glow" />}
              {mounted && theme === "light" && <Moon className="h-4 w-4 text-primary" />}
              {mounted && theme === "girly" && <span className="text-base leading-none">🌸</span>}
              {mounted && theme === "ai" && <Cpu className="h-4 w-4 text-primary-glow" />}
            </button>
          </div>
        </header>

        <main className="relative flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
