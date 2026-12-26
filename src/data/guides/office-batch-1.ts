import { Guide } from '../../types';

const DEFAULT_AUTHOR = {
  name: 'ThS. Trần Thanh Tùng',
  role: 'Phó Trưởng bộ môn Kinh tế số (NTTU) · Founder Vneconomics',
  profileUrl: '/founder',
};

export const officeBatch1Guides: Guide[] = [
  {
    id: 'xu-ly-pdf-hang-loat-gop-tach-nen-ky-so-voi-stirling-pdf',
    slug: 'xu-ly-pdf-hang-loat-gop-tach-nen-ky-so-voi-stirling-pdf',
    title: 'Xử lý PDF hàng loạt: Gộp, tách, nén & đóng dấu offline với Stirling PDF',
    excerpt:
      'Thay thế hoàn toàn các trang ghép/nén PDF online dễ lộ tài liệu bằng Stirling PDF chạy ngay trên máy cá nhân: gộp, tách, xoay, nén, chèn watermark chỉ bằng kéo thả.',
    prerequisites:
      'Máy Windows/macOS có Docker Desktop (hoặc bản cài Desktop của Stirling PDF); 2–3 file PDF mẫu để thử nghiệm.',
    readTime: '6 phút đọc · 15 phút thực hành',
    track: 'office-research',
    level: 'Văn phòng & Nghiên cứu',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'offline',
    audience: ['Nhân viên văn phòng', 'Kế toán', 'Giảng viên & Sinh viên'],
    outcomeTag: 'Gộp, tách, nén & đóng dấu hàng chục file PDF offline',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Stirling PDF', 'Docker / Trình duyệt'],
    relatedResourceSlugs: ['stirling-pdf'],
    goldenRules: [
      {
        title: 'Luôn giữ bản PDF gốc trước khi nén mạnh',
        detail: 'Chế độ nén dung lượng cao có thể làm mờ ảnh scan hoặc chữ ký; hãy lưu file xuất ra với tên mới thay vì ghi đè.',
      },
      {
        title: 'Không tải hợp đồng mật lên website PDF lạ',
        detail: 'Chạy Stirling PDF trên máy (localhost) giúp toàn bộ file hồ sơ, bảng lương, báo cáo không bao giờ rời khỏi máy tính.',
      },
    ],
    homeChecklist: [
      'Đã cài Docker Desktop hoặc tải bản desktop Stirling PDF từ kho chính thức.',
      'Chuẩn bị sẵn 2–3 file PDF mẫu (không chứa dữ liệu mật) để thử gộp và nén.',
    ],
    steps: [
      {
        title: 'Bước ①: Khởi chạy Stirling PDF trên máy cá nhân',
        description: 'Chạy một lệnh Docker duy nhất (hoặc mở app desktop) và truy cập http://localhost:8080.',
      },
      {
        title: 'Bước ②: Gộp, tách và xoay trang bằng kéo thả',
        description: 'Dùng công cụ Merge / Split / Rotate để sắp xếp lại bộ hồ sơ trong 30 giây.',
      },
      {
        title: 'Bước ③: Nén dung lượng & chèn watermark bảo vệ',
        description: 'Giảm dung lượng PDF gửi email dưới 5 MB và đóng dấu bản quyền/nội bộ cho file phát hành.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Khởi chạy Stirling PDF offline',
        phase: 'Cài đặt nhanh',
        targetInput: 'powershell',
        promptTitle: 'Chạy Stirling PDF bằng Docker (dán vào PowerShell)',
        promptTemplate: `docker run -d -p 8080:8080 --name stirling-pdf frooodle/s-pdf:latest`,
        inputSummary: 'Dán lệnh Docker để bật Stirling PDF trên trình duyệt máy cá nhân (chỉ tải image lần đầu).',
        agentActions: 'Tạo container nội bộ chạy tại cổng 8080, không gửi file ra bên ngoài.',
        humanActions: 'Mở trình duyệt vào http://localhost:8080 và chuyển giao diện sang ngôn ngữ quen thuộc.',
        doneSignal: 'Thấy lưới hơn 50 công cụ xử lý PDF ngay trên trình duyệt tại localhost:8080.',
        commandsSeen: ['docker run -d -p 8080:8080', 'http://localhost:8080'],
        troubleshooting: [
          {
            symptom: 'Port 8080 is already allocated',
            cause: 'Một ứng dụng khác đang dùng cổng 8080.',
            fix: 'Đổi cổng ngoài thành 8088 bằng tham số -p 8088:8080 rồi mở http://localhost:8088.',
          },
        ],
      },
      {
        stepNumber: '②',
        title: 'Gộp, tách và sắp xếp lại trang PDF',
        phase: 'Xử lý hàng loạt',
        targetInput: 'manual',
        inputSummary: 'Chọn tính năng Merge PDF hoặc Split PDF trên màn hình chính.',
        agentActions: 'Xử lý trực tiếp trên máy và tạo file tải xuống ngay lập tức.',
        humanActions: 'Kéo thả 2–3 file PDF vào khung, sắp xếp đúng thứ tự trang rồi bấm nút Merge/Download.',
        doneSignal: 'File PDF mới chứa đủ trang đúng thứ tự và mở mượt trên máy.',
      },
      {
        stepNumber: '③',
        title: 'Nén dung lượng gửi email & đóng dấu watermark',
        phase: 'Hoàn thiện hồ sơ',
        targetInput: 'manual',
        inputSummary: 'Mở công cụ Compress PDF để giảm dung lượng hoặc Add Watermark để ghi chữ "BẢN NHÁP / NỘI BỘ".',
        agentActions: 'Tối ưu hình ảnh nhúng trong PDF và áp lớp watermark lên toàn bộ trang.',
        humanActions: 'Chọn mức nén vừa phải (Optimize Level 2–3), tải file về và mở kiểm tra độ nét chữ ký.',
        doneSignal: 'Dung lượng file giảm rõ rệt mà chữ vẫn sắc nét khi phóng to 100%.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Bảo mật văn phòng',
        title: 'Vì sao nên dùng Stirling PDF thay cho web ghép PDF miễn phí?',
        bullets: [
          { label: '0 byte lên mạng', detail: 'Toàn bộ xử lý diễn ra tại localhost trên laptop của bạn.', tone: 'teal' },
          { label: 'Không giới hạn lượt', detail: 'Không bị chặn 2 file/ngày hay ép nâng cấp gói trả phí.', tone: 'navy' },
          { label: 'Đủ 50+ công cụ', detail: 'Gộp, tách, nén, xoay, đặt mật khẩu, OCR và chèn watermark.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Stirling PDF chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'bien-file-pdf-scan-thanh-van-ban-tim-kiem-duoc-voi-ocrmypdf',
    slug: 'bien-file-pdf-scan-thanh-van-ban-tim-kiem-duoc-voi-ocrmypdf',
    title: 'Biến PDF scan thành văn bản tìm kiếm được (Ctrl+F) với OCRmyPDF',
    excerpt:
      'Tự động thêm lớp văn bản tiếng Việt ẩn vào công văn, hợp đồng, giáo trình scan bằng OCRmyPDF và Tesseract để bạn có thể bôi đen copy chữ và tìm kiếm tức thì.',
    prerequisites:
      'Máy Windows/macOS có Python/Docker hoặc gói OCRmyPDF kèm bộ ngôn ngữ tiếng Việt (`vie`) của Tesseract; 1–2 file PDF scan mẫu.',
    readTime: '7 phút đọc · 20 phút thực hành',
    track: 'office-research',
    level: 'Văn phòng & Nghiên cứu',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'offline',
    audience: ['Hành chính - Nhân sự', 'Thư viện', 'Sinh viên & Giảng viên'],
    outcomeTag: 'PDF scan tiếng Việt có thể Ctrl+F và copy chữ',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['OCRmyPDF', 'Tesseract OCR', 'PowerShell'],
    relatedResourceSlugs: ['ocrmypdf', 'tesseract', 'paddleocr'],
    goldenRules: [
      {
        title: 'Luôn kiểm tra dấu tiếng Việt sau khi OCR',
        detail: 'Ảnh scan mờ hoặc bị nghiêng có thể làm sai số tiền hoặc tên riêng; luôn đối chiếu lại với ảnh gốc ở các con số quan trọng.',
      },
      {
        title: 'Dùng --skip-text để không làm hỏng PDF đã có chữ',
        detail: 'Cờ --skip-text giúp công cụ chỉ OCR những trang là ảnh scan, giữ nguyên trang văn bản sắc nét.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị 1 file PDF scan (dạng ảnh không bôi đen chữ được).',
      'Đảm bảo đã cài OCRmyPDF và gói ngôn ngữ tiếng Việt (vie) cho Tesseract.',
    ],
    steps: [
      {
        title: 'Bước ①: Chạy lệnh OCR thêm lớp chữ tiếng Việt',
        description: 'Thêm cờ `-l vie+eng` để nhận diện chính xác cả tài liệu song ngữ Việt – Anh.',
      },
      {
        title: 'Bước ②: Xử lý tự động cả thư mục file scan',
        description: 'Dùng vòng lặp PowerShell quét hàng loạt công văn trong 1 lần chạy.',
      },
      {
        title: 'Bước ③: Kiểm thử Ctrl+F và copy sang Word',
        description: 'Mở file kết quả để tìm kiếm từ khóa và dán thử vào Word/AI tóm tắt.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'OCR một file PDF scan với ngôn ngữ Việt + Anh',
        phase: 'Nhận diện văn bản',
        targetInput: 'powershell',
        promptTitle: 'Lệnh OCRmyPDF giữ bố cục gốc và nhận diện tiếng Việt',
        promptTemplate: `ocrmypdf -l vie+eng --deskew --skip-text input-scan.pdf output-searchable.pdf`,
        inputSummary: 'Cờ --deskew tự xoay thẳng trang scan hơi nghiêng; -l vie+eng nhận diện tiếng Việt và tiếng Anh.',
        agentActions: 'Tự đọc từng trang ảnh, tạo lớp chữ ẩn khớp vị trí và giữ nguyên hình ảnh gốc.',
        humanActions: 'Đợi quá trình hoàn tất và mở file output-searchable.pdf bằng trình duyệt hoặc Adobe Reader.',
        doneSignal: 'Bạn có thể bôi đen, copy chữ và nhấn Ctrl+F tìm từ khóa trong file PDF mới.',
        commandsSeen: ['ocrmypdf -l vie+eng --deskew --skip-text'],
        troubleshooting: [
          {
            symptom: 'TesseractError: Failed loading language vie',
            cause: 'Chưa cài gói dữ liệu tiếng Việt (vie.traineddata) cho Tesseract.',
            fix: 'Cài gói tesseract-ocr-vie (hoặc tải file vie.traineddata vào thư mục tessdata của Tesseract).',
          },
        ],
      },
      {
        stepNumber: '②',
        title: 'Chạy OCR hàng loạt cho cả thư mục',
        phase: 'Tự động hóa nhiều file',
        targetInput: 'powershell',
        promptTitle: 'Vòng lặp PowerShell OCR mọi file trong scan-raw',
        promptTemplate: `New-Item -ItemType Directory -Name scan-done -Force | Out-Null
Get-ChildItem -Path .\\scan-raw -Filter *.pdf | ForEach-Object {
  $out = Join-Path .\\scan-done $_.Name
  ocrmypdf -l vie+eng --deskew --skip-text $_.FullName $out
}`,
        inputSummary: 'Tách riêng scan-raw (gốc) và scan-done (đã OCR) để không bao giờ ghi đè tài liệu gốc.',
        agentActions: 'Tự động OCR lần lượt từng file PDF trong thư mục.',
        humanActions: 'Mở ngẫu nhiên 1–2 file trong scan-done kiểm tra từ khóa bằng Ctrl+F.',
        doneSignal: 'Số lượng file trong scan-done khớp với scan-raw và tìm được chữ tiếng Việt.',
      },
      {
        stepNumber: '③',
        title: 'Kiểm chứng độ chính xác trước khi trích xuất',
        phase: 'Nghiệm thu',
        targetInput: 'manual',
        inputSummary: 'Dán một đoạn văn bản vừa OCR sang Notepad/Word để rà soát lỗi chính tả.',
        agentActions: 'Không cần chạy AI ở bước kiểm chứng cơ bản.',
        humanActions: 'Kiểm tra đặc biệt các chữ số (0/O, 1/l), ngày tháng và tên riêng.',
        doneSignal: 'Văn bản copy ra rõ ràng, không mất dòng hoặc sai lệch số liệu quan trọng.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'OCR Văn phòng',
        title: 'Quy trình 3 cờ vàng của OCRmyPDF cho tài liệu Việt Nam',
        bullets: [
          { label: '-l vie+eng', detail: 'Nhận diện chính xác dấu tiếng Việt và thuật ngữ tiếng Anh.', tone: 'teal' },
          { label: '--deskew', detail: 'Tự căn thẳng trang scan bị nghiêng nhẹ giúp tăng độ chính xác.', tone: 'navy' },
          { label: '--skip-text', detail: 'Bỏ qua trang đã có chữ điện tử, tiết kiệm thời gian xử lý.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu OCRmyPDF & Tesseract chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'trich-xuat-bang-so-lieu-tu-pdf-sang-excel-voi-tabula',
    slug: 'trich-xuat-bang-so-lieu-tu-pdf-sang-excel-voi-tabula',
    title: 'Trích xuất bảng số liệu từ PDF sang Excel nhanh gọn với Tabula',
    excerpt:
      'Khoanh vùng bảng giá, sao kê, bảng thống kê trong file PDF và xuất thẳng thành CSV/Excel giữ đúng cột hàng — không còn cảnh copy tay bị dồn dòng.',
    prerequisites:
      'Máy Windows/macOS đã cài Tabula (hoặc Java) và một file PDF có chứa bảng số liệu dạng văn bản (không phải ảnh chụp).',
    readTime: '5 phút đọc · 15 phút thực hành',
    track: 'office-research',
    level: 'Văn phòng & Nghiên cứu',
    difficulty: 'beginner',
    durationMinutes: 15,
    runMode: 'offline',
    audience: ['Kế toán', 'Phân tích dữ liệu', 'Sinh viên'],
    outcomeTag: 'Xuất bảng giá & sao kê từ PDF sang Excel trong 2 phút',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Tabula', 'Excel / CSV'],
    relatedResourceSlugs: ['tabula'],
    goldenRules: [
      {
        title: 'Luôn đối chiếu dòng tổng cộng (Sum) sau khi xuất Excel',
        detail: 'Kiểm tra tổng cột số tiền trong Excel có khớp với dòng tổng trong file PDF gốc hay không.',
      },
    ],
    homeChecklist: [
      'Tải và giải nén Tabula từ trang chính thức tabula.technology.',
      'Chuẩn bị 1 file PDF có bảng biểu bôi đen chữ được.',
    ],
    steps: [
      {
        title: 'Bước ①: Mở Tabula & nạp file PDF',
        description: 'Khởi chạy Tabula (tự mở trình duyệt tại localhost:8080) và chọn file PDF có bảng.',
      },
      {
        title: 'Bước ②: Khoanh vùng bảng & chọn chế độ Lattice/Stream',
        description: 'Dùng Lattice cho bảng có đường kẻ ô, Stream cho bảng chỉ cách bằng khoảng trắng.',
      },
      {
        title: 'Bước ③: Xem trước & xuất CSV/Excel sạch',
        description: 'Kiểm tra cột hàng không bị dính rồi tải file CSV mở bằng Excel.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Nạp file PDF vào giao diện Tabula',
        phase: 'Khởi động công cụ',
        targetInput: 'manual',
        inputSummary: 'Chạy file tabula.exe (Windows) hoặc Tabula.app (macOS), trình duyệt sẽ tự mở giao diện local.',
        agentActions: 'Đọc file hoàn toàn trên máy cá nhân, không tải lên cloud.',
        humanActions: 'Bấm Browse → chọn file PDF chứa bảng → bấm Import.',
        doneSignal: 'Nhìn thấy hình xem trước từng trang của file PDF.',
      },
      {
        stepNumber: '②',
        title: 'Khoanh vùng bảng & chọn đúng chế độ đọc',
        phase: 'Nhận diện cấu trúc bảng',
        targetInput: 'manual',
        inputSummary: 'Kéo chuột vẽ khung chữ nhật bao quanh đúng bảng số liệu cần lấy.',
        agentActions: 'Tự tách dữ liệu thành hàng và cột.',
        humanActions: 'Bấm Preview & Export Extracted Data. Nếu cột bị dính, chuyển qua lại giữa nút Lattice (có đường kẻ) và Stream (không kẻ).',
        doneSignal: 'Bảng xem trước hiện đúng từng cột, tiêu đề và con số thẳng hàng.',
        troubleshooting: [
          {
            symptom: 'Không khoanh được hoặc xuất ra bảng trống',
            cause: 'File PDF là ảnh scan (không có lớp chữ điện tử).',
            fix: 'Chạy OCRmyPDF trước để thêm lớp chữ rồi nạp lại vào Tabula.',
          },
        ],
      },
      {
        stepNumber: '③',
        title: 'Xuất file CSV & mở chuẩn tiếng Việt trong Excel',
        phase: 'Hoàn tất dữ liệu',
        targetInput: 'manual',
        inputSummary: 'Chọn Export Format là CSV và tải về máy.',
        agentActions: 'Xuất file mã hóa UTF-8.',
        humanActions: 'Trong Excel, mở tab Data → From Text/CSV → chọn file vừa tải với File Origin = 65001 (UTF-8) để không bị lỗi dấu tiếng Việt.',
        doneSignal: 'Số liệu nằm gọn đúng cột trong Excel, dấu tiếng Việt sắc nét và tổng tiền khớp PDF gốc.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Mẹo trích xuất bảng',
        title: 'Khi nào chọn Lattice, khi nào chọn Stream?',
        bullets: [
          { label: 'Lattice', detail: 'Dùng khi bảng có đường viền kẻ khung rõ ràng (hóa đơn, bảng kê).', tone: 'teal' },
          { label: 'Stream', detail: 'Dùng khi bảng không có kẻ dọc, chỉ căn thẳng bằng khoảng trắng.', tone: 'navy' },
          { label: 'Mở CSV chuẩn UTF-8', detail: 'Luôn mở qua Data → From Text/CSV trong Excel để giữ nguyên dấu tiếng Việt.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo hướng dẫn chính thức Tabula, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tu-dong-boc-bang-cuoc-hop-va-tao-bien-ban-voi-whisper',
    slug: 'tu-dong-boc-bang-cuoc-hop-va-tao-bien-ban-voi-whisper',
    title: 'Tự động bóc băng cuộc họp & tạo biên bản offline với Faster-Whisper',
    excerpt:
      'Chuyển file ghi âm cuộc họp, phỏng vấn hoặc bài giảng tiếng Việt thành văn bản ngay trên máy bằng Faster-Whisper, rồi nhờ AI lập tóm tắt quyết định & bảng đầu việc.',
    prerequisites:
      'Máy Windows/macOS có Python 3.10+ (tối thiểu 8 GB RAM); 1 file ghi âm ngắn (.mp3, .wav, .m4a) khoảng 2–5 phút để chạy thử.',
    readTime: '8 phút đọc · 20 phút thực hành',
    track: 'office-research',
    level: 'Văn phòng & Nghiên cứu',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'offline',
    audience: ['Thư ký & Hành chính', 'Quản lý nhóm', 'Sinh viên & Nhà nghiên cứu'],
    outcomeTag: 'Biên bản họp tiếng Việt & bảng đầu việc tự động offline',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Faster-Whisper', 'Whisper', 'AI tóm tắt'],
    relatedResourceSlugs: ['faster-whisper', 'whisper'],
    goldenRules: [
      {
        title: 'Ghi âm rõ tiếng & hạn chế nói đè',
        detail: 'Chất lượng âm thanh quyết định 80% độ chính xác bóc băng. Luôn nghe lại đoạn có tên riêng và con số.',
      },
      {
        title: 'Bảo mật bản ghi cuộc họp nội bộ',
        detail: 'Faster-Whisper chạy hoàn toàn offline nên không phải tải file ghi âm nhạy cảm lên dịch vụ bên thứ ba.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị 1 file audio ngắn (.mp3/.m4a/.wav) đặt tên không dấu (vd: hop-mau.mp3).',
      'Đã cài Python 3.10+ trên máy.',
    ],
    steps: [
      {
        title: 'Bước ①: Cài Faster-Whisper gọn nhẹ',
        description: 'Cài thư viện Python trong môi trường ảo để bóc băng nhanh gấp nhiều lần Whisper gốc.',
      },
      {
        title: 'Bước ②: Chạy script bóc băng tiếng Việt ra file .txt',
        description: 'Xuất văn bản có mốc thời gian `[00:01:20]` để dễ đối chiếu lại file ghi âm.',
      },
      {
        title: 'Bước ③: Dùng Prompt lập biên bản họp chuẩn',
        description: 'Đưa file .txt vào AI (hoặc Ollama offline) để tạo bảng quyết định & danh sách đầu việc.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Cài Faster-Whisper trong thư mục riêng',
        phase: 'Chuẩn bị công cụ',
        targetInput: 'powershell',
        promptTitle: 'Tạo môi trường ảo và cài Faster-Whisper',
        promptTemplate: `python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
pip install faster-whisper`,
        inputSummary: 'Dùng venv để tránh xung đột thư viện Python khác trên máy.',
        agentActions: 'Tải gói Faster-Whisper chạy được ngay trên CPU văn phòng.',
        humanActions: 'Đợi cài xong không có lỗi đỏ.',
        doneSignal: 'Lệnh python -c "import faster_whisper" chạy êm không báo lỗi.',
      },
      {
        stepNumber: '②',
        title: 'Chạy lệnh bóc băng file hop-mau.mp3',
        phase: 'Chuyển giọng nói thành chữ',
        targetInput: 'powershell',
        promptTitle: 'Lệnh Python bóc băng tiếng Việt kèm mốc thời gian',
        promptTemplate: `python -c "from faster_whisper import WhisperModel; m=WhisperModel('small', device='cpu', compute_type='int8'); segs,_=m.transcribe('hop-mau.mp3', language='vi'); open('bien-ban-tho.txt','w',encoding='utf-8').write('\\n'.join(f'[{s.start:.0f}s] {s.text.strip()}' for s in segs))"`,
        inputSummary: 'Dùng model small (nhẹ, chạy tốt tiếng Việt trên CPU laptop) và ghi kết quả ra bien-ban-tho.txt.',
        agentActions: 'Tải model lần đầu rồi xử lý hoàn toàn offline.',
        humanActions: 'Mở bien-ban-tho.txt kiểm tra tiếng Việt có đúng mạch câu hay không.',
        doneSignal: 'File bien-ban-tho.txt xuất hiện kèm mốc giây và lời thoại tiếng Việt.',
        troubleshooting: [
          {
            symptom: 'Nhận sai nhiều từ chuyên ngành hoặc tiếng Anh chen giữa',
            cause: 'Model small hơi nhẹ với giọng nói nhanh hoặc ồn.',
            fix: 'Đổi sang model medium nếu máy có từ 16 GB RAM trở lên.',
          },
        ],
      },
      {
        stepNumber: '③',
        title: 'Chuyển văn bản thô thành biên bản & bảng đầu việc',
        phase: 'Tự động tổng hợp',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt tạo biên bản cuộc họp chuẩn văn phòng',
        formulaTags: ['Vai trò', 'Đầu ra', 'Ràng buộc'],
        promptTemplate: `Bạn là thư ký cuộc họp chuyên nghiệp. Hãy đọc bản bóc băng sau và lập biên bản gồm 3 phần:
1. Tóm tắt ngắn (tối đa 5 gạch đầu dòng).
2. Các quyết định đã chốt.
3. Bảng đầu việc: [Công việc | Người phụ trách | Hạn chót | Ghi chú].
Ràng buộc: Nếu không nghe rõ tên người hoặc hạn chót, ghi "Chưa rõ" — tuyệt đối không tự bịa.`,
        inputSummary: 'Nạp bien-ban-tho.txt cùng prompt trên vào Ollama (nếu họp mật) hoặc AI ưa thích.',
        agentActions: 'Tự lọc lời thoại thừa và cấu trúc lại thành biên bản gọn gàng.',
        humanActions: 'Kiểm tra lại người phụ trách và hạn chót trước khi gửi cả nhóm.',
        doneSignal: 'Có biên bản họp rõ ràng, sẵn sàng gửi email/chat ngay.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Bóc băng Offline',
        title: 'Chọn kích thước model Faster-Whisper cho laptop văn phòng',
        bullets: [
          { label: 'base / small', detail: 'Nhanh trên CPU laptop 8 GB RAM, phù hợp họp rõ tiếng.', tone: 'teal' },
          { label: 'medium', detail: 'Chính xác hơn cho tiếng Việt có nhiều thuật ngữ (nên có 16 GB RAM).', tone: 'navy' },
          { label: 'device=cpu, int8', detail: 'Chạy ổn định không bắt buộc card đồ họa rời.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Faster-Whisper chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'so-hoa-va-tu-dong-gan-nhan-ho-so-giay-voi-paperless-ngx',
    slug: 'so-hoa-va-tu-dong-gan-nhan-ho-so-giay-voi-paperless-ngx',
    title: 'Số hóa & tự động gắn nhãn hóa đơn, hợp đồng với Paperless-ngx',
    excerpt:
      'Xây tủ hồ sơ số cá nhân hoặc văn phòng nhỏ: thả file scan vào thư mục consume là máy tự OCR, phân loại, gắn nhãn và tìm lại bất kỳ giấy tờ nào trong 3 giây.',
    prerequisites:
      'Máy có Docker Desktop (tối thiểu 4 GB RAM trống) và thư mục trống dành cho dữ liệu hồ sơ.',
    readTime: '10 phút đọc · 30 phút thực hành',
    track: 'automation',
    level: 'Tự động hóa quy trình',
    difficulty: 'beginner',
    durationMinutes: 30,
    runMode: 'offline',
    audience: ['Kế toán', 'Hành chính', 'Chủ doanh nghiệp nhỏ'],
    outcomeTag: 'Kho hồ sơ số tự gắn thẻ & tìm kiếm trong 3 giây',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Paperless-ngx', 'Docker', 'OCR'],
    relatedResourceSlugs: ['paperless-ngx'],
    goldenRules: [
      {
        title: 'Luôn sao lưu định kỳ thư mục media & data',
        detail: 'Toàn bộ hồ sơ đã số hóa nằm trong volume máy cá nhân; hãy sao lưu sang ổ cứng ngoài hoặc đám mây mã hóa.',
      },
    ],
    homeChecklist: [
      'Đã cài Docker Desktop và còn trống tối thiểu 5 GB ổ cứng.',
      'Chuẩn bị sẵn 3 file mẫu (hóa đơn, biên bản, thông báo) để thử tự gắn nhãn.',
    ],
    steps: [
      {
        title: 'Bước ①: Dựng Paperless-ngx bằng Docker Compose',
        description: 'Khởi chạy nhanh máy chủ quản lý hồ sơ nội bộ tại http://localhost:8000.',
      },
      {
        title: 'Bước ②: Tạo Tags, Correspondents & Document Types',
        description: 'Định nghĩa sẵn nhóm giấy tờ (Hóa đơn, Hợp đồng, Bảo hiểm, Thuế).',
      },
      {
        title: 'Bước ③: Thả file vào thư mục consume để tự động hóa',
        description: 'Mỗi file thả vào tự động chạy OCR, gắn nhãn theo quy tắc và lưu trữ tìm kiếm được.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Khởi chạy Paperless-ngx tại localhost:8000',
        phase: 'Khởi tạo kho số',
        targetInput: 'powershell',
        promptTitle: 'Kiểm tra Docker sẵn sàng trước khi cài theo script chính thức',
        promptTemplate: `docker --version
docker compose version`,
        inputSummary: 'Dùng bộ cài docker-compose chính thức của Paperless-ngx và đặt biến OCR ngôn ngữ vie+eng.',
        agentActions: 'Tự tạo database, hàng đợi OCR và giao diện web local.',
        humanActions: 'Mở http://localhost:8000 và đăng nhập bằng tài khoản quản trị vừa tạo.',
        doneSignal: 'Giao diện Dashboard Paperless-ngx mở mượt trên trình duyệt.',
      },
      {
        stepNumber: '②',
        title: 'Thiết lập nhãn phân loại tự động',
        phase: 'Quy tắc thông minh',
        targetInput: 'manual',
        inputSummary: 'Vào mục Manage → Tags / Document Types / Correspondents.',
        agentActions: 'Hệ thống học dần từ các nhãn bạn đã gán để tự đề xuất cho file mới.',
        humanActions: 'Tạo 3 nhãn cơ bản: "Hoa-don", "Hop-dong", "Can-xu-ly" kèm từ khóa Matching (vd: MST, VAT).',
        doneSignal: 'Danh sách Tag và quy tắc khớp từ khóa đã lưu thành công.',
      },
      {
        stepNumber: '③',
        title: 'Thả file vào thư mục consume & tìm thử trong 3 giây',
        phase: 'Tự động hóa hàng ngày',
        targetInput: 'manual',
        inputSummary: 'Kéo thả file PDF scan vào trình duyệt hoặc copy vào thư mục consume.',
        agentActions: 'Tự chạy OCR tiếng Việt, trích ngày phát hành và tự gắn tag tương ứng.',
        humanActions: 'Gõ mã hóa đơn hoặc tên nhà cung cấp vào ô Search để kiểm chứng tốc độ tìm kiếm.',
        doneSignal: 'Tìm thấy đúng trang hóa đơn chỉ sau vài ký tự tìm kiếm.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Kho hồ sơ thông minh',
        title: 'Từ đống file "scan001.pdf" đến kho tra cứu trong 3 giây',
        bullets: [
          { label: 'Thư mục Consume', detail: 'Chỉ cần thả file vào, máy tự xử lý và xếp vào đúng ngăn.', tone: 'teal' },
          { label: 'OCR toàn văn', detail: 'Tìm theo nội dung bên trong cả ảnh chụp lẫn PDF.', tone: 'navy' },
          { label: 'Gắn nhãn tự động', detail: 'Khớp từ khóa để tự gắn Tag Hóa đơn / Hợp đồng / Nhân sự.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Paperless-ngx chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tao-luong-ky-tai-lieu-noi-bo-khong-can-in-voi-documenso',
    slug: 'tao-luong-ky-tai-lieu-noi-bo-khong-can-in-voi-documenso',
    title: 'Tạo luồng ký tài liệu nội bộ không cần in ấn với Documenso',
    excerpt:
      'Gửi biên bản, đề xuất, hợp đồng mẫu cho nhiều người ký điện tử theo đúng thứ tự ngay trên trình duyệt — tiết kiệm giấy in, scan và chờ đợi.',
    prerequisites:
      'Tài khoản Documenso miễn phí (hoặc bản tự host); 1 file PDF mẫu và 1–2 địa chỉ email thử nghiệm.',
    readTime: '6 phút đọc · 20 phút thực hành',
    track: 'office-research',
    level: 'Văn phòng & Nghiên cứu',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'cloud-free',
    audience: ['Hành chính - Nhân sự', 'Quản lý dự án', 'Chủ shop'],
    outcomeTag: 'Gửi hợp đồng/biên bản ký điện tử miễn phí không cần in',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Documenso', 'Trình duyệt'],
    relatedResourceSlugs: ['documenso'],
    goldenRules: [
      {
        title: 'Phân biệt ký nội bộ & chữ ký số công cộng có giá trị pháp lý cao',
        detail: 'Với tài liệu nội bộ hoặc thỏa thuận thông thường, ký điện tử email rất tiện; với giao dịch bắt buộc chữ ký số USB Token/CA theo luật, hãy dùng nhà cung cấp được cấp phép.',
      },
    ],
    homeChecklist: [
      'Chuẩn bị 1 file PDF biên bản bàn giao mẫu (không chứa dữ liệu thật).',
      'Có 2 email thử nghiệm để kiểm chứng luồng người gửi → người ký.',
    ],
    steps: [
      {
        title: 'Bước ①: Tải file PDF & khai báo người ký',
        description: 'Tạo tài liệu mới, thêm email từng người nhận theo thứ tự ký.',
      },
      {
        title: 'Bước ②: Kéo thả ô Chữ ký, Họ tên, Ngày ký',
        description: 'Đặt đúng vị trí trên trang PDF để người nhận chỉ việc bấm ký.',
      },
      {
        title: 'Bước ③: Gửi link ký & tải bản PDF hoàn chỉnh',
        description: 'Theo dõi trạng thái đã xem/đã ký và nhận bản PDF đính kèm nhật ký ký.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Tạo tài liệu mới & thêm danh sách người ký',
        phase: 'Thiết lập luồng',
        targetInput: 'manual',
        inputSummary: 'Mở Documenso → bấm Upload Document → chọn file PDF mẫu.',
        agentActions: 'Lưu bản PDF chờ gán trường thông tin.',
        humanActions: 'Thêm tên và email từng người ký; chọn vai trò Signer và thứ tự nếu cần ký tuần tự.',
        doneSignal: 'Danh sách người nhận hiển thị đúng email và thứ tự ký.',
      },
      {
        stepNumber: '②',
        title: 'Đặt các ô Chữ ký, Họ tên & Ngày tháng',
        phase: 'Chuẩn bị biểu mẫu',
        targetInput: 'manual',
        inputSummary: 'Kéo các trường Signature, Name, Date từ thanh bên thả vào đúng dòng ký trên PDF.',
        agentActions: 'Tự khóa vị trí trường cho đúng người nhận tương ứng.',
        humanActions: 'Phóng to kiểm tra các ô không đè lên chữ in sẵn trên văn bản.',
        doneSignal: 'Mọi người ký đều có đủ ô Signature và Date đúng vị trí.',
      },
      {
        stepNumber: '③',
        title: 'Gửi thử, ký nghiệm thu & lưu trữ',
        phase: 'Hoàn tất luồng',
        targetInput: 'manual',
        inputSummary: 'Bấm Send để gửi email chứa đường link ký riêng cho từng người.',
        agentActions: 'Ghi nhận thời điểm ký và tự gửi bản hoàn chỉnh cho tất cả các bên.',
        humanActions: 'Mở email thử, ký xác nhận rồi tải bản PDF cuối cùng kèm biên nhận (audit log).',
        doneSignal: 'Trạng thái tài liệu chuyển sang Completed và mở được file PDF có đủ chữ ký.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Văn phòng không giấy',
        title: 'Thay thế quy trình 5 bước (In → Ký → Scan → Gửi → Lưu)',
        bullets: [
          { label: 'Kéo thả trực quan', detail: 'Đặt ô chữ ký và ngày ký ngay trên file PDF có sẵn.', tone: 'teal' },
          { label: 'Theo dõi trạng thái', detail: 'Biết rõ ai đã mở xem, ai chưa ký để nhắc đúng lúc.', tone: 'navy' },
          { label: 'Lưu vết minh bạch', detail: 'Xuất file PDF hoàn chỉnh kèm nhật ký thời gian ký.', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Documenso chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tu-dong-phan-loai-va-tra-loi-email-khach-hang-voi-activepieces',
    slug: 'tu-dong-phan-loai-va-tra-loi-email-khach-hang-voi-activepieces',
    title: 'Tự động phân loại & soạn trả lời email khách hàng với Activepieces',
    excerpt:
      'Dựng luồng trực quan kiểu Zapier bằng Activepieces: khi có email hoặc form mới, AI tự gắn nhãn (Hỏi giá / Hỗ trợ / Khiếu nại), lưu vào NocoDB và soạn sẵn thư trả lời nháp.',
    prerequisites:
      'Tài khoản Activepieces miễn phí (hoặc tự host); bảng NocoDB/Google Sheets mẫu và khóa AI API.',
    readTime: '8 phút đọc · 25 phút thực hành',
    track: 'automation',
    level: 'Tự động hóa quy trình',
    difficulty: 'beginner',
    durationMinutes: 25,
    runMode: 'cloud-free',
    audience: ['Chăm sóc khách hàng', 'Chủ shop', 'Kinh doanh'],
    outcomeTag: 'Tự phân loại phản hồi khách & soạn sẵn thư trả lời nháp',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Activepieces', 'NocoDB', 'AI API'],
    relatedResourceSlugs: ['activepieces', 'nocodb'],
    goldenRules: [
      {
        title: 'Luôn lưu ở dạng Thư nháp (Draft) — không tự gửi thẳng cho khách',
        detail: 'Đảm bảo có người thật rà soát giọng văn, giá bán và cam kết trước khi bấm nút gửi.',
      },
    ],
    homeChecklist: [
      'Đăng ký tài khoản Activepieces hoặc mở bản self-host.',
      'Chuẩn bị 1 Google Sheet / bảng NocoDB có các cột: Tên, Nội dung, Nhóm, Mức ưu tiên, Thư nháp.',
    ],
    steps: [
      {
        title: 'Bước ①: Tạo Trigger nhận email hoặc form mới',
        description: 'Bắt sự kiện New Email (Gmail) hoặc New Row/Webhook từ biểu mẫu liên hệ.',
      },
      {
        title: 'Bước ②: Dùng node AI phân loại & chấm mức khẩn cấp',
        description: 'Gắn đúng 1 nhóm (Hỏi giá / Kỹ thuật / Khiếu nại / Đối tác) và soạn nháp lịch sự.',
      },
      {
        title: 'Bước ③: Lưu vào NocoDB & tạo Draft Gmail chờ duyệt',
        description: 'Ghi nhận toàn bộ lịch sử để không bỏ sót phản hồi nào.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Thiết lập Trigger bắt yêu cầu mới',
        phase: 'Tiếp nhận đầu vào',
        targetInput: 'manual',
        inputSummary: 'Tạo Flow mới trên Activepieces và chọn Trigger (Gmail New Email hoặc Google Forms/Webhook).',
        agentActions: 'Tự lắng nghe dữ liệu mới phát sinh.',
        humanActions: 'Gửi thử 1 email giả lập (vd: "Hỏi giá gói cơ bản") rồi bấm Load Data để lấy mẫu test.',
        doneSignal: 'Step 1 hiển thị dữ liệu email mẫu gồm người gửi, tiêu đề và nội dung.',
      },
      {
        stepNumber: '②',
        title: 'Thêm bước AI phân loại & soạn phản hồi nháp',
        phase: 'Xử lý AI',
        targetInput: 'agent-chat',
        promptTitle: 'Prompt chuẩn cho bước AI trong Activepieces',
        formulaTags: ['Vai trò', 'Phân loại', 'Giọng văn', 'Ràng buộc'],
        promptTemplate: `Bạn là chuyên viên chăm sóc khách hàng lịch sự và ngắn gọn.
Hãy đọc email dưới đây và trả về đúng 3 mục:
- Nhóm: (chọn 1 trong 4: Hỏi giá / Hỗ trợ kỹ thuật / Khiếu nại / Hợp tác)
- Ưu tiên: (Cao / Trung bình / Thấp)
- Thư trả lời nháp: (xưng "em/chúng tôi" và "anh/chị", tối đa 100 từ, hẹn phản hồi chi tiết nếu cần tra cứu; không tự bịa giá hoặc khuyến mãi).`,
        inputSummary: 'Truyền trường nội dung email từ bước Trigger vào prompt trên.',
        agentActions: 'Tự phân loại và tạo thư trả lời nháp chuẩn giọng điệu.',
        humanActions: 'Bấm Test Step để xem AI có chọn đúng nhóm "Hỏi giá" và không bịa thông tin hay không.',
        doneSignal: 'Kết quả trả về đủ 3 mục Nhóm, Ưu tiên và Thư trả lời nháp.',
      },
      {
        stepNumber: '③',
        title: 'Ghi vào NocoDB / Sheets & tạo thư nháp chờ duyệt',
        phase: 'Lưu trữ & kiểm soát',
        targetInput: 'manual',
        inputSummary: 'Thêm Action Create Row (NocoDB hoặc Google Sheets) và Create Draft (Gmail).',
        agentActions: 'Tự lưu phiếu theo dõi và xếp sẵn thư nháp trong hòm thư.',
        humanActions: 'Mở mục Drafts trong Gmail, kiểm tra nhanh rồi mới gửi cho khách.',
        doneSignal: 'Có dòng mới trong bảng theo dõi và thư nháp nằm sẵn trong Drafts.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'An toàn CSKH với AI',
        title: 'Quy tắc Human-in-the-loop (Người thật duyệt cuối)',
        bullets: [
          { label: 'AI làm 80%', detail: 'Đọc, phân loại, ưu tiên hóa và soạn sẵn bản nháp lịch sự.', tone: 'teal' },
          { label: 'Bạn duyệt 20%', detail: 'Kiểm tra giá/chính sách và bấm gửi để tránh cam kết sai.', tone: 'amber' },
          { label: 'Không bỏ sót khách', detail: 'Mọi yêu cầu đều tự động ghi sổ vào NocoDB hoặc Sheets.', tone: 'navy' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Activepieces chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tao-chatbot-ai-tra-cuu-quy-che-noi-bo-voi-dify',
    slug: 'tao-chatbot-ai-tra-cuu-quy-che-noi-bo-voi-dify',
    title: 'Tạo trợ lý AI tra cứu quy chế & tài liệu nội bộ với Dify (RAG)',
    excerpt:
      'Nạp file PDF sổ tay nhân viên, bảng giá hoặc quy định môn học vào Dify để tạo chatbot chỉ trả lời đúng theo tài liệu gốc — có kèm trích dẫn đoạn nguồn.',
    prerequisites:
      'Tài khoản Dify Cloud miễn phí (hoặc self-host Docker); 1–2 file PDF/Markdown quy chế hoặc giáo trình mẫu.',
    readTime: '10 phút đọc · 30 phút thực hành',
    track: 'automation',
    level: 'Tự động hóa quy trình',
    difficulty: 'beginner',
    durationMinutes: 30,
    runMode: 'hybrid',
    audience: ['Nhân sự - Đào tạo', 'Chủ shop', 'Giảng viên'],
    outcomeTag: 'Trợ lý AI hỏi đáp quy chế & bảng giá nội bộ đúng nguồn',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Dify', 'Flowise', 'RAG / PDF'],
    relatedResourceSlugs: ['dify', 'flowise'],
    goldenRules: [
      {
        title: 'Luôn dặn AI từ chối trả lời nếu tài liệu không có',
        detail: 'Bổ sung câu ràng buộc trong System Prompt để chatbot không tự bịa chính sách nghỉ phép hay giá bán.',
      },
    ],
    homeChecklist: [
      'Tạo tài khoản Dify Cloud miễn phí (hoặc chạy local Docker).',
      'Chuẩn bị 1 file tài liệu quy chế/bảng giá sạch (ưu tiên Markdown hoặc PDF bôi đen chữ được).',
    ],
    steps: [
      {
        title: 'Bước ①: Nạp tài liệu vào Knowledge Base',
        description: 'Tạo kho tri thức trên Dify và tải file PDF/Markdown để hệ thống tự cắt đoạn (chunking).',
      },
      {
        title: 'Bước ②: Tạo ứng dụng Chatbot & gắn Knowledge',
        description: 'Kết nối kho tri thức vừa tạo và đặt System Prompt khóa trả lời đúng nguồn.',
      },
      {
        title: 'Bước ③: Kiểm thử câu hỏi bẫy & chia sẻ link dùng',
        description: 'Hỏi 1 câu có trong file và 1 câu ngoài file để nghiệm thu chống bịa trước khi chia sẻ.',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Tạo Knowledge Base từ file PDF / Markdown',
        phase: 'Xây kho dữ liệu',
        targetInput: 'manual',
        inputSummary: 'Trong Dify, mở tab Knowledge → Create Knowledge → tải lên file tài liệu mẫu.',
        agentActions: 'Tự động chia đoạn (chunk) và đánh chỉ mục ngữ nghĩa (embedding).',
        humanActions: 'Chờ trạng thái chuyển sang Available rồi bấm mở xem thử các đoạn đã cắt có rõ nghĩa không.',
        doneSignal: 'Trạng thái tài liệu là Available với số đoạn > 0.',
      },
      {
        stepNumber: '②',
        title: 'Tạo Chatbot & khóa System Prompt chống bịa',
        phase: 'Cấu hình trợ lý',
        targetInput: 'agent-chat',
        promptTitle: 'System Prompt mẫu cho chatbot tra cứu nội bộ',
        formulaTags: ['Vai trò', 'Nguồn', 'Từ chối khi thiếu'],
        promptTemplate: `Bạn là trợ lý tra cứu quy chế nội bộ.
Chỉ sử dụng thông tin trong mục Context (Knowledge Base) để trả lời.
Mỗi câu trả lời cần nêu ngắn gọn, rõ ràng và chỉ rõ mục/tài liệu tham chiếu.
Nếu câu hỏi không có thông tin trong tài liệu, hãy trả lời đúng câu: "Tài liệu hiện chưa có thông tin này, vui lòng liên hệ bộ phận phụ trách." Tuyệt đối không tự suy đoán.`,
        inputSummary: 'Mở Studio → Create from Blank → Chatbot → gắn Knowledge Base ở mục Context và dán System Prompt.',
        agentActions: 'Tìm các đoạn liên quan nhất trong tài liệu trước khi trả lời câu hỏi.',
        humanActions: 'Bật hiển thị Citations để người dùng tự kiểm tra đoạn nguồn.',
        doneSignal: 'Khung Preview trả lời đúng câu hỏi thử kèm hộp trích dẫn nguồn.',
      },
      {
        stepNumber: '③',
        title: 'Kiểm thử 2 tình huống & phát hành link nội bộ',
        phase: 'Nghiệm thu & chia sẻ',
        targetInput: 'manual',
        inputSummary: 'Đặt 1 câu có trong tài liệu và 1 câu hoàn toàn không có (câu hỏi bẫy).',
        agentActions: 'Trả lời chính xác câu 1 và lịch sự từ chối câu 2.',
        humanActions: 'Khi cả 2 đạt chuẩn, bấm Publish → copy đường link Web App chia sẻ cho nhóm.',
        doneSignal: 'Link chia sẻ mở mượt trên điện thoại và không bịa thông tin ngoài tài liệu.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'RAG là gì?',
        title: 'Khác biệt giữa hỏi AI thường và hỏi Chatbot RAG trên Dify',
        bullets: [
          { label: 'Hỏi AI thông thường', detail: 'Dễ đoán mò quy định riêng của công ty hoặc lớp học bạn.', tone: 'coral' },
          { label: 'RAG trên Dify', detail: 'Tìm đúng đoạn trong file bạn nạp vào rồi mới tổng hợp câu trả lời.', tone: 'teal' },
          { label: 'Trích dẫn kiểm chứng', detail: 'Bật Citations để nhân viên/sinh viên tự đối chiếu nguồn gốc.', tone: 'navy' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Dify chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
  {
    id: 'tu-dong-theo-doi-thay-doi-website-va-gia-voi-changedetection',
    slug: 'tu-dong-theo-doi-thay-doi-website-va-gia-voi-changedetection',
    title: 'Tự động theo dõi thay đổi website & bảng giá với Changedetection.io',
    excerpt:
      'Không cần mở F5 kiểm tra mỗi ngày: đặt lịch để Changedetection.io tự theo dõi trang thông báo, học bổng, văn bản mới hoặc bảng giá đối thủ và báo ngay khi có đổi.',
    prerequisites:
      'Máy có Docker Desktop (rất nhẹ, ~200 MB RAM) và 1–2 đường dẫn trang web công khai cần theo dõi.',
    readTime: '6 phút đọc · 20 phút thực hành',
    track: 'automation',
    level: 'Tự động hóa quy trình',
    difficulty: 'beginner',
    durationMinutes: 20,
    runMode: 'offline',
    audience: ['Kinh doanh & Marketing', 'Sinh viên', 'Nhân viên hành chính'],
    outcomeTag: 'Tự động cảnh báo khi trang thông báo hoặc bảng giá đổi',
    version: 'v1.0',
    updatedAt: '2026-12-26',
    author: DEFAULT_AUTHOR,
    tools: ['Changedetection.io', 'Docker', 'Telegram / Email'],
    relatedResourceSlugs: ['changedetection-io'],
    goldenRules: [
      {
        title: 'Đặt tần suất kiểm tra lịch sự (mỗi 3–24 giờ)',
        detail: 'Tránh quét liên tục mỗi vài giây gây quá tải website người khác và dễ bị chặn IP.',
      },
    ],
    homeChecklist: [
      'Đã cài Docker Desktop.',
      'Chọn sẵn 1 trang thông báo công khai (vd: trang tin tuyển sinh, học bổng hoặc giá sản phẩm).',
    ],
    steps: [
      {
        title: 'Bước ①: Khởi chạy Changedetection.io bằng Docker',
        description: 'Mở giao diện theo dõi ngay tại http://localhost:5000.',
      },
      {
        title: 'Bước ②: Thêm URL cần theo dõi & chọn đúng vùng chữ',
        description: 'Lọc đúng khu vực thông báo/giá để tránh báo giả do quảng cáo hoặc giờ hệ thống đổi.',
      },
      {
        title: 'Bước ③: Bật thông báo Telegram / Email',
        description: 'Nhận cảnh báo tức thì kèm phần so sánh dòng cũ – dòng mới (diff).',
      },
    ],
    stepDetails: [
      {
        stepNumber: '①',
        title: 'Bật Changedetection.io trên máy cá nhân',
        phase: 'Khởi tạo',
        targetInput: 'powershell',
        promptTitle: 'Lệnh chạy Changedetection.io bằng Docker',
        promptTemplate: `docker run -d --restart unless-stopped -p 5000:5000 --name changedetection ghcr.io/dgtlmoon/changedetection.io`,
        inputSummary: 'Dựng công cụ gọn nhẹ chỉ với 1 lệnh Docker.',
        agentActions: 'Chạy dịch vụ kiểm tra định kỳ tại cổng 5000.',
        humanActions: 'Mở trình duyệt vào http://localhost:5000.',
        doneSignal: 'Nhìn thấy màn hình quản lý danh sách URL cần theo dõi.',
        commandsSeen: ['docker run -d -p 5000:5000', 'http://localhost:5000'],
      },
      {
        stepNumber: '②',
        title: 'Thêm URL & cấu hình lịch kiểm tra hợp lý',
        phase: 'Thiết lập theo dõi',
        targetInput: 'manual',
        inputSummary: 'Dán URL trang thông báo vào ô Watch new URL → bấm Watch.',
        agentActions: 'Tự chụp bản gốc (snapshot) để làm mốc so sánh.',
        humanActions: 'Vào Edit của URL đó → đặt Time Between Check (vd: 6 giờ/lần) và chọn vùng nội dung cần theo dõi để giảm báo động giả.',
        doneSignal: 'Trạng thái trang hiển thị Has not changed hoặc mốc thời gian kiểm tra gần nhất.',
      },
      {
        stepNumber: '③',
        title: 'Gắn kênh nhận thông báo khi có thay đổi',
        phase: 'Cảnh báo tự động',
        targetInput: 'manual',
        inputSummary: 'Mở Settings → Notifications để thêm link Telegram Bot hoặc Email (hỗ trợ chuẩn Apprise).',
        agentActions: 'Tự so sánh chữ mới với chữ cũ và đẩy tin nhắn báo đúng đoạn thay đổi.',
        humanActions: 'Bấm nút Send test notification để chắc chắn điện thoại nhận được tin nhắn.',
        doneSignal: 'Nhận được thông báo thử nghiệm và biết cách mở tab Diff xem dòng vừa đổi.',
      },
    ],
    slides: [
      {
        number: 1,
        chapter: 'Giám sát tự động',
        title: '3 mẹo giảm báo động giả trên Changedetection.io',
        bullets: [
          { label: 'Chọn đúng vùng nội dung', detail: 'Khoanh CSS selector vào bảng giá/tin mới, bỏ qua banner chạy tự động.', tone: 'teal' },
          { label: 'Lịch kiểm tra vừa phải', detail: '3–24 giờ/lần là đủ cho hầu hết trang thông báo & học bổng.', tone: 'navy' },
          { label: 'Xem Diff trực quan', detail: 'Biết chính xác chữ nào bị xóa (đỏ) và chữ nào mới thêm (xanh).', tone: 'amber' },
        ],
      },
    ],
    validationNote: 'Đối chiếu theo tài liệu Changedetection.io chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
  },
];
