import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Upload,
  Sparkles,
  Trash2,
  Plus,
  BookOpen,
  Activity,
  Library as LibraryIcon,
  Cpu,
  Zap,
} from "lucide-react";
import {
  addBookFromFile,
  deleteBook,
  listBooks,
  listHighlights,
  listNotes,
  type Book,
} from "@/lib/db";
import { BookCover } from "@/components/BookCover";
import { BookPreviewModal } from "@/components/BookPreviewModal";
import {
  HUDBackdrop,
  HUDClock,
  HUDSectionTitle,
  HUDSparkBars,
  HUDStat,
  HUDTicker,
  StatusTag,
} from "@/components/HUD";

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
  const [counts, setCounts] = useState({ highlights: 0, notes: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function refresh() {
    const [all, hs, ns] = await Promise.all([listBooks(), listHighlights(), listNotes()]);
    setBooks(all);
    setCounts({ highlights: hs.length, notes: ns.length });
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

  // Pseudo-activity sparkline based on count of books per recent day buckets
  const activity = useMemo(() => {
    const buckets = new Array(24).fill(0);
    const now = Date.now();
    books.forEach((b) => {
      const ageDays = Math.floor((now - b.addedAt) / (1000 * 60 * 60 * 24));
      const idx = 23 - Math.min(23, ageDays);
      if (idx >= 0) buckets[idx] += 1;
    });
    return buckets.map((v) => v + Math.random() * 0.5 + 0.3);
  }, [books]);

  const totalSizeMb = books.reduce((acc, b) => acc + b.fileSize, 0) / (1024 * 1024);

  return (
    <div className="relative mx-auto max-w-7xl px-6 py-10 lg:px-10">
      <HUDBackdrop />

      {/* Top status bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <StatusTag tone="primary">SYSTEM ONLINE</StatusTag>
          <StatusTag tone="muted">VAULT // LOCAL</StatusTag>
        </div>
        <HUDClock />
      </div>

      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative mb-10"
      >
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.4em] text-primary-glow">
          <Sparkles className="h-3.5 w-3.5" />
          <span>NODE-01 / WELCOME OPERATOR</span>
        </div>
        <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-gradient text-glow md:text-7xl">
          Aether Vault
          <span className="ml-2 align-top font-mono text-xs text-primary-glow">v1.0</span>
        </h1>
        <p className="mt-4 max-w-xl font-serif text-lg italic text-muted-foreground">
          Your private library, quietly waiting — where what you read becomes what you remember.
        </p>
      </motion.div>

      {/* Stat grid */}
      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <HUDStat
          label="Books · TOTAL"
          value={books.length}
          unit="vol"
          icon={<LibraryIcon className="h-4 w-4" />}
          trend={`${continueReading.length} active`}
        />
        <HUDStat
          label="Highlights"
          value={counts.highlights}
          unit="frag"
          icon={<Zap className="h-4 w-4" />}
        />
        <HUDStat
          label="Notes · CACHE"
          value={counts.notes}
          unit="rec"
          icon={<Cpu className="h-4 w-4" />}
        />
        <div className="neon-border corner-brackets relative overflow-hidden rounded-2xl p-5">
          <div className="scan-line" />
          <div className="flex items-start justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              Activity · 24D
            </span>
            <Activity className="h-4 w-4 text-primary-glow opacity-70" />
          </div>
          <HUDSparkBars values={activity} className="mt-3" />
          <div className="mt-2 font-mono text-[10px] tracking-wider text-primary-glow/80">
            {totalSizeMb.toFixed(1)} MB synced
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="neon-border corner-brackets mb-6 flex flex-col gap-3 rounded-2xl p-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-glow" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="QUERY > search titles, authors, tags…"
            className="w-full rounded-xl bg-transparent py-3 pl-11 pr-4 font-mono text-xs uppercase tracking-wider text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
          />
          <span className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground sm:block">
            {filtered.length}/{books.length} match
          </span>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={importing}
          className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-primary to-primary-glow px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground shadow-[0_10px_30px_-10px_var(--primary-glow)] transition-all hover:scale-[1.02] hover:shadow-[0_15px_40px_-10px_var(--primary-glow)] active:scale-[0.98] disabled:opacity-60"
        >
          <Upload className="h-4 w-4" />
          {importing ? "Uploading…" : "Import"}
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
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

      {/* Ticker */}
      <div className="mb-10">
        <HUDTicker
          items={[
            "ENCRYPTED · LOCAL-FIRST",
            "INDEXEDDB STORAGE",
            "OFFLINE READY",
            "ZERO TELEMETRY",
            "PDF · EPUB · DOCX",
            "AETHER PROTOCOL v1.0",
          ]}
        />
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            FILTER //
          </span>
          <TagPill active={activeTag === null} onClick={() => setActiveTag(null)}>
            ALL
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
          <HUDSectionTitle
            code="SECTOR 02"
            title="Continue reading"
            meta={`${continueReading.length} ACTIVE`}
          />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {continueReading.map((b) => (
              <BookCard
                key={b.id}
                book={b}
                onOpen={() => router.navigate({ to: "/read/$bookId", params: { bookId: b.id } })}
                onDelete={async () => {
                  await deleteBook(b.id);
                  refresh();
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Library grid */}
      <section>
        <HUDSectionTitle
          code="SECTOR 01"
          title={activeTag ? `Tagged "${activeTag}"` : "All volumes"}
          meta={`${filtered.length} ${filtered.length === 1 ? "ENTRY" : "ENTRIES"}`}
        />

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
                  onOpen={() =>
                    router.navigate({ to: "/read/$bookId", params: { bookId: book.id } })
                  }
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
      className={`rounded-full px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] transition-all ${
        active
          ? "bg-primary/25 text-primary-glow ring-1 ring-primary-glow/60 shadow-[0_0_16px_-4px_var(--primary-glow)]"
          : "border border-border/40 text-muted-foreground hover:border-primary/40 hover:text-foreground"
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
        className="block w-full text-left transition-transform duration-300 ease-out hover:-translate-y-1.5"
      >
        <BookCover
          book={book}
          className="transition-shadow group-hover:shadow-[0_30px_60px_-15px_var(--primary-glow)]"
        />
      </button>
      <div className="mt-3 px-1">
        <div className="font-display text-base font-semibold leading-tight text-foreground line-clamp-2">
          {book.title}
        </div>
        <div className="mt-1 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
          <span>
            {book.progress > 0
              ? `${Math.round(book.progress * 100)}% read`
              : `${(book.fileSize / 1024 / 1024).toFixed(1)}MB`}
          </span>
          <span className="text-primary-glow/70">.{book.kind}</span>
        </div>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute right-2 top-2 hidden h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white/80 backdrop-blur-md transition hover:border-destructive hover:bg-destructive hover:text-white group-hover:flex"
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
    <div className="neon-border corner-brackets relative flex flex-col items-center justify-center overflow-hidden rounded-3xl px-6 py-20 text-center">
      <div className="absolute inset-0 grid-bg-dense opacity-20" />
      <div className="scan-line" />
      <div className="animate-float pulse-ring relative mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-glow shadow-[0_20px_60px_-15px_var(--primary-glow)]">
        <BookOpen className="h-9 w-9 text-primary-foreground" strokeWidth={1.75} />
      </div>
      <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary-glow">
        STATUS · {hasBooks ? "NO MATCH" : "VAULT EMPTY"}
      </div>
      <h3 className="mt-2 font-display text-3xl text-foreground">
        {hasBooks ? "Nothing matches your search" : "Your vault is empty"}
      </h3>
      <p className="mt-2 max-w-sm font-serif text-sm italic text-muted-foreground">
        {hasBooks
          ? "Try clearing filters or another keyword."
          : "Drop in your first PDF, EPUB, or DOCX to begin building your collection."}
      </p>
      {!hasBooks && (
        <button
          onClick={onPick}
          className="group mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-glow px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition-transform hover:scale-105"
        >
          <Plus className="h-4 w-4" />
          Initialize vault
        </button>
      )}
    </div>
  );
}
