import React from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../core/i18n';

export interface DownloadCardItem {
  title: string;
  description: string;
  fileName: string;
  url: string;
  sizeLabel: string;
  format: 'PDF';
  pagesLabel: string;
  guideSlug?: string;
  guideTitle?: string;
}

interface GuideDownloadsSectionProps {
  items: DownloadCardItem[];
  id?: string;
  title?: string;
  subtitle?: string;
  showSourceGuideLink?: boolean;
}

export const GuideDownloadsSection: React.FC<GuideDownloadsSectionProps> = ({
  items,
  id = 'tai-lieu-tai-ve',
  title,
  subtitle,
  showSourceGuideLink = false,
}) => {
  const { tx } = useTranslation();

  if (!items.length) return null;

  const resolvedTitle =
    title ??
    tx({
      vi: 'Tài liệu thực hành tải về (PDF Offline)',
      en: 'Downloadable Practice Handbooks (Offline PDF)',
      zh: '离线实战手册下载 (PDF)',
    });
  const resolvedSubtitle =
    subtitle ??
    tx({
      vi: 'Tải trọn bộ PDF chính thức về máy hoặc điện thoại để tra cứu ngay cả khi phòng máy mất kết nối Internet.',
      en: 'Download the official PDF bundle to your computer or phone for offline reference in lab sessions.',
      zh: '将全套官方 PDF 下载到本地电脑或手机，即使实验室断网也能随时查阅。',
    });

  return (
    <section
      id={id}
      className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-soft space-y-5 no-print"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-600" />
            <h2 className="text-base sm:text-lg font-extrabold text-ink-900">{resolvedTitle}</h2>
          </div>
          <p className="text-xs sm:text-sm text-ink-600">{resolvedSubtitle}</p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
          {tx({
            vi: `Miễn phí · ${items.length} bộ PDF`,
            en: `Free · ${items.length} PDFs`,
            zh: `免费 · ${items.length} 份 PDF`,
          })}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {items.map((item) => (
          <div
            key={item.url}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-4 hover:border-brand-300 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                  {item.format} · {item.pagesLabel}
                </span>
                <span className="font-mono text-ink-500 font-semibold">{item.sizeLabel}</span>
              </div>

              <h3 className="text-sm font-bold text-ink-900 leading-snug">{item.title}</h3>
              <p className="text-xs text-ink-600 leading-relaxed">{item.description}</p>

              {showSourceGuideLink && item.guideSlug && (
                <p className="text-[11px] text-ink-500 pt-1">
                  {tx({ vi: 'Kèm bài:', en: 'From guide:', zh: '所属指南:' })}{' '}
                  <Link
                    to={`/huong-dan/${item.guideSlug}`}
                    className="text-brand-600 hover:underline font-medium"
                  >
                    {item.guideTitle}
                  </Link>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
              <a
                href={item.url}
                download={item.fileName}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{tx({ vi: 'Tải PDF', en: 'Download PDF', zh: '下载 PDF' })}</span>
              </a>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:border-brand-500 text-ink-700 hover:text-brand-700 text-xs font-semibold transition-colors"
                title={tx({
                  vi: 'Mở xem trực tiếp trên tab mới',
                  en: 'Open directly in new tab',
                  zh: '在新标签页中预览',
                })}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{tx({ vi: 'Xem', en: 'Preview', zh: '预览' })}</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
