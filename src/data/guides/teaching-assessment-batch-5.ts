import { Guide } from '../../types';

const DEFAULT_AUTHOR = {
  name: 'ThS. Trần Thanh Tùng',
  role: 'Phó Trưởng bộ môn Kinh tế số (NTTU) · Founder Vneconomics',
  profileUrl: '/founder',
};

export const batch5Guides: Guide[] = [
  {
    id: 'tao-slide-bai-giang-tu-dong-tu-markdown-va-ai-voi-marp-va-slidev',
    slug: 'tao-slide-bai-giang-tu-dong-tu-markdown-va-ai-voi-marp-va-slidev',
    title: 'Tạo slide bài giảng đẹp tự động từ văn bản Markdown & AI với Marp và Slidev',
    excerpt:
      'Biến đề cương bài giảng dạng văn bản thành bộ slide PowerPoint/PDF nhất quán font chữ, màu sắc và bố cục chỉ trong vài phút bằng Marp (trên VS Code) hoặc Slidev.',
    prerequisites:
      'Máy Windows/macOS đã cài VS Code cùng tiện ích mở rộng "Marp for VS Code" (hoặc Node.js nếu dùng Slidev); 1 đề cương bài học mẫu.',
    readTime: '6 phút đọc · 20 phút thực hành',
    track: 'automation',
    level: 'Giảng dạy & Học liệu',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'offline',
    audience: ['Giảng viên', 'Sinh viên', 'Người đào tạo'],
    outcomeTag: 'Bộ slide bài giảng PDF/PPTX đồng bộ phong cách tạo từ Markdown & AI',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Marp', 'Slidev', 'VS Code'],
    relatedResourceSlugs: ['marp', 'slidev'],
    goldenRules: [
      {
        title: 'Mỗi slide chỉ giữ 1 thông điệp chính và 3–5 gạch đầu dòng ngắn',
        detail: 'Nhờ AI chia slide bằng dấu `---` nhưng giảng viên luôn rà lại mật độ chữ để sinh viên dễ theo dõi từ hàng cuối lớp.',
      },
    ],
    homeChecklist: [
      'Cài đặt tiện ích "Marp for VS Code" trong VS Code.',
      'Chuẩn bị 1 đề cương ngắn gồm 5–6 ý chính của buổi học.',
    ],
    steps: [
      {
        title: 'Bước ①: Nhờ AI chuyển đề cương bài giảng sang Markdown chuẩn Marp',
        description: 'Sinh sẵn phần đầu `marp: true`, tách từng trang bằng `---` và chèn gợi ý hình minh họa.',
      },
      {
        title: 'Bước ②: Xem trước trực tiếp trong VS Code & chọn chủ đề màu',
        description: 'Đổi nhanh theme (`default`, `gaia`, `uncover`) để toàn bộ 30 slide đồng bộ tức thì.',
      },
      {
        title: 'Bước ③: Xuất đồng thời ra PDF hoặc PowerPoint (.pptx)',
        description: 'Gửi bản PDF nhẹ cho sinh viên lưu offline và giữ bản nguồn `.md` để cập nhật học kỳ sau.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Sinh bản nháp slide Markdown từ đề cương',
        phase: 'Biên soạn nội dung',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt tạo slide Marp ngắn gọn, dễ giảng dạy',
        formulaTags: ['Vai trò', 'Cấu trúc', 'Ràng buộc'],
        promptTemplate: `Hãy chuyển đề cương bài giảng sau thành 8 slide chuẩn Marp Markdown:\n[Dán đề cương của bạn]\nYêu cầu:\n- Dòng đầu có YAML header: marp: true, theme: gaia, paginate: true.\n- Ngăn cách mỗi slide bằng dòng ---.\n- Mỗi slide tối đa 4 gạch đầu dòng, mỗi ý dưới 15 từ.`,
        inputSummary: 'Sao chép kết quả vào một file mới đặt tên `bai-giang-01.md`.',
        agentActions: 'Tự động chia nhịp bài giảng và định dạng tiêu đề rõ ràng.',
        humanActions: 'Bổ sung ví dụ thực tế Việt Nam hoặc bài tập tình huống ngay cuối deck.',
        doneSignal: 'File `.md` hiển thị đầy đủ các slide khi mở cửa sổ Preview.',
      },
      {
        stepNumber: '②',
        title: 'Tùy chỉnh chủ đề & bố cục trong Marp for VS Code',
        phase: 'Định dạng nhất quán',
        targetInput: 'manual',
        inputSummary: 'Bấm biểu tượng Open Preview to the Side trong VS Code để xem giao diện thật ngay khi sửa chữ.',
        agentActions: 'Tự áp dụng typography, khoảng lề và số trang thống nhất toàn bộ deck.',
        humanActions: 'Có thể đổi `theme: default` hoặc `uncover` để chọn phong cách phù hợp môn học.',
        doneSignal: 'Không có slide nào bị tràn chữ xuống đáy khung.',
      },
      {
        stepNumber: '③',
        title: 'Xuất file PDF/PPTX gửi sinh viên',
        phase: 'Xuất bản học liệu',
        targetInput: 'manual',
        inputSummary: 'Bấm biểu tượng Marp trên góc phải thanh công cụ → Export Slide Deck → chọn PDF hoặc PPTX (editable).',
        agentActions: 'Đóng gói font chữ và hình ảnh vào 1 file duy nhất sẵn sàng trình chiếu.',
        humanActions: 'Giữ lại file `.md` gốc trong thư mục môn học để năm sau chỉ sửa text là xong.',
        doneSignal: 'Có file PDF/PPTX sắc nét sẵn sàng chiếu trên lớp và đăng LMS.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Slide tự động',
        title: 'Soạn bài giảng nhanh gấp 5 lần với Marp & AI',
        bullets: [
          { label: 'Chữ trước, đẹp sau', detail: 'Tập trung 100% vào logic bài học thay vì căn chỉnh hộp chữ.', tone: 'teal' },
          { label: 'Đổi theme 1 dòng', detail: 'Toàn bộ 30 slide đổi màu và bố cục đồng loạt.', tone: 'navy' },
          { label: 'Xuất PDF/PPTX', detail: 'Đa dạng định dạng cho giảng dạy và lưu trữ offline.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Marp và Slidev chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'quay-video-bai-giang-elearning-chuyen-nghiep-voi-obs-studio-va-handbrake',
    slug: 'quay-video-bai-giang-elearning-chuyen-nghiep-voi-obs-studio-va-handbrake',
    title: 'Quay video bài giảng e-learning sắc nét và nén nhẹ file tải lên LMS với OBS Studio & HandBrake',
    excerpt:
      'Ghi hình đồng thời màn hình slide + camera góc nhỏ (Picture-in-Picture) bằng OBS Studio miễn phí không dính watermark, sau đó nén giảm 60–80% dung lượng bằng HandBrake mà chữ vẫn rõ nét.',
    prerequisites:
      'Máy Windows/macOS đã cài OBS Studio và HandBrake (miễn phí, mã nguồn mở); micro và webcam cơ bản (nếu muốn hiện hình giảng viên).',
    readTime: '6 phút đọc · 25 phút thực hành',
    track: 'office-research',
    level: 'Giảng dạy & Học liệu',
    difficulty: 'beginner',
    durationMinutes: 25,
    runMode: 'offline',
    audience: ['Giảng viên', 'Chuyên viên đào tạo', 'Người làm khóa học'],
    outcomeTag: 'Video bài giảng MP4 sắc nét, không watermark, dung lượng nhẹ dễ đăng LMS',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['OBS Studio', 'HandBrake', 'Video bài giảng'],
    relatedResourceSlugs: ['obs-studio', 'handbrake'],
    goldenRules: [
      {
        title: 'Luôn quay thử 15 giây để kiểm tra âm thanh micro trước khi giảng thật',
        detail: 'Sinh viên có thể chịu được hình hơi mờ, nhưng rất khó học tiếp nếu tiếng bị rè hoặc nhỏ quá.',
      },
    ],
    homeChecklist: [
      'Cài đặt OBS Studio và HandBrake bản chính thức.',
      'Chuẩn bị sẵn 1 bộ slide và chọn sẵn thư mục lưu video trên ổ cứng còn trống dung lượng.',
    ],
    steps: [
      {
        title: 'Bước ①: Dựng cảnh (Scene) gồm Màn hình Slide + Webcam + Micro',
        description: 'Thiết lập một lần duy nhất để mọi bài giảng sau chỉ cần bấm Start Recording.',
      },
      {
        title: 'Bước ②: Ghi hình dạng `.mkv` an toàn & tự chuyển sang `.mp4`',
        description: 'Tránh mất trắng cả buổi quay nếu máy lỡ cúp điện hay treo giữa chừng.',
      },
      {
        title: 'Bước ③: Nén nhẹ video bằng HandBrake giữ nét chữ trên slide',
        description: 'Giảm dung lượng từ 1 GB xuống còn ~150 MB để sinh viên xem mượt cả trên 4G.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Cấu hình Scene giảng dạy trong OBS Studio',
        phase: 'Thiết lập phòng thu',
        targetInput: 'manual',
        inputSummary: 'Trong khung Sources bấm dấu "+" thêm Display Capture (hoặc Window Capture) và Video Capture Device; kéo webcam gọn về góc dưới bên phải.',
        agentActions: 'Tự trộn hình slide, camera giảng viên và âm thanh micro theo thời gian thực.',
        humanActions: 'Thêm bộ lọc Noise Suppression trên kênh Mic/Aux để giảm tiếng quạt máy/điều hòa.',
        doneSignal: 'Khung xem trước rõ chữ trên slide, webcam gọn gàng, thanh âm thanh nhảy mức xanh/vàng.',
      },
      {
        stepNumber: '②',
        title: 'Bật lưu định dạng MKV và tự đóng gói MP4',
        phase: 'Ghi hình an toàn',
        targetInput: 'manual',
        inputSummary: 'Vào Settings → Output → Recording Format chọn `mkv`; vào Advanced → tích "Automatically remux to mp4".',
        agentActions: 'Bảo vệ file ghi hình an toàn và tự xuất bản `.mp4` ngay khi bạn bấm Stop Recording.',
        humanActions: 'Bấm Start Recording, giảng thử 15 giây rồi mở lại nghe kiểm tra độ rõ.',
        doneSignal: 'File `.mp4` phát mượt, đồng bộ hình và tiếng chuẩn xác.',
      },
      {
        stepNumber: '③',
        title: 'Nén gọn dung lượng bằng HandBrake trước khi tải lên LMS',
        phase: 'Tối ưu đăng tải',
        targetInput: 'manual',
        inputSummary: 'Mở file `.mp4` trong HandBrake → chọn Preset `Fast 1080p30` (hoặc `720p30` cho slide tĩnh) → tab Video chỉnh RF khoảng 24–26 → Start Encode.',
        agentActions: 'Loại bỏ dữ liệu hình thừa ở các khung slide đứng yên, giảm mạnh kích thước file.',
        humanActions: 'Mở file sau nén kiểm tra chữ nhỏ trên slide vẫn đọc rõ nét.',
        doneSignal: 'Video dung lượng nhẹ, tải lên Moodle/LMS nhanh chóng.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Sản xuất e-learning',
        title: 'Quay sắc nét + nén gọn nhẹ = trải nghiệm học tập mượt mà',
        bullets: [
          { label: 'Miễn phí 100%', detail: 'Không logo chìm, không giới hạn thời gian ghi hình.', tone: 'teal' },
          { label: 'An toàn với MKV', detail: 'Không mất file kể cả khi mất điện đột ngột.', tone: 'navy' },
          { label: 'HandBrake nén sâu', detail: 'Giảm 60–80% dung lượng mà slide vẫn sắc nét.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu OBS Studio và HandBrake chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'viet-bang-trang-va-cham-bai-pdf-truc-tiep-tren-man-hinh-voi-xournalpp-va-tldraw',
    slug: 'viet-bang-trang-va-cham-bai-pdf-truc-tiep-tren-man-hinh-voi-xournalpp-va-tldraw',
    title: 'Viết bảng trắng giảng bài và chấm chữa bài tập PDF trực tiếp với Xournal++ & tldraw',
    excerpt:
      'Thay thế phấn bảng truyền thống hoặc in hàng xấp bài PDF để chấm tay: viết chú thích, khoanh lỗi, ghi điểm bằng chuột/bút cảm ứng ngay trên PDF với Xournal++ và vẽ sơ đồ lớp học trên tldraw.',
    prerequisites:
      'Máy Windows/macOS/Linux đã cài Xournal++; trình duyệt web mở tldraw.com (tùy chọn bảng vẽ cộng tác).',
    readTime: '5 phút đọc · 15 phút thực hành',
    track: 'office-research',
    level: 'Giảng dạy & Lớp học',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'offline',
    audience: ['Giảng viên', 'Trợ giảng', 'Sinh viên'],
    outcomeTag: 'Bài giảng viết tay trực quan và bài chấm PDF sạch đẹp xuất lại cho sinh viên',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Xournal++', 'tldraw', 'Chấm bài PDF'],
    relatedResourceSlugs: ['xournalpp', 'tldraw'],
    goldenRules: [
      {
        title: 'Luôn xuất sang file PDF mới khi trả bài đã chấm cho sinh viên',
        detail: 'Giữ file `.xopp` gốc để dễ sửa điểm nếu phúc khảo, và gửi file PDF đã "flatten" để sinh viên xem được trên mọi điện thoại.',
      },
    ],
    homeChecklist: [
      'Cài đặt Xournal++ từ trang chủ chính thức.',
      'Chuẩn bị 1 file PDF bài tập hoặc slide cần ghi chú giảng trực tiếp.',
    ],
    steps: [
      {
        title: 'Bước ①: Mở file PDF bài giảng hoặc bài nộp trong Xournal++',
        description: 'Tạo lớp ghi chú viết tay chồng lên tài liệu gốc mà không làm hỏng file ban đầu.',
      },
      {
        title: 'Bước ②: Dùng bút màu, highlighter và công cụ hình học để chữa bài',
        description: 'Nhanh chóng khoanh lỗi, chèn công thức LaTeX hoặc thêm trang giấy trắng giảng mở rộng.',
      },
      {
        title: 'Bước ③: Xuất PDF trả bài & dùng tldraw khi cần thảo luận nhóm trực tuyến',
        description: 'Xuất PDF trong 1 giây hoặc gửi link bảng vẽ vô hạn tldraw cho sinh viên cùng ghi ý tưởng.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Nạp PDF vào Xournal++ và chọn nền giấy phù hợp',
        phase: 'Mở tài liệu',
        targetInput: 'manual',
        inputSummary: 'Mở Xournal++ → File → Open → chọn file PDF bài tập/slide. Bạn có thể bấm Page → Insert Page After để chèn thêm trang kẻ ô vuông.',
        agentActions: 'Hiển thị sắc nét trang PDF và hỗ trợ nhận lực nhấn bút cảm ứng (nếu có).',
        humanActions: 'Thiết lập nhanh 3 màu bút: Đỏ (chấm lỗi), Xanh dương (gợi ý), Vàng (highlight).',
        doneSignal: 'Trang PDF mở mượt sẵn sàng viết/chú thích ngay.',
      },
      {
        stepNumber: '②',
        title: 'Ghi chú giảng bài hoặc khoanh lỗi bài làm sinh viên',
        phase: 'Giảng & chấm chữa',
        targetInput: 'manual',
        inputSummary: 'Dùng phím tắt bút/tẩy/chữ để viết tay, vẽ mũi tên thẳng hoặc gõ ô nhận xét điểm số trực tiếp cạnh câu trả lời.',
        agentActions: 'Lưu toàn bộ nét viết vào layer riêng dễ hoàn tác hoặc ẩn/hiện.',
        humanActions: 'Lưu file nguồn `.xopp` nếu còn cần quay lại chỉnh sửa nhận xét.',
        doneSignal: 'Bài chữa rõ ràng, dễ đọc hơn hẳn chữ viết tay scan mờ.',
      },
      {
        stepNumber: '③',
        title: 'Xuất file PDF trả bài và cộng tác nhanh trên tldraw',
        phase: 'Chia sẻ lớp học',
        targetInput: 'manual',
        inputSummary: 'Trong Xournal++ chọn File → Export as PDF. Khi cần brainstorm nhóm trên lớp online, mở tldraw.com và chia sẻ màn hình hoặc link bảng vẽ.',
        agentActions: 'Hợp nhất toàn bộ nét chấm chữa vào PDF chuẩn tương thích mọi thiết bị.',
        humanActions: 'Đặt tên file rõ MSSV (vd: `2400123-da-cham.pdf`) trước khi gửi trả sinh viên.',
        doneSignal: 'Sinh viên mở ngay bài đã chấm sắc nét trên cả laptop lẫn điện thoại.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Giảng dạy trực quan',
        title: 'Chấm bài không giấy và viết bảng trắng mượt mà',
        bullets: [
          { label: 'Chấm thẳng trên PDF', detail: 'Khoanh lỗi, ghi điểm và gõ nhận xét ngay cạnh bài làm.', tone: 'teal' },
          { label: 'Chèn trang giải nhanh', detail: 'Thêm giấy kẻ ô vuông giữa slide bất kỳ lúc nào.', tone: 'navy' },
          { label: 'tldraw vô hạn', detail: 'Phác thảo sơ đồ lớp học nhanh ngay trên trình duyệt.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Xournal++ và tldraw chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tao-ngan-hang-cau-hoi-trac-nghiem-va-nhap-hang-loat-vao-moodle-voi-ai',
    slug: 'tao-ngan-hang-cau-hoi-trac-nghiem-va-nhap-hang-loat-vao-moodle-voi-ai',
    title: 'Tự động tạo ngân hàng câu hỏi trắc nghiệm chuẩn GIFT/XML bằng AI và nhập hàng loạt vào Moodle',
    excerpt:
      'Tiết kiệm hàng giờ nhập từng câu hỏi tay trên LMS: dùng AI biên soạn bộ câu hỏi theo đúng chuẩn Bloom và định dạng GIFT (.txt) để nhập 30–50 câu vào Moodle chỉ trong 10 giây.',
    prerequisites:
      'Tài khoản giảng viên trên Moodle (hoặc Canvas LMS hỗ trợ nhập QTI); tài liệu/chương bài giảng gốc để làm nguồn ra đề.',
    readTime: '6 phút đọc · 20 phút thực hành',
    track: 'automation',
    level: 'Giảng dạy & Đánh giá',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'hybrid',
    audience: ['Giảng viên', 'Trợ giảng', 'Cán bộ khảo thí'],
    outcomeTag: 'File câu hỏi chuẩn GIFT nhập thẳng 30–50 câu vào Question Bank Moodle',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Moodle', 'Canvas LMS', 'AI tạo đề'],
    relatedResourceSlugs: ['moodle', 'canvas-lms'],
    goldenRules: [
      {
        title: 'Giảng viên luôn thẩm định lại đáp án đúng trước khi mở đề cho sinh viên',
        detail: 'AI rất giỏi tạo phương án nhiễu và format GIFT, nhưng chỉ giảng viên mới đảm bảo tính chính xác chuyên môn và độ khó phù hợp.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị tóm tắt nội dung 1 chương bài giảng (khoảng 1–2 trang) để AI bám sát khi ra câu hỏi.',
      'Mở sẵn mục Question Bank trong khóa học Moodle.',
    ],
    steps: [
      {
        title: 'Bước ①: Dùng AI sinh câu hỏi trắc nghiệm đúng cú pháp GIFT',
        description: 'Chỉ định rõ mức độ (Nhớ, Hiểu, Vận dụng), số lượng câu và ký hiệu đáp án đúng `=` / sai `~`.',
      },
      {
        title: 'Bước ②: Rà soát đáp án & lưu file mã hóa UTF-8 (`.txt`)',
        description: 'Đọc nhanh kiểm chứng chuyên môn, sau đó lưu dưới dạng text thuần UTF-8 để giữ nguyên dấu tiếng Việt.',
      },
      {
        title: 'Bước ③: Import 1 lần vào Question Bank trên Moodle',
        description: 'Tạo đề kiểm tra ngẫu nhiên (Random Question) từ kho câu hỏi vừa nhập để chống chép bài.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Dùng Prompt xuất đúng cú pháp Moodle GIFT',
        phase: 'Biên soạn câu hỏi',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt tạo 10 câu trắc nghiệm chuẩn Moodle GIFT',
        formulaTags: ['Nguồn', 'Mức độ', 'Định dạng GIFT'],
        promptTemplate: `Dựa hoàn toàn vào nội dung chương học dưới đây, hãy tạo 10 câu hỏi trắc nghiệm (4 lựa chọn, 1 đáp án đúng, phân bổ đều mức Hiểu và Vận dụng) theo đúng định dạng Moodle GIFT:
::C01:: Nội dung câu hỏi {
=Đáp án đúng #Giải thích ngắn vì sao đúng
~Đáp án nhiễu 1 #Gợi ý ngắn
~Đáp án nhiễu 2 #Gợi ý ngắn
~Đáp án nhiễu 3 #Gợi ý ngắn
}
Chỉ trả về khối văn bản GIFT sạch.`,
        inputSummary: 'Dán nội dung tóm tắt chương học ngay dưới prompt trên.',
        agentActions: 'Tự sinh câu hỏi, phương án nhiễu hợp lý, giải thích và cú pháp GIFT chuẩn.',
        humanActions: 'Đọc rà từng câu, đặc biệt kiểm tra dấu `=` chỉ xuất hiện ở duy nhất 1 đáp án đúng.',
        doneSignal: 'Bộ câu hỏi đúng chuyên môn và đúng hoàn toàn cú pháp GIFT.',
      },
      {
        stepNumber: '②',
        title: 'Lưu thành file .txt chuẩn mã hóa UTF-8',
        phase: 'Kiểm tra tệp nhập',
        targetInput: 'manual',
        inputSummary: 'Dán toàn bộ câu hỏi vào Notepad (hoặc VS Code) → Save As → chọn Encoding: UTF-8 → đặt tên `chuong-01-gift.txt`.',
        agentActions: 'Giữ nguyên toàn bộ dấu tiếng Việt và ký tự xuống dòng sạch.',
        humanActions: 'Chắc chắn mỗi câu cách nhau đúng 1 dòng trống.',
        doneSignal: 'Có file `chuong-01-gift.txt` lưu trên máy.',
      },
      {
        stepNumber: '③',
        title: 'Nhập hàng loạt vào Moodle Question Bank',
        phase: 'Đưa lên LMS',
        targetInput: 'manual',
        inputSummary: 'Mở Moodle → Question Bank → Import → chọn "GIFT format" → chọn Category chương tương ứng → tải file `.txt` → Import.',
        agentActions: 'Tự động tạo đủ 10 (hoặc 50) câu hỏi kèm phần phản hồi giải thích.',
        humanActions: 'Bấm Preview ngẫu nhiên 2–3 câu để chắc chắn hiển thị đẹp rồi mới đưa vào Quiz.',
        doneSignal: 'Toàn bộ câu hỏi xuất hiện gọn gàng trong đúng Category ngân hàng đề.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Tự động hóa khảo thí',
        title: 'Nhập 50 câu trắc nghiệm vào Moodle chỉ trong 10 giây',
        bullets: [
          { label: 'Chuẩn GIFT sạch', detail: 'Dùng dấu = và ~ đơn giản, cực ít lỗi khi import.', tone: 'teal' },
          { label: 'Kèm phản hồi', detail: 'Sinh viên làm xong thấy ngay giải thích ngắn từng câu.', tone: 'navy' },
          { label: 'Giảng viên duyệt cuối', detail: 'Luôn kiểm tra lại đáp án đúng trước khi mở thi.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Moodle GIFT format và Canvas LMS chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'to-chuc-thi-trac-nghiem-phong-may-chong-gian-lan-voi-safe-exam-browser',
    slug: 'to-chuc-thi-trac-nghiem-phong-may-chong-gian-lan-voi-safe-exam-browser',
    title: 'Tổ chức thi trắc nghiệm trực tuyến an toàn tại phòng máy với Safe Exam Browser',
    excerpt:
      'Khóa chặt máy tính sinh viên thành màn hình làm bài thi duy nhất trong suốt giờ kiểm tra: chặn mở tab Google/ChatGPT, chặn Alt+Tab, chụp màn hình và copy–paste khi tích hợp trực tiếp với Moodle Quiz.',
    prerequisites:
      'Phòng máy Windows/macOS đã cài Safe Exam Browser (SEB); bài kiểm tra Quiz đã tạo sẵn trên Moodle.',
    readTime: '6 phút đọc · 25 phút thực hành',
    track: 'office-research',
    level: 'Giảng dạy & Đánh giá',
    difficulty: 'intermediate',
    durationMinutes: 25,
    runMode: 'offline',
    audience: ['Giảng viên', 'Cán bộ khảo thí', 'Quản trị LMS'],
    outcomeTag: 'Kỳ thi trắc nghiệm phòng máy khóa an toàn trình duyệt, không cần phần mềm trả phí',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Safe Exam Browser', 'Moodle', 'Khảo thí số'],
    relatedResourceSlugs: ['safe-exam-browser', 'moodle'],
    goldenRules: [
      {
        title: 'Luôn đặt mật khẩu thoát (Quit Password) và chạy thử trên 1 máy trước giờ thi',
        detail: 'Thử nghiệm luồng vào thi → nộp bài → thoát SEB trên đúng máy phòng thi giúp tránh lúng túng khi có 50 sinh viên cùng bấm.',
      },
    ],
    homeChecklist: [
      'Đảm bảo phòng máy đã cài cùng phiên bản Safe Exam Browser (SEB).',
      'Bài Quiz trên Moodle đã bật sẵn thời gian mở/đóng và xáo trộn câu hỏi/đáp án.',
    ],
    steps: [
      {
        title: 'Bước ①: Bật chế độ Safe Exam Browser trong cài đặt Moodle Quiz',
        description: 'Cho phép Moodle tự sinh file cấu hình `.seb` gọn nhẹ ngay trong phần cài đặt bài thi.',
      },
      {
        title: 'Bước ②: Thiết lập mật khẩu thoát & giới hạn thao tác hệ thống',
        description: 'Chặn chuyển ứng dụng, chụp màn hình và đảm bảo sinh viên chỉ truy cập đúng trang thi.',
      },
      {
        title: 'Bước ③: Chạy thử toàn bộ quy trình vào thi → nộp bài → thoát',
        description: 'Kiểm tra nút "Quit Safe Exam Browser" hiện ra đúng sau khi nộp bài xong.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Kích hoạt tích hợp SEB ngay trên Moodle Quiz',
        phase: 'Cấu hình đề thi',
        targetInput: 'manual',
        inputSummary: 'Vào Settings của Quiz → mục "Safe Exam Browser" → chọn "Yes – Configure manually".',
        agentActions: 'Tự sinh nút "Launch Safe Exam Browser" và file cấu hình `.seb` ngay trên trang bài thi.',
        humanActions: 'Bật hiển thị nút thoát (Show Safe Exam Browser quit button) sau khi sinh viên nộp bài.',
        doneSignal: 'Trang Quiz hiển thị yêu cầu mở bằng Safe Exam Browser.',
      },
      {
        stepNumber: '②',
        title: 'Đặt Quit Password và kiểm soát quyền màn hình',
        phase: 'Bảo mật phòng thi',
        targetInput: 'manual',
        inputSummary: 'Trong phần cấu hình SEB, đặt "Quit password" (chỉ giám thị giữ để hỗ trợ máy sự cố) và tắt quyền capture screen.',
        agentActions: 'Khóa Alt+Tab, phím Windows, clipboard copy/paste và các tab trình duyệt ngoài.',
        humanActions: 'Lưu ghi chú mật khẩu thoát riêng ra giấy hoặc điện thoại giám thị trước giờ thi.',
        doneSignal: 'Mở file `.seb` sẽ tự khóa toàn màn hình vào đúng trang đăng nhập thi.',
      },
      {
        stepNumber: '③',
        title: 'Kiểm thử thực tế trên 1 máy sinh viên trước buổi thi',
        phase: 'Chạy thử nghiệm',
        targetInput: 'manual',
        inputSummary: 'Dùng tài khoản sinh viên thử đăng nhập → Launch SEB → làm 1 câu → nộp bài → bấm nút Quit.',
        agentActions: 'Khôi phục màn hình desktop bình thường ngay sau khi thoát SEB.',
        humanActions: 'Chuẩn bị thêm hướng dẫn 3 dòng trên bảng để sinh viên dễ thao tác khi bắt đầu.',
        doneSignal: 'Quy trình vào – làm – nộp – thoát diễn ra trơn tru 100%.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Thi cử an toàn',
        title: 'Khóa gọn phòng máy thi trắc nghiệm với Safe Exam Browser',
        bullets: [
          { label: 'Tích hợp sẵn Moodle', detail: 'Không cần cài đặt cấu hình phức tạp bên ngoài.', tone: 'teal' },
          { label: 'Chặn tab ngoài', detail: 'Ngăn mở AI, trình duyệt khác và phím tắt hệ thống.', tone: 'navy' },
          { label: 'Luôn chạy thử', detail: 'Test trước 1 máy sinh viên và ghi nhớ Quit Password.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Safe Exam Browser và Moodle chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'xay-dung-trang-web-giao-trinh-va-bai-tap-mon-hoc-mien-phi-voi-mkdocs-material',
    slug: 'xay-dung-trang-web-giao-trinh-va-bai-tap-mon-hoc-mien-phi-voi-mkdocs-material',
    title: 'Xuất bản trang web giáo trình, đề cương và bài tập môn học miễn phí với MkDocs Material',
    excerpt:
      'Gom toàn bộ đề cương, bài đọc hàng tuần, bài tập thực hành và hướng dẫn đồ án thành một website tài liệu môn học đẹp, tìm kiếm tức thì và host miễn phí trên GitHub Pages.',
    prerequisites:
      'Máy có Python 3.10+ và git; tài khoản GitHub miễn phí (nếu muốn xuất bản online cho sinh viên truy cập).',
    readTime: '7 phút đọc · 25 phút thực hành',
    track: 'automation',
    level: 'Giảng dạy & Học liệu',
    difficulty: 'intermediate',
    durationMinutes: 25,
    runMode: 'hybrid',
    audience: ['Giảng viên', 'Nhóm môn học', 'Sinh viên'],
    outcomeTag: 'Website giáo trình & bài tập môn học có tìm kiếm nhanh, miễn phí hosting',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['MkDocs Material', 'VitePress', 'GitHub Pages'],
    relatedResourceSlugs: ['mkdocs-material', 'vitepress'],
    goldenRules: [
      {
        title: 'Tổ chức mỗi buổi học thành 1 file Markdown đánh số rõ (`buoi-01.md`)',
        detail: 'Cách đặt tên đều đặn giúp thanh điều hướng bên trái sạch đẹp và dễ tái sử dụng cho học kỳ mới.',
      },
    ],
    homeChecklist: [
      'Cài đặt `mkdocs-material` qua pip.',
      'Chuẩn bị sẵn đề cương môn học và nội dung 1–2 buổi đầu tiên dưới dạng Markdown.',
    ],
    steps: [
      {
        title: 'Bước ①: Khởi tạo dự án MkDocs Material trong 1 phút',
        description: 'Cài thư viện và chạy `mkdocs new` để có ngay cấu trúc thư mục `docs/` chuẩn.',
      },
      {
        title: 'Bước ②: Sắp xếp mục lục bài giảng trong `mkdocs.yml`',
        description: 'Khai báo tên môn học, màu thương hiệu khoa và thanh menu theo từng tuần học.',
      },
      {
        title: 'Bước ③: Xem trước trên máy & xuất bản miễn phí lên GitHub Pages',
        description: 'Gửi duy nhất 1 đường link môn học cho cả lớp thay vì gửi hàng chục file đính kèm rời rạc.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Cài đặt và tạo kho giáo trình mới',
        phase: 'Khởi tạo',
        targetInput: 'powershell',
        promptTitle: 'Cài MkDocs Material và tạo website môn học',
        promptTemplate: `pip install mkdocs-material
mkdocs new mon-hoc-kinh-te-so
cd mon-hoc-kinh-te-so
mkdocs serve`,
        inputSummary: 'Mở `http://127.0.0.1:8000` trên trình duyệt để xem website chạy trực tiếp.',
        agentActions: 'Tự tải lại trình duyệt mỗi khi bạn chỉnh sửa file Markdown.',
        humanActions: 'Tạo thêm các file `buoi-01.md`, `buoi-02.md`, `bai-tap.md` trong thư mục `docs/`.',
        doneSignal: 'Trang web giáo trình hiện lên gọn gàng tại localhost:8000.',
      },
      {
        stepNumber: '②',
        title: 'Cấu hình thanh điều hướng và giao diện Material',
        phase: 'Tổ chức học phần',
        targetInput: 'manual',
        inputSummary: 'Mở file `mkdocs.yml`, đặt `theme: { name: material, language: vi }` và khai báo danh sách `nav:` trỏ tới từng buổi học.',
        agentActions: 'Tự sinh ô tìm kiếm tức thì toàn văn không cần cài đặt thêm máy chủ.',
        humanActions: 'Dùng hộp ghi chú (`!!! note`, `!!! tip`) để làm nổi bật hạn nộp bài tập.',
        doneSignal: 'Mục lục bên trái và ô tìm kiếm hoạt động trơn tru trên cả màn hình điện thoại.',
      },
      {
        stepNumber: '③',
        title: 'Xuất bản trực tuyến bằng GitHub Pages',
        phase: 'Phát hành học liệu',
        targetInput: 'powershell',
        promptTitle: 'Đẩy website giáo trình lên GitHub Pages',
        promptTemplate: `mkdocs gh-deploy`,
        inputSummary: 'Sau khi đẩy repo lên GitHub, chạy lệnh trên để tự đóng gói HTML và xuất bản miễn phí.',
        agentActions: 'Xây dựng toàn bộ trang tĩnh tối ưu tốc độ tải và đẩy lên nhánh `gh-pages`.',
        humanActions: 'Ghim duy nhất đường link trang môn học lên đầu khóa Moodle hoặc nhóm lớp.',
        doneSignal: 'Sinh viên tra cứu đề cương và bài tập mọi lúc trên điện thoại/laptop.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Học liệu số mở',
        title: 'Một đường link duy nhất cho cả môn học với MkDocs Material',
        bullets: [
          { label: 'Tìm kiếm siêu nhanh', detail: 'Sinh viên gõ từ khóa là ra ngay đúng buổi học.', tone: 'teal' },
          { label: 'Hosting miễn phí', detail: 'Chạy bền bỉ trên GitHub Pages không lo tốn chi phí.', tone: 'navy' },
          { label: 'Dễ cập nhật', detail: 'Sửa 1 dòng Markdown là cả lớp thấy bản mới nhất.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu MkDocs Material và VitePress chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tao-giong-doc-thuyet-minh-bai-giang-tieng-viet-va-tieng-anh-voi-edge-tts-va-audacity',
    slug: 'tao-giong-doc-thuyet-minh-bai-giang-tieng-viet-va-tieng-anh-voi-edge-tts-va-audacity',
    title: 'Tạo giọng đọc thuyết minh bài giảng tự động & lọc tạp âm micro với Edge-TTS và Audacity',
    excerpt:
      'Chuyển kịch bản bài học thành file âm thanh MP3 giọng đọc tự nhiên (tiếng Việt/Anh) bằng Edge-TTS kèm phụ đề đồng bộ, hoặc dùng Audacity lọc sạch tiếng ồn cho bản thu giọng thật.',
    prerequisites:
      'Máy có Python/pip (để chạy `edge-tts`) và phần mềm miễn phí Audacity; 1 đoạn kịch bản bài giảng ngắn.',
    readTime: '6 phút đọc · 20 phút thực hành',
    track: 'automation',
    level: 'Giảng dạy & Học liệu',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'hybrid',
    audience: ['Giảng viên', 'Người làm e-learning', 'Sinh viên'],
    outcomeTag: 'File thuyết minh MP3 rõ nét kèm phụ đề .srt khớp từng câu',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Edge-TTS', 'Audacity', 'Âm thanh bài giảng'],
    relatedResourceSlugs: ['edge-tts', 'audacity'],
    goldenRules: [
      {
        title: 'Luôn ghi rõ nếu dùng giọng đọc tổng hợp trong học liệu chính thức',
        detail: 'Chèn dấu câu (phẩy, chấm, xuống dòng) hợp lý trong kịch bản giúp giọng đọc ngắt nghỉ tự nhiên hơn.',
      },
    ],
    homeChecklist: [
      'Cài đặt `edge-tts` qua pip và tải Audacity bản chính thức.',
      'Chuẩn bị sẵn 1 đoạn văn bản thuyết minh (khoảng 100–200 từ).',
    ],
    steps: [
      {
        title: 'Bước ①: Cài đặt Edge-TTS và xem danh sách giọng đọc Việt/Anh',
        description: 'Chọn đúng giọng nam/nữ tự nhiên phù hợp tông bài giảng học thuật.',
      },
      {
        title: 'Bước ②: Xuất đồng thời file âm thanh MP3 và phụ đề `.srt`',
        description: 'Tiết kiệm hàng giờ gõ phụ đề thủ công khi dựng video e-learning.',
      },
      {
        title: 'Bước ③: Làm sạch tạp âm & cân bằng âm lượng trong Audacity',
        description: 'Dùng Noise Reduction và Normalize để bản thu êm tai trên cả tai nghe lẫn loa lớp.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Cài đặt edge-tts và kiểm tra giọng tiếng Việt',
        phase: 'Chọn giọng đọc',
        targetInput: 'powershell',
        promptTitle: 'Cài edge-tts và liệt kê giọng tiếng Việt',
        promptTemplate: `pip install edge-tts
edge-tts --list-voices | findstr vi-VN`,
        inputSummary: 'Lệnh sẽ hiển thị các giọng tiếng Việt tự nhiên như `vi-VN-HoaiMyNeural` và `vi-VN-NamMinhNeural`.',
        agentActions: 'Truy vấn danh sách giọng đọc neural hiện có từ Edge-TTS.',
        humanActions: 'Ghi nhớ tên giọng phù hợp với phong cách khóa học.',
        doneSignal: 'Thấy danh sách tên giọng `vi-VN-*` hiển thị rõ ràng.',
      },
      {
        stepNumber: '②',
        title: 'Chuyển file kịch bản thành MP3 + phụ đề SRT',
        phase: 'Sinh thuyết minh',
        targetInput: 'powershell',
        promptTitle: 'Xuất file MP3 và phụ đề đồng bộ từ file text',
        promptTemplate: `edge-tts --voice vi-VN-NamMinhNeural --file kich-ban.txt --write-media thuyet-minh.mp3 --write-subtitles thuyet-minh.srt`,
        inputSummary: 'Đảm bảo file `kich-ban.txt` lưu mã hóa UTF-8 để đọc chuẩn dấu tiếng Việt.',
        agentActions: 'Tự đọc kịch bản, xuất âm thanh mượt và căn sẵn mốc thời gian trong file `.srt`.',
        humanActions: 'Nghe kiểm tra cách đọc các từ viết tắt tiếng Anh (nếu cần thì viết phiên âm rõ hơn).',
        doneSignal: 'Có cặp file `thuyet-minh.mp3` và `thuyet-minh.srt` khớp thời gian.',
      },
      {
        stepNumber: '③',
        title: 'Lọc tạp âm & chuẩn hóa âm lượng bằng Audacity',
        phase: 'Hậu kỳ âm thanh',
        targetInput: 'manual',
        inputSummary: 'Nếu tự thu giọng thật: mở file trong Audacity → bôi chọn 2 giây im lặng → Effect → Noise Removal and Repair → Noise Reduction (Get Noise Profile) → áp dụng cho toàn bộ track → Normalize (-1 dB).',
        agentActions: 'Loại bỏ tiếng ù quạt máy và nâng âm lượng giọng nói đều đặn.',
        humanActions: 'Xuất file cuối cùng (File → Export Audio → MP3) để ghép vào slide/video.',
        doneSignal: 'Bản âm thanh sạch tiếng ồn, nghe rõ ràng trên mọi thiết bị.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Âm thanh e-learning',
        title: 'Thuyết minh tự nhiên + phụ đề tự động chỉ bằng 1 dòng lệnh',
        bullets: [
          { label: 'Giọng Việt tự nhiên', detail: 'Tùy chọn giọng nam/nữ neural rõ chữ dễ nghe.', tone: 'teal' },
          { label: 'Tự sinh phụ đề .srt', detail: 'Khớp sẵn mốc thời gian để đưa thẳng vào video.', tone: 'navy' },
          { label: 'Audacity lọc ồn', detail: 'Xử lý nhanh tiếng rè cho các bản thu giọng thật.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Edge-TTS và Audacity chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'to-chuc-lop-hoc-truc-tuyen-va-chot-lich-huong-dan-sinh-vien-voi-jitsi-meet-va-rallly',
    slug: 'to-chuc-lop-hoc-truc-tuyen-va-chot-lich-huong-dan-sinh-vien-voi-jitsi-meet-va-rallly',
    title: 'Mở lớp học trực tuyến không giới hạn thời gian & chốt lịch họp nhóm với Jitsi Meet và Rallly',
    excerpt:
      'Không còn cảnh bị ngắt phòng họp sau 40 phút hay nhắn tin qua lại hàng chục lượt để chọn giờ sửa bài: tạo link họp tức thì với Jitsi Meet và bỏ phiếu giờ rảnh nhanh với Rallly.',
    prerequisites:
      'Trình duyệt web trên laptop/điện thoại (không bắt buộc cài phần mềm hay tạo tài khoản để tham gia).',
    readTime: '5 phút đọc · 15 phút thực hành',
    track: 'office-research',
    level: 'Giảng dạy & Lớp học',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'hybrid',
    audience: ['Giảng viên', 'Sinh viên', 'Nhóm nghiên cứu'],
    outcomeTag: 'Link phòng họp mở nhanh không giới hạn giờ & bảng bình chọn lịch rảnh rõ ràng',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Jitsi Meet', 'Rallly', 'Lớp học trực tuyến'],
    relatedResourceSlugs: ['jitsi-meet', 'rallly'],
    goldenRules: [
      {
        title: 'Luôn đặt tên phòng họp khó đoán và bật Lobby khi dạy lớp đông',
        detail: 'Tránh đặt tên chung chung kiểu `lop1` hoặc `meeting`; hãy thêm mã học phần và ngày để tránh người lạ vào nhầm.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị sẵn 3–4 khung giờ trống dự kiến để tạo khảo sát chốt lịch.',
      'Kiểm tra nhanh micro và chia sẻ màn hình trên trình duyệt.',
    ],
    steps: [
      {
        title: 'Bước ①: Tạo bình chọn chọn giờ họp/hướng dẫn trên Rallly',
        description: 'Gửi 1 link duy nhất để nhóm sinh viên tích chọn khung giờ tham gia được.',
      },
      {
        title: 'Bước ②: Tạo phòng họp Jitsi Meet bảo mật không giới hạn thời lượng',
        description: 'Sinh viên bấm link là vào thẳng trên trình duyệt mà không cần cài ứng dụng nặng.',
      },
      {
        title: 'Bước ③: Dùng chia sẻ màn hình, giơ tay và ghi chú chung trong buổi học',
        description: 'Bật chế độ Lobby và tắt mic hàng loạt giúp buổi sửa khóa luận diễn ra trật tự.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Chốt giờ rảnh của cả nhóm trong 1 phút bằng Rallly',
        phase: 'Xếp lịch thông minh',
        targetInput: 'manual',
        inputSummary: 'Truy cập Rallly → Create a poll → nhập tên buổi họp (vd: "Sửa đề cương nhóm 3") → chọn 3–5 khung giờ đề xuất → gửi link cho sinh viên.',
        agentActions: 'Tự thống kê khung giờ có đông thành viên chọn "Yes" nhất.',
        humanActions: 'Bấm chốt lịch chính thức ngay khi đủ thành viên bình chọn.',
        doneSignal: 'Xác định được khung giờ chung mà không phải lướt hàng trăm tin nhắn nhóm.',
      },
      {
        stepNumber: '②',
        title: 'Mở phòng học trực tuyến Jitsi Meet và bật khóa Lobby',
        phase: 'Tạo phòng học',
        targetInput: 'manual',
        inputSummary: 'Mở `meet.jit.si` (hoặc server Jitsi của trường) → đặt tên phòng duy nhất (vd: `NTTU-KTS-Nhom3-2612`) → vào biểu tượng Security → bật Enable Lobby.',
        agentActions: 'Khởi tạo phòng họp video có chat, giơ tay và chia sẻ màn hình ngay trên trình duyệt.',
        humanActions: 'Chia sẻ link đúng cho nhóm đã chốt lịch.',
        doneSignal: 'Mọi thành viên tham gia mượt mà bằng laptop hoặc điện thoại.',
      },
      {
        stepNumber: '③',
        title: 'Điều phối lớp học & lưu biên bản ngắn',
        phase: 'Vận hành buổi họp',
        targetInput: 'manual',
        inputSummary: 'Dùng nút "Mute everyone" khi bắt đầu thuyết trình, khuyến khích dùng nút "Raise hand" và chia sẻ link ghi chú chung trong khung chat.',
        agentActions: 'Giữ đường truyền ổn định và tự động ưu tiên hình người đang phát biểu.',
        humanActions: 'Ghi nhanh 3 việc cần làm trước buổi họp sau ngay vào khung chat trước khi kết thúc.',
        doneSignal: 'Buổi hướng dẫn hoàn tất đúng giờ, rõ việc cần làm tiếp theo.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Họp & giảng dạy online',
        title: 'Hết cảnh out phòng 40 phút và rối lịch nhóm',
        bullets: [
          { label: 'Rallly chốt nhanh', detail: 'Một link bình chọn thay thế cả trăm tin nhắn hẹn giờ.', tone: 'teal' },
          { label: 'Jitsi không cài app', detail: 'Vào thẳng từ trình duyệt với chia sẻ màn hình rõ nét.', tone: 'navy' },
          { label: 'Lobby bảo mật', detail: 'Giảng viên duyệt người vào phòng và giữ trật tự dễ dàng.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Jitsi Meet và Rallly chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
];
