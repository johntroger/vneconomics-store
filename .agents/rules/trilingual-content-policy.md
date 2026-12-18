# Quy tắc Đa ngôn ngữ Bắt buộc — 3 Phiên bản VI / EN / ZH (Strict Trilingual Content & Routing Policy)

Áp dụng vĩnh viễn cho toàn bộ mã nguồn, giao diện, SEO/SSR/Prerender và mọi nội dung mới tạo trên dự án **VibeLab Việt / VneconomicsStore** (`store.vneconomics.com`):

## 1. Cấu trúc Đường dẫn Ba Ngôn ngữ Đồng bộ
- **Tiếng Việt (`vi` — mặc định)**: Đường dẫn gốc `https://store.vneconomics.com/<slug>` (`<html lang="vi">`).
- **Tiếng Anh (`en`)**: Nhánh riêng `https://store.vneconomics.com/en/<slug>` (`<html lang="en">`).
- **Tiếng Trung Giản thể (`zh` — Mainland China)**: Nhánh riêng `https://store.vneconomics.com/zh/<slug>` (`<html lang="zh-CN">`, không tải tài nguyên Google Fonts / GA4 bị chặn tại Đại lục).
- Mọi trang phải khai báo đủ `hreflang="vi"`, `hreflang="en"`, `hreflang="zh-Hans"` và `hreflang="x-default"` trỏ về đúng URL tương ứng.

## 2. Nguyên tắc Tinh khiết Ngôn ngữ (Language Purity Matrix)
1. **Phiên bản Tiếng Việt (`lang === 'vi'`)**:
   - **ĐƯỢC PHÉP** xuất hiện thuật ngữ chuyên ngành Tiếng Anh (*AI Agent*, *CLI*, *RAG*, *MCP*, *Docker*, *LLM*, *SEO/GEO/AEO*...).
   - **TUYỆT ĐỐI KHÔNG** xuất hiện chữ Hán / ký tự CJK (`[\u4e00-\u9fff]`).
2. **Phiên bản Tiếng Anh (`lang === 'en'`)**:
   - **CHỈ CÓ TIẾNG ANH 100%** — **TUYỆT ĐỐI KHÔNG** xuất hiện bất kỳ ký tự/dấu tiếng Việt nào (kể cả `đ/Đ`, `Việt`, `Trần Thanh Tùng`) và **TUYỆT ĐỐI KHÔNG** xuất hiện chữ Hán / ký tự CJK (`[\u4e00-\u9fff]`).
   - Thương hiệu và tên riêng trong bản tiếng Anh dùng dạng không dấu chuẩn quốc tế: `VibeLab Viet`, `Tran Thanh Tung, MBA`, `VNEconomics`, `Free` / `$0`.
3. **Phiên bản Tiếng Trung Giản thể (`lang === 'zh'`)**:
   - Sử dụng **Chữ Hán Giản thể (`简体中文`)**, **ĐƯỢC PHÉP** xuất hiện thuật ngữ chuyên ngành hoặc tên riêng Tiếng Anh (*AI*, *Docker*, *GitHub*, *MIT*, *CLI*, *RAG*, *MCP*, *VibeLab Viet*...).
   - **TUYỆT ĐỐI KHÔNG** xuất hiện bất kỳ ký tự có dấu tiếng Việt nào (kể cả `đ/Đ`).

## 3. Bắt buộc Đủ 3 Phiên bản Khi Tạo Nội dung & Tính năng Mới
- **Công cụ mới (`src/data/resources.ts`)**: Sau khi thêm công cụ mới vào `resources.ts`, bắt buộc cập nhật bản dịch cho `en` và `zh` bằng `npm run translate:trilingual` (cập nhật `src/data/resources.en.json`, `src/data/resources.zh.json`, `src/data/resources-content.en.json`, `src/data/resources-content.zh.json`). Không sửa tay thay đổi tên danh mục (`category`) hay nhu cầu (`need`) gốc trong `resources.ts` nếu chưa đồng bộ `src/core/i18n/taxonomy.ts`.
- **Hướng dẫn thực hành mới (`src/data/guides/`)**: Bắt buộc chạy `npm run translate:trilingual -- --target=guides` (hoặc bổ sung trực tiếp vào `src/data/guides.en.json` và `src/data/guides.zh.json`).
- **Giao diện UI (`src/`)**: Mọi chuỗi hiển thị mới bắt buộc dùng từ điển `src/core/i18n/locales/{vi,en,zh}.ts` hoặc `tx({ vi, en, zh })` đầy đủ 3 ngôn ngữ. Luôn chạy `npm run test:trilingual`, `npm run typecheck` và `npm run build` trước khi mở PR.
