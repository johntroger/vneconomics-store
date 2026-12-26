import { Guide } from '../../types';

const DEFAULT_AUTHOR = {
  name: 'ThS. Trần Thanh Tùng',
  role: 'Phó Trưởng bộ môn Kinh tế số (NTTU) · Founder Vneconomics',
  profileUrl: '/founder',
};

export const batch3Guides: Guide[] = [
  {
    id: 'quan-ly-tai-lieu-tham-khao-va-trich-dan-tu-dong-voi-zotero',
    slug: 'quan-ly-tai-lieu-tham-khao-va-trich-dan-tu-dong-voi-zotero',
    title: 'Quản lý tài liệu tham khảo và trích dẫn APA/IEEE tự động với Zotero',
    excerpt:
      'Lưu bài báo khoa học chỉ bằng 1 cú nhấp chuột trên trình duyệt, tự động trích xuất metadata (tác giả, năm, DOI) và chèn trích dẫn chuẩn APA 7, IEEE hay Harvard thẳng vào Word/Google Docs.',
    prerequisites:
      'Máy Windows/macOS đã cài Zotero và tiện ích Zotero Connector trên Chrome/Edge; Microsoft Word hoặc Google Docs.',
    readTime: '6 phút đọc · 20 phút thực hành',
    track: 'office-research',
    level: 'Nghiên cứu & Học thuật',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'offline',
    audience: ['Sinh viên', 'Nghiên cứu sinh', 'Giảng viên'],
    outcomeTag: 'Quản lý thư mục bài báo và xuất danh mục tài liệu tham khảo tự động',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Zotero', 'Better BibTeX', 'Word / Google Docs'],
    relatedResourceSlugs: ['zotero', 'zotero-better-bibtex'],
    goldenRules: [
      {
        title: 'Luôn kiểm tra lại metadata sau khi lưu từ web',
        detail: 'Đặc biệt kiểm tra tên tác giả tiếng Việt, năm xuất bản và chữ hoa/thường trong tiêu đề để tránh lỗi trích dẫn APA 7.',
      },
    ],
    homeChecklist: [
      'Cài đặt Zotero bản mới nhất và tiện ích Zotero Connector cho trình duyệt.',
      'Mở thử 1 bài báo trên Google Scholar hoặc trang tạp chí khoa học để lưu mẫu.',
    ],
    steps: [
      {
        title: 'Bước ①: Tạo bộ sưu tập & lưu bài báo bằng 1 cú nhấp',
        description: 'Dùng Zotero Connector trên trình duyệt để tự động tải metadata và file PDF gốc (nếu mở truy cập).',
      },
      {
        title: 'Bước ②: Chuẩn hóa trường dữ liệu & cài Better BibTeX',
        description: 'Tạo Citation Key ổn định cho từng bài để dùng lâu dài với Word, Obsidian hoặc LaTeX.',
      },
      {
        title: 'Bước ③: Chèn trích dẫn và tạo danh mục tham khảo tự động',
        description: 'Dùng tab Zotero trong Word/Google Docs để chèn in-text citation và xuất Bibliography đúng chuẩn.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Tổ chức Collection và lưu tài liệu từ trình duyệt',
        phase: 'Thu thập nguồn',
        targetInput: 'manual',
        inputSummary: 'Tạo Collection theo tên đề tài (vd: "KLTN - Chuyen doi so"), mở bài báo trên trình duyệt và bấm biểu tượng Zotero Connector.',
        agentActions: 'Tự đọc DOI, tác giả, tạp chí, năm xuất bản và tải PDF đính kèm vào thư viện.',
        humanActions: 'Rà soát lại tên tác giả Việt Nam (Họ/Tên đệm/Tên) ngay sau khi lưu.',
        doneSignal: 'Bài báo xuất hiện đầy đủ thông tin và file PDF trong đúng Collection.',
      },
      {
        stepNumber: '②',
        title: 'Kiểm tra DOI & gắn Citation Key với Better BibTeX',
        phase: 'Chuẩn hóa dữ liệu',
        targetInput: 'manual',
        inputSummary: 'Cài plugin Better BibTeX (.xpi) trong Tools → Add-ons để tự sinh mã trích dẫn cố định dạng tacgia2025.',
        agentActions: 'Gán khóa trích dẫn duy nhất và hỗ trợ xuất file .bib sạch cho LaTeX/Quarto/Obsidian.',
        humanActions: 'Nhấn chuột phải chọn "Find Available PDFs" nếu bài báo chưa tự tải PDF.',
        doneSignal: 'Mỗi bài báo đều có Citation Key không trùng lặp và thông tin đầy đủ.',
      },
      {
        stepNumber: '③',
        title: 'Chèn trích dẫn và tự sinh danh mục tài liệu tham khảo',
        phase: 'Viết học thuật',
        targetInput: 'manual',
        inputSummary: 'Trong Word/Google Docs, đặt con trỏ cuối câu → Zotero → Add/Edit Citation → chọn kiểu APA 7th edition hoặc IEEE.',
        agentActions: 'Tự động đánh số, sắp xếp theo bảng chữ cái và cập nhật toàn bộ khi bạn thêm/xóa nguồn.',
        humanActions: 'Cuối bài bấm Add/Edit Bibliography để tạo danh mục chuẩn chỉ trong 1 giây.',
        doneSignal: 'Danh mục tài liệu tham khảo tự đồng bộ hoàn toàn với phần trích dẫn trong bài.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Trích dẫn chuẩn học thuật',
        title: 'Tiết kiệm hàng giờ sửa lỗi APA 7 / IEEE với Zotero',
        bullets: [
          { label: 'Lưu 1 chạm', detail: 'Tự động kéo tác giả, năm, DOI và PDF từ Google Scholar.', tone: 'teal' },
          { label: 'Đổi chuẩn tức thì', detail: 'Chuyển cả khóa luận từ APA sang IEEE chỉ bằng 1 lựa chọn.', tone: 'navy' },
          { label: 'Không sót nguồn', detail: 'Trích dẫn trong bài luôn khớp 100% với danh mục cuối bài.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Zotero và Better BibTeX chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'dich-song-ngu-bai-bao-pdf-giu-nguyen-cong-thuc-voi-pdfmathtranslate',
    slug: 'dich-song-ngu-bai-bao-pdf-giu-nguyen-cong-thuc-voi-pdfmathtranslate',
    title: 'Dịch song ngữ bài báo PDF giữ nguyên công thức & bảng biểu với PDFMathTranslate',
    excerpt:
      'Chuyển bài báo nghiên cứu tiếng Anh dày đặc công thức toán, biểu đồ và bảng số liệu sang bản PDF song ngữ Việt–Anh mà không làm vỡ bố cục trang gốc.',
    prerequisites:
      'Máy có Python 3.10+ (hoặc Docker/uv); 1 file PDF bài báo tiếng Anh mẫu; tùy chọn API dịch hoặc Ollama local.',
    readTime: '5 phút đọc · 15 phút thực hành',
    track: 'automation',
    level: 'Nghiên cứu & Học thuật',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'hybrid',
    audience: ['Sinh viên', 'Nghiên cứu sinh', 'Giảng viên'],
    outcomeTag: 'Bản PDF song ngữ giữ nguyên bố cục, bảng biểu và công thức toán',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['PDFMathTranslate', 'Zotero PDF Translate', 'PDF'],
    relatedResourceSlugs: ['pdfmathtranslate', 'zotero-pdf-translate'],
    goldenRules: [
      {
        title: 'Luôn đọc đối chiếu với bản gốc tiếng Anh khi trích dẫn',
        detail: 'Bản dịch song ngữ giúp đọc nhanh gấp 3 lần, nhưng khi trích thuật ngữ chuyên ngành hoặc số liệu, hãy kiểm tra lại cột/trang gốc.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị 1 file PDF bài báo tiếng Anh có công thức hoặc bảng biểu.',
      'Cài đặt uv hoặc Python 3.10+ trên máy tính.',
    ],
    steps: [
      {
        title: 'Bước ①: Cài đặt nhanh PDFMathTranslate',
        description: 'Dùng lệnh uv hoặc pip để cài công cụ mã nguồn mở chính thức chỉ trong 1 phút.',
      },
      {
        title: 'Bước ②: Chạy dịch song ngữ Việt–Anh giữ nguyên định dạng',
        description: 'Xuất đồng thời file PDF đơn ngữ tiếng Việt và file PDF song ngữ đối chiếu hai trang.',
      },
      {
        title: 'Bước ③: Mở đọc song ngữ hoặc tích hợp vào Zotero',
        description: 'Dùng bản song ngữ để hiểu nhanh luận điểm và đối chiếu chính xác thuật ngữ gốc.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Cài đặt pdf2zh bằng pip hoặc uv',
        phase: 'Cài công cụ',
        targetInput: 'powershell',
        promptTitle: 'Cài đặt PDFMathTranslate (pdf2zh)',
        promptTemplate: `pip install pdf2zh
pdf2zh --version`,
        inputSummary: 'Chạy trong PowerShell. Nếu máy đã có uv, bạn có thể dùng lệnh `uv tool install pdf2zh` để tách môi trường sạch.',
        agentActions: 'Tải gói pdf2zh cùng bộ phân tích bố cục tài liệu học thuật.',
        humanActions: 'Đợi cài xong và kiểm tra phiên bản hiển thị.',
        doneSignal: 'Lệnh pdf2zh --version trả về số phiên bản hợp lệ.',
      },
      {
        stepNumber: '②',
        title: 'Dịch bài báo sang file PDF song ngữ Anh–Việt',
        phase: 'Dịch giữ bố cục',
        targetInput: 'powershell',
        promptTitle: 'Chạy lệnh dịch giữ nguyên công thức & bảng',
        promptTemplate: `pdf2zh "bai-bao-mau.pdf" -li en -lo vi -s google`,
        inputSummary: 'Thay bai-bao-mau.pdf bằng tên file PDF của bạn. Có thể đổi dịch vụ sang `-s ollama` nếu muốn dịch offline bảo mật.',
        agentActions: 'Nhận diện công thức, bảng biểu, giữ nguyên tọa độ gốc và xuất 2 file: `-mono.pdf` và `-dual.pdf`.',
        humanActions: 'Mở file `-dual.pdf` để kiểm tra chất lượng trang song ngữ.',
        doneSignal: 'Có file PDF song ngữ với công thức toán và hình vẽ nguyên vẹn như bản gốc.',
      },
      {
        stepNumber: '③',
        title: 'Kết hợp Zotero PDF Translate khi đọc chi tiết',
        phase: 'Đọc sâu hiệu quả',
        targetInput: 'manual',
        inputSummary: 'Khi đọc trên Zotero, cài thêm plugin Zotero PDF Translate để bôi đen câu khó và xem nghĩa ngay thanh bên.',
        agentActions: 'Dịch nhanh đoạn ngắn, thuật ngữ hoặc câu chứa giả thuyết nghiên cứu.',
        humanActions: 'Ghi chú ý chính bằng lời văn của mình trực tiếp vào Zotero Note.',
        doneSignal: 'Bạn đọc hết 1 bài báo quốc tế 15 trang trong thời gian ngắn mà vẫn bám sát bản gốc.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Đọc bài báo quốc tế',
        title: 'Không còn cảnh copy–paste vỡ công thức khi dịch PDF',
        bullets: [
          { label: 'Giữ nguyên bố cục', detail: 'Công thức toán, ký hiệu Hy Lạp và bảng biểu nằm đúng vị trí.', tone: 'teal' },
          { label: 'Xuất file Dual', detail: 'Trang gốc và trang dịch đặt cạnh nhau rất dễ kiểm chứng.', tone: 'navy' },
          { label: 'Tùy chọn Offline', detail: 'Hỗ trợ kết nối Ollama cho tài liệu nghiên cứu nội bộ.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu PDFMathTranslate và Zotero PDF Translate chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tu-dong-ghi-chu-va-tong-hop-tai-lieu-nghien-cuu-voi-zotero-better-notes',
    slug: 'tu-dong-ghi-chu-va-tong-hop-tai-lieu-nghien-cuu-voi-zotero-better-notes',
    title: 'Tự động hóa ghi chú đọc bài báo & tổng quan tài liệu với Zotero Better Notes',
    excerpt:
      'Biến hàng chục file highlight PDF rời rạc trong Zotero thành bảng ma trận tổng quan tài liệu (Literature Review Matrix) có liên kết ngược về đúng trang bài báo gốc.',
    prerequisites:
      'Đã cài Zotero và lưu sẵn ít nhất 3–5 bài báo có highlight/ghi chú trong thư viện.',
    readTime: '7 phút đọc · 25 phút thực hành',
    track: 'office-research',
    level: 'Nghiên cứu & Học thuật',
    difficulty: 'intermediate',
    durationMinutes: 25,
    runMode: 'offline',
    audience: ['Nghiên cứu sinh', 'Sinh viên làm khóa luận', 'Giảng viên'],
    outcomeTag: 'Bảng tổng quan tài liệu (Literature Matrix) tự động từ ghi chú đọc PDF',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Zotero Better Notes', 'Zotero', 'Markdown'],
    relatedResourceSlugs: ['zotero-better-notes', 'zotero'],
    goldenRules: [
      {
        title: 'Dùng quy ước màu highlight nhất quán ngay từ bài đầu tiên',
        detail: 'Ví dụ: Vàng = mục tiêu/khoảng trống, Xanh dương = phương pháp/mẫu, Xanh lá = kết quả chính, Đỏ = hạn chế.',
      },
    ],
    homeChecklist: [
      'Cài plugin Zotero Better Notes vào Zotero.',
      'Chọn sẵn 3 bài báo cùng chủ đề để thử gom thành 1 Note tổng hợp.',
    ],
    steps: [
      {
        title: 'Bước ①: Highlight bài báo theo quy ước 4 màu',
        description: 'Gắn thẻ ý nghĩa thống nhất để dễ lọc đúng dữ liệu khi tổng hợp chương Tổng quan.',
      },
      {
        title: 'Bước ②: Tạo mẫu Note chuẩn cho từng bài báo',
        description: 'Dùng template của Better Notes để tự điền tác giả, năm, phương pháp, kết quả và link trang gốc.',
      },
      {
        title: 'Bước ③: Gom các Note bài lẻ thành Literature Matrix & xuất file',
        description: 'Liên kết 2 chiều giữa các Note và xuất bản nháp tổng quan sang Word hoặc Markdown.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Thiết lập 4 màu highlight khi đọc PDF trong Zotero',
        phase: 'Đọc có cấu trúc',
        targetInput: 'manual',
        inputSummary: 'Đọc PDF trực tiếp bằng trình đọc tích hợp của Zotero và highlight theo 4 nhóm: Vấn đề, Phương pháp, Kết quả, Hạn chế.',
        agentActions: 'Tự lưu số trang và tạo liên kết ngược tới đúng đoạn văn trong PDF.',
        humanActions: 'Thêm 1 dòng bình luận ngắn tiếng Việt ở các đoạn quan trọng nhất.',
        doneSignal: 'Mỗi bài báo đều có các đoạn highlight rõ màu và có thể nhảy lại đúng trang.',
      },
      {
        stepNumber: '②',
        title: 'Áp dụng Template tóm tắt nhanh trong Better Notes',
        phase: 'Tạo note chuẩn hóa',
        targetInput: 'manual',
        inputSummary: 'Trong Zotero Better Notes, chọn Item Template mặc định "Summary Note" để tự gom toàn bộ highlight theo màu.',
        agentActions: 'Sinh ghi chú bài đọc có sẵn thông tin trích dẫn, tiêu đề và các ý chính đã tô màu.',
        humanActions: 'Viết thêm 2 câu nhận xét: "Bài này giúp gì cho đề tài của mình?" và "Điểm khác biệt là gì?".',
        doneSignal: 'Mỗi bài báo có 1 ghi chú chuẩn hóa giống hệt cấu trúc nhau.',
      },
      {
        stepNumber: '③',
        title: 'Tổng hợp thành Note chính & xuất ra Word/Markdown',
        phase: 'Tổng quan tài liệu',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt gợi ý lập bảng Literature Matrix từ ghi chú Better Notes',
        formulaTags: ['Nhiệm vụ', 'Cấu trúc bảng', 'Ràng buộc'],
        promptTemplate: `Dựa trên các ghi chú tóm tắt bài báo tôi cung cấp dưới đây, hãy lập bảng Literature Review Matrix với các cột:
| Tác giả (Năm) | Mục tiêu / Câu hỏi | Dữ liệu & Phương pháp | Kết quả chính | Hạn chế / Khoảng trống |
Không tự suy diễn số liệu không có trong ghi chú.`,
        inputSummary: 'Xuất ghi chú tổng hợp từ Better Notes rồi dán cùng prompt trên để nhanh chóng có bảng so sánh.',
        agentActions: 'Sắp xếp song song các nghiên cứu để dễ nhìn ra điểm đồng thuận và mâu thuẫn.',
        humanActions: 'Kiểm chứng từng ô số liệu với link trang PDF gốc trong Zotero.',
        doneSignal: 'Bạn có ngay bảng tổng quan tài liệu sạch đẹp để đưa vào Chương 2 khóa luận/bài báo.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Tổng quan tài liệu',
        title: 'Đọc 30 bài báo vẫn mạch lạc với quy trình Zotero Better Notes',
        bullets: [
          { label: '4 màu highlight', detail: 'Tách bạch mục tiêu, phương pháp, kết quả và khoảng trống.', tone: 'teal' },
          { label: 'Liên kết ngược PDF', detail: 'Bấm 1 cái nhảy đúng trang gốc để kiểm chứng trích dẫn.', tone: 'navy' },
          { label: 'Xuất Word/MD', detail: 'Đưa thẳng sang khóa luận hoặc kho ghi chú cá nhân.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Zotero Better Notes chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'soat-loi-ngu-phap-va-van-phong-hoc-thuat-tu-dong-voi-languagetool',
    slug: 'soat-loi-ngu-phap-va-van-phong-hoc-thuat-tu-dong-voi-languagetool',
    title: 'Soát lỗi ngữ pháp và chuẩn hóa văn phong học thuật tiếng Anh với LanguageTool',
    excerpt:
      'Giải pháp mã nguồn mở thay thế Grammarly giúp phát hiện lỗi ngữ pháp, dấu câu, lặp từ và câu rườm rà ngay trong Word, Google Docs và trình duyệt — hỗ trợ cả tự host riêng tư.',
    prerequisites:
      'Trình duyệt Chrome/Edge hoặc Word/LibreOffice; 1 đoạn văn bản tiếng Anh (Abstract, email học thuật hoặc báo cáo) cần soát lỗi.',
    readTime: '5 phút đọc · 15 phút thực hành',
    track: 'office-research',
    level: 'Học tập & Nghiên cứu',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'hybrid',
    audience: ['Sinh viên', 'Giảng viên', 'Nhân viên văn phòng'],
    outcomeTag: 'Văn bản tiếng Anh sạch lỗi ngữ pháp và tự nhiên hơn trước khi nộp',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['LanguageTool', 'Chrome / Edge', 'Word / LibreOffice'],
    relatedResourceSlugs: ['languagetool'],
    goldenRules: [
      {
        title: 'Luôn đọc lại ngữ cảnh trước khi bấm chấp nhận gợi ý sửa',
        detail: 'Với thuật ngữ chuyên ngành kinh tế, kỹ thuật hoặc tên riêng, hãy thêm vào từ điển cá nhân thay vì sửa máy móc.',
      },
    ],
    homeChecklist: [
      'Cài tiện ích LanguageTool trên trình duyệt hoặc add-in cho LibreOffice/Word.',
      'Chuẩn bị 1 đoạn Abstract hoặc email tiếng Anh mẫu để kiểm tra thử.',
    ],
    steps: [
      {
        title: 'Bước ①: Cài đặt LanguageTool vào trình duyệt hoặc trình soạn thảo',
        description: 'Bật chế độ gạch chân thông minh ngay khi bạn gõ bài luận, email hay tài liệu.',
      },
      {
        title: 'Bước ②: Phân loại và sửa lỗi ngữ pháp, dấu câu & lặp từ',
        description: 'Ưu tiên xử lý lỗi đỏ (ngữ pháp) trước, sau đó đến lỗi vàng (văn phong/lặp từ).',
      },
      {
        title: 'Bước ③: Lưu từ điển chuyên ngành & bảo vệ dữ liệu bản thảo',
        description: 'Thêm thuật ngữ riêng để giảm cảnh báo giả, hoặc chạy máy chủ Docker local cho bản thảo nhạy cảm.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Kết nối LanguageTool với Google Docs, Overleaf hoặc LibreOffice',
        phase: 'Thiết lập nhanh',
        targetInput: 'manual',
        inputSummary: 'Cài tiện ích mở rộng LanguageTool cho trình duyệt; chọn biến thể ngôn ngữ chuẩn (American hoặc British English) nhất quán toàn bài.',
        agentActions: 'Tự động quét lỗi chính tả, chia động từ, mạo từ a/an/the và dấu câu theo thời gian thực.',
        humanActions: 'Cố định 1 chuẩn Anh–Anh hoặc Anh–Mỹ ngay từ đầu bài viết.',
        doneSignal: 'Biểu tượng kiểm tra hiển thị trực tiếp số lượng lỗi phát hiện trên khung soạn thảo.',
      },
      {
        stepNumber: '②',
        title: 'Rà soát theo thứ tự: Ngữ pháp → Dấu câu → Văn phong',
        phase: 'Hiệu đính bài viết',
        targetInput: 'manual',
        inputSummary: 'Lần lượt bấm từng gợi ý gạch chân để đọc giải thích ngắn vì sao sai trước khi áp dụng.',
        agentActions: 'Phát hiện câu bị động dư thừa, lặp từ gần nhau và sai hòa hợp chủ–vị.',
        humanActions: 'Từ chối gợi ý nếu làm thay đổi nghĩa học thuật gốc của câu.',
        doneSignal: 'Số lỗi đỏ về 0 và câu văn ngắn gọn, rõ ý hơn.',
      },
      {
        stepNumber: '③',
        title: 'Thêm từ điển thuật ngữ & lưu ý quyền riêng tư',
        phase: 'Tối ưu dài hạn',
        targetInput: 'manual',
        inputSummary: 'Bấm "Add to dictionary" cho các từ viết tắt/tên riêng. Nếu soát bản thảo bài báo chưa công bố, có thể chạy Docker LanguageTool nội bộ.',
        agentActions: 'Ghi nhớ từ điển cá nhân và tránh báo lỗi lặp lại ở các chương sau.',
        humanActions: 'Không gửi dữ liệu mật lên dịch vụ công cộng nếu tổ chức có quy định bảo mật.',
        doneSignal: 'Bộ kiểm tra hoạt động gọn gàng, ít cảnh báo giả trên các bản thảo sau.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Hiệu đính tiếng Anh',
        title: 'Soát lỗi ngữ pháp nhanh gọn, riêng tư với LanguageTool',
        bullets: [
          { label: 'Mã nguồn mở', detail: 'Dùng miễn phí trên trình duyệt hoặc tự host Docker.', tone: 'teal' },
          { label: 'Nhất quán UK/US', detail: 'Không còn trộn lẫn "analyse" và "analyze" trong cùng bài.', tone: 'navy' },
          { label: 'Học từ giải thích', detail: 'Mỗi lỗi đều kèm lý do ngắn giúp cải thiện kỹ năng viết.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu LanguageTool chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 've-so-do-tu-duy-va-khung-ly-thuyet-tu-van-ban-voi-mermaid-va-excalidraw',
    slug: 've-so-do-tu-duy-va-khung-ly-thuyet-tu-van-ban-voi-mermaid-va-excalidraw',
    title: 'Vẽ sơ đồ tư duy và khung lý thuyết tự động từ văn bản với Mermaid & Excalidraw',
    excerpt:
      'Thay vì mất hàng giờ kéo thả từng ô chữ nhật, chỉ cần mô tả ý tưởng bằng lời để AI sinh mã Mermaid rồi chỉnh tay đẹp mắt trên Excalidraw và xuất ảnh PNG/SVG sắc nét.',
    prerequisites:
      'Trình duyệt web (truy cập mermaid.live hoặc excalidraw.com); 1 quy trình học tập hoặc mô hình nghiên cứu cần minh họa.',
    readTime: '5 phút đọc · 15 phút thực hành',
    track: 'automation',
    level: 'Học tập & Nghiên cứu',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'hybrid',
    audience: ['Sinh viên', 'Giảng viên', 'Nhà nghiên cứu'],
    outcomeTag: 'Sơ đồ khung lý thuyết, lưu đồ quy trình sắc nét xuất SVG/PNG trong 5 phút',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Mermaid', 'Excalidraw', 'AI sinh mã'],
    relatedResourceSlugs: ['mermaid', 'excalidraw'],
    goldenRules: [
      {
        title: 'Giữ tối đa 7–9 khối chính trên một sơ đồ slide/khóa luận',
        detail: 'Sơ đồ càng ít chữ càng dễ đọc khi in trắng đen hoặc chiếu lên máy chiếu lớp học.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị 1 đoạn mô tả ngắn (3–5 ý) về khung lý thuyết hoặc quy trình cần vẽ.',
      'Mở sẵn excalidraw.com hoặc mermaid.live trên trình duyệt.',
    ],
    steps: [
      {
        title: 'Bước ①: Nhờ AI chuyển mô tả văn bản thành mã Mermaid',
        description: 'Mô tả các biến nghiên cứu hoặc các bước quy trình để AI xuất đúng cú pháp sơ đồ.',
      },
      {
        title: 'Bước ②: Nhập mã vào Excalidraw ("Mermaid to Excalidraw")',
        description: 'Biến mã văn bản thành sơ đồ kéo-thả chỉnh màu sắc, mũi tên và bố cục trực quan.',
      },
      {
        title: 'Bước ③: Xuất ảnh PNG/SVG sắc nét để chèn Word hoặc Slide',
        description: 'Xuất file chất lượng cao nền trong suốt để đưa vào luận văn và bài giảng.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Dùng AI sinh mã Mermaid sạch, không lỗi cú pháp',
        phase: 'Sinh khung sơ đồ',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt sinh sơ đồ khung lý thuyết / lưu đồ Mermaid',
        formulaTags: ['Loại sơ đồ', 'Nội dung', 'Ràng buộc cú pháp'],
        promptTemplate: `Hãy vẽ mã Mermaid (flowchart LR) mô tả khung nghiên cứu / quy trình sau:
[Dán các biến hoặc các bước quy trình của bạn vào đây]
Yêu cầu:
- Đặt nhãn tiếng Việt trong dấu ngoặc kép, ví dụ: A["Nhận thức hữu ích"].
- Không dùng thẻ HTML trong nhãn.
- Trả về duy nhất khối mã mermaid.`,
        inputSummary: 'Dán các yếu tố/biến của bạn vào ngoặc vuông rồi gửi cho AI.',
        agentActions: 'Tạo cấu trúc node và mũi tên logic hoàn chỉnh chỉ trong vài giây.',
        humanActions: 'Đọc nhanh để chắc chắn chiều mũi tên và giả thuyết đúng ý bạn.',
        doneSignal: 'Có khối mã Mermaid hiển thị đúng cấu trúc khi dán vào công cụ vẽ.',
      },
      {
        stepNumber: '②',
        title: 'Chuyển mã sang Excalidraw để tinh chỉnh thẩm mỹ',
        phase: 'Hoàn thiện bố cục',
        targetInput: 'manual',
        inputSummary: 'Trong Excalidraw, mở menu công cụ (hoặc biểu tượng More tools) → "Mermaid to Excalidraw" → dán mã → bấm Insert.',
        agentActions: 'Tự vẽ toàn bộ hộp, mũi tên và căn chữ thành đối tượng có thể chỉnh sửa.',
        humanActions: 'Kéo căn đều khoảng cách, đổi màu nhấn cho biến trung gian/kết quả và thêm ký hiệu H1, H2 nếu cần.',
        doneSignal: 'Sơ đồ cân đối, dễ đọc và không chồng chéo mũi tên.',
      },
      {
        stepNumber: '③',
        title: 'Xuất file SVG/PNG độ phân giải cao',
        phase: 'Chèn vào báo cáo',
        targetInput: 'manual',
        inputSummary: 'Bấm Export image → chọn tỷ lệ 2x/3x (PNG) hoặc SVG nền trong suốt; lưu thêm file `.excalidraw` để sau này sửa lại.',
        agentActions: 'Xuất ảnh vector/raster sắc nét không bị vỡ khi phóng to hoặc in ấn.',
        humanActions: 'Chèn vào Word/PowerPoint và thêm chú thích nguồn/tên hình đúng chuẩn.',
        doneSignal: 'Hình sơ đồ sắc nét, đồng bộ phong cách trên tài liệu và slide.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Trực quan hóa nhanh',
        title: 'Từ đoạn văn bản → sơ đồ đẹp chỉ qua 2 bước',
        bullets: [
          { label: 'AI sinh Mermaid', detail: 'Tự động dựng khung sơ đồ chuẩn logic trong 5 giây.', tone: 'teal' },
          { label: 'Excalidraw tinh chỉnh', detail: 'Chỉnh màu, font chữ và mũi tên kéo-thả cực nhanh.', tone: 'navy' },
          { label: 'Lưu file nguồn', detail: 'Giữ file .excalidraw để sửa lại bất cứ lúc nào.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Mermaid và Excalidraw chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'xay-dung-thu-vien-sach-va-giao-trinh-so-ca-nhan-voi-calibre',
    slug: 'xay-dung-thu-vien-sach-va-giao-trinh-so-ca-nhan-voi-calibre',
    title: 'Xây dựng thư viện sách, giáo trình PDF và chuyển đổi định dạng đọc với Calibre',
    excerpt:
      'Quản lý hàng trăm cuốn sách giáo trình PDF/EPUB gọn gàng theo môn học, thẻ chủ đề và tác giả; tự động chuyển đổi định dạng để đọc thoải mái trên Kindle, máy tính bảng hoặc điện thoại.',
    prerequisites:
      'Máy Windows/macOS đã cài Calibre (miễn phí, mã nguồn mở); một vài file sách/giáo trình PDF hoặc EPUB có sẵn.',
    readTime: '6 phút đọc · 20 phút thực hành',
    track: 'office-research',
    level: 'Học tập & Sinh viên',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'offline',
    audience: ['Sinh viên', 'Giảng viên', 'Người tự học'],
    outcomeTag: 'Kho sách giáo trình số có gắn thẻ tìm kiếm tức thì & đồng bộ máy đọc sách',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Calibre', 'Calibre-Web', 'EPUB / PDF'],
    relatedResourceSlugs: ['calibre', 'calibre-web'],
    goldenRules: [
      {
        title: 'Luôn gắn tag môn học/chủ đề ngay khi thêm sách mới',
        detail: 'Tránh để cả trăm file tên kiểu "document_final(2).pdf" trong thư mục Downloads.',
      },
    ],
    homeChecklist: [
      'Cài đặt Calibre từ trang chủ chính thức.',
      'Gom thử 5–10 file sách/giáo trình PDF hoặc EPUB vào một thư mục riêng.',
    ],
    steps: [
      {
        title: 'Bước ①: Nhập sách & tự động dọn metadata (bìa, tác giả, năm)',
        description: 'Thêm file hàng loạt vào thư viện và chuẩn hóa thông tin sách chỉ trong vài phút.',
      },
      {
        title: 'Bước ②: Phân loại bằng Tag môn học & tìm kiếm toàn văn',
        description: 'Đặt nhãn theo học kỳ hoặc lĩnh vực để tìm lại đúng giáo trình trong 1 giây.',
      },
      {
        title: 'Bước ③: Chuyển đổi định dạng & chia sẻ thư viện nội bộ (Calibre-Web)',
        description: 'Đổi sang EPUB/AZW3 cho máy đọc sách hoặc mở giao diện web đọc mọi thiết bị trong mạng LAN.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Thêm sách vào Calibre và cập nhật thông tin chuẩn',
        phase: 'Số hóa thư viện',
        targetInput: 'manual',
        inputSummary: 'Bấm Add books → chọn các file PDF/EPUB → nhấn chuột phải Edit metadata → Download metadata để kéo bìa và mô tả (với sách có ISBN).',
        agentActions: 'Tự sắp xếp thư mục vật lý gọn gàng theo tác giả và tên sách.',
        humanActions: 'Với giáo trình nội bộ tiếng Việt, tự gõ ngắn gọn tên môn và năm xuất bản.',
        doneSignal: 'Thư viện hiển thị bìa sách, tên tác giả và tiêu đề rõ ràng.',
      },
      {
        stepNumber: '②',
        title: 'Gắn Tag & đánh dấu trạng thái đã đọc',
        phase: 'Tổ chức học tập',
        targetInput: 'manual',
        inputSummary: 'Chọn nhiều sách cùng chủ đề → Edit metadata in bulk → thêm Tag (vd: "Kinh te vi mo", "HK1-2026", "Dang doc").',
        agentActions: 'Tạo cây lọc nhanh bên thanh trái theo tác giả, thẻ và định dạng file.',
        humanActions: 'Dùng thanh tìm kiếm khi cần tra nhanh giáo trình phục vụ bài tập/tiểu luận.',
        doneSignal: 'Lọc được toàn bộ sách của 1 môn học chỉ bằng 1 cú nhấp.',
      },
      {
        stepNumber: '③',
        title: 'Chuyển đổi EPUB/AZW3 hoặc gửi sang thiết bị đọc',
        phase: 'Đọc mọi nơi',
        targetInput: 'manual',
        inputSummary: 'Chọn sách → Convert books → chọn định dạng đích (EPUB hoặc AZW3); có thể dùng Calibre-Web nếu muốn truy cập thư viện qua trình duyệt.',
        agentActions: 'Tự đóng gói lại font chữ, mục lục và kích thước phù hợp màn hình đọc.',
        humanActions: 'Lưu ý: chuyển đổi PDF dạng chữ (text) sẽ đẹp nhất; PDF scan cần OCR trước.',
        doneSignal: 'Sách đọc mượt trên Kindle/tablet/laptop với bố cục dễ nhìn.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Thư viện số cá nhân',
        title: 'Tạm biệt mớ file PDF lộn xộn trong thư mục Downloads',
        bullets: [
          { label: 'Gọn theo Tag', detail: 'Phân loại sách theo môn học, năm và trạng thái đọc.', tone: 'teal' },
          { label: 'Chuyển định dạng', detail: 'Đổi linh hoạt giữa EPUB, AZW3, MOBI và PDF.', tone: 'navy' },
          { label: 'Hoàn toàn offline', detail: 'Dữ liệu nằm trên máy bạn, không phụ thuộc nền tảng ngoài.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Calibre và Calibre-Web chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'hoi-dap-kho-pdf-nghien-cuu-rieng-tu-100-offline-voi-anythingllm',
    slug: 'hoi-dap-kho-pdf-nghien-cuu-rieng-tu-100-offline-voi-anythingllm',
    title: 'Hỏi đáp hàng trăm file PDF nghiên cứu riêng tư 100% offline với AnythingLLM',
    excerpt:
      'Dựng trợ lý RAG cá nhân ngay trên laptop không cần Internet hay gửi dữ liệu lên đám mây: kéo thả hàng chục báo cáo, hợp đồng hay bài báo vào Workspace để hỏi đáp có trích dẫn đoạn nguồn.',
    prerequisites:
      'Máy tính RAM từ 8 GB–16 GB; đã cài Ollama (tải sẵn 1 model như qwen2.5 hoặc llama3.2) và ứng dụng desktop AnythingLLM.',
    readTime: '7 phút đọc · 25 phút thực hành',
    track: 'automation',
    level: 'Tự động hóa quy trình',
    difficulty: 'intermediate',
    durationMinutes: 25,
    runMode: 'offline',
    audience: ['Nhà nghiên cứu', 'Chuyên viên phân tích', 'Giảng viên'],
    outcomeTag: 'Trợ lý hỏi đáp kho PDF nội bộ có dẫn nguồn, chạy 100% trên máy cá nhân',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['AnythingLLM', 'Ollama', 'RAG Offline'],
    relatedResourceSlugs: ['anything-llm', 'ollama'],
    goldenRules: [
      {
        title: 'Luôn kiểm tra đoạn trích dẫn nguồn (Citations) sau mỗi câu trả lời',
        detail: 'RAG giảm mạnh tình trạng bịa đặt, nhưng bạn vẫn nên bấm vào trích dẫn gốc để xác nhận con số và kết luận.',
      },
    ],
    homeChecklist: [
      'Cài đặt và chạy sẵn Ollama cùng 1 model nhẹ (vd: qwen2.5:7b hoặc llama3.2:3b).',
      'Cài đặt AnythingLLM Desktop và chuẩn bị 2–5 file PDF mẫu không quá nặng.',
    ],
    steps: [
      {
        title: 'Bước ①: Kết nối AnythingLLM với Ollama chạy local',
        description: 'Chọn nhà cung cấp LLM là Ollama để mọi xử lý diễn ra hoàn toàn nội bộ trên máy.',
      },
      {
        title: 'Bước ②: Tạo Workspace & nạp kho PDF nghiên cứu (Embed)',
        description: 'Kéo thả tài liệu vào từng không gian chủ đề riêng để AI không trộn lẫn ngữ cảnh.',
      },
      {
        title: 'Bước ③: Hỏi đáp ở chế độ Query Mode & kiểm chứng nguồn',
        description: 'Bật Query Mode để AI chỉ trả lời dựa trên tài liệu đã nạp và luôn hiện trích dẫn.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Cấu hình Ollama làm bộ não AI cục bộ',
        phase: 'Thiết lập riêng tư',
        targetInput: 'manual',
        inputSummary: 'Mở AnythingLLM → Settings → LLM Preference → chọn Ollama → chọn model đã tải sẵn trên máy.',
        agentActions: 'Giữ nguyên bộ nhúng (Embedder) mặc định chạy local nên không cần API key trả phí.',
        humanActions: 'Chuyển chế độ Workspace Chat sang "Query" để hạn chế AI trả lời lan man ngoài tài liệu.',
        doneSignal: 'Cài đặt lưu thành công, hiển thị trạng thái kết nối Ollama màu xanh.',
      },
      {
        stepNumber: '②',
        title: 'Tạo Workspace theo dự án và nạp tài liệu nguồn',
        phase: 'Lập chỉ mục RAG',
        targetInput: 'manual',
        inputSummary: 'Tạo Workspace mới (vd: "De tai ESG 2026") → bấm Upload → chọn PDF/DOCX/TXT → Move to Workspace → Save and Embed.',
        agentActions: 'Tự cắt nhỏ tài liệu thành các đoạn và lập chỉ mục vector cục bộ trên ổ cứng.',
        humanActions: 'Chỉ nạp PDF có lớp văn bản (nếu là PDF scan ảnh, hãy chạy OCRmyPDF trước).',
        doneSignal: 'Danh sách tài liệu hiển thị biểu tượng ghim sẵn sàng trong Workspace.',
      },
      {
        stepNumber: '③',
        title: 'Đặt câu hỏi tổng hợp kèm đối chiếu trích dẫn',
        phase: 'Khai thác tri thức',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt truy vấn so sánh nhiều tài liệu trong AnythingLLM',
        formulaTags: ['Phạm vi', 'Yêu cầu', 'Định dạng'],
        promptTemplate: `Chỉ dựa trên các tài liệu trong Workspace này, hãy trả lời:
1. Các điểm giống nhau về phương pháp nghiên cứu hoặc kết luận chính.
2. Những điểm khác biệt hoặc số liệu trái ngược giữa các tài liệu.
Nêu rõ tên file nguồn ở mỗi ý. Nếu không có thông tin, hãy trả lời rõ là "Không tìm thấy trong tài liệu".`,
        inputSummary: 'Gửi câu hỏi trong khung Chat và mở mục "Show Citations" bên dưới câu trả lời.',
        agentActions: 'Tổng hợp dữ kiện từ nhiều file PDF và đính kèm đoạn trích gốc.',
        humanActions: 'Đối chiếu nhanh trích dẫn để bảo đảm độ chính xác tuyệt đối trước khi đưa vào báo cáo.',
        doneSignal: 'Nhận được bản tổng hợp chính xác có kèm dẫn chứng từ đúng file PDF.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'RAG riêng tư',
        title: 'Hỏi đáp kho PDF nội bộ không lo lộ dữ liệu',
        bullets: [
          { label: '100% Offline', detail: 'Kết hợp Ollama + AnythingLLM không gửi byte nào ra ngoài.', tone: 'teal' },
          { label: 'Query Mode', detail: 'Khóa phạm vi trả lời chặt chẽ trong tài liệu đã nạp.', tone: 'navy' },
          { label: 'Có trích dẫn', detail: 'Kiểm chứng ngay đoạn gốc từ từng file báo cáo.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu AnythingLLM và Ollama chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'dong-bo-ghi-chu-va-tai-lieu-hoc-tap-da-thiet-bi-khong-can-cloud-voi-syncthing',
    slug: 'dong-bo-ghi-chu-va-tai-lieu-hoc-tap-da-thiet-bi-khong-can-cloud-voi-syncthing',
    title: 'Tự động đồng bộ ghi chú học tập & kho tài liệu giữa laptop và điện thoại với Syncthing',
    excerpt:
      'Đồng bộ thẳng hai chiều thư mục ghi chú Logseq/Obsidian/Joplin, bài tập và giáo trình PDF giữa máy tính ở nhà, laptop trên lớp và điện thoại mà không cần trả phí dung lượng đám mây.',
    prerequisites:
      'Laptop Windows/macOS và điện thoại/máy tính bảng kết nối mạng (cùng Wi-Fi hoặc Internet); cài Syncthing trên cả 2 thiết bị.',
    readTime: '5 phút đọc · 15 phút thực hành',
    track: 'automation',
    level: 'Học tập & Sinh viên',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'offline',
    audience: ['Sinh viên', 'Người tự học', 'Nhân viên văn phòng'],
    outcomeTag: 'Thư mục học tập luôn mới nhất trên mọi thiết bị, miễn phí dung lượng',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Syncthing', 'Joplin', 'Logseq / Markdown'],
    relatedResourceSlugs: ['syncthing', 'joplin'],
    goldenRules: [
      {
        title: 'Đồng bộ không thay thế sao lưu (Backup)',
        detail: 'Bật tính năng File Versioning (Staggered hoặc Simple) trong Syncthing để khôi phục ngay nếu lỡ tay xóa nhầm file trên 1 máy.',
      },
    ],
    homeChecklist: [
      'Cài Syncthing trên máy tính (khuyên dùng SyncTrayzor trên Windows để có biểu tượng gọn dưới khay hệ thống).',
      'Cài ứng dụng Syncthing tương ứng trên điện thoại hoặc máy tính thứ 2.',
    ],
    steps: [
      {
        title: 'Bước ①: Ghép nối 2 thiết bị bằng mã QR an toàn',
        description: 'Thêm Device ID qua mã QR mã hóa đầu-cuối mà không cần tạo tài khoản hay mật khẩu.',
      },
      {
        title: 'Bước ②: Chọn thư mục ghi chú/học tập cần đồng bộ 2 chiều',
        description: 'Chia sẻ đúng thư mục Markdown, bài giảng hoặc kho sách để tự đồng bộ ngầm mỗi khi mở máy.',
      },
      {
        title: 'Bước ③: Bật File Versioning phòng trường hợp xóa nhầm',
        description: 'Lưu lịch sử phiên bản cũ tự động để an tâm tuyệt đối khi chỉnh sửa trên nhiều thiết bị.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Kết nối laptop và điện thoại qua Device ID',
        phase: 'Ghép nối thiết bị',
        targetInput: 'manual',
        inputSummary: 'Mở giao diện Syncthing trên máy tính → Actions → Show ID để lấy mã QR → quét bằng ứng dụng trên điện thoại.',
        agentActions: 'Thiết lập kênh truyền dữ liệu mã hóa TLS trực tiếp giữa hai thiết bị (peer-to-peer).',
        humanActions: 'Xác nhận thông báo chấp nhận kết nối hiện ra trên cả hai máy.',
        doneSignal: 'Trạng thái thiết bị kia chuyển sang "Up to Date" màu xanh.',
      },
      {
        stepNumber: '②',
        title: 'Chia sẻ thư mục ghi chú (Obsidian/Logseq/Joplin)',
        phase: 'Tự động đồng bộ',
        targetInput: 'manual',
        inputSummary: 'Bấm Add Folder → chọn thư mục ghi chú học tập → tab Sharing → tích chọn thiết bị cần đồng bộ.',
        agentActions: 'Tự động phát hiện file mới/sửa đổi và đẩy thẳng sang máy còn lại trong vài giây.',
        humanActions: 'Thử tạo 1 file ghi chú nhỏ trên laptop để kiểm tra xuất hiện ngay trên điện thoại.',
        doneSignal: 'Hai thiết bị hiển thị cùng nội dung file và báo "Up to Date".',
      },
      {
        stepNumber: '③',
        title: 'Bật lưu lịch sử phiên bản (File Versioning)',
        phase: 'An toàn dữ liệu',
        targetInput: 'manual',
        inputSummary: 'Mở cài đặt thư mục → tab File Versioning → chọn "Simple File Versioning" và giữ lại 5–10 bản cũ.',
        agentActions: 'Tự cất bản cũ vào thư mục `.stversions` mỗi khi có thay đổi hoặc xóa.',
        humanActions: 'Ghi chú tránh mở cùng 1 file chỉnh sửa đồng thời trên 2 máy lúc mất mạng để không sinh file xung đột.',
        doneSignal: 'Yên tâm học tập trên mọi thiết bị mà không lo mất bài hay hết dung lượng cloud.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Đồng bộ không giới hạn',
        title: 'Biến máy tính và điện thoại thành đám mây riêng miễn phí',
        bullets: [
          { label: 'Không giới hạn GB', detail: 'Chỉ phụ thuộc dung lượng ổ cứng thiết bị của bạn.', tone: 'teal' },
          { label: 'Mã hóa đầu-cuối', detail: 'Chuyển thẳng giữa các máy, không đi qua tài khoản trung gian.', tone: 'navy' },
          { label: 'File Versioning', detail: 'Khôi phục nhanh khi lỡ xóa hoặc ghi đè ghi chú.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Syncthing và Joplin chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
];
