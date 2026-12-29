/**
 * Dựng HTML các trang ít thay đổi (Hướng dẫn, Tiêu chí, Founder) từ chính component thật.
 * CHỈ chạy lúc build qua scripts/prerender-static-pages.mjs, không nằm trong gói trình duyệt.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { Route, Routes, StaticRouter } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { LanguageProvider } from '../core/i18n';
import { setLanguage, withLocalePrefix, type SupportedLanguage } from '../core/i18n/i18nService';
import { ensureGuidesLocaleLoaded } from '../core/i18n/localeDataService';
import { guides } from '../data/guides';
import { CriteriaPage } from '../pages/CriteriaPage';
import { FounderPage } from '../pages/FounderPage';
import { GuideDetailPage } from '../pages/GuideDetailPage';
import { GuidesPage } from '../pages/GuidesPage';
import { AiModelsMarketPage } from '../pages/AiModelsMarketPage';
import { AiModelsComparePage } from '../pages/AiModelsComparePage';
import { guideLinks, guideTools, hubLinks } from '../utils/lazyData';
import { ssrSeo, type SEOProps } from '../utils/useSEO';

export const routes = [
  '/huong-dan',
  ...guides.map((g) => `/huong-dan/${g.slug}`),
  '/tieu-chi',
  '/founder',
  '/thi-truong-ai',
  '/thi-truong-ai/so-sanh',
];

export async function prepare(lang: SupportedLanguage): Promise<void> {
  setLanguage(lang);
  await Promise.all([
    ensureGuidesLocaleLoaded(lang),
    guideTools.load(lang),
    guideLinks.load(lang),
    hubLinks.load(lang),
  ]);
}

/** Gọi prepare(lang) trước. */
export function renderRoute(route: string, lang: SupportedLanguage): { body: string; seo: SEOProps } {
  ssrSeo.current = null;
  const body = renderToStaticMarkup(
    <LanguageProvider>
      <StaticRouter
        basename={lang === 'vi' ? '/' : `/${lang}`}
        location={withLocalePrefix(route, lang)}
      >
        <div className="flex flex-col min-h-screen">
          <Navbar onOpenSearch={() => undefined} />
          <main className="flex-grow">
            <Routes>
              <Route path="/huong-dan" element={<GuidesPage />} />
              <Route path="/huong-dan/:slug" element={<GuideDetailPage />} />
              <Route path="/tieu-chi" element={<CriteriaPage />} />
              <Route path="/founder" element={<FounderPage />} />
              <Route path="/thi-truong-ai" element={<AiModelsMarketPage />} />
              <Route path="/thi-truong-ai/so-sanh" element={<AiModelsComparePage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </StaticRouter>
    </LanguageProvider>
  );
  if (!ssrSeo.current) throw new Error(`Trang ${route} (${lang}) không khai báo SEO`);
  return { body, seo: ssrSeo.current };
}
