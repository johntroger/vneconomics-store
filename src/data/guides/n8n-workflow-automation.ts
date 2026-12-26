import { Guide } from '../../types';

export const n8nWorkflowGuide: Guide = {
  id: 'tu-dong-hoa-quy-trinh-voi-n8n-cho-nguoi-moi',
  slug: 'tu-dong-hoa-quy-trinh-voi-n8n-cho-nguoi-moi',
  title: 'Tự động hóa quy trình với n8n: Quét tin, AI tóm tắt & gửi báo cáo sáng',
  excerpt:
    'Tự dựng luồng tự động hóa không cần viết code bằng n8n: đặt lịch mỗi sáng đọc tin RSS/Form, gọi AI tóm tắt & phân loại tiếng Việt, rồi tự gửi bản tin qua Telegram hoặc Email.',
  prerequisites:
    'Máy Windows/macOS đã cài Node.js LTS (hoặc Docker Desktop); một tài khoản Telegram (miễn phí) hoặc Gmail thử nghiệm; khóa API miễn phí (Gemini/OpenRouter) hoặc Ollama chạy local.',
  readTime: '12 phút đọc · 30 phút thực hành',
  track: 'automation',
  level: 'Tự động hóa quy trình',
  difficulty: 'beginner',
  durationMinutes: 30,
  runMode: 'hybrid',
  audience: ['Người làm văn phòng', 'Chủ shop', 'Sinh viên Kinh tế/Marketing'],
  outcomeTag: 'Luồng tự động tóm tắt & gửi báo cáo sáng',
  version: 'v1.0',
  updatedAt: '2026-12-26',
  author: {
    name: 'ThS. Trần Thanh Tùng',
    role: 'Phó Trưởng bộ môn Kinh tế số (NTTU) · Founder Vneconomics',
    profileUrl: '/founder',
  },
  tools: ['n8n', 'Docker / Node.js', 'AI API / Ollama', 'Telegram / Email'],
  relatedResourceSlugs: ['n8n', 'ollama', 'activepieces'],
  goldenRules: [
    {
      title: 'Dùng dữ liệu thử nghiệm trước khi bật Active',
      detail: 'Luôn chạy nút Test Step với 1–2 bản ghi mẫu; không trỏ trực tiếp vào hòm thư công việc thật hoặc nhóm chat đông người khi chưa kiểm tra kết quả.',
    },
    {
      title: 'Không dán API Key/Bot Token vào prompt hoặc file public',
      detail: 'Mọi khóa kết nối (Telegram Bot Token, API Key AI) phải nhập trong mục Credentials của n8n — tuyệt đối không ghi cứng vào khung chat hay đẩy lên GitHub.',
    },
    {
      title: 'Giới hạn số lượng mục xử lý mỗi lượt',
      detail: 'Đặt node Limit (ví dụ tối đa 5 tin/lượt) trong lúc thử để không gửi tin nhắn rác hàng loạt và tiết kiệm hạn mức API miễn phí.',
    },
  ],
  homeChecklist: [
    'Đã kiểm tra máy có Node.js LTS (`node -v`) hoặc Docker Desktop đang mở.',
    'Đã tạo Bot Telegram qua @BotFather (nếu muốn nhận bản tin qua Telegram) và giữ token riêng tư.',
    'Chuẩn bị sẵn 1 đường dẫn RSS công khai (ví dụ báo kinh tế/công nghệ) hoặc Google Form thử nghiệm.',
    'Có sẵn API Key miễn phí hoặc Ollama đang chạy trên máy.',
  ],
  steps: [
    {
      title: 'Bước ①: Khởi chạy n8n local sạch',
      description: 'Mở n8n trên trình duyệt tại http://localhost:5678 bằng npx hoặc Docker mà không cần thuê server.',
    },
    {
      title: 'Bước ②: Tạo Trigger định kỳ & đọc nguồn tin',
      description: 'Thêm Schedule Trigger (8:00 sáng) nối với RSS Read và node Limit giữ tối đa 5 mục.',
    },
    {
      title: 'Bước ③: Gắn node AI tóm tắt & phân loại',
      description: 'Áp dụng prompt cấu trúc 4 phần để AI xuất bản tóm tắt tiếng Việt ngắn gọn, rõ ý chính.',
    },
    {
      title: 'Bước ④: Gửi kết quả sang Telegram / Email',
      description: 'Kết nối Telegram Bot (hoặc Gmail node) để nhận bản tin định dạng gọn trên điện thoại.',
    },
    {
      title: 'Bước ⑤: Kiểm thử, bật Active & phòng lỗi',
      description: 'Chạy thử đầu-cuối, kiểm tra lịch sử Executions và xử lý các lỗi hay gặp (cổng 5678, JSON, hạn mức).',
    },
  ],
  stepDetails: [
    {
      stepNumber: '①',
      title: 'Khởi chạy n8n trên máy cá nhân (localhost)',
      phase: 'Chuẩn bị nền tảng',
      targetInput: 'powershell',
      promptTitle: 'Khởi chạy nhanh n8n bằng npx (dán vào PowerShell)',
      promptTemplate: `npx n8n`,
      inputSummary: 'Dùng lệnh npx n8n để mở nhanh n8n trên máy tính cá nhân mà không cần cài đặt phức tạp.',
      agentActions: 'Tải gói n8n lần đầu và khởi động máy chủ local tại cổng 5678.',
      humanActions: 'Mở trình duyệt vào http://localhost:5678, tạo tài khoản quản trị local (lưu mật khẩu cá nhân) và bỏ qua bước khảo sát nâng cấp trả phí.',
      doneSignal: 'Nhìn thấy màn hình Canvas trống của n8n kèm nút "Create Workflow".',
      commandsSeen: ['npx n8n', 'http://localhost:5678'],
      troubleshooting: [
        {
          symptom: 'Port 5678 is already in use',
          cause: 'Một cửa sổ n8n trước đó vẫn đang chạy ngầm trên máy.',
          fix: 'Mở trình duyệt vào thẳng http://localhost:5678 hoặc đóng cửa sổ terminal cũ rồi chạy lại.',
        },
        {
          symptom: 'npx n8n chạy chậm hoặc báo thiếu Node.js',
          cause: 'Chưa cài Node.js LTS hoặc phiên bản quá cũ.',
          fix: 'Cài Node.js LTS từ trang chủ rồi mở terminal mới kiểm tra node -v.',
        },
      ],
    },
    {
      stepNumber: '②',
      title: 'Tạo Trigger định kỳ & lấy 5 tin mới nhất',
      phase: 'Thu thập dữ liệu đầu vào',
      targetInput: 'manual',
      inputSummary: 'Trong Workflow mới, tạo cặp node Schedule Trigger → RSS Read → Limit (5 mục).',
      agentActions: 'Không dùng AI ở bước này; n8n tự lấy dữ liệu có cấu trúc (title, link, contentSnippet).',
      humanActions: 'Đặt Schedule Trigger chạy mỗi ngày lúc 08:00 (hoặc bấm Test workflow thủ công). Thêm RSS Read với 1 URL RSS tin tức công khai, sau đó nối node Limit đặt Max Items = 5.',
      doneSignal: 'Bấm "Test step" ở node Limit hiện đúng 5 dòng dữ liệu có tiêu đề và đường dẫn.',
      troubleshooting: [
        {
          symptom: 'RSS Read báo lỗi timeout hoặc 403',
          cause: 'Trang web nguồn chặn đọc tự động hoặc sai đường dẫn RSS.',
          fix: 'Thử lại bằng URL RSS công khai khác có đuôi .rss hoặc /feed.',
        },
      ],
    },
    {
      stepNumber: '③',
      title: 'Gắn node AI tóm tắt & phân loại tiếng Việt',
      phase: 'Xử lý thông minh',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt đặt vào node AI (Basic LLM Chain / HTTP Request / Ollama)',
      formulaTags: ['Vai trò', 'Nhiệm vụ', 'Định dạng', 'Ràng buộc'],
      promptTemplate: `VAI TRÒ: Trợ lý tổng hợp tin tức kinh tế và công nghệ ngắn gọn.
NHIỆM VỤ: Đọc tiêu đề và đoạn trích sau, phân loại vào 1 nhóm (Kinh tế số / AI & Công cụ / Marketing / Khác) và tóm tắt đúng 2 ý quan trọng nhất.
ĐỊNH DẠNG ĐẦU RA:
- Nhóm: [tên nhóm]
- Tiêu đề gốc: {{ $json.title }}
- Tóm tắt: (2 gạch đầu dòng, tối đa 40 từ)
- Link: {{ $json.link }}
RÀNG BUỘC: Chỉ dùng thông tin có trong bài, không bịa số liệu hay nhận định ngoài nguồn.

Dữ liệu đầu vào:
Tiêu đề: {{ $json.title }}
Nội dung: {{ $json.contentSnippet }}`,
      inputSummary: 'Nối node AI (ví dụ Basic LLM Chain với Gemini/OpenRouter hoặc Ollama local) ngay sau node Limit.',
      agentActions: 'Gửi từng tin qua AI và trả về bản tóm tắt tiếng Việt đúng định dạng.',
      humanActions: 'Nhập API Key trong mục Credentials của n8n (không dán vào nội dung prompt) rồi bấm Test step kiểm tra 1–2 bản ghi đầu.',
      doneSignal: 'Mỗi mục đầu ra có đúng 4 dòng: Nhóm, Tiêu đề gốc, Tóm tắt 2 ý và Link nguồn.',
      safetyAlert: 'Không gửi dữ liệu khách hàng thật hoặc văn bản mật lên API AI miễn phí công cộng; nếu dữ liệu nhạy cảm hãy chuyển sang node Ollama offline.',
      troubleshooting: [
        {
          symptom: 'JSON parse error hoặc đầu ra AI bị dính chữ thừa',
          cause: 'Prompt chưa khóa định dạng đầu ra ngắn gọn.',
          fix: 'Dùng đầu ra văn bản thuần (plain text) như mẫu trên thay vì ép JSON phức tạp ở lượt đầu.',
        },
        {
          symptom: '429 Too Many Requests / Rate limit',
          cause: 'Gọi quá nhiều lượt API miễn phí cùng một giây.',
          fix: 'Giảm Limit xuống 3 tin hoặc thêm node Wait (2 giây) giữa các lượt.',
        },
      ],
    },
    {
      stepNumber: '④',
      title: 'Gửi bản tin tự động qua Telegram hoặc Gmail',
      phase: 'Phân phối kết quả',
      targetInput: 'manual',
      inputSummary: 'Thêm node Telegram (Send a text message) hoặc Gmail (Send a message) nối sau node AI.',
      agentActions: 'Tự động gửi bản tin đã tóm tắt ngay khi luồng chạy xong.',
      humanActions: 'Tạo Bot qua @BotFather, dán Bot Token vào Credentials trong n8n, lấy Chat ID của chính bạn (gửi thử 1 tin tới bot rồi kiểm tra) và bật thử Test step.',
      doneSignal: 'Điện thoại nhận được đúng bản tin tóm tắt tiếng Việt kèm link đọc gốc.',
      troubleshooting: [
        {
          symptom: 'Bad Request: chat not found',
          cause: 'Bạn chưa bấm Start hoặc chưa gửi ít nhất 1 tin nhắn cho con Bot Telegram vừa tạo.',
          fix: 'Mở Telegram tìm tên Bot, bấm Start rồi gửi "hi", sau đó chạy lại node.',
        },
      ],
    },
    {
      stepNumber: '⑤',
      title: 'Kiểm thử toàn luồng, bật Active & lưu bản mẫu',
      phase: 'Vận hành & sao lưu',
      targetInput: 'manual',
      inputSummary: 'Chạy toàn bộ workflow từ Trigger đến Telegram và xuất file JSON dự phòng.',
      agentActions: 'Tự động chạy theo lịch 08:00 mỗi sáng miễn là máy/n8n đang bật.',
      humanActions: 'Bấm menu Workflow → Download để lưu bản sao file .json vào máy. Kiểm tra tab Executions để chắc chắn không có node báo đỏ.',
      doneSignal: 'Tab Executions hiện trạng thái Success màu xanh và đã lưu sẵn file backup .json.',
      fallbackRoute: {
        action: 'Nếu chưa muốn tạo Bot Telegram, thay node Telegram bằng node Google Sheets (Append Row) để gom bản tin vào một bảng tính.',
        tradeoff: 'Không có thông báo đẩy trên điện thoại, nhưng dễ lọc và chia sẻ cho cả nhóm.',
      },
    },
  ],
  rescuePrompts: [
    {
      id: 'n8n-debug-expression',
      title: 'Nhờ AI sửa lỗi biểu thức {{ $json... }} trong n8n',
      when: 'Node sau không nhận được đúng trường dữ liệu từ node trước',
      template: `Tôi đang làm workflow n8n gồm Schedule Trigger -> RSS Read -> AI Node -> Telegram.
Dữ liệu đầu ra của node trước là: [dán 1 mẫu JSON giả].
Node sau đang báo lỗi: [dán thông báo lỗi].
Hãy chỉ rõ tên biểu thức {{ $json... }} đúng cần điền và giải thích ngắn bằng tiếng Việt.`,
    },
  ],
  slides: [
    {
      number: 1,
      chapter: 'Tư duy Automation',
      title: 'Công thức 3 khối của mọi luồng n8n',
      bullets: [
        { label: '1. Trigger', detail: 'Khi nào chạy? (Đúng giờ mỗi sáng, có Form mới, có Email mới).', tone: 'navy' },
        { label: '2. AI Processing', detail: 'Tóm tắt, phân loại, trích xuất dữ liệu theo prompt khóa định dạng.', tone: 'teal' },
        { label: '3. Action', detail: 'Gửi Telegram, soạn Email nháp hoặc ghi vào Google Sheets/CRM.', tone: 'amber' },
      ],
    },
    {
      number: 2,
      chapter: 'An toàn & Tiết kiệm',
      title: '3 nguyên tắc khi tự động hóa với AI',
      bullets: [
        { label: 'Giới hạn số lượng', detail: 'Luôn đặt Limit 3–5 mục khi chạy thử để tránh spam và tốn quota.', tone: 'coral' },
        { label: 'Credentials riêng', detail: 'Cất token và API Key trong mục Credentials của n8n.', tone: 'navy' },
        { label: 'Sao lưu JSON', detail: 'Xuất file workflow .json sau mỗi lần chạy ổn định.', tone: 'teal' },
      ],
    },
  ],
  validationNote:
    'Hướng dẫn chuẩn hóa theo tài liệu n8n chính thức (docs.n8n.io), biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
};
