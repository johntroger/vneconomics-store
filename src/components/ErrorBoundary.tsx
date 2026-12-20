import React from 'react';
import { getLanguage } from '../core/i18n/i18nService';

interface ErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

const CHUNK_RELOAD_KEY = 'vne_chunk_reload_at';

function detectChunkError(error: Error): boolean {
  const msg = `${error?.name || ''} ${error?.message || ''}`;
  return /Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
    msg
  );
}

/**
 * Error boundary bảo vệ ứng dụng trước lỗi runtime hoặc lỗi tải chunk sau khi deploy bản mới.
 * Tự động tải lại trang đúng 1 lần nếu phát hiện lỗi dynamic import chunk cũ.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, isChunkError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, isChunkError: detectChunkError(error) };
  }

  componentDidCatch(error: Error) {
    console.error('Unhandled UI error:', error);
    if (detectChunkError(error) && typeof window !== 'undefined') {
      try {
        const lastReload = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0);
        if (Date.now() - lastReload > 15_000) {
          window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
          window.location.reload();
        }
      } catch {
        // Ignore sessionStorage errors (e.g. private mode restrictions)
      }
    }
  }

  handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const lang = typeof window !== 'undefined' ? getLanguage() : 'vi';
    const copy =
      lang === 'en'
        ? {
            title: this.state.isChunkError
              ? 'A new version is available'
              : 'Something went wrong',
            desc: this.state.isChunkError
              ? 'Please reload the page to load the latest updates.'
              : 'An unexpected error occurred while displaying this page. Reloading usually resolves it.',
            reload: 'Reload page',
            home: 'Back to home',
          }
        : lang === 'zh'
          ? {
              title: this.state.isChunkError ? '发现新版本' : '页面加载出错',
              desc: this.state.isChunkError
                ? '请刷新页面以加载最新内容。'
                : '显示此页面时发生意外错误，刷新页面通常可以解决。',
              reload: '刷新页面',
              home: '返回首页',
            }
          : {
              title: this.state.isChunkError
                ? 'Website vừa có bản cập nhật mới'
                : 'Không thể hiển thị trang này',
              desc: this.state.isChunkError
                ? 'Vui lòng tải lại trang để lấy phiên bản mới nhất.'
                : 'Đã xảy ra sự cố ngoài ý muốn khi tải nội dung. Tải lại trang thường sẽ khắc phục được ngay.',
              reload: 'Tải lại trang',
              home: 'Về trang chủ',
            };

    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-soft space-y-4">
          <h1 className="text-xl font-bold text-ink-900">{copy.title}</h1>
          <p className="text-sm text-ink-600 leading-relaxed">{copy.desc}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
            >
              {copy.reload}
            </button>
            <a
              href={lang === 'vi' ? '/' : `/${lang}/`}
              className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-ink-700 text-sm font-semibold transition-colors"
            >
              {copy.home}
            </a>
          </div>
        </div>
      </div>
    );
  }
}
