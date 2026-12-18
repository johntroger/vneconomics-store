import React from 'react';
import { Target } from 'lucide-react';
import { USE_CASE_OPTIONS, UseCaseKey } from '../../utils/facetExtractor';
import { useTranslation, getUseCaseLabel } from '../../core/i18n';

interface UseCaseChipsProps {
  selected: UseCaseKey[];
  counts: Record<UseCaseKey, number>;
  onToggle: (key: UseCaseKey) => void;
  onClear: () => void;
}

/** Hàng chọn nhanh theo nhu cầu marketing (SEO, Email, CRM...). */
export const UseCaseChips: React.FC<UseCaseChipsProps> = ({ selected, counts, onToggle, onClear }) => {
  const { lang, tx } = useTranslation();

  const options = USE_CASE_OPTIONS.filter((o) => counts[o.key] > 0 || selected.includes(o.key)).sort(
    (a, b) => counts[b.key] - counts[a.key]
  );
  if (options.length === 0) return null;

  const chip = 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors';

  return (
    <section
      aria-label={tx({
        vi: 'Lọc theo nhu cầu marketing',
        en: 'Filter by marketing use case',
        zh: '按营销使用场景筛选',
      })}
      className="bg-white border border-slate-200 rounded-lg p-3 shadow-2xs"
    >
      <div className="flex items-center gap-2 mb-2">
        <Target className="w-4 h-4 text-pink-600" />
        <h2 className="text-xs font-bold uppercase tracking-wide text-ink-800">
          {tx({
            vi: 'Bạn cần công cụ để làm gì?',
            en: 'What do you need the tool for?',
            zh: '您需要工具来完成什么任务？',
          })}
        </h2>
      </div>
      <div className="flex gap-2 overflow-x-auto sm:flex-wrap pb-1 -mx-1 px-1 [scrollbar-width:thin]">
        <button
          type="button"
          onClick={onClear}
          aria-pressed={selected.length === 0}
          className={`${chip} ${
            selected.length === 0
              ? 'bg-ink-900 border-ink-900 text-white'
              : 'bg-white border-slate-200 text-ink-700 hover:border-pink-400'
          }`}
        >
          {tx({ vi: 'Tất cả', en: 'All', zh: '全部' })}
        </button>
        {options.map((o) => {
          const active = selected.includes(o.key);
          return (
            <button
              key={o.key}
              type="button"
              onClick={() => onToggle(o.key)}
              aria-pressed={active}
              className={`${chip} ${
                active
                  ? 'bg-pink-600 border-pink-600 text-white'
                  : 'bg-white border-slate-200 text-ink-700 hover:border-pink-400 hover:text-pink-700'
              }`}
            >
              <span>{getUseCaseLabel(o.key, lang)}</span>
              <span className={`tabular-nums text-[10px] ${active ? 'text-pink-100' : 'text-ink-400'}`}>
                {counts[o.key]}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
