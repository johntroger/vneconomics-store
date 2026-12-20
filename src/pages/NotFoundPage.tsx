import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Building2 } from 'lucide-react';
import { useSEO } from '../utils/useSEO';
import { useTranslation } from '../core/i18n';

export const NotFoundPage: React.FC = () => {
  const { tx } = useTranslation();

  useSEO({
    title: tx({
      vi: 'Không tìm thấy trang (404)',
      en: 'Page Not Found (404)',
      zh: '页面未找到 (404)',
    }),
    description: tx({
      vi: 'Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.',
      en: 'The URL you requested does not exist or has been moved.',
      zh: '您访问的地址不存在或已被移动。',
    }),
    noindex: true,
  });

  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center shadow-soft space-y-5">
        <div className="text-5xl font-black tracking-tight text-brand-600 font-mono">404</div>
        <h1 className="text-2xl font-extrabold text-ink-900">
          {tx({
            vi: 'Không tìm thấy trang',
            en: 'Page not found',
            zh: '未找到页面',
          })}
        </h1>
        <p className="text-sm text-ink-600 leading-relaxed">
          {tx({
            vi: 'Đường dẫn bạn truy cập có thể đã đổi địa chỉ hoặc không còn tồn tại. Bạn có thể quay về trang chủ hoặc khám phá sàn công cụ và sàn công ty công nghệ.',
            en: 'The page you are looking for may have moved or no longer exists. You can return home or explore our tool and tech company directories.',
            zh: '您访问的页面可能已迁移或不再存在。您可以返回首页，或浏览工具库与科技企业目录。',
          })}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tx({ vi: 'Về trang chủ', en: 'Back home', zh: '返回首页' })}</span>
          </Link>
          <Link
            to="/tai-nguyen"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-ink-800 text-sm font-semibold transition-colors"
          >
            <Compass className="w-4 h-4" />
            <span>{tx({ vi: 'Sàn công cụ', en: 'Tool directory', zh: '工具市场' })}</span>
          </Link>
          <Link
            to="/san-cong-ty"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-ink-800 text-sm font-semibold transition-colors"
          >
            <Building2 className="w-4 h-4" />
            <span>{tx({ vi: 'Sàn công ty', en: 'Tech companies', zh: '科技企业' })}</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
