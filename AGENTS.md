# Phân công agent hiện hành — 09/12/2026 (ưu tiên hơn các phần lịch sử bên dưới)

- Website đang chạy là SPA React + Vite (`src/`). Push/merge vào `main` là phát hành production qua `.github/workflows/deploy-plesk.yml`. Các mục R6/S00–S16 và WordPress bên dưới là lịch sử.
- Hai agent cùng làm: **Claude Code** phụ trách toàn bộ mảng Sàn Công Cụ Số `/tai-nguyen` (kể cả SEO, sitemap, prerender của mảng này); **Antigravity** phụ trách trang chủ, `/huong-dan`, `/tieu-chi`, `/founder` và hạ tầng phát hành.
- Ranh giới file, vùng dùng chung và quy trình: `docs/agents/PHAN-CONG.md`. Ghi việc và yêu cầu bàn giao vào `docs/agents/HANDOFF.md` trước khi sửa vùng dùng chung.
- Mã WordPress cũ (`themes/`, `plugins/`, `prototype/`, `modules/`, các script S02–S16/R2–R7, `scripts/run-clean.mjs`, quy trình GitHub cũ) đã xóa ngày 23/12/2026 theo quyết định của chủ dự án; cần xem lại thì lấy từ commit `c5280dc`. Các lệnh nhắc tới chúng ở phần lịch sử bên dưới không còn chạy được. Lệnh hiện hành: xem `README.md`.
- Không push thẳng lên `main`; làm trên nhánh riêng (`claude/*`, `antigravity/*`), `npm run typecheck` và `npm run build` đạt rồi mới mở PR.

# Quyền tự động thực hiện và phát hành — chỉ đạo ngày 01/11/2026

- Chủ dự án yêu cầu: “làm tự động luôn, sau này khỏi hỏi xin duyệt”. Đây là quyền thường xuyên cho các thay đổi website mà chủ dự án giao, thay yêu cầu dừng xin duyệt từng bước/merge/phát hành ở các phần lịch sử bên dưới.
- Trong đúng phạm vi thay đổi được giao, Codex tự sửa code, kiểm thử phù hợp, tạo PR/candidate, kiểm CI, merge, promote payload qua GitHub, để Plesk nhận/cài tự động, hậu kiểm và chốt baseline; không hỏi duyệt lại từng lượt khi các điều kiện đều đạt. Áp dụng ngay cho PR24 đổi màu nút và các cập nhật website tiếp theo.
- Chủ dự án tự kiểm tra giao diện thật để tiết kiệm token: mặc định không chạy browser review/chụp ảnh cho thay đổi giao diện nhỏ; kiểm kỹ thuật bằng module/CI/native proof và HTTP rồi gửi link. Không đăng nhập Plesk chỉ để kiểm thường kỳ; chỉ mở khi điều tra lỗi hoặc cần thông tin nội bộ không lấy được qua đường hiện có.
- Giữ nguyên các kiểm chứng kỹ thuật: source/CI/payload/manifest/baseline pin, backup theo cấp thay đổi, rollback tương thích, cleanup và receipt. CI lỗi, drift, journal chưa rõ hoặc lỗi chặn phải được xử lý/inspect trước khi tiếp tục; không bỏ guard để chạy cho xong.
- Quyền này áp dụng cho công việc website đã được giao và đường local → GitHub/CI → payload GitHub → Plesk production hiện hành; không tự mở thêm dự án hoặc phát hành nhánh không liên quan. Chỉ hỏi khi cần thông tin, đăng nhập hay hành động ngoài quyền đã cấp.

# Quy tắc dọn dữ liệu sau mỗi lần chạy

- Theo yêu cầu của chủ dự án, sau mỗi lần chạy phải tự dọn file tạm, cache của lần chạy và dữ liệu kiểm thử có thể tái tạo, kể cả khi kiểm thử thất bại. Không cần hỏi lại để dọn những dữ liệu này.
- Chạy kiểm thử qua các lệnh npm đã tích hợp `scripts/run-clean.mjs`. Khi cần chạy một script local khác, có thể dùng `node scripts/run-clean.mjs script scripts/<ten-script>.mjs`; chỉ dùng cho script đã được cho phép chạy trong phiên làm việc.
- Cơ chế dọn chỉ xóa tài nguyên tạm mới tạo trong lần chạy, trong danh sách đường dẫn được phép. Không chạy nhiều tác vụ tạo fixture cùng lúc. Không xóa toàn bộ `tmp/` hoặc dựa vào tuổi file để quyết định dữ liệu có quan trọng không.
- Giữ mã nguồn, Git, thư viện cần chạy, nội dung/ảnh/tài liệu gốc, database local đang dùng, bản sao lưu thật, gói phục hồi, cấu hình/tài khoản và bằng chứng nghiệm thu. Kết quả người dùng yêu cầu tạo ra là sản phẩm cần giữ.
- Với thao tác ngoài bộ chạy tự dọn, xác định rõ file tạm thuộc lần chạy và dọn sau khi các tiến trình/database đã đóng. Nếu chưa rõ vai trò của file, giữ lại và báo thay vì xóa.
- Không tự đăng bài, gọi dịch vụ ngoài, triển khai hoặc gửi tin nhắn chỉ để kiểm tra việc dọn file.

# Cổng kiểm thử và phê duyệt từng bước — yêu cầu chủ dự án ngày 19/10/2026

- Tuân thủ docs/implementation-plan-gated.vi.md khi triển khai website.
- Chỉ thực hiện bước cụ thể đã được chủ dự án đồng ý. Trong bước đó được tự sửa lỗi đúng phạm vi và kiểm thử lại.
- Code xong phải kiểm thử; còn lỗi chặn, kiểm thử bắt buộc chưa chạy hoặc cleanup lỗi thì chưa hoàn tất, không chuyển bước.
- Sau mỗi bước báo cáo thay đổi, kiểm thử, bằng chứng và hạn chế, rồi dừng chờ chủ dự án đồng ý rõ ràng mới code bước tiếp theo. PASS hoặc duyệt toàn bộ kế hoạch không tự cho phép thực hiện mọi bước.
- Không tự deploy staging/production, chạy API có phí, bật automation hoặc xuất bản từ sự đồng ý dành cho bước local. Các bước tương ứng cần được cho phép cụ thể; không xin lại quyền đã được cấp rõ cho chính bước đó.

## Vòng lặp phát triển nhanh — chốt ngày 27/10/2026

- `docs/implementation-plan-gated.vi.md` phần S00–S16 là lịch sử của website hiện tại. Website làm lại đi theo `docs/website-rebuild-plan-current.vi.md`; không chạy lại các bước S00–S16 hoặc bộ test lịch sử nếu thay đổi hiện tại không phụ thuộc chúng.
- Trong lúc code local, mặc định chỉ chạy test đúng module bị tác động và một smoke tối thiểu. Không chạy full regression, kiểm hàng trăm URL, tạo backup, build payload hoặc tạo bộ evidence production cho mỗi lần chỉnh CSS/nội dung.
- Phân tầng kiểm thử:
  - Tài liệu/quy tắc: `git diff --check` và kiểm liên kết/tham chiếu bị tác động; không chạy application suite.
  - CSS/template không đổi dữ liệu: test giao diện/module liên quan và smoke; full URL/data suite chỉ ở gate release.
  - Logic ứng dụng: unit/integration của module, smoke và regression trực tiếp liên quan.
  - Schema/import/quyền: test migration/import/rollback tương ứng; không suy rộng sang production.
  - Release production: mới chạy build bất biến, full gate đã chốt, backup, manifest/hash, hậu kiểm và receipt.
- Mỗi bước chỉ tạo một báo cáo nghiệm thu ngắn và liên kết tới kết quả máy cần thiết. Không sao chép lại ảnh/JSON/log cũ vào thư mục mới; dùng lại liên kết bằng chứng bất biến.
- Các script/bằng chứng S02–S16 và R1–R6 là lịch sử, không xuất hiện trong menu lệnh hiện hành nếu không còn được vận hành. Giữ file cần tái tạo bằng chứng; file không có caller/tham chiếu và đã bị thay thế có thể xóa trong bước cleanup đã duyệt.
- Không dùng thời gian local để chứng nhận lại hosting. Plesk/browser chỉ mở khi đến gate production hoặc cần điều tra sự cố cụ thể.

# Đường phát hành bắt buộc — R6 ngày 26/10/2026

- Cập nhật theo chỉ đạo trực tiếp của chủ dự án ngày 26/10/2026: từ nay bỏ bước staging, dùng local → GitHub/CI → payload GitHub → private inbox Plesk production → hậu kiểm production. Quy tắc này thay yêu cầu phải thử staging trước production trong các kế hoạch/runbook cũ. Giữ staging, backup và bằng chứng lịch sử; không tự xóa hay đổi cấu hình staging. Mỗi lượt production vẫn theo phạm vi/ref/gate đã được duyệt, kiểm local/CI, backup và rollback tương thích; việc bỏ staging không tự bật scheduler hoặc cho phép upload trực tiếp từ local.

- Tuân thủ `docs/deployment-runbook.vi.md` và `docs/release-checklist.vi.md`: local kiểm thử → source SHA trên GitHub/CI đạt → payload commit SHA trên GitHub → Plesk nhận vào inbox private → đối chiếu ref/manifest/hash/baseline → thao tác đúng phạm vi đã duyệt → hậu kiểm/cleanup/biên nhận.
- Không upload ZIP hoặc mã ứng dụng/nội dung trực tiếp từ local lên Plesk/WordPress. Trình cài native chỉ dùng ZIP đã được Plesk nhận từ payload GitHub và kiểm chứng; `payload.zip` local không phải đường triển khai.
- Nhánh payload hiện hành là `release-production`; `release-staging` chỉ giữ làm lịch sử, không phải cổng phát hành mới. Không dùng `release/*` vì xung đột nhánh `release` lịch sử. Giữ Manual và inbox ngoài document root; không tự đổi ref/đích, post-deploy action, key, quyền hoặc bật automation.
- Source hồ sơ/PR mới hơn không tự thay source đang phát hành. Luôn ghi riêng source SHA, CI run, payload SHA, manifest SHA256, đích và baseline SHA256. Push/CI/build hoặc merge không tự cho phép deploy; R6 không cấp quyền merge main.
- Chủ dự án duyệt phạm vi/gate phát hành. Agent được rà soát chất lượng nội dung theo quyền đã cấp, nhưng không coi đó là quyền mở lô, đổi ứng dụng, dùng API có phí hoặc phát hành bước chưa duyệt. Không xin lại đúng quyền đã cấp rõ cho bước đang làm.
- Nếu baseline/file/nội dung hoặc journal xung đột, dừng và giữ chỉnh sửa; không ghi đè, relabel journal cũ, phá lock hoặc restore DB production để vượt guard. Chỉ retry cùng approval sau khi đã xác định trạng thái; trạng thái không rõ phải inspect.
- Profile/tool R2–R5 chỉ hỗ trợ baseline đã pin. Lô mới, phiên bản mới hoặc migration cần bước local/profile/kiểm thử và duyệt production riêng; không dùng helper R5 như bộ phát hành tùy ý.
- Các đoạn S14–S16 về ZIP local là lịch sử, không phải runbook hiện hành. Giữ bằng chứng/backup/gói quay lui thật và lịch sử đường triển khai trung thực.
