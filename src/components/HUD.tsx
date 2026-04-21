import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Animated grid + radial mask used as page backdrop */
export function HUDBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-60" />
      <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-primary/20 blur-[120px]" />
      <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-primary-glow/15 blur-[140px]" />
    </div>
  );
}

/** Tiny mono label with a leading dot — like a system status tag */
export function StatusTag({
  children,
  tone = "primary",
  className,
}: {
  children: React.ReactNode;
  tone?: "primary" | "muted" | "danger";
  className?: string;
}) {
  const dot =
    tone === "danger"
      ? "bg-destructive"
      : tone === "muted"
        ? "bg-muted-foreground"
        : "bg-primary-glow shadow-[0_0_8px_var(--primary-glow)]";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground",
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
      {children}
    </span>
  );
}

/** Section title in HUD style: tag + label + line */
export function HUDSectionTitle({
  code,
  title,
  meta,
}: {
  code: string;
  title: string;
  meta?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex items-end gap-4">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary-glow">
          {code}
        </div>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h2>
      </div>
      <div className="flex-1 divider-tech mb-2" />
      {meta && (
        <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {meta}
        </div>
      )}
    </div>
  );
}

/** Live system clock + uptime style */
export function HUDClock({ className }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!now) return null;
  const hh = String(now.getUTCHours()).padStart(2, "0");
  const mm = String(now.getUTCMinutes()).padStart(2, "0");
  const ss = String(now.getUTCSeconds()).padStart(2, "0");
  return (
    <div
      className={cn(
        "font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground",
        className,
      )}
    >
      <span className="text-primary-glow">UTC</span> {hh}:{mm}
      <span className="text-primary-glow/70">:{ss}</span>
      <span className="ml-2 inline-block h-1.5 w-1.5 -translate-y-px animate-blink rounded-full bg-primary-glow align-middle" />
    </div>
  );
}

/** A futuristic stat block with corner brackets and ticker */
export function HUDStat({
  label,
  value,
  unit,
  trend,
  icon,
}: {
  label: string;
  value: number | string;
  unit?: string;
  trend?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="neon-border corner-brackets relative overflow-hidden rounded-2xl p-5">
      <div className="scan-line" />
      <div className="flex items-start justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          {label}
        </span>
        {icon && <span className="text-primary-glow opacity-70">{icon}</span>}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-4xl font-semibold tabular-nums text-gradient text-glow">
          {value}
        </span>
        {unit && (
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {unit}
          </span>
        )}
      </div>
      {trend && (
        <div className="mt-2 font-mono text-[10px] tracking-wider text-primary-glow/80">
          ▲ {trend}
        </div>
      )}
    </div>
  );
}

/** Animated horizontal data ticker */
export function HUDTicker({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="neon-border relative overflow-hidden rounded-full px-4 py-2">
      <div className="flex animate-ticker gap-10 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
        {doubled.map((it, i) => (
          <span key={i} className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-primary-glow" />
            {it}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Small bar-graph spark used to show activity */
export function HUDSparkBars({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(1, ...values);
  return (
    <div className={cn("flex h-10 items-end gap-[3px]", className)}>
      {values.map((v, i) => (
        <div
          key={i}
          style={{ height: `${(v / max) * 100}%` }}
          className="w-1.5 rounded-sm bg-gradient-to-t from-primary/30 to-primary-glow"
        />
      ))}
    </div>
  );
}
