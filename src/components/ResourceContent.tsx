import React from 'react';
import { Resource } from '../types';
import { useResourceContent } from '../hooks/useResourceContent';

interface Props {
  resource: Resource;
  className?: string;
}

/** Hiển thị bài viết của một công cụ, tải nội dung theo yêu cầu. */
export const ResourceContent: React.FC<Props> = ({ resource, className }) => {
  const { html, status } = useResourceContent(resource);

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
          Chưa tải được nội dung bài viết. Hãy tải lại trang hoặc xem trực tiếp tại{' '}
          <a href={resource.source_url} target="_blank" rel="noopener noreferrer" className="text-brand-600 underline">
            kho mã nguồn của tác giả
          </a>
          .
        </p>
      </div>
    );
  }

  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};
