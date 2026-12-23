# Phân công Claude Code và Antigravity (chốt 09/12/2026)

Chủ dự án Tung Tran giao **Claude Code toàn quyền phụ trách mảng Sàn Công Cụ Số `/tai-nguyen`, bao gồm SEO và sitemap của mảng này**. Antigravity phụ trách các phần còn lại.

## Bối cảnh kỹ thuật

- Website đang chạy là SPA React + Vite + TypeScript + Tailwind (`src/`). Theme/plugin WordPress và phần lớn quy trình R6/S00–S16 trong `AGENTS.md` là lịch sử.
- **Push hoặc merge vào `main` = phát hành production ngay** (`.github/workflows/deploy-plesk.yml` build rồi đẩy `dist/` sang nhánh `release-production` cho Plesk).

## Claude Code sở hữu

- Trang: `src/pages/CatalogPage.tsx`, `ProductDetailPage.tsx`, `ResourceDetailPage.tsx`, `CategoryPage.tsx`, `DomainPage.tsx` (URL `/tai-nguyen`, `/san-pham/:slug`, `/tai-nguyen/:slug`, `/danh-muc/:slug`, `/linh-vuc/:slug`).
- Thành phần: `src/components/catalog/*`, `ProductCard.tsx`, `ResourceCard.tsx`, `ResourceDetailModal.tsx`, `ReviewSection.tsx`.
- Logic: `src/hooks/useResourceCatalog.ts`, `src/hooks/useResourceContent.ts`, `src/components/ResourceContent.tsx`, `src/utils/search.ts`, `facetExtractor.ts`, `domainClassifier.ts`, `imageGenerator.ts`, `license.ts`.
- Dữ liệu: `src/data/resources.ts`, `src/data/categories.ts`, `src/data/resourceAliases.ts`.
- SEO/build của sàn: `scripts/prerender-catalog.mjs`, `scripts/lib/catalog-data.mjs`, `scripts/lib/vite-resource-split.mjs`, khối "Sàn công cụ" trong `public/.htaccess`.

## Antigravity sở hữu

- Trang: `src/pages/HomePage.tsx`, `GuidesPage.tsx`, `GuideDetailPage.tsx`, `CriteriaPage.tsx`, `FounderPage.tsx`.
- Thành phần: `src/components/Hero.tsx`, `src/components/guides/*`.
- Dữ liệu: `src/data/guides.ts`, `src/data/guides/*`, `examples/*`.
- Khác: `src/context/AuthContext.tsx`, `src/services/firebase.ts`, `.github/workflows/*`, `deploy/*`.

## Vùng dùng chung (ghi vào HANDOFF trước khi sửa)

`src/App.tsx`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/index.css`, `tailwind.config.js`, `src/types/index.ts`, `src/utils/useSEO.ts`, `src/main.tsx`, `index.html`, `vite.config.ts`, `scripts/lib/vite-page-data.mjs`, `scripts/lib/prerender-html.mjs`, `src/data/build/pageData.ts`, `scripts/generate-sitemap.mjs`, `public/*`, `package.json`, `package-lock.json`, `AGENTS.md`.

- Sửa nhỏ, commit riêng; chỉ **thêm** trường vào `src/types/index.ts`, không đổi tên/xóa trường đang dùng.
- Không format lại cả file dùng chung.

## Quy trình

1. Không push thẳng lên `main`. Nhánh: `claude/<chu-de>` cho Claude Code, `antigravity/<chu-de>` cho Antigravity.
2. Trước khi mở PR: `npm run typecheck` và `npm run build` phải đạt.
3. Mỗi lần chỉ merge một PR; bên còn lại rebase lên `main` mới trước khi làm tiếp.
4. Claude Code được chủ dự án cho toàn quyền merge PR thuộc mảng của mình sau khi build đạt; PR đụng vùng dùng chung phải có dòng HANDOFF tương ứng.
5. Thư mục local `C:\Users\trant\CodexProjects\VneconomicsStore` là chỗ làm của Antigravity. Claude Code làm trên bản clone riêng và chỉ giao tiếp qua GitHub.
6. Xung đột ở file của bên kia: giữ bản của chủ sở hữu file, ghi HANDOFF để chủ sở hữu xử lý.
7. Muốn thêm công cụ vào sàn (ví dụ để bài hướng dẫn liên kết qua `relatedResourceSlugs`): ghi yêu cầu vào HANDOFF, Claude Code thêm và báo lại slug.

## Quy ước SEO của sàn

- URL chi tiết chuẩn: `/san-pham/<slug>` (canonical, sitemap, liên kết nội bộ). `/tai-nguyen/<slug>` chuyển 301.
- Gộp công cụ trùng: thêm slug cũ vào `src/data/resourceAliases.ts` **và** khối 301 trong `public/.htaccess`.
- Không hiển thị hay khai báo schema điểm đánh giá, lượt dùng, lượt bán không có dữ liệu thật (chính sách spam của Google về đánh giá tự tạo).
- `npm run build` tự sinh sitemap (lastmod = `observed_at`) và HTML prerender `dist/_pre/` cho mọi URL của sàn.
- Dữ liệu ở trình duyệt: `resources` chỉ là chỉ mục (không có `content`). Nội dung bài tải theo yêu cầu từ `/data/content/<slug>.<hash>.json` qua `useResourceContent()` / `<ResourceContent />`. Script Node (sitemap, prerender) đọc file nguồn đầy đủ qua `scripts/lib/catalog-data.mjs`.
