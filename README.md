# Vneconomics Store

Mã nguồn website https://store.vneconomics.com/ (VibeLab Việt): thư viện công cụ số và sàn công ty công nghệ, ba ngôn ngữ VI / EN / ZH. Web là SPA React + Vite + TypeScript + Tailwind, mọi trang được dựng sẵn HTML và chạy trên Apache.

## Chạy trên máy

```bash
npm ci
npm run dev        # mở http://localhost:5173
npm run build      # dựng bản phát hành vào dist/
```

## Kiểm tra

| Lệnh | Nội dung |
|---|---|
| `npm run typecheck` | Kiểu TypeScript |
| `npm run test:trilingual` | Dữ liệu ba ngôn ngữ đầy đủ và khớp nhau |
| `npm run test:web` | Chạy `dist/` trên Apache và Chrome thật: mọi URL trong sitemap, chuyển hướng, mã 404, các thao tác chính (cần apache2) |
| `npm run test:rules` | Luật Firestore cho phần đánh giá (cần Java) |
| `npm run refresh:repos` | Lấy lại số liệu GitHub của các công cụ |

## Phát hành

Merge vào `main` là phát hành: `.github/workflows/deploy-plesk.yml` dựng web, kiểm tra, đẩy lên Plesk rồi tự kiểm web thật. `main` chỉ nhận PR có job `fast` đạt. `firestore.rules` không tự phát hành, phải dán vào Firebase Console.

## Tài liệu

- Phân công và quy trình của các agent: [PHAN-CONG.md](docs/agents/PHAN-CONG.md), nhật ký: [HANDOFF.md](docs/agents/HANDOFF.md)
- Bản WordPress trước đây: mã đã xóa ngày 23/12/2026, lấy lại từ commit `c5280dc`. Tài liệu và bằng chứng nghiệm thu vẫn ở `docs/`, `deploy/`, `artifacts/`; các lệnh và đường dẫn mã nhắc trong đó là lịch sử.
