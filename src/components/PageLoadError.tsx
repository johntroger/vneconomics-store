import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from '../core/i18n';

/** Hiện khi dữ liệu của trang tải lỗi (mất mạng, máy chủ bận). */
export const PageLoadError: React.FC<{ onRetry: () => void }> = ({ onRetry }) => {
  const { tx } = useTranslation();
  return (
    <div role="alert" className="min-h-[70vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm text-ink-600">
        {tx({
          vi: 'Không tải được nội dung trang. Hãy kiểm tra kết nối mạng rồi thử lại.',
          en: 'This page could not be loaded. Check your connection and try again.',
          zh: '页面内容加载失败，请检查网络连接后重试。',
        })}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
      >
        <RotateCcw className="w-4 h-4" aria-hidden="true" />
        {tx({ vi: 'Thử lại', en: 'Try again', zh: '重试' })}
      </button>
    </div>
  );
};
