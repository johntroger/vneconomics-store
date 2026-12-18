import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Presentation, X } from 'lucide-react';
import { GuideSlide } from '../../types';
import { useTranslation } from '../../core/i18n';

interface GuideSlideViewerProps {
  slides: GuideSlide[];
  guideTitle: string;
  onClose?: () => void;
}

const TONE_STYLES: Record<'navy' | 'teal' | 'amber' | 'coral', string> = {
  navy: 'bg-brand-50 border-brand-200 text-brand-900',
  teal: 'bg-support-50 border-support-100 text-support-700',
  amber: 'bg-amber-50 border-amber-200 text-amber-900',
  coral: 'bg-rose-50 border-rose-200 text-rose-900',
};

export const GuideSlideViewer: React.FC<GuideSlideViewerProps> = ({
  slides,
  guideTitle,
  onClose,
}) => {
  const { tx } = useTranslation();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setIndex((prev) => Math.min(slides.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slides.length]);

  if (!slides.length) return null;
  const current = slides[index] || slides[0];

  return (
    <section
      aria-label={tx({ vi: 'Trình xem Slide tóm tắt', en: 'Summary Slide Viewer', zh: '摘要幻灯片查看器' })}
      className="bg-white border-2 border-brand-200 rounded-2xl p-5 sm:p-7 shadow-card space-y-5 no-print"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 text-xs font-bold text-brand-700">
          <Presentation className="w-4 h-4" />
          <span>
            {tx({ vi: 'SLIDE TÓM TẮT', en: 'SUMMARY SLIDE', zh: '摘要幻灯片' })} · {current.chapter}
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-100 text-ink-700 font-mono">
            {index + 1}/{slides.length}
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-ink-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>{tx({ vi: 'Đóng Slide', en: 'Close Slides', zh: '关闭幻灯片' })}</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-ink-900">{current.title}</h3>
          {current.subtitle && <p className="text-xs sm:text-sm text-ink-500 mt-1">{current.subtitle}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {current.bullets.map((b, i) => (
            <div key={i} className={`p-4 rounded-xl border ${TONE_STYLES[b.tone || 'navy']} space-y-1`}>
              <p className="text-xs font-extrabold uppercase tracking-wide">{b.label}</p>
              <p className="text-xs sm:text-sm leading-relaxed opacity-90">{b.detail}</p>
            </div>
          ))}
        </div>

        {current.callout && (
          <div className="p-3.5 rounded-xl bg-slate-900 text-white text-xs font-medium">
            {current.callout}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] text-ink-400 truncate max-w-xs">{guideTitle}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-ink-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{tx({ vi: 'Trước', en: 'Prev', zh: '上一页' })}</span>
          </button>
          <button
            type="button"
            disabled={index === slides.length - 1}
            onClick={() => setIndex((i) => Math.min(slides.length - 1, i + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-semibold disabled:opacity-40 hover:bg-brand-700 cursor-pointer"
          >
            <span>{tx({ vi: 'Tiếp', en: 'Next', zh: '下一页' })}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
