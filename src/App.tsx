import { useState, useEffect, Suspense, useMemo } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollManager } from './components/ScrollManager';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NotFoundPage } from './pages/NotFoundPage';
import { Search, X, Star, BookOpen, Building2 } from 'lucide-react';
import { resources } from './data/resources';
import { guides } from './data/guides';
import { searchResources } from './utils/search';
import { searchTechCompanies } from './utils/techCompanySearch';
import { lazyPage } from './utils/lazyPage';
import type { TechCompany } from './types';
import {
  LanguageProvider,
  useTranslation,
  getRouterBasename,
  stripLocalePrefix,
  getLocalizedResources,
  getLocalizedGuides,
  getCategoryLabel,
  getNeedLabel,
  formatNumberLocalized,
} from './core/i18n';

// Mỗi trang là một chunk riêng, chỉ tải khi người dùng mở trang đó (React.lazy)
const HomePage = lazyPage(() => import('./pages/HomePage'), 'HomePage');
const CatalogPage = lazyPage(() => import('./pages/CatalogPage'), 'CatalogPage');
const CategoryPage = lazyPage(() => import('./pages/CategoryPage'), 'CategoryPage');
const DomainPage = lazyPage(() => import('./pages/DomainPage'), 'DomainPage');
const ProductDetailPage = lazyPage(() => import('./pages/ProductDetailPage'), 'ProductDetailPage');
const GuidesPage = lazyPage(() => import('./pages/GuidesPage'), 'GuidesPage');
const GuideDetailPage = lazyPage(() => import('./pages/GuideDetailPage'), 'GuideDetailPage');
const CriteriaPage = lazyPage(() => import('./pages/CriteriaPage'), 'CriteriaPage');
const FounderPage = lazyPage(() => import('./pages/FounderPage'), 'FounderPage');
const TechCompanyCatalogPage = lazyPage(
  () => import('./pages/TechCompanyCatalogPage'),
  'TechCompanyCatalogPage'
);
const TechCompanyDetailPage = lazyPage(
  () => import('./pages/TechCompanyDetailPage'),
  'TechCompanyDetailPage'
);

/** Tải trước chunk của trang đang mở, gọi trong main.tsx trước lần render đầu. */
export function preloadRoute(pathname: string): Promise<unknown> {
  const p = stripLocalePrefix(pathname).replace(/\/+$/, '') || '/';
  if (p === '/tai-nguyen') return CatalogPage.preload();
  if (/^\/(san-pham|tai-nguyen)\/[^/]+$/.test(p)) return ProductDetailPage.preload();
  if (p.startsWith('/danh-muc/')) return CategoryPage.preload();
  if (p.startsWith('/linh-vuc/')) return DomainPage.preload();
  if (p === '/huong-dan') return GuidesPage.preload();
  if (p.startsWith('/huong-dan/')) return GuideDetailPage.preload();
  if (p === '/tieu-chi') return CriteriaPage.preload();
  if (p === '/founder') return FounderPage.preload();
  if (p === '/san-cong-ty') return TechCompanyCatalogPage.preload();
  if (p.startsWith('/san-cong-ty/')) return TechCompanyDetailPage.preload();
  return HomePage.preload();
}

function PageFallback() {
  return <div className="min-h-[70vh]" aria-busy="true" />;
}

// Track page view in Google Analytics
function PageViewTracker() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    // Defer GA4 page_view until after child useSEO effects update document.title
    const timer = window.setTimeout(() => {
      if (typeof (window as unknown as { gtag?: Function }).gtag === 'function') {
        (window as unknown as { gtag: Function }).gtag('event', 'page_view', {
          page_path: window.location.pathname + search,
          page_location: window.location.href,
          page_title: document.title,
        });
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname, search]);

  return null;
}

// Global Quick Search Dialog (Ctrl+K) — chỉ mount nội dung khi đang mở
function QuickSearchDialog({
  onClose,
}: {
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [loadedCompanies, setLoadedCompanies] = useState<TechCompany[]>([]);
  const navigate = useNavigate();
  const { lang, t, dataRev } = useTranslation();

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 120);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    import('./data/techCompanies')
      .then((mod) => setLoadedCompanies(mod.techCompanies))
      .catch(() => undefined);
  }, []);

  const localizedResources = useMemo(
    () => getLocalizedResources(resources, lang),
    [lang, dataRev]
  );
  const localizedGuides = useMemo(
    () => getLocalizedGuides(guides, lang),
    [lang, dataRev]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const trimmed = debouncedQuery.trim();
  const filtered = useMemo(
    () => (trimmed ? searchResources(localizedResources, trimmed, 8) : []),
    [localizedResources, trimmed]
  );
  const filteredGuides = useMemo(
    () =>
      trimmed
        ? localizedGuides
            .filter((g) =>
              `${g.title} ${g.excerpt} ${(g.tools || []).join(' ')}`
                .toLowerCase()
                .includes(trimmed.toLowerCase())
            )
            .slice(0, 3)
        : [],
    [localizedGuides, trimmed]
  );
  const filteredCompanies = useMemo(
    () =>
      trimmed && loadedCompanies.length > 0
        ? searchTechCompanies(loadedCompanies, trimmed, 4)
        : [],
    [loadedCompanies, trimmed]
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-ink-950/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 border-b border-slate-100">
          <Search className="w-5 h-5 text-ink-400 mr-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search.quickPlaceholder')}
            className="w-full py-4 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-ink-400 hover:text-ink-600 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {filtered.length > 0 || filteredGuides.length > 0 || filteredCompanies.length > 0 ? (
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {filteredCompanies.map((c) => {
              const cName =
                lang === 'zh'
                  ? c.nameZh || c.nameEn || c.name
                  : lang === 'en'
                    ? c.nameEn || c.name
                    : c.name;
              const cCat =
                lang === 'zh' ? c.categoryZh : lang === 'en' ? c.categoryEn : c.category;
              const cTagline =
                lang === 'zh' ? c.taglineZh : lang === 'en' ? c.taglineEn : c.tagline;
              return (
                <div
                  key={`qs-company-${c.slug}`}
                  onClick={() => {
                    navigate(`/san-cong-ty/${c.slug}`);
                    onClose();
                  }}
                  className="p-3.5 bg-indigo-50/30 hover:bg-indigo-50/70 cursor-pointer flex items-center justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-100 px-1.5 py-0.5 rounded">
                        <Building2 className="w-3 h-3" />
                        {t('search.companyBadge')}
                      </span>
                      <span className="text-[10px] font-medium text-ink-500">{cCat}</span>
                    </div>
                    <h4 className="text-xs font-bold text-ink-900 line-clamp-1">{cName}</h4>
                    <p className="text-[11px] text-ink-500 line-clamp-1 mt-0.5">{cTagline}</p>
                  </div>
                </div>
              );
            })}
            {filteredGuides.map((g) => (
              <div
                key={g.id}
                onClick={() => {
                  navigate(`/huong-dan/${g.slug}`);
                  onClose();
                }}
                className="p-3.5 bg-brand-50/30 hover:bg-brand-50/70 cursor-pointer flex items-center justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-700 bg-brand-100 px-1.5 py-0.5 rounded">
                      <BookOpen className="w-3 h-3" />
                      {t('search.guideBadge')}
                    </span>
                    {g.version && (
                      <span className="text-[10px] font-mono text-ink-500">{g.version}</span>
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-ink-900 line-clamp-1">{g.title}</h4>
                  <p className="text-[11px] text-ink-500 line-clamp-1 mt-0.5">{g.excerpt}</p>
                </div>
              </div>
            ))}
            {filtered.map((r) => (
              <div
                key={r.id}
                onClick={() => {
                  navigate(`/san-pham/${r.slug}`);
                  onClose();
                }}
                className="p-3.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between transition-colors"
              >
                <div>
                  <h4 className="text-xs font-bold text-ink-900 line-clamp-1">{r.title}</h4>
                  <p className="text-[11px] text-ink-500 line-clamp-1 mt-0.5">{r.excerpt}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                      {getCategoryLabel(r.category, lang)}
                    </span>
                    <span className="text-[10px] text-ink-400">• {getNeedLabel(r.need, lang)}</span>
                  </div>
                </div>
                {r.stars && (
                  <div className="flex items-center text-amber-500 text-xs font-medium shrink-0 ml-3">
                    <Star className="w-3.5 h-3.5 fill-current mr-1" />
                    <span>{formatNumberLocalized(r.stars, lang)}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : query.trim() ? (
          <div className="p-8 text-center text-xs text-ink-500">
            {t('search.emptyResults', { query })}
          </div>
        ) : (
          <div className="p-4 bg-slate-50 text-[11px] text-ink-400 flex items-center justify-between">
            <span>{t('search.hint', { count: formatNumberLocalized(resources.length, lang) })}</span>
            <span className="font-mono">{t('search.escToClose')}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function App() {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  return (
    <LanguageProvider>
      <BrowserRouter basename={getRouterBasename()}>
        <AuthProvider>
          <ScrollManager />
          <PageViewTracker />
          <div className="flex flex-col min-h-screen">
            <Navbar onOpenSearch={() => setSearchOpen(true)} />
            <main className="flex-grow">
              <ErrorBoundary>
                <Suspense fallback={<PageFallback />}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/tai-nguyen" element={<CatalogPage />} />

                    {/* Mỗi category có URL riêng */}
                    <Route path="/danh-muc/:slug" element={<CategoryPage />} />

                    {/* Mỗi lĩnh vực / ngành nghề có URL riêng chuẩn SEO */}
                    <Route path="/linh-vuc/:slug" element={<DomainPage />} />

                    {/* Mỗi sản phẩm / bài viết có URL riêng */}
                    <Route path="/san-pham/:slug" element={<ProductDetailPage />} />
                    <Route path="/tai-nguyen/:slug" element={<ProductDetailPage />} />

                    {/* Mỗi cẩm nang có URL riêng */}
                    <Route path="/huong-dan" element={<GuidesPage />} />
                    <Route path="/huong-dan/:slug" element={<GuideDetailPage />} />

                    {/* Tiêu chí tuyển chọn */}
                    <Route path="/tieu-chi" element={<CriteriaPage />} />

                    {/* Sàn Công Ty Công Nghệ Việt Nam */}
                    <Route path="/san-cong-ty" element={<TechCompanyCatalogPage />} />
                    <Route path="/san-cong-ty/:slug" element={<TechCompanyDetailPage />} />

                    {/* Admin / Founder */}
                    <Route path="/founder" element={<FounderPage />} />

                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
              </ErrorBoundary>
            </main>
            <Footer />
            {searchOpen && (
              <QuickSearchDialog onClose={() => setSearchOpen(false)} />
            )}
          </div>
        </AuthProvider>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
