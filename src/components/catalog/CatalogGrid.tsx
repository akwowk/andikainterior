import type { ReactNode } from 'react';
import { AlertCircle, Edit, ImageOff, RotateCcw, SearchX, Trash2 } from 'lucide-react';
import type { CatalogItem } from '@/lib/catalog';
import type { CatalogStatus } from '@/hooks/useCatalogItems';
import { formatImageUrl } from '@/lib/imageUrl';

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
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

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
}: CatalogGridProps) {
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
            : 'Contoh furnitur akan segera ditambahkan oleh tim Andika Interior.'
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
    <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.id}>
          <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-wood-200">
            <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
              <img
                src={formatImageUrl(item.imageUrl)}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-forest-800 shadow-sm backdrop-blur-sm">
                {item.category}
              </span>

              {/* Admin Actions: Edit & Delete */}
              {isAdmin && (
                <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-white/95 p-1 shadow-md backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={() => onEditClick?.(item)}
                    title="Edit gambar"
                    aria-label={`Edit ${item.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-forest-800 transition-colors hover:bg-forest-100 hover:text-forest-900"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteClick?.(item)}
                    title="Hapus gambar"
                    aria-label={`Hapus ${item.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col p-6">
              <h3 className="text-lg font-bold leading-[1.25] text-forest-900">{item.title}</h3>
              {item.description && (
                <p className="mt-2 line-clamp-2 text-sm leading-[1.5] text-stone-600">{item.description}</p>
              )}
              <div className="mt-auto flex items-center justify-between pt-5 text-xs font-semibold text-stone-400">
                <time dateTime={item.createdAt}>{dateFormatter.format(new Date(item.createdAt))}</time>
                {isAdmin && (
                  <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                    Admin Mode
                  </span>
                )}
              </div>
            </div>
          </article>
        </li>
      ))}
    </ul>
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
      <h3 className="mt-6 text-xl font-bold text-forest-900">{title}</h3>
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
