import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShieldCheck, Heart, GitBranch, ArrowUpRight, Eye, Scale } from 'lucide-react';
import { Resource } from '../types';
import { getProductCover } from '../utils/imageGenerator';
import { shortLicense } from '../utils/license';
import { useTranslation, getNeedLabel, formatNumberLocalized } from '../core/i18n';

interface ProductCardProps {
  product: Resource;
  onSelect?: (product: Resource) => void;
  onQuickView?: (product: Resource) => void;
  onToggleCompare?: (id: number) => void;
  isCompared?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = React.memo(({
  product,
  onSelect,
  onQuickView,
  onToggleCompare,
  isCompared = false,
}) => {
  const { lang, tx } = useTranslation();

  const formatStars = (stars: number | null) => {
    if (!stars) return tx({ vi: 'Mới', en: 'New', zh: '新收录' });
    if (stars >= 1000) return `${(stars / 1000).toFixed(1)}k★`;
    return `${formatNumberLocalized(stars, lang)}★`;
  };

  const coverUrl = getProductCover({
    title: product.title,
    category: product.category,
    need: product.need,
    stars: product.stars,
    slug: product.slug,
  });

  const handleCardClick = (e: React.MouseEvent) => {
    if (onSelect) {
      e.preventDefault();
      onSelect(product);
    }
  };

  const vendorName = product.source_url?.includes('github.com/')
    ? product.source_url.split('github.com/')[1]?.split('/')[0]
    : tx({ vi: 'Cộng đồng', en: 'Community', zh: '社区开源' });

  return (
    <article className="group relative bg-white border border-slate-200/90 hover:border-brand-500 rounded-lg shadow-soft hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-150 flex flex-col justify-between overflow-hidden">
      {/* Product Image + Badges */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
        <Link to={`/san-pham/${product.slug}`} onClick={handleCardClick} className="block w-full h-full">
          <img
            src={coverUrl}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-200"
          />
        </Link>

        {/* Top-Left Badge */}
        <div className="absolute top-2 left-2 z-10">
          <span className="bg-slate-900/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow-2xs backdrop-blur-2xs flex items-center gap-1">
            <Heart className="w-2.5 h-2.5 fill-rose-400 text-rose-400" />
            <span>{tx({ vi: 'Tuyển chọn', en: 'Curated', zh: '精选' })}</span>
          </span>
        </div>

        {/* Top-Right Quick Actions */}
        {(onQuickView || onToggleCompare) && (
          <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
            {onToggleCompare && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleCompare(product.id);
                }}
                title={
                  isCompared
                    ? tx({ vi: 'Bỏ khỏi so sánh', en: 'Remove from compare', zh: '移出对比' })
                    : tx({ vi: 'Thêm vào so sánh', en: 'Add to compare', zh: '加入对比' })
                }
                className={`p-1.5 rounded-md shadow-xs backdrop-blur-2xs transition-colors ${
                  isCompared
                    ? 'bg-brand-600 text-white'
                    : 'bg-white/90 text-ink-700 hover:bg-brand-600 hover:text-white'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
              </button>
            )}
            {onQuickView && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onQuickView(product);
                }}
                title={tx({ vi: 'Xem nhanh', en: 'Quick view', zh: '快速预览' })}
                className="p-1.5 rounded-md bg-white/90 text-ink-700 hover:bg-ink-900 hover:text-white shadow-xs backdrop-blur-2xs transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Bottom Tag */}
        <div className="absolute bottom-2 left-2">
          <span className="bg-emerald-700/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-2xs uppercase tracking-wider flex items-center gap-1 backdrop-blur-2xs">
            <ShieldCheck className="w-3 h-3" />
            <span>{tx({ vi: 'Đã biên tập', en: 'Reviewed', zh: '已编审' })}</span>
          </span>
        </div>
      </div>

      {/* Product Body */}
      <div className="p-3 flex-1 flex flex-col justify-between space-y-2.5">
        <div>
          <div className="flex items-center justify-between text-[11px] text-ink-500 mb-1">
            <span className="font-medium text-brand-700 truncate max-w-[140px]">
              {getNeedLabel(product.need, lang)}
            </span>
            <span className="text-slate-400 text-[10px] truncate max-w-[80px]" title={vendorName}>
              {vendorName}
            </span>
          </div>

          <Link
            to={`/san-pham/${product.slug}`}
            onClick={handleCardClick}
            className="block text-xs sm:text-sm font-bold text-ink-900 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug"
            title={product.title}
          >
            {product.title}
          </Link>

          <p className="mt-1 text-[11px] text-ink-500 line-clamp-2 leading-relaxed">
            {product.excerpt}
          </p>
        </div>

        {/* Footer Meta Row */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs min-w-0">
          <div className="flex items-center gap-1.5 text-amber-600 font-bold text-[11px] shrink-0">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>{formatStars(product.stars)}</span>
          </div>

          <div className="flex items-center gap-1 text-[11px] font-medium text-ink-600 bg-slate-50 border border-slate-200 px-1.5 sm:px-2 py-0.5 rounded min-w-0">
            <GitBranch className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="truncate max-w-[90px]" title={product.license || ''}>
              {shortLicense(product.license, lang)}
            </span>
          </div>
        </div>
      </div>

      {/* Hover action bar */}
      <div className="bg-slate-900 text-white text-center text-xs font-semibold py-1.5 hidden group-hover:flex items-center justify-center gap-1 transition-all">
        <span>{tx({ vi: 'Xem thông số & tài liệu', en: 'Specs & Documentation', zh: '查看规格与文档' })}</span>
        <ArrowUpRight className="w-3.5 h-3.5" />
      </div>
    </article>
  );
});
ProductCard.displayName = 'ProductCard';
