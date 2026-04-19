import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { applyTheme, getStoredTheme, type Theme } from "@/lib/theme";
import { Sun, Moon, Database, Heart, Lock, LogOut } from "lucide-react";
import { listBooks, listHighlights, listNotes } from "@/lib/db";
import { PASSWORD_KEY, DEFAULT_PASSWORD, STORAGE_KEY } from "@/components/PasswordLock";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [stats, setStats] = useState({ books: 0, highlights: 0, notes: 0 });

  useEffect(() => {
    setTheme(getStoredTheme());
    (async () => {
      const [b, h, n] = await Promise.all([listBooks(), listHighlights(), listNotes()]);
      setStats({ books: b.length, highlights: h.length, notes: n.length });
    })();
  }, []);

  function set(t: Theme) {
    setTheme(t);
    applyTheme(t);
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 lg:px-10">
      <h1 className="mb-2 font-display text-5xl text-gradient">Settings</h1>
      <p className="mb-10 text-sm text-muted-foreground">Tune the vault to your taste.</p>

      <Section title="Appearance">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ThemeCard
            active={theme === "dark"}
            onClick={() => set("dark")}
            icon={<Moon className="h-5 w-5" />}
            label="Midnight"
            sub="Indigo · easy on the eyes"
          />
          <ThemeCard
            active={theme === "light"}
            onClick={() => set("light")}
            icon={<Sun className="h-5 w-5" />}
            label="Daylight"
            sub="Bright · paper feel"
          />
          <ThemeCard
            active={theme === "girly"}
            onClick={() => set("girly")}
            icon={<span className="text-lg leading-none">🌸</span>}
            label="Girly"
            sub="Pink · purple · black"
          />
        </div>
      </Section>

      <Section title="Vault statistics">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Books" value={stats.books} />
          <Stat label="Highlights" value={stats.highlights} />
          <Stat label="Notes" value={stats.notes} />
        </div>
      </Section>

      <Section title="Security">
        <PasswordCard />
      </Section>

      <Section title="Storage">
        <div className="glass flex items-start gap-3 rounded-2xl p-5">
          <Database className="mt-0.5 h-5 w-5 text-primary-glow" />
          <div className="text-sm text-muted-foreground">
            Your books and notes live entirely on this device, inside your browser's secure storage. Nothing is uploaded.
          </div>
        </div>
      </Section>

      <Section title="About">
        <div className="glass flex items-center gap-3 rounded-2xl p-5 text-sm text-muted-foreground">
          <Heart className="h-4 w-4 text-primary-glow" />
          Aether Vault — crafted for thoughtful readers.
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}

function ThemeCard({
  active,
  onClick,
  icon,
  label,
  sub,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  sub: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`glass relative flex flex-col items-start gap-3 rounded-2xl p-5 text-left transition ${
        active ? "ring-1 ring-primary glow-primary" : "hover:-translate-y-0.5"
      }`}
    >
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${active ? "bg-primary/20 text-primary-glow" : "bg-muted/30 text-muted-foreground"}`}>
        {icon}
      </div>
      <div>
        <div className="font-display text-xl text-foreground">{label}</div>
        <div className="text-xs text-muted-foreground">{sub}</div>
      </div>
    </button>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass rounded-2xl p-5 text-center">
      <div className="font-display text-4xl text-gradient">{value}</div>
      <div className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
    </div>
  );
}

function PasswordCard() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  function save(e: FormEvent) {
    e.preventDefault();
    const stored = localStorage.getItem(PASSWORD_KEY) ?? DEFAULT_PASSWORD;
    if (current !== stored) {
      setMsg({ kind: "err", text: "Current passphrase is incorrect." });
      return;
    }
    if (next.length < 3) {
      setMsg({ kind: "err", text: "New passphrase must be at least 3 characters." });
      return;
    }
    localStorage.setItem(PASSWORD_KEY, next);
    setCurrent("");
    setNext("");
    setMsg({ kind: "ok", text: "Passphrase updated." });
  }

  function lockNow() {
    sessionStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  }

  return (
    <div className="glass space-y-4 rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <Lock className="mt-0.5 h-5 w-5 text-primary-glow" />
        <div className="text-sm text-muted-foreground">
          Default passphrase is <span className="font-mono text-foreground">aditi</span>. Change it below — it's stored only on this device.
        </div>
      </div>
      <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
        <input
          type="password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          placeholder="Current passphrase"
          className="rounded-xl border border-border/50 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/30"
        />
        <input
          type="password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          placeholder="New passphrase"
          className="rounded-xl border border-border/50 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/30"
        />
        {msg && (
          <p className={`sm:col-span-2 text-xs ${msg.kind === "ok" ? "text-primary-glow" : "text-destructive"}`}>
            {msg.text}
          </p>
        )}
        <div className="flex gap-2 sm:col-span-2">
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-primary to-primary-glow px-5 py-2.5 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.02]"
          >
            Update passphrase
          </button>
          <button
            type="button"
            onClick={lockNow}
            className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <LogOut className="h-4 w-4" /> Lock now
          </button>
        </div>
      </form>
    </div>
  );
}
