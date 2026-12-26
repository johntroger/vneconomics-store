import { Guide } from '../../types';

export const documentMarkdownGuide: Guide = {
  id: 'chuyen-doi-hang-loat-pdf-word-sang-markdown-cho-ai',
  slug: 'chuyen-doi-hang-loat-pdf-word-sang-markdown-cho-ai',
  title: 'Chuyển đổi hàng loạt PDF, Word, Excel sang Markdown sạch cho AI',
  excerpt:
    'Tự động biến hàng chục file báo cáo PDF, DOCX, PPTX, XLSX thành văn bản Markdown chuẩn có giữ bảng biểu để nạp vào AI phân tích chính xác — chạy 100% offline trên máy.',
  prerequisites:
    'Máy Windows/macOS có Python 3.10 trở lên (hoặc để AI Agent tự kiểm tra và cài giúp); một thư mục chứa 3–5 file PDF/Word/Excel mẫu không nhạy cảm để chạy thử.',
  readTime: '6 phút đọc · 15 phút thực hành',
  track: 'office-research',
  level: 'Văn phòng & Nghiên cứu',
  difficulty: 'beginner',
  durationMinutes: 15,
  runMode: 'offline',
  audience: ['Nhân viên văn phòng', 'Giảng viên & Sinh viên', 'Nhà nghiên cứu'],
  outcomeTag: 'Kho Markdown sạch từ hàng chục file PDF/Word',
  version: 'v1.0',
  updatedAt: '2026-12-26',
  author: {
    name: 'ThS. Trần Thanh Tùng',
    role: 'Phó Trưởng bộ môn Kinh tế số (NTTU) · Founder Vneconomics',
    profileUrl: '/founder',
  },
  tools: ['MarkItDown', 'Docling', 'Python / PowerShell', 'AI Agent'],
  relatedResourceSlugs: ['markitdown', 'docling', 'paddleocr'],
  goldenRules: [
    {
      title: 'Không ghi đè lên thư mục tài liệu gốc',
      detail: 'Luôn tách riêng 2 thư mục: tai-lieu-raw (chỉ đọc bản gốc) và tai-lieu-md (chứa kết quả chuyển đổi).',
    },
    {
      title: 'Chạy 100% offline — bảo vệ tài liệu nội bộ',
      detail: 'MarkItDown và Docling chuyển đổi ngay trên máy cá nhân, không gửi file hợp đồng hay báo cáo lên máy chủ lạ.',
    },
    {
      title: 'Kiểm tra lại bảng biểu & dấu tiếng Việt',
      detail: 'Với PDF dạng ảnh scan (không bôi đen chữ được), phải dùng OCR (như PaddleOCR hoặc Docling bật OCR) thay vì bộ chuyển đổi thuần.',
    },
  ],
  homeChecklist: [
    'Đã cài Python 3.10+ (`python --version` chạy được trong PowerShell).',
    'Chuẩn bị sẵn 1 file PDF, 1 file Word (.docx) và 1 file Excel (.xlsx) mẫu để kiểm thử.',
    'Tạo thư mục bài tập riêng đường dẫn không dấu (ví dụ D:\\chuyen-tai-lieu).',
  ],
  steps: [
    {
      title: 'Bước ①: Tạo thư mục tai-lieu-raw và tai-lieu-md',
      description: 'Tách biệt hoàn toàn bản gốc và thư mục xuất Markdown để đảm bảo an toàn dữ liệu.',
    },
    {
      title: 'Bước ②: Cài đặt MarkItDown trong môi trường ảo',
      description: 'Tạo .venv gọn nhẹ và cài bộ đọc đa định dạng PDF, Word, Excel, PowerPoint.',
    },
    {
      title: 'Bước ③: Chạy lệnh chuyển đổi hàng loạt',
      description: 'Một lệnh PowerShell tự quét mọi file gốc và xuất thành file .md sạch.',
    },
    {
      title: 'Bước ④: Kiểm tra bảng biểu & nạp AI tổng hợp',
      description: 'Đối chiếu số liệu gốc và dùng file Markdown để AI tóm tắt tiết kiệm token.',
    },
  ],
  stepDetails: [
    {
      stepNumber: '①',
      title: 'Tạo cấu trúc thư mục tách biệt bản gốc & bản xuất',
      phase: 'Chuẩn bị an toàn',
      targetInput: 'powershell',
      promptTitle: 'Tạo 2 thư mục riêng trong PowerShell',
      promptTemplate: `& {
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Name tai-lieu-raw, tai-lieu-md -ErrorAction Stop
Get-ChildItem
}`,
      inputSummary: 'Mở PowerShell tại thư mục bài tập trống và tạo 2 thư mục con tách biệt.',
      agentActions: 'Chưa cần dùng tới AI.',
      humanActions: 'Copy 3–5 file mẫu (.pdf, .docx, .xlsx, .pptx) vào thư mục tai-lieu-raw.',
      doneSignal: 'Thư mục bài tập có đủ tai-lieu-raw (chứa file gốc) và tai-lieu-md (đang trống).',
      commandsSeen: ['New-Item -ItemType Directory', 'Get-ChildItem'],
    },
    {
      stepNumber: '②',
      title: 'Cài MarkItDown trong môi trường gọn nhẹ',
      phase: 'Cài công cụ chuyển đổi',
      targetInput: 'powershell',
      promptTitle: 'Cài đặt MarkItDown (hoặc nhờ AI Agent chạy giúp)',
      promptTemplate: `python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
pip install "markitdown[all]"`,
      inputSummary: 'Tạo môi trường ảo Python (.venv) và cài MarkItDown kèm đủ bộ đọc PDF/Word/Excel/PowerPoint.',
      agentActions: 'Nếu giao qua AI Agent, Agent sẽ tự kiểm tra Python, tạo venv và cài gói mà không làm rối máy.',
      humanActions: 'Đợi cài xong và kiểm tra không có dòng lỗi đỏ cuối cùng.',
      doneSignal: 'Gõ lệnh markitdown --help hiện ra hướng dẫn sử dụng.',
      commandsSeen: ['python -m venv .venv', 'pip install "markitdown[all]"', 'markitdown --help'],
      troubleshooting: [
        {
          symptom: 'running scripts is disabled on this system khi chạy Activate.ps1',
          cause: 'PowerShell mặc định chặn script cục bộ.',
          fix: 'Chạy lệnh mở quyền an toàn cho tài khoản hiện tại rồi kích hoạt lại.',
          fixPrompt: 'Set-ExecutionPolicy -Scope CurrentUser RemoteSigned',
        },
        {
          symptom: "'python' is not recognized",
          cause: 'Chưa cài Python hoặc chưa tick Add Python to PATH.',
          fix: 'Cài Python 3.11+ từ python.org hoặc winget, nhớ mở lại cửa sổ PowerShell mới.',
        },
      ],
    },
    {
      stepNumber: '③',
      title: 'Chạy chuyển đổi hàng loạt sang Markdown',
      phase: 'Tự động hóa xử lý file',
      targetInput: 'powershell',
      promptTitle: 'Vòng lặp PowerShell chuyển toàn bộ file trong tai-lieu-raw',
      promptTemplate: `Get-ChildItem -Path .\\tai-lieu-raw -File | ForEach-Object {
  $outFile = Join-Path .\\tai-lieu-md ($_.BaseName + ".md")
  Write-Host "Đang chuyển: $($_.Name)"
  markitdown $_.FullName -o $outFile
}`,
      inputSummary: 'Một lệnh duy nhất tự quét mọi file PDF, DOCX, XLSX, PPTX trong tai-lieu-raw và xuất file .md tương ứng vào tai-lieu-md.',
      agentActions: 'Nếu cần giữ cấu trúc bảng phức tạp hoặc báo cáo khoa học 2 cột, có thể chuyển sang dùng Docling thay cho MarkItDown.',
      humanActions: 'Quan sát tên từng file in ra màn hình và mở thư mục tai-lieu-md kiểm tra số lượng file kết quả.',
      doneSignal: 'Mỗi file gốc trong tai-lieu-raw đều có 1 file .md tương ứng trong tai-lieu-md.',
      commandsSeen: ['Get-ChildItem', 'ForEach-Object', 'markitdown $_.FullName -o $outFile'],
      fallbackRoute: {
        action: 'Với file PDF scan (chụp ảnh, không bôi đen chữ được), cài và chuyển bằng Docling hoặc PaddleOCR để nhận diện chữ tiếng Việt.',
        tradeoff: 'Chạy chậm hơn MarkItDown vài lần nhưng đọc được tài liệu scan.',
      },
    },
    {
      stepNumber: '④',
      title: 'Kiểm tra chất lượng & Prompt nạp vào AI phân tích',
      phase: 'Khai thác kết quả',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt nhờ AI tổng hợp từ các file Markdown đã xuất',
      formulaTags: ['Vai trò', 'Nhiệm vụ', 'Ràng buộc'],
      promptTemplate: `Tôi đã chuyển đổi các báo cáo thành file Markdown sạch trong thư mục tai-lieu-md.
Hãy đọc toàn bộ các file .md đó và lập 1 bảng so sánh gồm 4 cột: Tên tài liệu – Con số/phát hiện chính – Rủi ro/hạn chế – Đề xuất hành động.
Ràng buộc: Chỉ trích xuất từ nội dung có thật trong file, ghi rõ tên file nguồn sau mỗi con số. Không tự suy đoán.`,
      inputSummary: 'Dùng chính file .md gọn nhẹ (tiết kiệm 60–80% token so với đẩy file PDF nặng) để AI đọc chính xác hơn.',
      agentActions: 'Đọc đồng loạt các file .md, tổng hợp bảng so sánh và gắn nguồn từng nhận định.',
      humanActions: 'Đối chiếu ngẫu nhiên 2 con số trong bảng với file gốc trong tai-lieu-raw trước khi đưa vào báo cáo.',
      doneSignal: 'Có bảng tổng hợp đúng số liệu, rõ nguồn và dấu tiếng Việt không bị vỡ.',
    },
  ],
  slides: [
    {
      number: 1,
      chapter: 'Tại sao phải chuyển sang Markdown?',
      title: 'Giảm rác chữ, tiết kiệm token, AI đọc chính xác bảng biểu',
      bullets: [
        { label: 'PDF/Word thô', detail: 'Nặng, hay lỗi xuống dòng, mất cấu trúc tiêu đề và bảng số liệu.', tone: 'coral' },
        { label: 'Markdown sạch (.md)', detail: 'Nhẹ, cấu trúc rõ (# tiêu đề, | bảng |), AI nắm ngữ cảnh sâu hơn.', tone: 'teal' },
        { label: '100% Offline', detail: 'Chuyển đổi ngay trên máy cá nhân bằng MarkItDown hoặc Docling.', tone: 'navy' },
      ],
    },
  ],
  validationNote:
    'Đối chiếu theo tài liệu MarkItDown & Docling chính thức, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
};
