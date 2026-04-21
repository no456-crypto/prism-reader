import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { listBooks, listHighlights, deleteHighlight, type Book, type Highlight } from "@/lib/db";
import { Highlighter, Trash2, Quote } from "lucide-react";
import { HUDBackdrop, HUDClock, HUDSectionTitle, HUDStat, StatusTag } from "@/components/HUD";

export const Route = createFileRoute("/highlights")({
  component: HighlightsPage,
});

function HighlightsPage() {
  const [items, setItems] = useState<Highlight[]>([]);
  const [books, setBooks] = useState<Record<string, Book>>({});
  const [filter, setFilter] = useState<string | null>(null);

  async function refresh() {
    const [hs, bs] = await Promise.all([listHighlights(), listBooks()]);
    setItems(hs);
    setBooks(Object.fromEntries(bs.map((b) => [b.id, b])));
  }
  useEffect(() => {
    refresh();
  }, []);

  const colors = useMemo(() => Array.from(new Set(items.map((i) => i.color))), [items]);
  const visible = filter ? items.filter((i) => i.color === filter) : items;

  return (
    <div className="relative mx-auto max-w-5xl px-6 py-10 lg:px-10">
      <HUDBackdrop />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <StatusTag tone="primary">FRAGMENT INDEX</StatusTag>
        <HUDClock />
      </div>

      <div className="mb-10">
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.4em] text-primary-glow">
          <Highlighter className="h-3.5 w-3.5" />
          MODULE / 02
        </div>
        <h1 className="mt-3 font-display text-6xl font-semibold tracking-tight text-gradient text-glow">
          Highlights
        </h1>
        <p className="mt-2 max-w-xl font-serif text-lg italic text-muted-foreground">
          The sentences you couldn't let pass — preserved verbatim.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3">
        <HUDStat label="Total · FRAG" value={items.length} unit="rec" />
        <HUDStat label="Books · LINKED" value={Object.keys(books).length} unit="vol" />
        <HUDStat label="Palette" value={colors.length} unit="hue" />
      </div>

      {colors.length > 1 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            HUE //
          </span>
          <button
            onClick={() => setFilter(null)}
            className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] ${filter === null ? "border-primary-glow/60 bg-primary/20 text-primary-glow" : "border-border/40 text-muted-foreground hover:text-foreground"}`}
          >
            ALL
          </button>
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] ${filter === c ? "border-primary-glow/60 bg-primary/20 text-primary-glow" : "border-border/40 text-muted-foreground hover:text-foreground"}`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
              {c.replace(/oklch\(|\)/g, "").slice(0, 8)}
            </button>
          ))}
        </div>
      )}

      <HUDSectionTitle
        code="SECTOR 02"
        title="Captured fragments"
        meta={`${visible.length} ${visible.length === 1 ? "ENTRY" : "ENTRIES"}`}
      />

      {visible.length === 0 ? (
        <Empty label="No highlights captured yet." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((h) => {
            const b = books[h.bookId];
            return (
              <div
                key={h.id}
                className="neon-border corner-brackets group relative overflow-hidden rounded-2xl p-5"
              >
                <div
                  className="absolute inset-y-0 left-0 w-[3px]"
                  style={{
                    background: `linear-gradient(to bottom, ${h.color}, transparent)`,
                    boxShadow: `0 0 24px ${h.color}`,
                  }}
                />
                <Quote className="mb-3 h-4 w-4 text-primary-glow opacity-60" />
                <p className="font-serif text-lg italic leading-snug text-foreground">
                  "{h.text}"
                </p>
                <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {b ? (
                    <Link
                      to="/read/$bookId"
                      params={{ bookId: b.id }}
                      className="truncate hover:text-primary-glow"
                    >
                      → {b.title} · pg {h.page}
                    </Link>
                  ) : (
                    <span>pg {h.page}</span>
                  )}
                  <button
                    onClick={async () => {
                      await deleteHighlight(h.id);
                      refresh();
                    }}
                    className="opacity-0 transition group-hover:opacity-100 hover:text-destructive"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="neon-border corner-brackets relative overflow-hidden rounded-3xl p-16 text-center">
      <div className="absolute inset-0 grid-bg-dense opacity-20" />
      <div className="scan-line" />
      <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary-glow">
        STATUS · IDLE
      </div>
      <p className="mt-2 font-serif text-lg italic text-muted-foreground">{label}</p>
    </div>
  );
}
