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
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { applyTheme, getStoredTheme, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Library", icon: Library },
  { to: "/highlights", label: "Highlights", icon: Highlighter },
  { to: "/notes", label: "Notes", icon: StickyNote },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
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
    const order: Theme[] = ["dark", "light", "girly"];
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
        className="glass-strong sticky top-0 z-30 hidden h-screen flex-col border-r border-border/50 md:flex"
      >
        <div className="flex h-16 items-center gap-3 px-5">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-glow shadow-[0_0_24px_-4px_var(--primary)]">
            <BookOpen className="h-4.5 w-4.5 text-primary-foreground" strokeWidth={2.25} />
          </div>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                className="overflow-hidden"
              >
                <div className="font-display text-xl leading-none tracking-tight text-foreground">
                  Aether
                </div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Vault
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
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
                    : "text-muted-foreground hover:bg-accent/40 hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl ring-1 ring-primary/40"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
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
                      className="relative truncate"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border/50 p-3">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4.5 w-4.5" />
            ) : (
              <PanelLeftClose className="h-4.5 w-4.5" />
            )}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main */}
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="glass sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border/40 px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.history.back()}
              className="rounded-lg px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground md:hidden"
            >
              ← Back
            </button>
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {isReader ? "Reading" : "Personal Library"}
            </span>
          </div>
          <button
            onClick={toggleTheme}
            title={`Theme: ${theme}`}
            className="glass relative flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-105"
            aria-label="Toggle theme"
          >
            {mounted && theme === "dark" && <Sun className="h-4 w-4 text-primary-glow" />}
            {mounted && theme === "light" && <Moon className="h-4 w-4 text-primary" />}
            {mounted && theme === "girly" && (
              <span className="text-base leading-none">🌸</span>
            )}
          </button>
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
