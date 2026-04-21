import type { Book } from "@/lib/db";

export function BookCover({ book, className = "" }: { book: Book; className?: string }) {
  const initials = book.title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  // Short hash-id for HUD label
  const hash = book.id.slice(-6).toUpperCase();
  const pct = Math.round(book.progress * 100);

  return (
    <div
      className={`group/cover relative aspect-[3/4] w-full overflow-hidden rounded-xl shadow-[0_20px_40px_-15px_oklch(0_0_0/0.6)] ${className}`}
      style={{
        background: `linear-gradient(135deg, ${book.coverColor} 0%, oklch(0.13 0.04 275) 100%)`,
      }}
    >
      {/* Tech grid overlay */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(oklch(1 0 0 / 0.08) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0 / 0.08) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />
      {/* Spine highlight */}
      <div className="absolute inset-y-0 left-0 w-[6px] bg-gradient-to-r from-black/50 to-transparent" />
      {/* Sheen */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,oklch(1_0_0/0.18),transparent_55%)]" />
      {/* Scan line on hover */}
      <div className="absolute inset-x-0 top-0 h-px translate-y-0 bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-0 transition-all duration-700 group-hover/cover:translate-y-full group-hover/cover:opacity-80" />

      {/* Corner brackets */}
      <div className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l border-t border-white/40" />
      <div className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r border-t border-white/40" />
      <div className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-white/40" />
      <div className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-white/40" />

      <div className="relative flex h-full flex-col justify-between p-4">
        <div className="flex items-start justify-between">
          <div className="font-display text-3xl font-bold leading-none text-white/90 tracking-tight">
            {initials || "B"}
          </div>
          <div className="font-mono text-[8px] uppercase tracking-[0.2em] text-white/70">
            ID·{hash}
          </div>
        </div>
        <div>
          <div className="font-display text-base font-semibold leading-tight text-white drop-shadow-sm line-clamp-3">
            {book.title}
          </div>
          {book.author && (
            <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/70">
              {book.author}
            </div>
          )}
        </div>
        <div className="absolute bottom-2 right-2 rounded-md border border-white/30 bg-black/40 px-1.5 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.2em] text-white/90 backdrop-blur">
          .{book.kind}
        </div>
      </div>

      {/* Progress bar w/ percentage */}
      {book.progress > 0 && (
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/40">
          <div
            className="relative h-full bg-gradient-to-r from-primary to-primary-glow shadow-[0_0_12px_var(--primary-glow)]"
            style={{ width: `${pct}%` }}
          >
            <span className="absolute -top-4 right-0 font-mono text-[8px] tracking-widest text-primary-glow">
              {pct}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
