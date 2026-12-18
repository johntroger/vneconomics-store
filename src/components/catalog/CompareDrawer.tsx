import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Scale, Star, ExternalLink, ArrowRight } from 'lucide-react';
import { EnrichedResource } from '../../utils/facetExtractor';
import {
  useTranslation,
  getCategoryLabel,
  getPlatformLabel,
  getHardwareLabel,
  formatNumberLocalized,
} from '../../core/i18n';

interface CompareDrawerProps {
  items: EnrichedResource[];
  onRemove: (id: number) => void;
  onClear: () => void;
}

export const CompareDrawer: React.FC<CompareDrawerProps> = ({ items, onRemove, onClear }) => {
  const { lang, tx } = useTranslation();
  const [modalOpen, setModalOpen] = useState(false);

  if (items.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-3xl bg-ink-900 text-white rounded-2xl shadow-2xl border border-slate-700 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Scale className="w-4 h-4" />
            <span>
              {tx({
                vi: `So sánh (${items.length}/3):`,
                en: `Compare (${items.length}/3):`,
                zh: `工具对比 (${items.length}/3):`,
              })}
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {items.map((e) => (
              <span
                key={e.resource.id}
                className="inline-flex items-center gap-1.5 bg-slate-800 border border-slate-700 text-xs px-2.5 py-1 rounded-lg max-w-[180px]"
              >
                <span className="truncate font-medium">{e.resource.title.split(/[:：]/)[0]}</span>
                <button
                  type="button"
                  onClick={() => onRemove(e.resource.id)}
                  className="text-slate-400 hover:text-white"
                  aria-label={tx({ vi: 'Bỏ khỏi so sánh', en: 'Remove from compare', zh: '移出对比' })}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-slate-300 hover:text-white px-2.5 py-1.5"
          >
            {tx({ vi: 'Xóa', en: 'Clear', zh: '清空' })}
          </button>
          <button
            type="button"
            disabled={items.length < 2}
            onClick={() => setModalOpen(true)}
            className="px-4 py-1.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg transition-colors"
          >
            {items.length < 2
              ? tx({ vi: 'Chọn thêm 1 công cụ', en: 'Select 1 more tool', zh: '再选 1 款工具' })
              : tx({ vi: 'So sánh ngay', en: 'Compare now', zh: '立即对比' })}
          </button>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-5xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-brand-600" />
                <h2 className="text-base sm:text-lg font-extrabold text-ink-900">
                  {tx({
                    vi: `Đối chiếu kỹ thuật (${items.length} công cụ)`,
                    en: `Side-by-Side Comparison (${items.length} tools)`,
                    zh: `技术参数对比 (${items.length} 款工具)`,
                  })}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-ink-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 pr-4 w-36 text-ink-500 font-bold uppercase tracking-wider">
                      {tx({ vi: 'Tiêu chí', en: 'Criteria', zh: '对比项' })}
                    </th>
                    {items.map((e) => (
                      <th key={e.resource.id} className="text-left py-3 px-3 align-top">
                        <Link
                          to={`/san-pham/${e.resource.slug}`}
                          onClick={() => setModalOpen(false)}
                          className="text-sm font-extrabold text-brand-700 hover:underline block leading-snug"
                        >
                          {e.resource.title}
                        </Link>
                        <span className="inline-block mt-1 text-[11px] font-medium text-ink-500">
                          {getCategoryLabel(e.resource.category, lang)}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 pr-4 font-bold text-ink-700">GitHub Stars</td>
                    {items.map((e) => (
                      <td key={e.resource.id} className="py-3 px-3 font-bold text-amber-600">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {e.resource.stars ? formatNumberLocalized(e.resource.stars, lang) : 'N/A'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-ink-700">
                      {tx({ vi: 'Nền tảng hỗ trợ', en: 'Platforms', zh: '支持平台' })}
                    </td>
                    {items.map((e) => (
                      <td key={e.resource.id} className="py-3 px-3">
                        <div className="flex flex-wrap gap-1">
                          {e.platforms.map((p) => (
                            <span
                              key={p}
                              className="px-2 py-0.5 rounded bg-slate-100 text-ink-700 font-medium text-[11px]"
                            >
                              {getPlatformLabel(p, lang)}
                            </span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-ink-700">
                      {tx({ vi: 'Phần cứng', en: 'Hardware', zh: '硬件要求' })}
                    </td>
                    {items.map((e) => (
                      <td key={e.resource.id} className="py-3 px-3 text-ink-800 font-medium">
                        {getHardwareLabel(e.hardware, lang)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-ink-700">
                      {tx({ vi: 'Giấy phép', en: 'License', zh: '开源协议' })}
                    </td>
                    {items.map((e) => (
                      <td key={e.resource.id} className="py-3 px-3 text-ink-700">
                        <span className="font-bold text-ink-900 block mb-0.5">{e.licenseShort}</span>
                        <span className="text-[11px] text-ink-500">{e.resource.license}</span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-ink-700">
                      {tx({ vi: 'Yêu cầu cài đặt', en: 'Requirements', zh: '安装要求' })}
                    </td>
                    {items.map((e) => (
                      <td key={e.resource.id} className="py-3 px-3 text-ink-700 leading-relaxed">
                        {e.resource.requirements}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-ink-700">
                      {tx({ vi: 'Công dụng chính', en: 'Summary', zh: '核心功能' })}
                    </td>
                    {items.map((e) => (
                      <td key={e.resource.id} className="py-3 px-3 text-ink-600 leading-relaxed">
                        {e.resource.excerpt}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-ink-700">
                      {tx({ vi: 'Liên kết', en: 'Links', zh: '相关链接' })}
                    </td>
                    {items.map((e) => (
                      <td key={e.resource.id} className="py-3 px-3">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            to={`/san-pham/${e.resource.slug}`}
                            onClick={() => setModalOpen(false)}
                            className="inline-flex items-center gap-1 text-brand-600 font-bold hover:underline"
                          >
                            <span>{tx({ vi: 'Chi tiết', en: 'Details', zh: '详情' })}</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                          <a
                            href={e.resource.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-ink-700 font-semibold hover:text-black"
                          >
                            <span>GitHub</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
