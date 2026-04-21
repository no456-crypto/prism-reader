import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listBooks, listNotes, deleteNote, type Book, type Note } from "@/lib/db";
import { StickyNote, Trash2, Sparkles } from "lucide-react";
import { HUDBackdrop, HUDClock, HUDSectionTitle, HUDStat, StatusTag } from "@/components/HUD";

export const Route = createFileRoute("/notes")({
  component: NotesPage,
});

function NotesPage() {
  const [items, setItems] = useState<Note[]>([]);
  const [books, setBooks] = useState<Record<string, Book>>({});

  async function refresh() {
    const [ns, bs] = await Promise.all([listNotes(), listBooks()]);
    setItems(ns);
    setBooks(Object.fromEntries(bs.map((b) => [b.id, b])));
  }
  useEffect(() => {
    refresh();
  }, []);

  const totalChars = items.reduce((acc, n) => acc + n.body.length, 0);

  return (
    <div className="relative mx-auto max-w-5xl px-6 py-10 lg:px-10">
      <HUDBackdrop />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <StatusTag tone="primary">CACHE INDEX</StatusTag>
        <HUDClock />
      </div>

      <div className="mb-8">
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.4em] text-primary-glow">
          <StickyNote className="h-3.5 w-3.5" />
          MODULE / 03
        </div>
        <h1 className="mt-3 font-display text-6xl font-semibold tracking-tight text-gradient text-glow">
          Notes
        </h1>
        <div className="mt-3 flex items-center gap-2 font-serif text-2xl italic text-primary-glow">
          <Sparkles className="h-4 w-4 animate-pulse" />
          Hello Aditi
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-primary-glow/60">
            // operator
          </span>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3">
        <HUDStat label="Notes · TOTAL" value={items.length} unit="rec" />
        <HUDStat label="Books · LINKED" value={Object.keys(books).length} unit="vol" />
        <HUDStat label="Chars · BUFFER" value={totalChars} unit="b" />
      </div>

      <HUDSectionTitle
        code="SECTOR 03"
        title="Captured thoughts"
        meta={`${items.length} ${items.length === 1 ? "RECORD" : "RECORDS"}`}
      />

      {items.length === 0 ? (
        <Empty label="No notes yet. Capture a thought from any page in the reader." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((n) => {
            const b = books[n.bookId];
            const dt = new Date(n.createdAt);
            const stamp = `${String(dt.getMonth() + 1).padStart(2, "0")}.${String(dt.getDate()).padStart(2, "0")}.${dt.getFullYear()}`;
            return (
              <div
                key={n.id}
                className="neon-border corner-brackets group relative overflow-hidden rounded-2xl p-5"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-primary-glow">
                    NOTE · {n.id.slice(-6).toUpperCase()}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                    {stamp}
                  </span>
                </div>
                <p className="font-serif text-base leading-relaxed text-foreground">{n.body}</p>
                <div className="divider-tech my-4" />
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {b ? (
                    <Link
                      to="/read/$bookId"
                      params={{ bookId: b.id }}
                      className="truncate hover:text-primary-glow"
                    >
                      → {b.title} · pg {n.page}
                    </Link>
                  ) : (
                    <span>pg {n.page}</span>
                  )}
                  <button
                    onClick={async () => {
                      await deleteNote(n.id);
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
