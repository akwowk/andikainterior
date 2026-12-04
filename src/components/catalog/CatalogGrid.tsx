import { useState, type ReactNode } from 'react';
import { siteConfig } from '@/lib/siteConfig';
import {
  AlertCircle,
  ChevronDown,
  Download,
  Edit,
  ImageOff,
  Loader2,
  RotateCcw,
  SearchX,
  Trash2,
  ZoomIn,
} from 'lucide-react';
import { CATALOG_PAGE_SIZE, catalogImageAlt, downloadCatalogItemImage, type CatalogItem } from '@/lib/catalog';
import type { CatalogStatus } from '@/hooks/useCatalogItems';
import { getThumbnailUrl, getMediumUrl } from '@/lib/imageUrl';

interface CatalogGridProps {
  status: CatalogStatus;
  items: CatalogItem[];
  totalCount: number;
  onRetry: () => void;
  onResetFilters: () => void;
  onUploadClick: () => void;
  isAdmin?: boolean;
  onEditClick?: (item: CatalogItem) => void;
  onDeleteClick?: (item: CatalogItem) => void;
  onZoomClick?: (item: CatalogItem) => void;
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

export default function CatalogGrid({
  status,
  items,
  totalCount,
  onRetry,
  onResetFilters,
  onUploadClick,
  isAdmin = false,
  onEditClick,
  onDeleteClick,
  onZoomClick,
}: CatalogGridProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [rateLimitNotice, setRateLimitNotice] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(CATALOG_PAGE_SIZE);

  async function handleDownload(item: CatalogItem) {
    if (downloadingId) return;
    setDownloadingId(item.id);
    setRateLimitNotice(null);

    const res = await downloadCatalogItemImage(item.id);
    setDownloadingId(null);

    if (!res.success && res.error) {
      setRateLimitNotice(res.error);
      setTimeout(() => setRateLimitNotice(null), 6000);
    }
  }

  const visibleItems = items.slice(0, visibleCount);
  const hasMore = items.length > visibleCount;
  if (status === 'loading') {
    return (
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Memuat katalog">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="animate-pulse overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200">
            <div className="aspect-[4/3] bg-stone-200" />
            <div className="space-y-3 p-6">
              <div className="h-3 w-1/3 rounded bg-stone-200" />
              <div className="h-5 w-3/4 rounded bg-stone-200" />
              <div className="h-4 w-full rounded bg-stone-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <StateMessage
        icon={<AlertCircle className="h-7 w-7" aria-hidden="true" />}
        title="Katalog belum bisa dimuat"
        description="Periksa koneksi internet Anda, lalu coba lagi."
        actionLabel="Coba Lagi"
        actionIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
        onAction={onRetry}
      />
    );
  }

  if (totalCount === 0) {
    return (
      <StateMessage
        icon={<ImageOff className="h-7 w-7" aria-hidden="true" />}
        title="Belum ada gambar di katalog"
        description={
          isAdmin
            ? 'Unggah contoh furnitur pertama untuk memperlihatkan karya kepada calon pelanggan.'
            : `Contoh furnitur akan segera ditambahkan oleh tim ${siteConfig.name}.`
        }
        actionLabel={isAdmin ? 'Unggah Gambar Pertama' : 'Muat Ulang'}
        onAction={isAdmin ? onUploadClick : onRetry}
      />
    );
  }

  if (items.length === 0) {
    return (
      <StateMessage
        icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
        title="Tidak ada hasil yang cocok"
        description="Coba kata kunci lain atau tampilkan semua kategori."
        actionLabel="Reset Pencarian"
        onAction={onResetFilters}
      />
    );
  }

  return (
    <div className="mt-10">
      {/* Rate limit / Download notice if triggered */}
      {rateLimitNotice && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 shadow-sm animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
            <span>{rateLimitNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setRateLimitNotice(null)}
            className="rounded-lg p-1 text-amber-700 hover:bg-amber-100"
          >
            Tutup
          </button>
        </div>
      )}

      <ul className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item, index) => {
          const isLcpCandidate = index === 0;
          const thumbUrl = getThumbnailUrl(item);
          const mediumUrl = getMediumUrl(item);
          const hasCardThumbnail = /_card640\.webp$/.test(thumbUrl);
          const { originalWidth, originalHeight } = item;
          const hasDimensions = Boolean(originalWidth && originalHeight);

          return (
            <li key={item.id} className="min-w-0">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-white ring-1 ring-stone-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-wood-200">
                {/* Image area with zoom trigger on click & CLS prevention */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onZoomClick?.(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onZoomClick?.(item);
                    }
                  }}
                  title="Klik untuk memperbesar & zoom gambar"
                  className="group/img relative aspect-[4/3] cursor-zoom-in overflow-hidden bg-stone-100"
                  style={{
                    aspectRatio:
                      hasDimensions
                        ? `${originalWidth} / ${originalHeight}`
                        : '4 / 3',
                  }}
                >
                  <img
                    src={thumbUrl}
                    srcSet={!hasCardThumbnail && thumbUrl !== mediumUrl && originalWidth && originalWidth > 300
                      ? `${thumbUrl} 300w, ${mediumUrl} ${Math.min(originalWidth, 800)}w`
                      : undefined}
                    sizes="(min-width: 1152px) 347px, (min-width: 1024px) calc((100vw - 112px) / 3), (min-width: 640px) calc((100vw - 72px) / 2), calc(100vw - 32px)"
                    alt={catalogImageAlt(item)}
                    width={hasDimensions ? originalWidth ?? undefined : undefined}
                    height={hasDimensions ? originalHeight ?? undefined : undefined}
                    loading={isLcpCandidate ? 'eager' : 'lazy'}
                    {...(isLcpCandidate && { fetchpriority: 'high' })}
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 sm:left-4 sm:top-4 rounded-full bg-white/95 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-forest-800 shadow-sm backdrop-blur-sm pointer-events-none">
                    {item.category}
                  </span>

                  {/* Hover overlay hint */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 backdrop-blur-[1px] transition-opacity duration-200 group-hover/img:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold text-forest-900 shadow-md">
                      <ZoomIn className="h-3.5 w-3.5" />
                      Klik untuk Zoom
                    </span>
                  </div>

                  {/* Admin Actions: Edit & Delete */}
                  {isAdmin && (
                    <div
                      className="absolute right-2.5 top-2.5 sm:right-3 sm:top-3 z-10 flex items-center gap-1 rounded-full bg-white/95 p-1 shadow-md backdrop-blur-sm"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onEditClick?.(item)}
                        title="Edit gambar"
                        aria-label={`Edit ${item.title}`}
                        className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full text-forest-800 transition-colors hover:bg-forest-100 hover:text-forest-900"
                      >
                        <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteClick?.(item)}
                        title="Hapus gambar"
                        aria-label={`Hapus ${item.title}`}
                        className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Details & Actions */}
                <div className="flex flex-1 flex-col p-4 sm:p-6 min-w-0">
                  <h2
                    onClick={() => onZoomClick?.(item)}
                    className="text-base sm:text-lg font-bold leading-[1.3] text-forest-900 cursor-pointer hover:text-wood-600 transition-colors break-words"
                  >
                    {item.title}
                  </h2>
                  {item.description && (
                    <p className="mt-2 line-clamp-2 text-xs sm:text-sm leading-[1.5] text-stone-600 break-words">{item.description}</p>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 sm:pt-5 text-xs font-semibold text-stone-600">
                    <time dateTime={item.createdAt} className="shrink-0">{dateFormatter.format(new Date(item.createdAt))}</time>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Download button for all users */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(item);
                        }}
                        disabled={downloadingId === item.id}
                        title="Download gambar (Maksimal 20 download/menit)"
                        className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-forest-800 shadow-sm transition hover:border-wood-300 hover:bg-stone-50 hover:text-wood-700 disabled:opacity-50"
                      >
                        {downloadingId === item.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        <span>{downloadingId === item.id ? 'Mengunduh...' : 'Download'}</span>
                      </button>

                      {isAdmin && (
                        <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] sm:text-[11px] font-medium text-stone-600">
                          Admin
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {/* Infinite pagination / Load More */}
      {hasMore && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + CATALOG_PAGE_SIZE)}
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-2.5 text-sm font-bold text-forest-800 shadow-sm transition hover:bg-stone-50 hover:border-wood-400 hover:text-wood-700"
          >
            <span>Muat Lebih Banyak ({items.length - visibleCount} lagi)</span>
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

interface StateMessageProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel: string;
  actionIcon?: ReactNode;
  onAction: () => void;
}

function StateMessage({ icon, title, description, actionLabel, actionIcon, onAction }: StateMessageProps) {
  return (
    <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">{icon}</span>
      <h2 className="mt-6 text-xl font-bold text-forest-900">{title}</h2>
      <p className="mt-3 max-w-md text-sm leading-[1.5] text-stone-600">{description}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-forest-700 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-forest-800"
      >
        {actionIcon}
        {actionLabel}
      </button>
    </div>
  );
}
