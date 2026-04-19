import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listBooks, listNotes, deleteNote, type Book, type Note } from "@/lib/db";
import { StickyNote, Trash2 } from "lucide-react";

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

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 lg:px-10">
      <div className="mb-2 flex items-center gap-3">
        <StickyNote className="h-5 w-5 text-primary-glow" />
        <h1 className="font-display text-5xl text-gradient">Notes</h1>
      </div>
      <p className="mb-8 font-display text-2xl italic text-primary-glow">Hello Aditi ✨</p>
      {items.length === 0 ? (
        <Empty label="No notes yet. Capture a thought from any page in the reader." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((n) => {
            const b = books[n.bookId];
            return (
              <div key={n.id} className="glass group relative rounded-2xl p-5">
                <p className="text-foreground">{n.body}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  {b ? (
                    <Link to="/read/$bookId" params={{ bookId: b.id }} className="hover:text-foreground">
                      {b.title} · page {n.page}
                    </Link>
                  ) : (
                    <span>page {n.page}</span>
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
  return <div className="glass rounded-3xl p-16 text-center text-sm text-muted-foreground">{label}</div>;
}
