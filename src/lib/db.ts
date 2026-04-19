import { openDB, type DBSchema, type IDBPDatabase } from "idb";

export type BookKind = "pdf" | "epub" | "docx";

export interface Book {
  id: string;
  title: string;
  author?: string;
  kind: BookKind;
  tags: string[];
  addedAt: number;
  lastOpenedAt?: number;
  progress: number; // 0..1
  currentPage?: number;
  totalPages?: number;
  coverColor: string; // generated accent
  fileName: string;
  fileSize: number;
}

export interface Highlight {
  id: string;
  bookId: string;
  page: number;
  text: string;
  color: string;
  createdAt: number;
}

export interface Note {
  id: string;
  bookId: string;
  page: number;
  body: string;
  createdAt: number;
}

interface VaultDB extends DBSchema {
  books: { key: string; value: Book; indexes: { "by-added": number } };
  files: { key: string; value: Blob };
  highlights: { key: string; value: Highlight; indexes: { "by-book": string } };
  notes: { key: string; value: Note; indexes: { "by-book": string } };
}

let _db: Promise<IDBPDatabase<VaultDB>> | null = null;

export function getDB() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("DB only available in browser"));
  }
  if (!_db) {
    _db = openDB<VaultDB>("aether-vault", 1, {
      upgrade(db) {
        const books = db.createObjectStore("books", { keyPath: "id" });
        books.createIndex("by-added", "addedAt");
        db.createObjectStore("files");
        const highlights = db.createObjectStore("highlights", { keyPath: "id" });
        highlights.createIndex("by-book", "bookId");
        const notes = db.createObjectStore("notes", { keyPath: "id" });
        notes.createIndex("by-book", "bookId");
      },
    });
  }
  return _db;
}

const PALETTE = [
  "oklch(0.62 0.22 275)",
  "oklch(0.65 0.2 320)",
  "oklch(0.7 0.18 200)",
  "oklch(0.7 0.2 150)",
  "oklch(0.72 0.18 60)",
  "oklch(0.65 0.22 25)",
];

export function pickCoverColor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export function detectKind(name: string): BookKind | null {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (ext === "epub") return "epub";
  if (ext === "docx") return "docx";
  return null;
}

export function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function addBookFromFile(file: File): Promise<Book | null> {
  const kind = detectKind(file.name);
  if (!kind) return null;
  const db = await getDB();
  const id = uid();
  const baseTitle = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
  const book: Book = {
    id,
    title: baseTitle,
    kind,
    tags: [],
    addedAt: Date.now(),
    progress: 0,
    coverColor: pickCoverColor(baseTitle),
    fileName: file.name,
    fileSize: file.size,
  };
  await db.put("files", file, id);
  await db.put("books", book);
  return book;
}

export async function listBooks(): Promise<Book[]> {
  const db = await getDB();
  const all = await db.getAll("books");
  return all.sort((a, b) => b.addedAt - a.addedAt);
}

export async function getBook(id: string) {
  const db = await getDB();
  return db.get("books", id);
}

export async function getBookFile(id: string) {
  const db = await getDB();
  return db.get("files", id);
}

export async function updateBook(id: string, patch: Partial<Book>) {
  const db = await getDB();
  const existing = await db.get("books", id);
  if (!existing) return;
  await db.put("books", { ...existing, ...patch });
}

export async function deleteBook(id: string) {
  const db = await getDB();
  await db.delete("books", id);
  await db.delete("files", id);
  const hs = await db.getAllFromIndex("highlights", "by-book", id);
  for (const h of hs) await db.delete("highlights", h.id);
  const ns = await db.getAllFromIndex("notes", "by-book", id);
  for (const n of ns) await db.delete("notes", n.id);
}

export async function addHighlight(h: Omit<Highlight, "id" | "createdAt">) {
  const db = await getDB();
  const full: Highlight = { ...h, id: uid(), createdAt: Date.now() };
  await db.put("highlights", full);
  return full;
}

export async function listHighlights(bookId?: string) {
  const db = await getDB();
  const all = bookId
    ? await db.getAllFromIndex("highlights", "by-book", bookId)
    : await db.getAll("highlights");
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteHighlight(id: string) {
  const db = await getDB();
  await db.delete("highlights", id);
}

export async function addNote(n: Omit<Note, "id" | "createdAt">) {
  const db = await getDB();
  const full: Note = { ...n, id: uid(), createdAt: Date.now() };
  await db.put("notes", full);
  return full;
}

export async function listNotes(bookId?: string) {
  const db = await getDB();
  const all = bookId
    ? await db.getAllFromIndex("notes", "by-book", bookId)
    : await db.getAll("notes");
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteNote(id: string) {
  const db = await getDB();
  await db.delete("notes", id);
}
