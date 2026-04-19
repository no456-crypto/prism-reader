import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Highlighter,
  StickyNote,
  Sun,
  Type,
  X,
  Bookmark,
} from "lucide-react";
import {
  addHighlight,
  addNote,
  getBook,
  getBookFile,
  listHighlights,
  listNotes,
  updateBook,
  type Book,
  type Highlight,
  type Note,
} from "@/lib/db";

// PDF.js worker — load via CDN to avoid bundler asset path issues
if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
}

export const Route = createFileRoute("/read/$bookId")({
  component: ReaderPage,
});

const HIGHLIGHT_COLORS = [
  { name: "Aurora", value: "oklch(0.78 0.18 285 / 0.45)" },
  { name: "Citrine", value: "oklch(0.85 0.18 90 / 0.45)" },
  { name: "Emerald", value: "oklch(0.75 0.18 150 / 0.45)" },
  { name: "Rose", value: "oklch(0.75 0.18 20 / 0.45)" },
];

function ReaderPage() {
  const { bookId } = Route.useParams();
  const [book, setBook] = useState<Book | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileBlob, setFileBlob] = useState<Blob | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [page, setPage] = useState(1);
  const [scale, setScale] = useState(1.15);
  const [brightness, setBrightness] = useState(100);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeColor, setActiveColor] = useState(HIGHLIGHT_COLORS[0].value);
  const [drawerOpen, setDrawerOpen] = useState<"highlights" | "notes" | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [showNoteInput, setShowNoteInput] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let revoke: string | null = null;
    (async () => {
      const b = await getBook(bookId);
      if (!b) return;
      setBook(b);
      setPage(b.currentPage ?? 1);
      const blob = await getBookFile(bookId);
      if (blob) {
        setFileBlob(blob);
        if (b.kind === "pdf") {
          const url = URL.createObjectURL(blob);
          revoke = url;
          setFileUrl(url);
        }
      }
      setHighlights(await listHighlights(bookId));
      setNotes(await listNotes(bookId));
    })();
    return () => {
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [bookId]);

  // Persist progress
  useEffect(() => {
    if (!book || !numPages) return;
    const progress = Math.min(1, page / numPages);
    updateBook(book.id, { currentPage: page, totalPages: numPages, progress, lastOpenedAt: Date.now() });
  }, [page, numPages, book]);

  // Keyboard nav
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(e.target.tagName))
        return;
      if (e.key === "ArrowRight" || e.key === "PageDown") setPage((p) => Math.min(numPages || 1, p + 1));
      if (e.key === "ArrowLeft" || e.key === "PageUp") setPage((p) => Math.max(1, p - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [numPages]);

  async function captureHighlight() {
    const sel = window.getSelection();
    const text = sel?.toString().trim();
    if (!text) return;
    const h = await addHighlight({ bookId, page, text, color: activeColor });
    setHighlights((prev) => [h, ...prev]);
    sel?.removeAllRanges();
  }

  async function saveNote() {
    if (!noteDraft.trim()) return;
    const n = await addNote({ bookId, page, body: noteDraft.trim() });
    setNotes((prev) => [n, ...prev]);
    setNoteDraft("");
    setShowNoteInput(false);
  }

  const pageHighlights = useMemo(() => highlights.filter((h) => h.page === page), [highlights, page]);

  if (!book) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-shimmer h-2 w-40 rounded-full bg-muted/40" />
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      {/* Top bar */}
      <div className="glass sticky top-16 z-10 flex flex-wrap items-center gap-3 border-b border-border/40 px-6 py-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Library
        </Link>
        <div className="hidden truncate font-display text-lg text-foreground md:block">
          {book.title}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <ToolbarBtn onClick={() => setShowNoteInput((s) => !s)} active={showNoteInput} label="Add note">
            <StickyNote className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => setDrawerOpen(drawerOpen === "highlights" ? null : "highlights")} label="Highlights">
            <Highlighter className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => setDrawerOpen(drawerOpen === "notes" ? null : "notes")} label="Notes">
            <Bookmark className="h-4 w-4" />
          </ToolbarBtn>

          <div className="glass ml-2 flex items-center gap-2 rounded-full px-3 py-1.5">
            <Type className="h-3.5 w-3.5 text-muted-foreground" />
            <button onClick={() => setScale((s) => Math.max(0.6, s - 0.1))} className="text-xs text-muted-foreground hover:text-foreground">A−</button>
            <span className="text-xs text-muted-foreground">{Math.round(scale * 100)}%</span>
            <button onClick={() => setScale((s) => Math.min(2, s + 0.1))} className="text-xs text-muted-foreground hover:text-foreground">A+</button>
          </div>
          <div className="glass flex items-center gap-2 rounded-full px-3 py-1.5">
            <Sun className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="range"
              min={50}
              max={120}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="h-1 w-20 accent-[var(--primary)]"
            />
          </div>
        </div>
      </div>

      {/* Highlight color palette */}
      <div className="pointer-events-none sticky top-32 z-10 flex justify-center">
        <div className="glass pointer-events-auto mt-3 flex items-center gap-2 rounded-full px-3 py-2">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Highlight</span>
          {HIGHLIGHT_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => setActiveColor(c.value)}
              className={`h-5 w-5 rounded-full ring-2 ring-offset-2 ring-offset-transparent transition ${
                activeColor === c.value ? "ring-primary-glow scale-110" : "ring-transparent"
              }`}
              style={{ background: c.value }}
              aria-label={c.name}
            />
          ))}
          <button
            onClick={captureHighlight}
            className="ml-2 rounded-full bg-primary/20 px-3 py-1 text-xs font-medium text-foreground hover:bg-primary/30"
          >
            Save selection
          </button>
        </div>
      </div>

      {/* Note draft */}
      <AnimatePresence>
        {showNoteInput && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-auto mt-4 flex max-w-3xl gap-2 px-6"
          >
            <textarea
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder={`Note for page ${page}…`}
              rows={2}
              className="glass flex-1 resize-none rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/60"
            />
            <button
              onClick={saveNote}
              className="rounded-2xl bg-gradient-to-r from-primary to-primary-glow px-5 text-sm font-semibold text-primary-foreground hover:scale-[1.02]"
            >
              Save
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reader content */}
      <div ref={containerRef} className="flex justify-center px-6 py-8" style={{ filter: `brightness(${brightness}%)` }}>
        {book.kind === "pdf" && fileUrl ? (
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={page}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-2xl shadow-[0_40px_80px_-30px_oklch(0_0_0/0.7)]"
              >
                <Document
                  file={fileUrl}
                  onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                  loading={<PdfSkeleton />}
                  error={<NonPdfFallback book={book} blob={fileBlob} />}
                >
                  <Page
                    pageNumber={page}
                    scale={scale}
                    renderAnnotationLayer={false}
                    loading={<PdfSkeleton />}
                  />
                </Document>
              </motion.div>
            </AnimatePresence>

            {pageHighlights.length > 0 && (
              <div className="glass absolute right-2 top-2 max-w-[220px] rounded-xl p-2 text-[11px] text-muted-foreground">
                <div className="mb-1 font-medium text-foreground">{pageHighlights.length} on this page</div>
                {pageHighlights.slice(0, 2).map((h) => (
                  <div key={h.id} className="line-clamp-2 italic">
                    "{h.text}"
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <NonPdfFallback book={book} blob={fileBlob} />
        )}
      </div>

      {/* Bottom pager */}
      {book.kind === "pdf" && numPages > 0 && (
        <div className="sticky bottom-4 z-10 mx-auto flex w-fit items-center gap-3 rounded-full px-4 py-2 glass-strong">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-accent/40"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2 px-2 text-sm">
            <input
              type="number"
              min={1}
              max={numPages}
              value={page}
              onChange={(e) => setPage(Math.min(numPages, Math.max(1, Number(e.target.value) || 1)))}
              className="w-12 bg-transparent text-center font-medium text-foreground focus:outline-none"
            />
            <span className="text-muted-foreground">/ {numPages}</span>
          </div>
          <button
            onClick={() => setPage((p) => Math.min(numPages, p + 1))}
            className="flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-accent/40"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="ml-2 h-1 w-32 overflow-hidden rounded-full bg-muted/40">
            <div
              className="h-full bg-gradient-to-r from-primary to-primary-glow transition-all"
              style={{ width: `${(page / numPages) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Side drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 36 }}
            className="glass-strong fixed right-0 top-16 z-30 h-[calc(100vh-4rem)] w-full max-w-sm border-l border-border/40 p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-2xl text-foreground capitalize">{drawerOpen}</h3>
              <button onClick={() => setDrawerOpen(null)} className="rounded-full p-2 hover:bg-accent/40">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 overflow-y-auto" style={{ maxHeight: "calc(100vh - 10rem)" }}>
              {drawerOpen === "highlights" &&
                (highlights.length === 0 ? (
                  <EmptyDrawer label="No highlights yet. Select text on a page and tap Save selection." />
                ) : (
                  highlights.map((h) => (
                    <button
                      key={h.id}
                      onClick={() => setPage(h.page)}
                      className="glass block w-full rounded-xl p-3 text-left text-sm transition-transform hover:-translate-y-0.5"
                    >
                      <div className="mb-1.5 h-1 w-12 rounded-full" style={{ background: h.color }} />
                      <div className="italic text-foreground line-clamp-3">"{h.text}"</div>
                      <div className="mt-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                        Page {h.page}
                      </div>
                    </button>
                  ))
                ))}
              {drawerOpen === "notes" &&
                (notes.length === 0 ? (
                  <EmptyDrawer label="No notes yet. Tap the note icon above to capture a thought." />
                ) : (
                  notes.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => setPage(n.page)}
                      className="glass block w-full rounded-xl p-3 text-left text-sm transition-transform hover:-translate-y-0.5"
                    >
                      <div className="text-foreground">{n.body}</div>
                      <div className="mt-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                        Page {n.page}
                      </div>
                    </button>
                  ))
                ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ToolbarBtn({
  children,
  onClick,
  active,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`glass flex h-9 w-9 items-center justify-center rounded-full transition ${
        active ? "ring-1 ring-primary text-primary-glow" : "text-foreground hover:scale-105"
      }`}
    >
      {children}
    </button>
  );
}

function PdfSkeleton() {
  return (
    <div className="aspect-[3/4] w-[600px] max-w-full animate-shimmer rounded-2xl bg-muted/30" />
  );
}

function EmptyDrawer({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
      {label}
    </div>
  );
}

function NonPdfFallback({ book, blob }: { book: Book; blob: Blob | null }) {
  const downloadUrl = blob ? URL.createObjectURL(blob) : null;
  return (
    <div className="glass mx-auto max-w-2xl rounded-3xl p-10 text-center">
      <div className="font-display text-3xl text-gradient">{book.title}</div>
      <p className="mt-3 text-sm text-muted-foreground">
        {book.kind.toUpperCase()} preview is coming soon. For now you can still keep it in your vault, take notes, and download the original.
      </p>
      {downloadUrl && (
        <a
          href={downloadUrl}
          download={book.fileName}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-glow px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:scale-105"
        >
          Download original
        </a>
      )}
    </div>
  );
}
