import { Guide } from '../../types';

export const safetyFoundationGuide: Guide = {
  id: 'huong-dan-chay-thu',
  slug: 'huong-dan-chay-thu',
  title: 'Nguyên tắc An toàn nền tảng khi thực hành với AI Agent',
  excerpt:
    'Phân biệt Chatbot và Agent, 4 mức quyền (Request Review → Turbo), quy tắc cô lập thư mục, dữ liệu giả lập (Fixture), bảo mật Token/Security Rules và dọn dẹp sau buổi thực hành.',
  prerequisites: 'Dành cho mọi người mới bắt đầu trước khi mở bất kỳ công cụ Coding Agent nào (Antigravity, Claude Code, Codex).',
  readTime: '8 phút đọc',
  track: 'safety',
  level: 'Nền tảng an toàn',
  difficulty: 'beginner',
  durationMinutes: 10,
  runMode: 'offline',
  audience: ['Người mới tinh', 'Sinh viên', 'Mọi người dùng AI'],
  outcomeTag: 'Checklist an toàn & phân quyền trước khi dùng Agent',
  version: 'v2.0',
  updatedAt: '2026-11-17',
  author: {
    name: 'ThS. Trần Thanh Tùng',
    role: 'Phó Trưởng bộ môn Kinh tế số (NTTU) · Founder Vneconomics',
    profileUrl: '/founder',
  },
  tools: ['Sandbox & Checkpoint', 'Security Rules', 'Git Revert'],
  relatedResourceSlugs: ['github-gitignore', 'github-cli'],
  goldenRules: [
    {
      title: 'Chatbot trả lời — Agent tự làm nhiều bước',
      detail: 'Với Chatbot bạn phải tự copy và tự chạy. Với Agent, bạn giao mục tiêu, Agent tự đọc/ghi file và chạy lệnh — vai trò của bạn là duyệt kế hoạch và kiểm tra bằng mắt.',
    },
    {
      title: 'Không bao giờ dán mật khẩu, OTP hoặc Token vào khung chat',
      detail: 'Mọi thao tác đăng nhập phải thực hiện trên trình duyệt chính chủ (GitHub, Google, Vercel). Nếu lỡ dán token vào chat, thu hồi và xóa token đó ngay lập tức.',
    },
    {
      title: 'Dùng dữ liệu giả lập (Fixture) & giữ đường quay lui',
      detail: 'Chỉ mở đúng thư mục bài tập (không mở ổ đĩa gốc hay website thật). Dùng thông tin đặt hàng giả như "Nguyễn Văn Thử, 0900000000" và luôn giữ checkpoint hoặc git commit trước khi sửa.',
    },
  ],
  steps: [
    {
      title: 'Bước 1: Chọn đúng mức quyền (Request Review / Default / Auto / Turbo)',
      description: 'Hiểu rõ khác biệt giữa 4 mức quyền: mới học nên dùng Manual/Auto; chỉ dùng Turbo khi đã cô lập đúng 1 thư mục trống và luôn theo dõi màn hình.',
    },
    {
      title: 'Bước 2: Cô lập thư mục & Dùng dữ liệu giả lập (Fixture)',
      description: 'Đặt thư mục ở đường dẫn không dấu, không khoảng trắng, không nằm trong OneDrive; tuyệt đối không dùng dữ liệu thật hoặc tài khoản thanh toán.',
    },
    {
      title: 'Bước 3: Dừng đúng lúc & Quay lui an toàn',
      description: 'Bấm Stop ngay nếu thấy rm/del, --force, git reset --hard hoặc gợi ý bật billing. Dùng git revert hoặc checkpoint-v1 thay vì xóa lịch sử.',
    },
  ],
  stepDetails: [
    {
      stepNumber: '①',
      title: 'Hiểu 4 mức quyền của Agent trước khi bấm chạy',
      phase: 'Kiểm soát rủi ro thực thi',
      targetInput: 'manual',
      inputSummary: 'Mỗi hội thoại mới trong IDE có thể đặt lại mức quyền mặc định. Luôn kiểm tra bộ chọn mức quyền trước khi gửi prompt.',
      agentActions: 'Ở Request Review: hỏi mọi lệnh. Default: hỏi khi cần mạng. Auto: tự đánh giá rủi ro. Turbo: tự chạy tất cả không hỏi lại.',
      humanActions: 'Nếu thấy Agent định xóa file ngoài thư mục bài tập, dùng --force, hoặc đòi nâng cấp gói trả phí -> bấm nút Stop ngay.',
      doneSignal: 'Bạn biết rõ mình đang chạy ở mức quyền nào và câu lệnh dừng an toàn để yêu cầu giải thích.',
      promptTitle: 'Câu lệnh gửi ngay sau khi bấm Stop',
      promptTemplate: `Dừng lại. Giải thích bạn định làm gì và vì sao, có xóa hay ghi đè gì không. Chưa thực hiện cho đến khi tôi đồng ý.`,
    },
    {
      stepNumber: '②',
      title: 'Phân biệt thông tin công khai vs. bí mật thật sự',
      phase: 'Bảo mật khi đẩy code lên GitHub',
      targetInput: 'manual',
      inputSummary: 'Hiểu đúng về apiKey của Firebase Web Config và Personal Access Token của GitHub.',
      agentActions: 'Kiểm tra .gitignore trước khi commit để chặn .env hoặc file khóa riêng.',
      humanActions: 'Không hoảng loạn nếu GitHub cảnh báo apiKey Firebase trong code web (vì Firebase được bảo vệ bằng Security Rules), nhưng tuyệt đối không bật Gemini API trả phí trên cùng project đó.',
      doneSignal: 'Security Rules chỉ cho phép tạo mới tài liệu đúng collection cần thiết; cấm đọc/sửa/xóa từ trình duyệt.',
    },
    {
      stepNumber: '③',
      title: 'Dọn dẹp phiên đăng nhập trên máy dùng chung',
      phase: 'An toàn sau buổi học',
      targetInput: 'powershell',
      promptTitle: 'Đăng xuất CLI khi kết thúc thực hành trên máy phòng máy',
      promptTemplate: `gh auth logout
vercel logout
firebase logout`,
      inputSummary: 'Nếu thực hành trên máy phòng học hoặc máy mượn, luôn xóa cookie trình duyệt tích hợp và đăng xuất CLI cuối buổi.',
      agentActions: 'Hỗ trợ chạy lệnh đăng xuất CLI.',
      humanActions: 'Bấm biểu tượng ổ khóa cạnh thanh địa chỉ trình duyệt tích hợp -> Delete cookies and site data cho github.com, vercel.com và google.com.',
      doneSignal: 'Không còn phiên đăng nhập cá nhân nào sót lại trên máy dùng chung.',
    },
  ],
  slides: [
    {
      number: 1,
      chapter: 'Nền tảng an toàn',
      title: '4 mức quyền của AI Agent',
      bullets: [
        { label: 'Request Review', detail: 'Hỏi xác nhận trước mọi lệnh — an toàn nhất cho người mới tinh.', tone: 'navy' },
        { label: 'Default', detail: 'Tự làm thao tác đọc, chỉ hỏi khi cần kết nối mạng.', tone: 'teal' },
        { label: 'Auto', detail: 'Tự đánh giá rủi ro, chỉ hỏi khi định làm việc có thể gây mất dữ liệu.', tone: 'amber' },
        { label: 'Turbo', detail: 'Tự chạy mọi lệnh không hỏi — bắt buộc cô lập 1 thư mục và theo dõi màn hình.', tone: 'coral' },
      ],
    },
  ],
  validationNote: 'Cập nhật theo chuẩn thực hành an toàn của VibeLab Việt & học liệu v2.3 (17/11/2026).',
};
