import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { applyTheme, getStoredTheme, type Theme } from "@/lib/theme";
import { Sun, Moon, Database, Heart, Lock, LogOut, Cpu, Shield } from "lucide-react";
import { listBooks, listHighlights, listNotes } from "@/lib/db";
import { PASSWORD_KEY, DEFAULT_PASSWORD, STORAGE_KEY } from "@/components/PasswordLock";
import { HUDBackdrop, HUDClock, HUDSectionTitle, HUDStat, StatusTag } from "@/components/HUD";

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
    <div className="relative mx-auto max-w-4xl px-6 py-10 lg:px-10">
      <HUDBackdrop />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <StatusTag tone="primary">CONFIG INTERFACE</StatusTag>
        <HUDClock />
      </div>

      <div className="mb-10">
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.4em] text-primary-glow">
          <Cpu className="h-3.5 w-3.5" />
          MODULE / 04
        </div>
        <h1 className="mt-3 font-display text-6xl font-semibold tracking-tight text-gradient text-glow">
          Settings
        </h1>
        <p className="mt-2 font-serif text-lg italic text-muted-foreground">
          Tune the vault to your taste.
        </p>
      </div>

      <Section code="01" title="Appearance">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ThemeCard
            active={theme === "dark"}
            onClick={() => set("dark")}
            icon={<Moon className="h-5 w-5" />}
            label="Midnight"
            sub="Indigo · easy on the eyes"
            code="THM·01"
          />
          <ThemeCard
            active={theme === "light"}
            onClick={() => set("light")}
            icon={<Sun className="h-5 w-5" />}
            label="Daylight"
            sub="Bright · paper feel"
            code="THM·02"
          />
          <ThemeCard
            active={theme === "girly"}
            onClick={() => set("girly")}
            icon={<span className="text-lg leading-none">🌸</span>}
            label="Girly"
            sub="Pink · purple · black"
            code="THM·03"
          />
          <ThemeCard
            active={theme === "ai"}
            onClick={() => set("ai")}
            icon={<Cpu className="h-5 w-5" />}
            label="A.I."
            sub="Cyan · neon · neural"
            code="THM·04"
          />
        </div>
      </Section>

      <Section code="02" title="Vault statistics">
        <div className="grid grid-cols-3 gap-3">
          <HUDStat label="Books" value={stats.books} unit="vol" />
          <HUDStat label="Highlights" value={stats.highlights} unit="frag" />
          <HUDStat label="Notes" value={stats.notes} unit="rec" />
        </div>
      </Section>

      <Section code="03" title="Security">
        <PasswordCard />
      </Section>

      <Section code="04" title="Storage">
        <div className="neon-border corner-brackets flex items-start gap-3 rounded-2xl p-5">
          <Database className="mt-0.5 h-5 w-5 text-primary-glow" />
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary-glow">
              LOCAL · INDEXEDDB · ENCRYPTED-AT-REST
            </div>
            <div className="mt-2 font-serif text-base italic text-muted-foreground">
              Your books and notes live entirely on this device, inside your browser's secure
              storage. Nothing is uploaded.
            </div>
          </div>
        </div>
      </Section>

      <Section code="05" title="About">
        <div className="neon-border corner-brackets flex items-center gap-3 rounded-2xl p-5">
          <Heart className="h-4 w-4 text-primary-glow" />
          <div className="font-serif text-base italic text-muted-foreground">
            Aether Vault — crafted for thoughtful readers.
          </div>
          <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            v1.0.0
          </span>
        </div>
      </Section>
    </div>
  );
}

function Section({
  code,
  title,
  children,
}: {
  code: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <HUDSectionTitle code={`SECTOR ${code}`} title={title} />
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
  code,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  sub: string;
  code: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`neon-border corner-brackets relative flex flex-col items-start gap-3 overflow-hidden rounded-2xl p-5 text-left transition ${
        active
          ? "ring-1 ring-primary-glow/60 shadow-[0_0_30px_-8px_var(--primary-glow)]"
          : "hover:-translate-y-0.5"
      }`}
    >
      {active && <div className="scan-line" />}
      <div className="flex w-full items-start justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${active ? "bg-primary/20 text-primary-glow" : "bg-muted/30 text-muted-foreground"}`}
        >
          {icon}
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground">
          {code}
        </span>
      </div>
      <div>
        <div className="font-display text-xl font-semibold text-foreground">{label}</div>
        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {sub}
        </div>
      </div>
    </button>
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
    <div className="neon-border corner-brackets space-y-4 rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <Shield className="mt-0.5 h-5 w-5 text-primary-glow" />
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary-glow">
            ACCESS · PASSPHRASE
          </div>
          <div className="mt-1 font-serif text-base italic text-muted-foreground">
            Default passphrase is <span className="font-mono not-italic text-foreground">aditi</span>.
            Change it below — it's stored only on this device.
          </div>
        </div>
      </div>
      <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
        <input
          type="password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          placeholder="Current passphrase"
          className="rounded-xl border border-border/50 bg-background/40 px-4 py-2.5 font-mono text-xs uppercase tracking-wider outline-none focus:border-primary-glow/60 focus:ring-2 focus:ring-primary/30"
        />
        <input
          type="password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          placeholder="New passphrase"
          className="rounded-xl border border-border/50 bg-background/40 px-4 py-2.5 font-mono text-xs uppercase tracking-wider outline-none focus:border-primary-glow/60 focus:ring-2 focus:ring-primary/30"
        />
        {msg && (
          <p
            className={`sm:col-span-2 font-mono text-[10px] uppercase tracking-[0.2em] ${msg.kind === "ok" ? "text-primary-glow" : "text-destructive"}`}
          >
            {msg.text}
          </p>
        )}
        <div className="flex gap-2 sm:col-span-2">
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-primary to-primary-glow px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition-transform hover:scale-[1.02]"
          >
            Update passphrase
          </button>
          <button
            type="button"
            onClick={lockNow}
            className="inline-flex items-center gap-2 rounded-xl border border-border/40 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground transition hover:border-destructive/60 hover:text-destructive"
          >
            <LogOut className="h-4 w-4" /> Lock now
          </button>
        </div>
      </form>
    </div>
  );
}
