import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

export interface PdfViewerProps {
  fileUrl: string;
  page: number;
  scale: number;
  onLoad: (numPages: number) => void;
  loading: React.ReactNode;
  error: React.ReactNode;
}

export default function PdfViewer({ fileUrl, page, scale, onLoad, loading, error }: PdfViewerProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <>{loading}</>;
  return (
    <Document
      file={fileUrl}
      onLoadSuccess={({ numPages }) => onLoad(numPages)}
      loading={loading}
      error={error}
    >
      <Page pageNumber={page} scale={scale} renderAnnotationLayer={false} loading={loading} />
    </Document>
  );
}
