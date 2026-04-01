'use client';

import { useRouter, useSearchParams } from'next/navigation';
import { useTranslation } from'../../i18n/I18nContext';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  itemsLabel?: string;
}

export default function Pagination({ currentPage, totalPages, totalCount, itemsLabel }: PaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dictionary } = useTranslation();

  if (totalPages <= 1) return null;

  function goToPage(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page));
    router.push(`?${params.toString()}`);
  }

  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <div className="mt-12 flex items-center justify-center gap-4">
      <button
        onClick={() => goToPage(currentPage - 1)}
        disabled={!hasPrev}
        className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-nordic-dark/10 bg-white text-nordic-dark text-sm font-medium transition-all hover:border-mosque hover:text-mosque hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-nordic-dark/10 disabled:hover:text-nordic-dark disabled:hover:shadow-none"
      >
        <span className="material-icons text-sm">arrow_back</span>
        {dictionary.pagination.prev}
      </button>

      <span className="text-sm text-nordic-muted">
        {dictionary.pagination.page} <span className="font-semibold text-nordic-dark">{currentPage}</span> {dictionary.pagination.of}{' '}
        <span className="font-semibold text-nordic-dark">{totalPages}</span>
        <span className="hidden sm:inline"> &mdash; {totalCount} {itemsLabel || dictionary.pagination.properties}</span>
      </span>

      <button
        onClick={() => goToPage(currentPage + 1)}
        disabled={!hasNext}
        className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-nordic-dark/10 bg-white text-nordic-dark text-sm font-medium transition-all hover:border-mosque hover:text-mosque hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-nordic-dark/10 disabled:hover:text-nordic-dark disabled:hover:shadow-none"
      >
        {dictionary.pagination.next}
        <span className="material-icons text-sm">arrow_forward</span>
      </button>
    </div>
  );
}
