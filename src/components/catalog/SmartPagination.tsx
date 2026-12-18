import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from '../../core/i18n';

interface SmartPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function buildPageList(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p++) {
    pages.push(p);
  }
  if (right < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export const SmartPagination: React.FC<SmartPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const { tx } = useTranslation();

  if (totalPages <= 1) return null;

  const pages = buildPageList(currentPage, totalPages);

  const goTo = (page: number) => {
    onPageChange(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      aria-label={tx({ vi: 'Phân trang kết quả', en: 'Pagination', zh: '分页导航' })}
      className="py-8 flex items-center justify-center gap-1.5 flex-wrap"
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => goTo(Math.max(1, currentPage - 1))}
        className="h-9 px-2.5 border border-slate-300 bg-white text-ink-600 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-semibold"
      >
        <ChevronLeft className="w-4 h-4" />
        <span className="hidden sm:inline">{tx({ vi: 'Trước', en: 'Prev', zh: '上一页' })}</span>
      </button>

      {pages.map((entry, idx) =>
        entry === 'ellipsis' ? (
          <span key={`e-${idx}`} className="px-2 text-ink-400 text-xs select-none">
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            onClick={() => goTo(entry)}
            aria-current={currentPage === entry ? 'page' : undefined}
            className={`min-w-[36px] h-9 px-2.5 text-xs font-bold rounded-lg transition-all tabular-nums ${
              currentPage === entry
                ? 'bg-brand-600 text-white shadow-xs'
                : 'bg-white border border-slate-300 text-ink-700 hover:bg-slate-50 hover:border-brand-300'
            }`}
          >
            {entry}
          </button>
        )
      )}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => goTo(Math.min(totalPages, currentPage + 1))}
        className="h-9 px-2.5 border border-slate-300 bg-white text-ink-600 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-semibold"
      >
        <span className="hidden sm:inline">{tx({ vi: 'Sau', en: 'Next', zh: '下一页' })}</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
};
