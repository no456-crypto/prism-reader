import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listBooks, listHighlights, deleteHighlight, type Book, type Highlight } from "@/lib/db";
import { Highlighter, Trash2 } from "lucide-react";

export const Route = createFileRoute("/highlights")({
  component: HighlightsPage,
});

function HighlightsPage() {
  const [items, setItems] = useState<Highlight[]>([]);
  const [books, setBooks] = useState<Record<string, Book>>({});

  async function refresh() {
    const [hs, bs] = await Promise.all([listHighlights(), listBooks()]);
    setItems(hs);
    setBooks(Object.fromEntries(bs.map((b) => [b.id, b])));
  }
  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 lg:px-10">
      <div className="mb-8 flex items-center gap-3">
        <Highlighter className="h-5 w-5 text-primary-glow" />
        <h1 className="font-display text-5xl text-gradient">Highlights</h1>
      </div>
      {items.length === 0 ? (
        <Empty label="No highlights yet." />
      ) : (
        <div className="space-y-4">
          {items.map((h) => {
            const b = books[h.bookId];
            return (
              <div key={h.id} className="glass group relative rounded-2xl p-5">
                <div className="mb-2 h-1 w-16 rounded-full" style={{ background: h.color }} />
                <p className="font-display text-xl italic leading-snug text-foreground">"{h.text}"</p>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  {b ? (
                    <Link to="/read/$bookId" params={{ bookId: b.id }} className="hover:text-foreground">
                      {b.title} · page {h.page}
                    </Link>
                  ) : (
                    <span>page {h.page}</span>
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
    <div className="glass rounded-3xl p-16 text-center text-sm text-muted-foreground">{label}</div>
  );
}
