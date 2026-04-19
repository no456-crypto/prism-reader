import type { Book } from "@/lib/db";

export function BookCover({ book, className = "" }: { book: Book; className?: string }) {
  const initials = book.title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden rounded-xl shadow-[0_20px_40px_-15px_oklch(0_0_0/0.6)] ${className}`}
      style={{
        background: `linear-gradient(135deg, ${book.coverColor} 0%, oklch(0.18 0.05 275) 100%)`,
      }}
    >
      {/* Spine highlight */}
      <div className="absolute inset-y-0 left-0 w-[6px] bg-gradient-to-r from-black/40 to-transparent" />
      {/* Sheen */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,oklch(1_0_0/0.15),transparent_55%)]" />

      <div className="relative flex h-full flex-col justify-between p-4">
        <div className="font-display text-3xl font-semibold leading-none text-white/85">
          {initials || "B"}
        </div>
        <div>
          <div className="font-display text-base font-semibold leading-tight text-white drop-shadow-sm line-clamp-3">
            {book.title}
          </div>
          {book.author && (
            <div className="mt-1 text-[10px] uppercase tracking-widest text-white/70">
              {book.author}
            </div>
          )}
        </div>
        <div className="absolute bottom-2 right-2 rounded-md bg-black/30 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-white/80 backdrop-blur">
          {book.kind}
        </div>
      </div>

      {/* Progress bar */}
      {book.progress > 0 && (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-black/30">
          <div
            className="h-full bg-gradient-to-r from-primary to-primary-glow"
            style={{ width: `${Math.round(book.progress * 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}
