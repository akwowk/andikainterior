import { useEffect, useState, useRef, useCallback } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { catalogImageAlt, downloadCatalogItemImage, type CatalogItem } from '@/lib/catalog';
import { getMediumUrl, getOriginalUrl, getThumbnailUrl } from '@/lib/imageUrl';

interface ImageZoomModalProps {
  item: CatalogItem;
  onClose: () => void;
}

export default function ImageZoomModal({ item, onClose }: ImageZoomModalProps) {
  const [imageSrc, setImageSrc] = useState(() => getThumbnailUrl(item));
  const detailSrc = getMediumUrl(item);
  const [scale, setScale] = useState(1);
  const requestedSrc = scale > 1.5 ? getOriginalUrl(item) : detailSrc;

  useEffect(() => {
    if (!requestedSrc || requestedSrc === imageSrc) return;
    const image = new Image();
    let active = true;
    image.src = requestedSrc;
    void image.decode().then(() => {
      if (active) setImageSrc(requestedSrc);
    }).catch(() => {
      // Keep the last visible image if the larger variant fails.
    });
    return () => { active = false; };
  }, [imageSrc, requestedSrc]);

  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Download state
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.35, 4));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((prev) => {
      const next = Math.max(prev - 0.35, 1);
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const resetZoom = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  // Reset zoom on item change
  useEffect(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setDownloadError(null);
    setDownloadSuccess(false);
  }, [item]);

  // Handle escape & keyboard zoom
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') zoomIn();
      if (e.key === '-' || e.key === '_') zoomOut();
      if (e.key === '0') resetZoom();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, zoomIn, zoomOut, resetZoom]);

  // Handle mouse wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      zoomIn();
    } else {
      zoomOut();
    }
  };

  // Double click to toggle 1x and 2x
  const handleDoubleClick = () => {
    if (scale > 1.2) {
      resetZoom();
    } else {
      setScale(2);
    }
  };

  // Pan / Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || scale <= 1) return;
    setPosition({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch support for drag
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && scale > 1) {
      setIsDragging(true);
      dragStartRef.current = {
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || scale <= 1 || e.touches.length !== 1) return;
    setPosition({
      x: e.touches[0].clientX - dragStartRef.current.x,
      y: e.touches[0].clientY - dragStartRef.current.y,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Download action
  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError(null);
    setDownloadSuccess(false);

    const result = await downloadCatalogItemImage(item.id);
    setDownloading(false);

    if (result.success) {
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } else {
      setDownloadError(result.error || 'Gagal mendownload gambar.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/92 backdrop-blur-md select-none animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={`Zoom gambar: ${item.title}`}
    >
      {/* Top Bar / Controls */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-black/50 border-b border-white/10 text-white sm:px-6">
        <div className="flex items-center gap-3 min-w-0 pr-2">
          <span className="rounded-full bg-forest-600/80 px-2.5 py-1 text-xs font-semibold text-white">
            {item.category}
          </span>
          <h2 className="text-sm sm:text-base font-semibold truncate text-white max-w-[200px] sm:max-w-md">
            {item.title}
          </h2>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Zoom controls */}
          <div className="flex items-center rounded-full bg-white/10 p-1 border border-white/10">
            <button
              type="button"
              onClick={zoomOut}
              disabled={scale <= 1}
              title="Perkecil (-)"
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/20 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              title="Reset Zoom (0)"
              className="px-2 text-xs font-medium text-white/90 hover:text-white"
            >
              {Math.round(scale * 100)}%
            </button>
            <button
              type="button"
              onClick={zoomIn}
              disabled={scale >= 4}
              title="Perbesar (+)"
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/20 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={scale > 1 ? resetZoom : () => setScale(2)}
              title={scale > 1 ? 'Ukuran Normal' : 'Zoom 200%'}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/20 hover:text-white"
            >
              {scale > 1 ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>

          {/* Download button */}
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            title="Download gambar (Maks. 20 download/menit)"
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition ${
              downloadSuccess
                ? 'bg-emerald-600 text-white'
                : 'bg-wood-600 hover:bg-wood-700 text-white shadow-sm'
            } disabled:opacity-50`}
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : downloadSuccess ? (
              <Check className="h-4 w-4" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>{downloading ? 'Mengunduh...' : downloadSuccess ? 'Tersimpan!' : 'Download'}</span>
          </button>

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            title="Tutup (Esc)"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/90 transition hover:bg-white/20 hover:text-white ml-1"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Alert banner if download error (e.g. rate limit) */}
      {downloadError && (
        <div className="relative z-30 mx-4 mt-3 flex items-center justify-between gap-3 rounded-2xl bg-amber-500/95 px-4 py-2.5 text-xs sm:text-sm font-medium text-white shadow-lg backdrop-blur-sm sm:mx-auto sm:max-w-xl">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{downloadError}</span>
          </div>
          <button
            type="button"
            onClick={() => setDownloadError(null)}
            className="rounded p-1 text-white/80 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Image Viewer Area */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`relative flex flex-1 items-center justify-center overflow-hidden p-4 ${
          scale > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
        }`}
      >
        <div
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 0.15s ease-out',
          }}
          className="relative inline-block max-h-full max-w-full origin-center select-none"
        >
          <img
            src={imageSrc}
            alt={catalogImageAlt(item)}
            draggable={false}
            decoding="async"
            onDoubleClick={handleDoubleClick}
            className="max-h-[75vh] w-auto max-w-[90vw] rounded-xl object-contain shadow-2xl pointer-events-auto"
          />
        </div>

        {/* Floating Zoom Hints on Bottom */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-black/60 px-4 py-1.5 text-[11px] sm:text-xs text-white/80 backdrop-blur-sm border border-white/10">
          <span>Gunakan roda mouse atau tombol (+ / -) untuk zoom</span>
          {scale > 1 && (
            <>
              <span className="text-white/30">•</span>
              <span>Geser gambar untuk melihat detail</span>
              <span className="text-white/30">•</span>
              <button
                type="button"
                onClick={resetZoom}
                className="pointer-events-auto underline hover:text-white"
              >
                Reset
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bottom Description Bar if exists */}
      {item.description && (
        <div className="relative z-20 bg-black/60 px-6 py-3 border-t border-white/10 text-center text-xs sm:text-sm text-stone-300">
          <p className="max-w-2xl mx-auto line-clamp-2">{item.description}</p>
        </div>
      )}
    </div>
  );
}
