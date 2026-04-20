import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, BookOpen, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { Book } from "@/lib/db";
import { getBookFile } from "@/lib/db";
import { BookCover } from "@/components/BookCover";

const PdfViewer = lazy(() => import("@/components/PdfViewer"));

export function BookPreviewModal({
  book,
  onClose,
}: {
  book: Book | null;
  onClose: () => void;
}) {
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [numPages, setNumPages] = useState(0);

  useEffect(() => {
    let revoke: string | null = null;
    setFileUrl(null);
    setNumPages(0);
    if (!book) return;
    (async () => {
      const blob = await getBookFile(book.id);
      if (!blob) return;
      if (book.kind === "pdf") {
        const url = URL.createObjectURL(blob);
        revoke = url;
        setFileUrl(url);
      }
    })();
    return () => {
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [book]);

  const sizeMb = useMemo(
    () => (book ? (book.fileSize / 1024 / 1024).toFixed(2) : "0"),
    [book],
  );

  return (
    <AnimatePresence>
      {book && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong relative w-full max-w-3xl overflow-hidden rounded-3xl border border-border/40"
          >
            <button
              onClick={onClose}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white/80 backdrop-blur hover:bg-destructive hover:text-white"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid gap-0 md:grid-cols-[240px_1fr]">
              {/* Cover side */}
              <div className="flex flex-col items-center justify-center border-b border-border/30 bg-gradient-to-br from-primary/15 to-transparent p-6 md:border-b-0 md:border-r">
                <div className="w-40">
                  <BookCover book={book} />
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-primary-glow">
                  <Sparkles className="h-3 w-3" /> Just added
                </div>
              </div>

              {/* Details + preview */}
              <div className="flex flex-col p-6">
                <div className="font-display text-2xl font-medium leading-tight text-foreground line-clamp-2">
                  {book.title}
                </div>
                <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
                  {book.kind} · {sizeMb} MB
                </div>

                <div className="my-4 h-px bg-border/40" />

                <div className="relative flex min-h-[280px] flex-1 items-center justify-center overflow-hidden rounded-xl bg-black/30">
                  {book.kind === "pdf" && fileUrl ? (
                    <Suspense fallback={<PreviewSkeleton />}>
                      <div className="max-h-[320px] overflow-hidden">
                        <PdfViewer
                          fileUrl={fileUrl}
                          page={1}
                          scale={0.5}
                          onLoad={(n) => setNumPages(n)}
                          loading={<PreviewSkeleton />}
                          error={<PreviewUnavailable kind={book.kind} />}
                        />
                      </div>
                    </Suspense>
                  ) : (
                    <PreviewUnavailable kind={book.kind} />
                  )}
                </div>

                {numPages > 0 && (
                  <div className="mt-3 text-center text-[11px] uppercase tracking-wider text-muted-foreground">
                    Page 1 of {numPages}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to="/read/$bookId"
                    params={{ bookId: book.id }}
                    onClick={onClose}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-glow px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_10px_30px_-10px_var(--primary)] transition-transform hover:scale-[1.02]"
                  >
                    <BookOpen className="h-4 w-4" />
                    Start reading
                  </Link>
                  <button
                    onClick={onClose}
                    className="glass rounded-xl px-5 py-3 text-sm font-medium text-foreground hover:text-primary-glow"
                  >
                    Later
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PreviewSkeleton() {
  return <div className="h-[280px] w-[200px] animate-shimmer rounded-lg bg-muted/30" />;
}

function PreviewUnavailable({ kind }: { kind: string }) {
  return (
    <div className="px-6 text-center text-sm text-muted-foreground">
      Inline preview for <span className="uppercase">{kind}</span> isn't available yet — open it to read.
    </div>
  );
}
