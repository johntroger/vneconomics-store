import { Guide } from '../../types';

const DEFAULT_AUTHOR = {
  name: 'ThS. Trần Thanh Tùng',
  role: 'Phó Trưởng bộ môn Kinh tế số (NTTU) · Founder Vneconomics',
  profileUrl: '/founder',
};

export const batch2Guides: Guide[] = [
  {
    id: 'bien-excel-thanh-co-so-du-lieu-nhom-khong-bi-vo-voi-nocodb',
    slug: 'bien-excel-thanh-co-so-du-lieu-nhom-khong-bi-vo-voi-nocodb',
    title: 'Biến Excel thành cơ sở dữ liệu nhóm không bị vỡ công thức với NocoDB',
    excerpt:
      'Chuyển bảng Excel theo dõi công việc, khách hàng hoặc đơn hàng sang giao diện kiểu Airtable có phân quyền, chế độ Kanban, Lịch và Form nhập liệu riêng cho cả nhóm.',
    prerequisites:
      'Tài khoản NocoDB Cloud miễn phí (hoặc Docker self-host); 1 file Excel/CSV mẫu để nhập thử.',
    readTime: '7 phút đọc · 25 phút thực hành',
    track: 'automation',
    level: 'Tự động hóa quy trình',
    difficulty: 'beginner',
    durationMinutes: 25,
    runMode: 'hybrid',
    audience: ['Quản lý nhóm', 'Chủ shop', 'Nhân viên hành chính'],
    outcomeTag: 'Bảng quản lý công việc/đơn hàng nhóm kiểu Airtable có phân quyền',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['NocoDB', 'Baserow', 'Excel / CSV'],
    relatedResourceSlugs: ['nocodb', 'baserow'],
    goldenRules: [
      {
        title: 'Luôn giữ bản sao Excel gốc trước khi nhập dữ liệu',
        detail: 'Làm sạch dòng tiêu đề (1 hàng duy nhất, không gộp ô) trước khi Import CSV/XLSX vào NocoDB.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị 1 file Excel/CSV không gộp ô, không chứa dữ liệu nhạy cảm.',
      'Đăng ký tài khoản NocoDB Cloud miễn phí hoặc chạy Docker local.',
    ],
    steps: [
      {
        title: 'Bước ①: Nhập file Excel/CSV thành bảng chuẩn',
        description: 'Tải bảng Excel có sẵn lên NocoDB để tự nhận kiểu dữ liệu (Ngày, Số, Danh mục).',
      },
      {
        title: 'Bước ②: Tạo giao diện Kanban & Form nhập liệu',
        description: 'Chuyển bảng sang dạng kéo-thả trạng thái và tạo link Form cho nhân sự/khách điền.',
      },
      {
        title: 'Bước ③: Chia sẻ link & phân quyền xem/sửa',
        description: 'Gửi quyền Viewer/Editor đúng người để tránh lỡ tay xóa công thức hay dữ liệu.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Import file Excel / CSV lên NocoDB',
        phase: 'Chuyển đổi dữ liệu',
        targetInput: 'manual',
        inputSummary: 'Tạo Base mới → Add New Table → Import from Excel/CSV và chọn file mẫu.',
        agentActions: 'Tự đọc dòng tiêu đề và suy đoán kiểu cột (Single Select, Currency, Date).',
        humanActions: 'Kiểm tra lại cột Trạng thái chuyển sang Single Select và cột Ngày đúng định dạng.',
        doneSignal: 'Bảng mới hiển thị đủ dòng dữ liệu và lọc được theo từng cột.',
      },
      {
        stepNumber: '②',
        title: 'Tạo chế độ xem Kanban & Form nhập liệu',
        phase: 'Trực quan hóa quy trình',
        targetInput: 'manual',
        inputSummary: 'Bấm Add View → chọn Kanban (nhóm theo cột Trạng thái) và tạo thêm 1 Form View.',
        agentActions: 'Mọi bản ghi mới điền qua Form sẽ tự động nhảy vào bảng gốc.',
        humanActions: 'Mở thử link Form, điền 1 dòng giả lập rồi quay lại Kanban kéo thẻ sang cột Hoàn thành.',
        doneSignal: 'Dữ liệu mới từ Form xuất hiện ngay trên cả bảng Grid lẫn Kanban.',
      },
      {
        stepNumber: '③',
        title: 'Phân quyền thành viên tránh ghi đè nhầm',
        phase: 'Cộng tác an toàn',
        targetInput: 'manual',
        inputSummary: 'Dùng nút Share để mời đồng nghiệp với vai trò Viewer (chỉ xem) hoặc Commenter/Editor.',
        agentActions: 'Lưu vết chỉnh sửa theo từng người dùng.',
        humanActions: 'Khóa quyền xóa bảng đối với thành viên không phụ trách quản trị.',
        doneSignal: 'Mỗi thành viên mở được đúng góc nhìn cần thiết mà không làm hỏng dữ liệu chung.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Nâng cấp từ Excel',
        title: '3 lý do nhóm nên chuyển bảng theo dõi sang NocoDB',
        bullets: [
          { label: 'Không vỡ file', detail: 'Nhiều người cập nhật cùng lúc không sinh bản "final_v2_moi.xlsx".', tone: 'teal' },
          { label: 'Đa góc nhìn', detail: 'Một dữ liệu duy nhất xem được cả Grid, Kanban, Lịch và Form.', tone: 'navy' },
          { label: 'Phân quyền rõ', detail: 'Cấp quyền xem/sửa và kết nối tự động hóa với n8n/Activepieces.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu NocoDB chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tao-khao-sat-va-tu-dong-tong-hop-phan-hoi-voi-formbricks',
    slug: 'tao-khao-sat-va-tu-dong-tong-hop-phan-hoi-voi-formbricks',
    title: 'Tạo khảo sát & tự động tổng hợp phản hồi khách/sinh viên với Formbricks',
    excerpt:
      'Thiết kế biểu mẫu khảo sát hiện đại có phân nhánh câu hỏi bằng Formbricks, xuất CSV và dùng AI phân nhóm ý kiến khen/chê, đề xuất cải tiến trong 2 phút.',
    prerequisites:
      'Tài khoản Formbricks Cloud miễn phí (hoặc self-host); nội dung 3–5 câu hỏi khảo sát dự kiến.',
    readTime: '6 phút đọc · 20 phút thực hành',
    track: 'automation',
    level: 'Tự động hóa quy trình',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'cloud-free',
    audience: ['Marketing', 'Giảng viên', 'Nhân sự - Đào tạo'],
    outcomeTag: 'Biểu mẫu khảo sát tự gom ý kiến & AI phân nhóm khen/chê',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Formbricks', 'AI tóm tắt'],
    relatedResourceSlugs: ['formbricks'],
    goldenRules: [
      {
        title: 'Ẩn thông tin định danh khi đưa câu trả lời mở vào AI',
        detail: 'Xóa cột email/SĐT người trả lời trước khi dán phản hồi vào công cụ AI tổng hợp.',
      },
    ],
    homeChecklist: [
      'Tạo tài khoản Formbricks miễn phí.',
      'Chuẩn bị 1 câu hỏi điểm hài lòng (1–5) và 1 câu hỏi góp ý mở.',
    ],
    steps: [
      {
        title: 'Bước ①: Tạo khảo sát có rẽ nhánh thông minh',
        description: 'Nếu khách chấm ≤ 3 điểm thì hỏi lý do cần cải thiện; chấm 4–5 thì hỏi điều thích nhất.',
      },
      {
        title: 'Bước ②: Chia sẻ link & gom 5–10 phản hồi mẫu',
        description: 'Gửi link khảo sát thử cho bạn cùng nhóm hoặc tự điền giả lập.',
      },
      {
        title: 'Bước ③: Xuất CSV & nhờ AI phân nhóm chủ đề',
        description: 'Dùng prompt cấu trúc để AI tổng hợp 3 điểm mạnh, 3 điểm yếu và đề xuất ưu tiên.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Dựng biểu mẫu khảo sát trong Formbricks',
        phase: 'Thiết kế câu hỏi',
        targetInput: 'manual',
        inputSummary: 'Bấm Create Survey → chọn mẫu Customer Satisfaction hoặc Start from Scratch.',
        agentActions: 'Tự tạo giao diện đáp ứng tốt trên điện thoại.',
        humanActions: 'Thêm 1 câu Rating (1–5) và 1 câu Open Text, bật Logic rẽ nhánh nếu điểm ≤ 3.',
        doneSignal: 'Khung Preview hiển thị đúng câu hỏi rẽ nhánh theo điểm số.',
      },
      {
        stepNumber: '②',
        title: 'Xuất dữ liệu phản hồi dạng CSV sạch',
        phase: 'Thu thập dữ liệu',
        targetInput: 'manual',
        inputSummary: 'Phát hành Link Survey, điền thử 3–5 mẫu rồi mở tab Responses → Export CSV.',
        agentActions: 'Tự thống kê tỷ lệ hoàn thành và phân bố điểm.',
        humanActions: 'Kiểm tra xóa cột email/SĐT cá nhân nếu có trước khi nạp vào AI.',
        doneSignal: 'Có file CSV chứa cột điểm và cột góp ý mở.',
      },
      {
        stepNumber: '③',
        title: 'Phân nhóm ý kiến khen/chê bằng AI',
        phase: 'Tổng hợp thông minh',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt phân tích phản hồi khảo sát mở',
        formulaTags: ['Vai trò', 'Đầu ra', 'Ràng buộc'],
        promptTemplate: `Bạn là chuyên viên phân tích trải nghiệm khách hàng/người học.
Hãy đọc danh sách góp ý mở sau và tổng hợp thành 3 phần:
1. Top 3 điểm hài lòng (kèm số lượt nhắc).
2. Top 3 điểm cần cải thiện (kèm số lượt nhắc).
3. 2 đề xuất hành động cụ thể làm được ngay tuần tới.
Ràng buộc: Chỉ đếm từ dữ liệu cung cấp, không tự bịa thêm ý kiến.`,
        inputSummary: 'Dán các dòng góp ý mở (đã ẩn danh) ngay dưới prompt trên.',
        agentActions: 'Tự gom nhóm câu chữ đồng nghĩa và đếm tần suất.',
        humanActions: 'Đọc nhanh 1–2 phản hồi gốc để kiểm chứng độ sát thực của tóm tắt.',
        doneSignal: 'Báo cáo rõ ràng, có số lượt nhắc và đề xuất hành động cụ thể.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Khảo sát thông minh',
        title: 'Quy trình 3 bước biến góp ý dài thành hành động rõ ràng',
        bullets: [
          { label: 'Rẽ nhánh ngắn gọn', detail: 'Khách chỉ trả lời đúng câu liên quan nên tỷ lệ điền cao hơn.', tone: 'teal' },
          { label: 'Ẩn danh trước khi AI đọc', detail: 'Xóa email/SĐT trước khi tổng hợp bằng AI.', tone: 'coral' },
          { label: 'Đếm tần suất thật', detail: 'Nhóm ý kiến lặp lại nhiều nhất để ưu tiên cải thiện.', tone: 'navy' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Formbricks chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'gui-ban-tin-email-tu-dong-cho-danh-sach-khach-voi-listmonk',
    slug: 'gui-ban-tin-email-tu-dong-cho-danh-sach-khach-voi-listmonk',
    title: 'Gửi bản tin email định kỳ chuyên nghiệp với Listmonk',
    excerpt:
      'Quản lý danh sách người đăng ký, soạn bản tin đẹp và gửi email thông báo hàng loạt có sẵn nút Hủy đăng ký chuẩn bằng Listmonk mã nguồn mở.',
    prerequisites:
      'Máy có Docker (hoặc server nhỏ) và 1 dịch vụ gửi email SMTP hợp lệ (Brevo, Resend hoặc Gmail App Password thử nghiệm).',
    readTime: '8 phút đọc · 25 phút thực hành',
    track: 'automation',
    level: 'Tự động hóa quy trình',
    difficulty: 'beginner',
    durationMinutes: 25,
    runMode: 'hybrid',
    audience: ['Marketing', 'Chủ shop', 'Ban truyền thông'],
    outcomeTag: 'Hệ thống gửi bản tin định kỳ sạch & quản lý hủy đăng ký chuẩn',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Listmonk', 'Keila', 'SMTP'],
    relatedResourceSlugs: ['listmonk', 'keila'],
    goldenRules: [
      {
        title: 'Chỉ gửi cho người đã tự nguyện đồng ý nhận tin',
        detail: 'Luôn giữ nút Unsubscribe rõ ràng và tuân thủ quy định bảo vệ dữ liệu cá nhân, tránh spam.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị 1 danh sách CSV mẫu gồm 2–3 email của chính bạn để test.',
      'Có thông tin SMTP từ nhà cung cấp email gửi giao dịch/bản tin.',
    ],
    steps: [
      {
        title: 'Bước ①: Tạo danh sách (List) & nhập CSV thử nghiệm',
        description: 'Tạo danh sách "Thử nghiệm nội bộ" trước khi nhập danh sách thật.',
      },
      {
        title: 'Bước ②: Cấu hình SMTP & gửi email kiểm thử',
        description: 'Kiểm tra email đến đúng hộp thư chính, không rơi vào Spam.',
      },
      {
        title: 'Bước ③: Soạn chiến dịch (Campaign) & lên lịch gửi',
        description: 'Dùng trình soạn thảo mẫu sẵn, chèn tên người nhận và đặt lịch phát hành.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Tạo danh sách người nhận & import CSV',
        phase: 'Quản lý danh sách',
        targetInput: 'manual',
        inputSummary: 'Vào Lists → New List ("Ban tin thu nghiem") rồi mở Subscribers → Import để nạp 2–3 email thử.',
        agentActions: 'Tự loại bỏ email trùng lặp và kiểm tra định dạng hợp lệ.',
        humanActions: 'Đặt trạng thái danh sách là Private trong lúc thử nghiệm.',
        doneSignal: 'Danh sách hiển thị đúng số lượng email test.',
      },
      {
        stepNumber: '②',
        title: 'Cấu hình SMTP an toàn trong Settings',
        phase: 'Kết nối gửi thư',
        targetInput: 'manual',
        inputSummary: 'Mở Settings → SMTP, điền Host, Port, Username, Password của dịch vụ SMTP.',
        agentActions: 'Dùng kênh gửi mã hóa TLS/SSL.',
        humanActions: 'Bấm nút Test SMTP gửi 1 thư thử tới hộp thư cá nhân.',
        doneSignal: 'Nhận được thư test thành công trong hộp thư đến.',
      },
      {
        stepNumber: '③',
        title: 'Tạo Campaign, gửi thử & đặt lịch phát hành',
        phase: 'Vận hành bản tin',
        targetInput: 'manual',
        inputSummary: 'Mở Campaigns → New → chọn List thử nghiệm → soạn nội dung có chèn nút Hủy đăng ký.',
        agentActions: 'Tự cá nhân hóa tên người nhận và theo dõi thống kê gửi.',
        humanActions: 'Bấm Send Test trước để kiểm tra bố cục trên điện thoại rồi mới Start Campaign.',
        doneSignal: 'Thư bản tin hiển thị đẹp trên cả máy tính lẫn điện thoại kèm link Unsubscribe.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Email Marketing sạch',
        title: '3 nguyên tắc để bản tin không rơi vào hộp thư Spam',
        bullets: [
          { label: 'Danh sách đồng ý thật', detail: 'Không mua danh sách email lạ; luôn có nút Hủy đăng ký.', tone: 'coral' },
          { label: 'Luôn gửi thử trước', detail: 'Kiểm tra hiển thị trên điện thoại và link hoạt động.', tone: 'teal' },
          { label: 'SMTP uy tín', detail: 'Dùng dịch vụ SMTP có xác thực tên miền SPF/DKIM.', tone: 'navy' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Listmonk chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tu-dong-chuyen-doi-van-ban-word-markdown-pdf-voi-pandoc',
    slug: 'tu-dong-chuyen-doi-van-ban-word-markdown-pdf-voi-pandoc',
    title: 'Tự động chuyển đổi Word ↔ Markdown ↔ PDF hàng loạt với Pandoc',
    excerpt:
      'Chuyển nhanh tài liệu Word (.docx), HTML, Markdown và PDF giữ nguyên đề mục, danh sách, bảng biểu và mục lục tự động bằng một dòng lệnh Pandoc offline.',
    prerequisites:
      'Máy Windows/macOS (có winget hoặc trình cài Pandoc); 1–2 file Markdown hoặc Word mẫu.',
    readTime: '6 phút đọc · 15 phút thực hành',
    track: 'office-research',
    level: 'Văn phòng & Nghiên cứu',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'offline',
    audience: ['Nhân viên văn phòng', 'Sinh viên', 'Giảng viên & Nhà nghiên cứu'],
    outcomeTag: 'Chuyển đổi Word ↔ Markdown ↔ PDF hàng loạt giữ chuẩn mục lục',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Pandoc', 'PowerShell'],
    relatedResourceSlugs: ['pandoc'],
    goldenRules: [
      {
        title: 'Dùng file Word mẫu (--reference-doc) để giữ nhận diện',
        detail: 'Thay vì chỉnh font/lề lại từ đầu sau mỗi lần xuất Word, hãy lưu sẵn 1 file template.docx chuẩn của công ty/trường.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị 1 file bao-cao.md hoặc bao-cao.docx mẫu không dấu.',
      'Mở PowerShell tại thư mục chứa file mẫu.',
    ],
    steps: [
      {
        title: 'Bước ①: Cài Pandoc bằng winget',
        description: 'Cài đặt bản chính thức gọn nhẹ trên Windows.',
      },
      {
        title: 'Bước ②: Chuyển Markdown sang Word có mục lục',
        description: 'Dùng cờ `--toc` để tự động tạo mục lục từ các thẻ tiêu đề.',
      },
      {
        title: 'Bước ③: Chuyển đổi ngược Word sang Markdown',
        description: 'Giữ sạch cấu trúc văn bản để tiếp tục biên tập hoặc nạp AI.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Cài đặt Pandoc và kiểm tra phiên bản',
        phase: 'Cài công cụ',
        targetInput: 'powershell',
        promptTitle: 'Cài Pandoc qua winget',
        promptTemplate: `winget install JohnMacFarlane.Pandoc
pandoc --version`,
        inputSummary: 'Nếu vừa cài xong mà chưa nhận lệnh, hãy tắt và mở lại cửa sổ PowerShell mới.',
        agentActions: 'Cài bộ chuyển đổi đa định dạng chạy hoàn toàn offline.',
        humanActions: 'Xác nhận lệnh pandoc --version in ra số phiên bản.',
        doneSignal: 'Pandoc sẵn sàng hoạt động ngay trong PowerShell.',
      },
      {
        stepNumber: '②',
        title: 'Chuyển bao-cao.md sang file Word (.docx) chuẩn đẹp',
        phase: 'Xuất báo cáo Word',
        targetInput: 'powershell',
        promptTitle: 'Lệnh xuất Word kèm mục lục tự động',
        promptTemplate: `pandoc bao-cao.md -o bao-cao.docx --toc`,
        inputSummary: 'Tất cả tiêu đề #, ##, ### trong Markdown sẽ tự thành Heading 1, 2, 3 trong Word.',
        agentActions: 'Tự sinh bảng mục lục, danh sách và bảng biểu chuẩn.',
        humanActions: 'Mở bao-cao.docx bằng Word để kiểm tra định dạng tiếng Việt.',
        doneSignal: 'File bao-cao.docx mở đẹp với Heading chuẩn và mục lục đầy đủ.',
      },
      {
        stepNumber: '③',
        title: 'Chuyển ngược Word (.docx) sang Markdown sạch',
        phase: 'Tái sử dụng nội dung',
        targetInput: 'powershell',
        promptTitle: 'Chuyển file Word sang Markdown',
        promptTemplate: `pandoc tai-lieu.docx -t gfm -o tai-lieu.md`,
        inputSummary: 'Định dạng gfm (GitHub Flavored Markdown) giữ bảng biểu rõ ràng và tương thích mọi công cụ AI.',
        agentActions: 'Tách sạch chữ và bảng ra khỏi định dạng phức tạp của Word.',
        humanActions: 'Mở tai-lieu.md kiểm tra bảng và dấu tiếng Việt.',
        doneSignal: 'File tai-lieu.md sạch, gọn nhẹ sẵn sàng nạp AI hoặc đưa lên web.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Đa định dạng văn phòng',
        title: '2 lệnh Pandoc dùng cả năm',
        bullets: [
          { label: 'MD → Word', detail: 'pandoc file.md -o file.docx --toc (xuất báo cáo có mục lục).', tone: 'teal' },
          { label: 'Word → MD', detail: 'pandoc file.docx -t gfm -o file.md (chuẩn hóa cho AI & Git).', tone: 'navy' },
          { label: 'Template riêng', detail: 'Thêm --reference-doc=mau.docx để giữ sẵn font & màu thương hiệu.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Pandoc chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tao-kho-tai-lieu-huong-dan-noi-bo-cho-nhom-voi-outline',
    slug: 'tao-kho-tai-lieu-huong-dan-noi-bo-cho-nhom-voi-outline',
    title: 'Xây kho Wiki quy trình làm việc (SOP) nội bộ dễ tìm với Outline',
    excerpt:
      'Thay thế việc gửi file Word hướng dẫn rải rác trên Zalo/Email bằng kho tri thức chung kiểu Notion: có cây thư mục rõ ràng, tìm kiếm tức thì và lịch sử chỉnh sửa.',
    prerequisites:
      'Tài khoản Outline (hoặc BookStack self-host); 2–3 tài liệu quy trình làm việc mẫu của nhóm.',
    readTime: '6 phút đọc · 20 phút thực hành',
    track: 'office-research',
    level: 'Văn phòng & Nghiên cứu',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'cloud-free',
    audience: ['Quản lý nhóm', 'Nhân sự - Đào tạo', 'Câu lạc bộ sinh viên'],
    outcomeTag: 'Wiki quy trình làm việc (SOP) nội bộ dễ tìm kiếm',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Outline', 'BookStack'],
    relatedResourceSlugs: ['outline', 'bookstack'],
    goldenRules: [
      {
        title: 'Mỗi quy trình chỉ nên có 1 trang duy nhất (Single Source of Truth)',
        detail: 'Cập nhật trực tiếp trên trang Wiki thay vì gửi thêm bản "Quy_trinh_moi_nhat_v3.docx" qua chat.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị sẵn cấu trúc 3 nhóm tài liệu: Bắt đầu (Onboarding), Quy trình (SOP), Biểu mẫu.',
    ],
    steps: [
      {
        title: 'Bước ①: Tạo cây thư mục Collections rõ ràng',
        description: 'Phân loại theo phòng ban hoặc dự án để thành viên mới tự tìm được ngay.',
      },
      {
        title: 'Bước ②: Dùng AI chuẩn hóa SOP & dán vào Outline',
        description: 'Chuyển hướng dẫn rời rạc thành bài viết có Mục đích, Các bước, Lưu ý và Người phụ trách.',
      },
      {
        title: 'Bước ③: Chia sẻ link & kiểm tra tìm kiếm Ctrl+K',
        description: 'Đảm bảo gõ 1 từ khóa là ra đúng trang quy trình trong 1 giây.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Khởi tạo 3 Collections cơ bản',
        phase: 'Kiến trúc kho tri thức',
        targetInput: 'manual',
        inputSummary: 'Tạo 3 Collections trên thanh trái: "01. Hội nhập người mới", "02. Quy trình chuẩn", "03. Biểu mẫu & FAQ".',
        agentActions: 'Tự sắp xếp mục lục lồng nhau gọn gàng.',
        humanActions: 'Đặt quyền truy cập phù hợp cho từng Collection.',
        doneSignal: 'Thanh bên trái hiển thị rõ 3 nhóm tài liệu sạch đẹp.',
      },
      {
        stepNumber: '②',
        title: 'Viết lại quy trình chuẩn SOP với AI',
        phase: 'Chuẩn hóa nội dung',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt chuẩn hóa tin nhắn/ghi chú rời rạc thành SOP',
        formulaTags: ['Vai trò', 'Cấu trúc', 'Ràng buộc'],
        promptTemplate: `Hãy chuyển ghi chú rời rạc sau thành 1 tài liệu quy trình nội bộ (SOP) định dạng Markdown gồm:
1. Mục đích & Khi nào áp dụng
2. Người phụ trách & Công cụ cần dùng
3. Các bước thực hiện (đánh số rõ ràng)
4. Lưu ý tránh lỗi thường gặp
Ràng buộc: Viết ngắn gọn, câu chủ động, dễ làm theo cho người mới vào ngày đầu.`,
        inputSummary: 'Dán kết quả Markdown vào trang mới trong Outline (tự định dạng tiêu đề và danh sách).',
        agentActions: 'Chuyển hóa ghi chú dài thành bài SOP súc tích.',
        humanActions: 'Bổ sung tên người phụ trách thật và lưu trang.',
        doneSignal: 'Trang SOP có cấu trúc đồng bộ, dễ đọc trên cả điện thoại.',
      },
      {
        stepNumber: '③',
        title: 'Kiểm thử tìm kiếm & phân quyền',
        phase: 'Đưa vào sử dụng',
        targetInput: 'manual',
        inputSummary: 'Nhấn Ctrl+K trong Outline và gõ thử một từ khóa quy trình.',
        agentActions: 'Hiển thị tức thì bài viết và đoạn văn chứa từ khóa.',
        humanActions: 'Gửi link trang Wiki thay vì đính kèm file rời rạc khi trả lời đồng nghiệp.',
        doneSignal: 'Tìm thấy đúng SOP chỉ sau 1 giây gõ từ khóa.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Quản trị tri thức nhóm',
        title: 'Chấm dứt tình trạng "cho em xin lại file quy trình"',
        bullets: [
          { label: '1 nguồn sự thật', detail: 'Luôn cập nhật trực tiếp tại 1 link duy nhất.', tone: 'teal' },
          { label: 'Tìm trong 1 giây', detail: 'Nhấn Ctrl+K tìm xuyên suốt toàn bộ kho SOP.', tone: 'navy' },
          { label: 'Lưu lịch sử sửa', detail: 'Biết rõ ai sửa gì và lúc nào để dễ hoàn tác.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Outline chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tu-dong-tao-the-ghi-nho-on-thi-tu-giao-trinh-voi-anki-va-ai',
    slug: 'tu-dong-tao-the-ghi-nho-on-thi-tu-giao-trinh-voi-anki-va-ai',
    title: 'Tự động tạo thẻ Flashcard ôn thi từ giáo trình với Anki + AI',
    excerpt:
      'Đưa đoạn tóm tắt bài học hoặc slide cho AI sinh sẵn bộ câu hỏi – đáp án dạng CSV, sau đó nạp 1 chạm vào Anki để ôn tập ngắt quãng nhớ lâu hơn gấp nhiều lần.',
    prerequisites:
      'Máy tính cài Anki miễn phí (từ apps.ankiweb.net); 1 đoạn ghi chú/chương sách mẫu cần ôn thi.',
    readTime: '6 phút đọc · 15 phút thực hành',
    track: 'office-research',
    level: 'Học tập & Sinh viên',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'offline',
    audience: ['Sinh viên', 'Học sinh', 'Người học ngoại ngữ'],
    outcomeTag: 'Bộ thẻ flashcard ôn thi tự động sinh từ giáo trình nạp vào Anki',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Anki', 'AI tạo thẻ', 'CSV'],
    relatedResourceSlugs: ['anki'],
    goldenRules: [
      {
        title: 'Mỗi thẻ chỉ hỏi 1 ý ngắn gọn',
        detail: 'Thẻ flashcard càng ngắn, não càng dễ truy xuất khi ôn tập hằng ngày; tránh nhồi cả đoạn văn dài vào mặt sau.',
      },
    ],
    homeChecklist: [
      'Cài đặt ứng dụng Anki trên máy tính.',
      'Chuẩn bị 1 trang tóm tắt bài học hoặc danh sách thuật ngữ cần nhớ.',
    ],
    steps: [
      {
        title: 'Bước ①: Dùng Prompt yêu cầu AI sinh CSV chuẩn Anki',
        description: 'Xuất đúng 2 cột phân cách bằng dấu chấm phẩy `;` (Mặt trước; Mặt sau).',
      },
      {
        title: 'Bước ②: Lưu file UTF-8 & Import 1 chạm vào Anki',
        description: 'Chọn đúng dấu phân cách Semicolon và kiểm tra xem trước thẻ.',
      },
      {
        title: 'Bước ③: Ôn tập 10 phút mỗi ngày theo lịch lặp ngắt quãng',
        description: 'Đồng bộ AnkiWeb miễn phí để ôn thêm trên điện thoại lúc rảnh.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Sinh bộ câu hỏi Flashcard dạng CSV từ bài học',
        phase: 'Tạo dữ liệu thẻ',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt tạo thẻ Anki ngắn gọn, chuẩn định dạng import',
        formulaTags: ['Vai trò', 'Định dạng CSV', 'Ràng buộc'],
        promptTemplate: `Bạn là gia sư giỏi phương pháp học lặp lại ngắt quãng (Spaced Repetition).
Từ nội dung bài học dưới đây, hãy tạo đúng 15 thẻ flashcard theo định dạng văn bản phân cách bằng dấu chấm phẩy (;):
Mặt trước (Câu hỏi ngắn hoặc thuật ngữ); Mặt sau (Đáp án súc tích tối đa 25 từ)
Ràng buộc:
- Không thêm dòng tiêu đề, không đánh số thứ tự.
- Không dùng dấu chấm phẩy bên trong nội dung câu.
- Chỉ dựa vào kiến thức có trong tài liệu.`,
        inputSummary: 'Dán 1–2 trang nội dung môn học ngay bên dưới prompt trên.',
        agentActions: 'Tự lọc khái niệm cốt lõi và sinh đúng 15 dòng Câu hỏi; Đáp án.',
        humanActions: 'Đọc lướt kiểm tra lại đáp án, lưu kết quả thành file the-on-thi.csv (mã hóa UTF-8).',
        doneSignal: 'File the-on-thi.csv có 15 dòng gọn gàng, đúng 1 dấu `;` mỗi dòng.',
      },
      {
        stepNumber: '②',
        title: 'Nhập file the-on-thi.csv vào Anki',
        phase: 'Nạp thẻ tự động',
        targetInput: 'manual',
        inputSummary: 'Mở Anki → File → Import → chọn the-on-thi.csv.',
        agentActions: 'Tự tách cột 1 thành Front và cột 2 thành Back.',
        humanActions: 'Chọn Field separator là Semicolon (`;`), chọn bộ thẻ (Deck) đích rồi bấm Import.',
        doneSignal: 'Anki báo "15 notes added" và hiển thị đúng bộ thẻ mới.',
      },
      {
        stepNumber: '③',
        title: 'Học thử & đồng bộ sang điện thoại',
        phase: 'Ôn tập hằng ngày',
        targetInput: 'manual',
        inputSummary: 'Bấm vào Deck vừa tạo → Study Now để lật thử thẻ đầu tiên.',
        agentActions: 'Tự tính ngày nhắc ôn lại dựa trên mức độ bạn bấm (Again / Hard / Good / Easy).',
        humanActions: 'Tạo tài khoản AnkiWeb miễn phí để đồng bộ học mọi lúc mọi nơi.',
        doneSignal: 'Thẻ hiển thị rõ tiếng Việt và tự lên lịch ôn cho ngày hôm sau.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Học nhớ lâu',
        title: 'Kết hợp AI + Anki tiết kiệm 80% thời gian làm thẻ',
        bullets: [
          { label: 'AI sinh nội dung', detail: 'Tạo 15–30 câu hỏi cốt lõi từ giáo trình trong 30 giây.', tone: 'teal' },
          { label: 'Import 1 chạm', detail: 'Dùng dấu phân cách `;` nạp thẳng vào Anki không gõ tay.', tone: 'navy' },
          { label: 'Nhớ lâu gấp bội', detail: 'Thuật toán ngắt quãng chỉ nhắc đúng thẻ bạn sắp quên.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Anki chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'xay-dung-so-tay-hoc-tap-second-brain-voi-logseq',
    slug: 'xay-dung-so-tay-hoc-tap-second-brain-voi-logseq',
    title: 'Xây sổ tay học tập & liên kết kiến thức (Second Brain) với Logseq',
    excerpt:
      'Ghi chép bài giảng dạng gạch đầu dòng, tự động nối các khái niệm môn học bằng [[liên kết hai chiều]] và lưu 100% file Markdown riêng tư trên máy tính.',
    prerequisites:
      'Cài đặt Logseq miễn phí trên máy tính; 1 thư mục trống dành riêng cho sổ tay học tập.',
    readTime: '7 phút đọc · 20 phút thực hành',
    track: 'office-research',
    level: 'Học tập & Sinh viên',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'offline',
    audience: ['Sinh viên', 'Người tự học', 'Nhà nghiên cứu'],
    outcomeTag: 'Sổ tay học tập liên kết kiến thức tự động lưu cục bộ',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Logseq', 'Joplin', 'Markdown'],
    relatedResourceSlugs: ['logseq', 'joplin'],
    goldenRules: [
      {
        title: 'Dữ liệu thuộc về bạn — luôn là file .md thuần',
        detail: 'Thư mục Logseq chỉ chứa file Markdown thông thường nên rất dễ sao lưu hoặc mở bằng bất kỳ trình soạn thảo/AI nào.',
      },
    ],
    homeChecklist: [
      'Tải và cài đặt Logseq từ kho chính thức.',
      'Tạo 1 thư mục trống đặt tên so-tay-hoc-tap trên máy.',
    ],
    steps: [
      {
        title: 'Bước ①: Tạo Graph & ghi chép trên trang Nhật ký (Journals)',
        description: 'Mỗi ngày mở lên ghi ngay theo gạch đầu dòng mà không cần băn khoăn cất vào thư mục nào.',
      },
      {
        title: 'Bước ②: Gắn [[khái niệm]] & #môn-học để tự liên kết',
        description: 'Logseq tự động gom mọi ghi chú nhắc đến cùng 1 chủ đề về đúng 1 trang.',
      },
      {
        title: 'Bước ③: Dùng AI tóm tắt ôn thi từ ghi chú đã liên kết',
        description: 'Mở Graph View xem bản đồ kiến thức và xuất ghi chú ôn tập cuối kỳ.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Khởi tạo sổ tay mới (Graph) trên máy cá nhân',
        phase: 'Bắt đầu nhanh',
        targetInput: 'manual',
        inputSummary: 'Mở Logseq → Add a graph → chọn thư mục so-tay-hoc-tap vừa tạo.',
        agentActions: 'Tự tạo cấu trúc pages/ và journals/ dạng Markdown thuần.',
        humanActions: 'Ghi thử 3 ý chính bài học hôm nay trực tiếp trên trang Journals của ngày hiện tại.',
        doneSignal: 'Thấy file .md ngày hôm nay được lưu tự động trong thư mục journals/.',
      },
      {
        stepNumber: '②',
        title: 'Liên kết khái niệm hai chiều bằng [[...]]',
        phase: 'Kết nối tri thức',
        targetInput: 'manual',
        inputSummary: 'Bọc tên môn học hoặc khái niệm quan trọng trong ngoặc vuông kép, vd: [[Kinh tế số]], [[Cung cầu]].',
        agentActions: 'Tự tạo trang riêng cho khái niệm đó và gom mọi dòng nhắc tới nó (Linked References).',
        humanActions: 'Bấm vào [[Kinh tế số]] để kiểm tra toàn bộ ghi chú liên quan tự động hiển thị.',
        doneSignal: 'Trang khái niệm tự tổng hợp đủ các dòng ghi chú bạn đã viết ở nhiều ngày khác nhau.',
      },
      {
        stepNumber: '③',
        title: 'Dùng Graph View & ôn tập cuối kỳ',
        phase: 'Hệ thống hóa',
        targetInput: 'manual',
        inputSummary: 'Mở mục Graph view bên thanh trái để xem sơ đồ liên kết toàn bộ môn học.',
        agentActions: 'Hiển thị trực quan các cụm kiến thức quan trọng nhất.',
        humanActions: 'Trước kỳ thi, mở trang từng môn để đọc lại phần Linked References hoặc copy vào Anki tạo thẻ ôn.',
        doneSignal: 'Nắm trọn mạng lưới kiến thức chỉ từ 1 trang tổng quan môn học.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Ghi chép thông minh',
        title: 'Tại sao ghi theo [[liên kết]] dễ ôn thi hơn thư mục lồng nhau?',
        bullets: [
          { label: 'Ghi ngay không ngắt mạch', detail: 'Mở Journal là gõ được ngay, khỏi nghĩ đặt vào folder nào.', tone: 'teal' },
          { label: 'Tự gom chủ đề', detail: '1 khái niệm xuất hiện ở 5 buổi học tự quy về 1 trang duy nhất.', tone: 'navy' },
          { label: 'Sở hữu trọn đời', detail: 'Toàn bộ là file Markdown thuần trên máy tính của bạn.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Logseq chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tao-so-tay-hoi-dap-tai-lieu-mon-hoc-voi-open-notebook',
    slug: 'tao-so-tay-hoi-dap-tai-lieu-mon-hoc-voi-open-notebook',
    title: 'Tạo sổ tay AI hỏi đáp giáo trình kiểu NotebookLM với Open Notebook',
    excerpt:
      'Tự dựng phiên bản mã nguồn mở tương tự Google NotebookLM: gom PDF bài giảng, bài báo và link web vào một sổ tay để hỏi đáp bám sát nguồn và ghi chú nghiên cứu.',
    prerequisites:
      'Máy có Docker hoặc bản cài Open Notebook; API key AI (hoặc Ollama chạy local) và 1–2 file PDF bài giảng mẫu.',
    readTime: '8 phút đọc · 25 phút thực hành',
    track: 'automation',
    level: 'Tự động hóa quy trình',
    difficulty: 'beginner',
    durationMinutes: 25,
    runMode: 'hybrid',
    audience: ['Sinh viên', 'Giảng viên', 'Nhà nghiên cứu'],
    outcomeTag: 'Sổ tay AI hỏi đáp giáo trình môn học kiểu NotebookLM mã nguồn mở',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Open Notebook', 'Ollama / AI API', 'PDF'],
    relatedResourceSlugs: ['open-notebook'],
    goldenRules: [
      {
        title: 'Ưu tiên kết nối Ollama nếu tài liệu môn học chưa công bố',
        detail: 'Với đề thi, giáo trình nội bộ hoặc bản thảo nghiên cứu chưa xuất bản, hãy chọn model chạy cục bộ để giữ bảo mật.',
      },
    ],
    homeChecklist: [
      'Cài đặt hoặc khởi chạy Open Notebook.',
      'Chuẩn bị 1 file PDF chương sách/bài báo và chọn sẵn nguồn AI (API hoặc Ollama).',
    ],
    steps: [
      {
        title: 'Bước ①: Tạo sổ tay riêng cho từng môn học',
        description: 'Gom đúng tài liệu của 1 học phần để AI không trộn lẫn kiến thức môn khác.',
      },
      {
        title: 'Bước ②: Nạp nguồn PDF / Link web & kiểm tra trích xuất',
        description: 'Thêm đề cương, slide và bài báo tham khảo vào cùng 1 notebook.',
      },
      {
        title: 'Bước ③: Hỏi đáp tổng hợp & lưu câu trả lời thành Note',
        description: 'Tạo ghi chú ôn tập ngay trong sổ tay để xem lại bất cứ lúc nào.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Khởi tạo Notebook theo tên học phần',
        phase: 'Phân vùng tri thức',
        targetInput: 'manual',
        inputSummary: 'Tạo Notebook mới (vd: "Quan tri Marketing - HK1") và chọn model AI sử dụng.',
        agentActions: 'Tách biệt ngữ cảnh giữa các môn học.',
        humanActions: 'Đặt tên ngắn gọn, rõ học kỳ để dễ quản lý nhiều môn.',
        doneSignal: 'Notebook mới mở ra sẵn sàng tiếp nhận nguồn tài liệu.',
      },
      {
        stepNumber: '②',
        title: 'Thêm file PDF, ghi chú hoặc đường link web',
        phase: 'Nạp tài liệu nguồn',
        targetInput: 'manual',
        inputSummary: 'Dùng nút Add Source để tải PDF bài giảng hoặc dán URL bài đọc tham khảo.',
        agentActions: 'Tự đọc văn bản và lập chỉ mục phục vụ hỏi đáp chính xác.',
        humanActions: 'Kiểm tra nội dung trích xuất không bị trống (nếu là PDF scan thì OCR trước).',
        doneSignal: 'Nguồn tài liệu hiển thị trạng thái sẵn sàng trong Notebook.',
      },
      {
        stepNumber: '③',
        title: 'Hỏi đáp bám sát giáo trình & lưu ghi chú ôn tập',
        phase: 'Học sâu',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt ôn tập hiệu quả trong Open Notebook',
        formulaTags: ['Nhiệm vụ', 'Nguồn', 'Đầu ra'],
        promptTemplate: `Dựa hoàn toàn vào các tài liệu trong sổ tay này, hãy lập dàn ý ôn tập gồm:
- 5 khái niệm quan trọng nhất (giải thích ngắn 1–2 câu mỗi khái niệm).
- 3 câu hỏi tự luận kèm ý chính cần nêu.
Chỉ ra tên tài liệu nguồn tương ứng sau mỗi ý.`,
        inputSummary: 'Gửi prompt trên vào khung Chat của sổ tay.',
        agentActions: 'Tổng hợp trực tiếp từ các nguồn bạn đã nạp.',
        humanActions: 'Bấm lưu kết quả hữu ích sang mục Notes để ôn tập trước kỳ thi.',
        doneSignal: 'Có bản dàn ý ôn tập có dẫn nguồn nằm gọn trong tab Notes.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Sổ tay AI mở',
        title: 'Chủ động dữ liệu & model AI với Open Notebook',
        bullets: [
          { label: 'Đa nguồn', detail: 'Gom chung PDF, Markdown và bài web trong 1 sổ tay môn học.', tone: 'teal' },
          { label: 'Tùy chọn AI', detail: 'Dùng API cloud mạnh hoặc Ollama offline bảo mật tùy nhu cầu.', tone: 'navy' },
          { label: 'Lưu Note lâu dài', detail: 'Không trôi mất câu trả lời hay như khung chat thông thường.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Open Notebook chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tu-dong-tai-phu-de-va-tom-tat-video-bai-giang-voi-yt-dlp',
    slug: 'tu-dong-tai-phu-de-va-tom-tat-video-bai-giang-voi-yt-dlp',
    title: 'Tự động tải phụ đề & tóm tắt video bài giảng dài với yt-dlp',
    excerpt:
      'Chỉ trong 10 giây, lấy trọn bộ phụ đề (.srt/.vtt) từ video bài giảng hoặc hội thảo công khai bằng yt-dlp mà không cần tải cả file video nặng hàng GB, rồi nhờ AI tóm tắt dàn ý.',
    prerequisites:
      'Máy Windows/macOS (có winget hoặc Python); đường link 1 video bài giảng công khai có phụ đề.',
    readTime: '5 phút đọc · 15 phút thực hành',
    track: 'office-research',
    level: 'Học tập & Sinh viên',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'offline',
    audience: ['Sinh viên', 'Người tự học', 'Giảng viên'],
    outcomeTag: 'Tải phụ đề bài giảng dài & nhờ AI tóm tắt theo mốc thời gian',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['yt-dlp', 'Subtitle Edit', 'AI tóm tắt'],
    relatedResourceSlugs: ['yt-dlp', 'subtitle-edit'],
    goldenRules: [
      {
        title: 'Chỉ sử dụng cho nội dung học tập hợp pháp & có bản quyền cho phép',
        detail: 'Tải phụ đề cá nhân để tóm tắt và ghi chú học tập; không tái phân phối nội dung của tác giả khi chưa được phép.',
      },
    ],
    homeChecklist: [
      'Cài đặt yt-dlp qua winget (hoặc tải file thực thi chính thức).',
      'Chọn 1 link video bài giảng/talkshow công khai có bật phụ đề.',
    ],
    steps: [
      {
        title: 'Bước ①: Cài yt-dlp nhanh bằng winget',
        description: 'Cài đặt 1 lần để dùng lâu dài cho mọi video học tập có phụ đề.',
      },
      {
        title: 'Bước ②: Tải riêng file phụ đề (không tải video)',
        description: 'Dùng cờ `--skip-download --write-auto-subs` chỉ tốn vài chục KB thay vì vài GB.',
      },
      {
        title: 'Bước ③: Đưa phụ đề vào AI tóm tắt theo mốc thời gian',
        description: 'Nhận dàn ý 5 phút đọc hiểu và biết chính xác phút nào cần tua tới xem kỹ.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Cài đặt yt-dlp và kiểm tra',
        phase: 'Cài công cụ',
        targetInput: 'powershell',
        promptTitle: 'Cài yt-dlp qua winget',
        promptTemplate: `winget install yt-dlp.yt-dlp
yt-dlp --version`,
        inputSummary: 'Nếu lệnh chưa được nhận, đóng và mở lại cửa sổ PowerShell mới.',
        agentActions: 'Cài đặt tiện ích dòng lệnh chính thức từ kho tác giả.',
        humanActions: 'Xác nhận phiên bản hiện ra bình thường.',
        doneSignal: 'Lệnh yt-dlp --version in ra ngày phiên bản mới.',
      },
      {
        stepNumber: '②',
        title: 'Chỉ tải file phụ đề (.srt) từ video công khai',
        phase: 'Lấy văn bản bài giảng',
        targetInput: 'powershell',
        promptTitle: 'Tải phụ đề Việt/Anh và bỏ qua file video nặng',
        promptTemplate: `yt-dlp --skip-download --write-subs --write-auto-subs --sub-langs "vi,en" --convert-subs srt "LINK_VIDEO_HOC_TAP"`,
        inputSummary: 'Thay LINK_VIDEO_HOC_TAP bằng đường dẫn bài giảng công khai. Cờ --skip-download giúp hoàn tất trong vài giây.',
        agentActions: 'Tự tải phụ đề gốc hoặc phụ đề tự động và chuyển thành định dạng .srt sạch.',
        humanActions: 'Mở thư mục hiện tại xác nhận có file phụ đề đuôi .srt.',
        doneSignal: 'Có file .srt nhẹ vài chục KB chứa đủ lời thoại kèm mốc thời gian.',
        troubleshooting: [
          {
            symptom: 'Video không có sẵn phụ đề',
            cause: 'Tác giả tắt phụ đề hoặc video mới đăng chưa tự sinh phụ đề.',
            fix: 'Có thể dùng Subtitle Edit hoặc Faster-Whisper để tự tạo phụ đề offline từ audio.',
          },
        ],
      },
      {
        stepNumber: '③',
        title: 'Dùng AI tóm tắt dàn ý & mốc thời gian đáng xem',
        phase: 'Học nhanh hiểu sâu',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt tóm tắt bài giảng dài từ file .srt',
        formulaTags: ['Vai trò', 'Đầu ra', 'Mốc thời gian'],
        promptTemplate: `Dưới đây là phụ đề (.srt) của một bài giảng/hội thảo dài.
Hãy giúp tôi:
1. Tóm tắt luận điểm chính trong 5 gạch đầu dòng.
2. Lập bảng mục lục mốc thời gian: [Mốc phút:giây | Chủ đề đang nói | Ý chính].
3. Nêu 3 khái niệm/thuật ngữ cần ghi nhớ để tôi ôn lại.`,
        inputSummary: 'Dán nội dung file .srt (hoặc đính kèm file) ngay dưới prompt trên.',
        agentActions: 'Lọc bỏ thẻ thời gian lặp và dựng lại dàn ý mạch lạc.',
        humanActions: 'Tua đúng tới mốc thời gian quan trọng trong video để xem biểu đồ/minh họa gốc.',
        doneSignal: 'Bạn nắm trọn nội dung chính của video 60 phút chỉ trong 3 phút đọc.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Học nhanh từ video',
        title: 'Chỉ tải chữ (.srt) thay vì tải video nặng hàng GB',
        bullets: [
          { label: '--skip-download', detail: 'Bỏ qua file hình ảnh, xong trong vài giây.', tone: 'teal' },
          { label: '--sub-langs "vi,en"', detail: 'Ưu tiên lấy đúng phụ đề tiếng Việt hoặc tiếng Anh.', tone: 'navy' },
          { label: 'Mốc thời gian', detail: 'Biết chính xác phút nào cần tua tới xem kỹ minh họa.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu yt-dlp chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
];
