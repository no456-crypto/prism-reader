import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Search, Upload, Sparkles, Trash2, Plus, BookOpen } from "lucide-react";
import {
  addBookFromFile,
  deleteBook,
  listBooks,
  type Book,
} from "@/lib/db";
import { BookCover } from "@/components/BookCover";
import { BookPreviewModal } from "@/components/BookPreviewModal";

export const Route = createFileRoute("/")({
  component: LibraryPage,
});

function LibraryPage() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [previewBook, setPreviewBook] = useState<Book | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function refresh() {
    const all = await listBooks();
    setBooks(all);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  const tags = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => b.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [books]);

  const filtered = useMemo(() => {
    return books.filter((b) => {
      if (activeTag && !b.tags.includes(activeTag)) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [books, query, activeTag]);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setImporting(true);
    let lastAdded: Book | null = null;
    for (const file of Array.from(files)) {
      const added = await addBookFromFile(file);
      if (added) lastAdded = added;
    }
    setImporting(false);
    await refresh();
    if (lastAdded) setPreviewBook(lastAdded);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  const continueReading = books
    .filter((b) => b.progress > 0 && b.progress < 1)
    .sort((a, b) => (b.lastOpenedAt ?? 0) - (a.lastOpenedAt ?? 0))
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-10"
      >
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-primary-glow">
          <Sparkles className="h-3.5 w-3.5" />
          Welcome back
        </div>
        <h1 className="mt-3 font-display text-5xl font-medium leading-[1.05] tracking-tight text-gradient md:text-6xl">
          Your private library, <br className="hidden md:block" />
          quietly waiting.
        </h1>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">
          Import books, highlight wisdom, and turn what you read into what you remember.
        </p>
      </motion.div>

      {/* Action bar */}
      <div className="glass mb-8 flex flex-col gap-3 rounded-2xl p-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, authors, tags…"
            className="w-full rounded-xl bg-transparent py-3 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
          />
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={importing}
          className="group relative inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-glow px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_10px_30px_-10px_var(--primary)] transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
        >
          <Upload className="h-4 w-4" />
          {importing ? "Importing…" : "Import books"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.epub,.docx"
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <TagPill active={activeTag === null} onClick={() => setActiveTag(null)}>
            All
          </TagPill>
          {tags.map((t) => (
            <TagPill key={t} active={activeTag === t} onClick={() => setActiveTag(t)}>
              {t}
            </TagPill>
          ))}
        </div>
      )}

      {/* Continue reading */}
      {continueReading.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 font-display text-2xl text-foreground">Continue reading</h2>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {continueReading.map((b) => (
              <BookCard key={b.id} book={b} onOpen={() => router.navigate({ to: "/read/$bookId", params: { bookId: b.id } })} onDelete={async () => { await deleteBook(b.id); refresh(); }} />
            ))}
          </div>
        </section>
      )}

      {/* Library grid */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-2xl text-foreground">
            {activeTag ? `Tagged "${activeTag}"` : "All books"}
          </h2>
          <span className="text-xs text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "book" : "books"}
          </span>
        </div>

        {loading ? (
          <SkeletonGrid />
        ) : filtered.length === 0 ? (
          <EmptyState onPick={() => fileInputRef.current?.click()} hasBooks={books.length > 0} />
        ) : (
          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.04 } },
            }}
            className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
          >
            {filtered.map((book) => (
              <motion.div
                key={book.id}
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  show: { opacity: 1, y: 0 },
                }}
              >
                <BookCard
                  book={book}
                  onOpen={() => router.navigate({ to: "/read/$bookId", params: { bookId: book.id } })}
                  onDelete={async () => {
                    if (confirm(`Remove "${book.title}" from your vault?`)) {
                      await deleteBook(book.id);
                      refresh();
                    }
                  }}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      <BookPreviewModal book={previewBook} onClose={() => setPreviewBook(null)} />
    </div>
  );
}

function TagPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
        active
          ? "bg-primary/20 text-foreground ring-1 ring-primary/50"
          : "glass text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function BookCard({
  book,
  onOpen,
  onDelete,
}: {
  book: Book;
  onOpen: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group relative">
      <button
        onClick={onOpen}
        className="block w-full text-left transition-transform duration-300 ease-out hover:-translate-y-1"
      >
        <BookCover book={book} className="transition-shadow group-hover:shadow-[0_30px_60px_-20px_var(--primary)]" />
      </button>
      <div className="mt-3 px-1">
        <div className="font-display text-base font-semibold leading-tight text-foreground line-clamp-2">
          {book.title}
        </div>
        <div className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">
          {book.progress > 0
            ? `${Math.round(book.progress * 100)}% read`
            : `${(book.fileSize / 1024 / 1024).toFixed(1)} MB`}
        </div>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute right-2 top-2 hidden h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white/80 backdrop-blur-md transition hover:bg-destructive hover:text-white group-hover:flex"
        aria-label="Delete"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="space-y-3">
          <div className="aspect-[3/4] w-full animate-shimmer rounded-xl bg-muted/40" />
          <div className="h-3 w-3/4 animate-shimmer rounded bg-muted/30" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onPick, hasBooks }: { onPick: () => void; hasBooks: boolean }) {
  return (
    <div className="glass relative flex flex-col items-center justify-center rounded-3xl px-6 py-20 text-center">
      <div className="animate-float mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-glow shadow-[0_20px_60px_-15px_var(--primary)]">
        <BookOpen className="h-9 w-9 text-primary-foreground" strokeWidth={1.75} />
      </div>
      <h3 className="font-display text-3xl text-foreground">
        {hasBooks ? "Nothing matches your search" : "Your vault is empty"}
      </h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        {hasBooks
          ? "Try clearing filters or another keyword."
          : "Drop in your first PDF, EPUB, or DOCX to begin building your collection."}
      </p>
      {!hasBooks && (
        <button
          onClick={onPick}
          className="group mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-glow px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105"
        >
          <Plus className="h-4 w-4" />
          Add your first book
        </button>
      )}
    </div>
  );
}
