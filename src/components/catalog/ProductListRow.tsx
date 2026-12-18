import React from 'react';
import { Link } from 'react-router-dom';
import { Star, GitBranch, Eye, Scale, ExternalLink } from 'lucide-react';
import { EnrichedResource } from '../../utils/facetExtractor';
import { Resource } from '../../types';
import {
  useTranslation,
  getCategoryLabel,
  getPlatformLabel,
  formatNumberLocalized,
} from '../../core/i18n';

interface ProductListRowProps {
  enriched: EnrichedResource;
  isCompared?: boolean;
  onQuickView?: (resource: Resource) => void;
  onToggleCompare?: (id: number) => void;
}

export const ProductListRow: React.FC<ProductListRowProps> = ({
  enriched,
  isCompared = false,
  onQuickView,
  onToggleCompare,
}) => {
  const { lang, tx } = useTranslation();
  const { resource, platforms, licenseShort, hardware } = enriched;

  const formatStars = (stars: number | null) => {
    if (!stars) return tx({ vi: 'Mới', en: 'New', zh: '新收录' });
    if (stars >= 1000) return `${(stars / 1000).toFixed(1)}k★`;
    return `${formatNumberLocalized(stars, lang)}★`;
  };

  return (
    <article className="bg-white border border-slate-200/90 hover:border-brand-400 rounded-xl p-3.5 sm:p-4 shadow-2xs hover:shadow-soft transition-all flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-200/60">
            {getCategoryLabel(resource.category, lang)}
          </span>
          <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
            <Star className="w-3.5 h-3.5 fill-current" />
            {formatStars(resource.stars)}
          </span>
          <span className="inline-flex items-center gap-1 text-ink-600 bg-slate-100 px-2 py-0.5 rounded font-medium">
            <GitBranch className="w-3 h-3 text-slate-400" />
            {licenseShort}
          </span>
          {hardware === 'gpu' && (
            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
              {tx({ vi: 'Cần GPU', en: 'GPU Required', zh: '需要 GPU' })}
            </span>
          )}
        </div>

        <h3 className="text-sm font-bold text-ink-900 leading-snug">
          <Link to={`/san-pham/${resource.slug}`} className="hover:text-brand-600 transition-colors">
            {resource.title}
          </Link>
        </h3>

        <p className="text-xs text-ink-500 line-clamp-2 leading-relaxed">{resource.excerpt}</p>

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {platforms.map((p) => (
            <span
              key={p}
              className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-ink-600"
            >
              {getPlatformLabel(p, lang)}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
        {onToggleCompare && (
          <button
            type="button"
            onClick={() => onToggleCompare(resource.id)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1 ${
              isCompared
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white text-ink-700 border-slate-200 hover:border-brand-400'
            }`}
            title={tx({ vi: 'So sánh công cụ', en: 'Compare tool', zh: '对比工具' })}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>
              {isCompared
                ? tx({ vi: 'Đã chọn', en: 'Selected', zh: '已选择' })
                : tx({ vi: 'So sánh', en: 'Compare', zh: '对比' })}
            </span>
          </button>
        )}

        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(resource)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-ink-700 hover:bg-slate-50 inline-flex items-center gap-1"
            title={tx({ vi: 'Xem nhanh', en: 'Quick view', zh: '快速预览' })}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{tx({ vi: 'Xem nhanh', en: 'Quick view', zh: '预览' })}</span>
          </button>
        )}

        <a
          href={resource.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-ink-900 text-white hover:bg-black inline-flex items-center gap-1"
          title={tx({ vi: 'Mở GitHub gốc', en: 'Open official GitHub', zh: '打开 GitHub 原仓库' })}
        >
          <span>GitHub</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </article>
  );
};
