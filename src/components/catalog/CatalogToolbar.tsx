import { ChevronDown, FolderCog, Search, Upload } from 'lucide-react';
import { DEFAULT_CATALOG_CATEGORIES, type CatalogCategory } from '@/lib/catalog';

export type CategoryFilter = 'Semua' | CatalogCategory;
export type SortOrder = 'newest' | 'oldest';

interface CatalogToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  category: CategoryFilter;
  onCategoryChange: (value: CategoryFilter) => void;
  sort: SortOrder;
  onSortChange: (value: SortOrder) => void;
  onUploadClick: () => void;
  isAdmin?: boolean;
  categories?: string[];
  onManageCategoriesClick?: () => void;
}

export default function CatalogToolbar({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  onUploadClick,
  isAdmin = false,
  categories,
  onManageCategoriesClick,
}: CatalogToolbarProps) {
  const activeCategories = categories && categories.length > 0 ? categories : (DEFAULT_CATALOG_CATEGORIES as unknown as string[]);
  const categoryOptions: CategoryFilter[] = ['Semua', ...activeCategories];
  return (
    <div className="mt-8 sm:mt-12 flex flex-col gap-4 sm:gap-5 w-full max-w-full">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1 w-full">
          <span className="sr-only">Cari furnitur</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Cari judul, kategori, atau deskripsi..."
            className="w-full rounded-full border border-stone-200 bg-white py-3 sm:py-3.5 pl-11 sm:pl-12 pr-4 sm:pr-5 text-xs sm:text-sm text-forest-900 placeholder:text-stone-400 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <label className="relative flex-1 sm:flex-none min-w-[130px]">
            <span className="sr-only">Urutkan</span>
            <select
              value={sort}
              onChange={(event) => onSortChange(event.target.value as SortOrder)}
              className="w-full appearance-none rounded-full border border-stone-200 bg-white py-2.5 sm:py-3.5 pl-4 sm:pl-5 pr-10 text-xs sm:text-sm font-semibold text-forest-900 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-900" aria-hidden="true" />
          </label>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              {onManageCategoriesClick && (
                <button
                  type="button"
                  onClick={onManageCategoriesClick}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-forest-300 bg-white px-3.5 sm:px-4 py-2.5 sm:py-3.5 text-xs sm:text-sm font-semibold text-forest-800 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-forest-50 hover:border-forest-400"
                >
                  <FolderCog className="h-4 w-4" aria-hidden="true" />
                  <span>Kategori</span>
                </button>
              )}

              <button
                type="button"
                onClick={onUploadClick}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-forest-700 px-4 sm:px-5 py-2.5 sm:py-3.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-forest-800 hover:shadow-md"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Unggah</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Horizontal categories list WITHOUT negative margins that leak on mobile */}
      <div className="w-full max-w-full overflow-hidden">
        <div className="flex gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar md:flex-wrap">
          {categoryOptions.map((option) => {
            const active = option === category;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => onCategoryChange(option)}
                className={`shrink-0 rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-wood-600 text-white shadow-sm'
                    : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:text-forest-800 hover:ring-forest-300'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
