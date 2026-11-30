import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Download, FileText, ZoomIn, ZoomOut } from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfCanvasViewerProps {
  url: string;
  fallbackUrl?: string;
  downloadUrl?: string;
  filename?: string;
  maxHeightClass?: string;
}

export const PdfCanvasViewer: React.FC<PdfCanvasViewerProps> = ({
  url,
  fallbackUrl = '/assets/aistudio/Hari_Resume_6fcca6f7.pdf',
  downloadUrl,
  filename = 'Sanneboina_Hari_Krishna_Resume.pdf',
  maxHeightClass = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState(820);

  // Track container width for crisp responsive PDF sizing
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = Math.max(300, Math.min(el.clientWidth - 32, 900));
      setContainerWidth(next);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Load PDF binary into pdfjs
  useEffect(() => {
    let cancelled = false;
    let activeTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let loadedDoc: pdfjsLib.PDFDocumentProxy | null = null;

    async function loadDocument() {
      setLoading(true);
      setError(null);
      try {
        let res = await fetch(url);
        if (!res.ok && fallbackUrl && fallbackUrl !== url) {
          res = await fetch(fallbackUrl);
        }
        if (!res.ok) {
          throw new Error('Unable to fetch PDF document.');
        }
        const arrayBuffer = await res.arrayBuffer();
        if (cancelled) return;

        activeTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
        loadedDoc = await activeTask.promise;
        if (cancelled) {
          await loadedDoc.cleanup();
          return;
        }
        setPdfDoc(loadedDoc);
        setNumPages(loadedDoc.numPages);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to render PDF preview.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDocument();

    return () => {
      cancelled = true;
      if (activeTask) {
        activeTask.destroy().catch(() => undefined);
      }
      if (loadedDoc) {
        loadedDoc.cleanup().catch(() => undefined);
      }
    };
  }, [url, fallbackUrl]);

  return (
    <div ref={containerRef} className="border border-[#343434] bg-[#141414]">
      {/* Viewer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#343434] bg-[#191919] px-5 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <FileText className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
          <span className="truncate font-mono text-xs text-[#F4F0E8]">{filename}</span>
          {numPages > 0 && (
            <span className="shrink-0 font-mono text-xs text-[#A3A3A3] tabular-nums">
              · {numPages} {numPages === 1 ? 'page' : 'pages'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out"
            className="flex h-8 w-8 items-center justify-center border border-[#343434] bg-[#101010] text-[#A3A3A3] transition-colors hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="h-8 min-w-[54px] border border-[#343434] bg-[#101010] px-2 font-mono text-xs text-[#F4F0E8] tabular-nums transition-colors hover:border-[var(--color-accent)]"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in"
            className="flex h-8 w-8 items-center justify-center border border-[#343434] bg-[#101010] text-[#A3A3A3] transition-colors hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Rendered PDF Pages Canvas Area */}
      <div
        className={`overflow-auto bg-[#0D0D0D] px-4 py-6 sm:px-8 sm:py-8 ${maxHeightClass}`}
      >
        {loading ? (
          <div className="mx-auto flex max-w-[820px] flex-col items-center justify-center border border-[#2B2B2B] bg-[#191919] py-28">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#343434] border-t-[var(--color-accent)]" />
            <p className="mt-4 font-mono text-xs text-[#A3A3A3]">Rendering resume document...</p>
          </div>
        ) : error || !pdfDoc ? (
          <div className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center">
            <FileText className="h-9 w-9 text-[var(--color-accent)]" />
            <p className="mt-4 font-serif text-lg text-[#F4F0E8]">{filename}</p>
            <p className="mt-2 text-sm text-[#A3A3A3]">{error || 'Unable to display preview.'}</p>
            {downloadUrl && (
              <a
                href={downloadUrl}
                download={filename}
                className="mt-6 inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PDF</span>
              </a>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6">
            {Array.from({ length: numPages }, (_, index) => (
              <PdfPageCanvas
                key={index + 1}
                pdfDoc={pdfDoc}
                pageNumber={index + 1}
                targetWidth={containerWidth * zoom}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface PdfPageCanvasProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  targetWidth: number;
}

const PdfPageCanvas: React.FC<PdfPageCanvasProps> = ({
  pdfDoc,
  pageNumber,
  targetWidth,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    async function renderPage() {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const page = await pdfDoc.getPage(pageNumber);
      if (cancelled) return;

      const baseViewport = page.getViewport({ scale: 1 });
      const cssScale = targetWidth / baseViewport.width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const cssViewport = page.getViewport({ scale: cssScale });
      const pixelViewport = page.getViewport({ scale: cssScale * dpr });

      canvas.width = Math.floor(pixelViewport.width);
      canvas.height = Math.floor(pixelViewport.height);
      canvas.style.width = `${Math.floor(cssViewport.width)}px`;
      canvas.style.height = `${Math.floor(cssViewport.height)}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      renderTask = page.render({
        canvasContext: ctx,
        viewport: pixelViewport,
        canvas,
      });

      try {
        await renderTask.promise;
      } catch {
        // Ignore cancellation errors when zoom/resize triggers re-render
      }
    }

    renderPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, pageNumber, targetWidth]);

  return (
    <canvas
      ref={canvasRef}
      className="block max-w-full border border-[#343434] bg-white shadow-2xl"
    />
  );
};
