import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Resource } from '../types';
import { useResourceContent } from '../hooks/useResourceContent';
import { stripLocalePrefix, useTranslation } from '../core/i18n';

interface Props {
  resource: Resource;
  className?: string;
}

/** Hiển thị bài viết của một công cụ, tải nội dung theo yêu cầu và hỗ trợ điều hướng SPA cho liên kết nội bộ. */
export const ResourceContent: React.FC<Props> = ({ resource, className }) => {
  const { html, status } = useResourceContent(resource);
  const { tx } = useTranslation();
  const navigate = useNavigate();

  const handleContentClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a');
      if (!anchor) return;
      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref.startsWith('/') || rawHref.startsWith('//')) return;
      if (anchor.getAttribute('target') === '_blank') return;

      e.preventDefault();
      // BrowserRouter đã dùng basename theo ngôn ngữ (/en, /zh), nên đường dẫn đưa vào navigate() cần bỏ prefix
      const routerPath = stripLocalePrefix(rawHref) || '/';
      navigate(routerPath);
    },
    [navigate]
  );

  if (status === 'loading') {
    return (
      <div className={className} aria-busy="true">
        <div className="space-y-2 animate-pulse">
          <div className="h-3 bg-slate-200 rounded w-11/12" />
          <div className="h-3 bg-slate-200 rounded w-10/12" />
          <div className="h-3 bg-slate-200 rounded w-9/12" />
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className={className}>
        <p className="text-ink-600">
          {tx({
            vi: 'Chưa tải được nội dung bài viết. Hãy tải lại trang hoặc xem trực tiếp tại',
            en: 'Unable to load the full brief right now. Please refresh or view directly at',
            zh: '暂无法加载工具详情，请刷新页面或直接访问',
          })}{' '}
          <a href={resource.source_url} target="_blank" rel="noopener noreferrer" className="text-brand-600 underline">
            {tx({
              vi: 'kho mã nguồn của tác giả',
              en: "the author's repository",
              zh: '原作者官方仓库',
            })}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <div
      className={className}
      onClick={handleContentClick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
