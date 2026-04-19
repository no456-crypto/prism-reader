import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Lock, BookOpen } from "lucide-react";

const STORAGE_KEY = "aether-vault-unlocked";
const PASSWORD_KEY = "aether-vault-password";
const DEFAULT_PASSWORD = "aditi";

export function PasswordLock({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
    if (sessionStorage.getItem(STORAGE_KEY) === "1") {
      setUnlocked(true);
    }
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const stored = localStorage.getItem(PASSWORD_KEY) ?? DEFAULT_PASSWORD;
    if (value === stored) {
      sessionStorage.setItem(STORAGE_KEY, "1");
      setUnlocked(true);
      setError("");
    } else {
      setError("Incorrect password");
      setValue("");
    }
  };

  if (!mounted) return null;
  if (unlocked) return <>{children}</>;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="glass-strong w-full max-w-sm rounded-3xl p-8"
      >
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-glow shadow-[0_0_32px_-4px_var(--primary)]">
            <BookOpen className="h-6 w-6 text-primary-foreground" strokeWidth={2.25} />
          </div>
          <h1 className="font-display text-4xl text-gradient">Aether Vault</h1>
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-muted-foreground">
            Enter passphrase to unlock
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-3">
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              autoFocus
              type="password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="••••••••"
              className="glass w-full rounded-xl border border-border/50 bg-transparent py-3 pl-10 pr-4 text-sm text-foreground outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/30"
            />
          </div>
          {error && (
            <p className="text-center text-xs text-destructive">{error}</p>
          )}
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-primary to-primary-glow py-3 text-sm font-medium text-primary-foreground shadow-[0_8px_24px_-8px_var(--primary)] transition-transform hover:scale-[1.02] active:scale-[0.99]"
          >
            Unlock
          </button>
        </form>

        <p className="mt-5 text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
          Change passphrase in Settings
        </p>
      </motion.div>
    </div>
  );
}

export { PASSWORD_KEY, DEFAULT_PASSWORD, STORAGE_KEY };
