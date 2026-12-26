import { Guide } from '../../types';

export const ollamaOfflineGuide: Guide = {
  id: 'chay-ai-offline-bao-mat-du-lieu-voi-ollama',
  slug: 'chay-ai-offline-bao-mat-du-lieu-voi-ollama',
  title: 'Chạy AI Offline bảo mật dữ liệu với Ollama + AnythingLLM / Open WebUI',
  excerpt:
    'Cài trợ lý AI cục bộ ngay trên laptop để hỏi đáp hợp đồng, tài liệu nội bộ hoặc dữ liệu nghiên cứu nhạy cảm khi ngắt hẳn Internet — không gửi 1 byte dữ liệu ra ngoài.',
  prerequisites:
    'Laptop Windows/macOS tối thiểu 8 GB RAM (khuyến nghị 16 GB RAM trở lên), trống tối thiểu 8–10 GB ổ cứng SSD.',
  readTime: '10 phút đọc · 25 phút thực hành',
  track: 'automation',
  level: 'AI Offline & Bảo mật',
  difficulty: 'beginner',
  durationMinutes: 25,
  runMode: 'offline',
  audience: ['Doanh nghiệp nhỏ', 'Nhà nghiên cứu', 'Nhân viên văn phòng'],
  outcomeTag: 'Trợ lý AI hỏi đáp tài liệu mật 100% Offline',
  version: 'v1.0',
  updatedAt: '2026-12-26',
  author: {
    name: 'ThS. Trần Thanh Tùng',
    role: 'Phó Trưởng bộ môn Kinh tế số (NTTU) · Founder Vneconomics',
    profileUrl: '/founder',
  },
  tools: ['Ollama', 'Open WebUI', 'AnythingLLM', 'GGUF / Qwen / Gemma'],
  relatedResourceSlugs: ['ollama', 'open-webui', 'anything-llm', 'cherry-studio'],
  goldenRules: [
    {
      title: 'Chọn kích thước model vừa đúng RAM máy',
      detail: 'Máy 8 GB RAM chỉ nên tải model 3B–4B; máy 16 GB RAM dùng mượt model 7B–8B. Tải model quá lớn sẽ làm máy treo hoặc phản hồi rất chậm.',
    },
    {
      title: 'Thử tắt Wi-Fi để tự kiểm chứng offline thật',
      detail: 'Sau khi tải xong model, hãy tắt Wi-Fi và gửi 1 câu hỏi thử để chắc chắn toàn bộ quá trình xử lý nằm trọn trên máy cá nhân.',
    },
    {
      title: 'Dọn model không dùng để giải phóng ổ cứng',
      detail: 'Mỗi model AI nặng 2–5 GB. Dùng lệnh ollama rm <tên-model> khi không còn sử dụng.',
    },
  ],
  homeChecklist: [
    'Kiểm tra dung lượng RAM (Task Manager → Performance → Memory) và ổ cứng còn trống ≥ 10 GB.',
    'Chuẩn bị sẵn 1 file PDF hoặc Word thử nghiệm để nạp vào không gian hỏi đáp (RAG local).',
  ],
  steps: [
    {
      title: 'Bước ①: Chọn model vừa RAM máy',
      description: 'Xác định dung lượng RAM để chọn dòng model tiếng Việt nhẹ và mượt (3B–4B cho 8 GB, 7B–8B cho 16 GB).',
    },
    {
      title: 'Bước ②: Cài Ollama & tải model đầu tiên',
      description: 'Cài Ollama bản Windows/macOS và chạy ollama run qwen2.5:3b để thử tốc độ trả lời.',
    },
    {
      title: 'Bước ③: Cài giao diện chat thân thiện',
      description: 'Kết nối Ollama với AnythingLLM Desktop hoặc Cherry Studio (hoặc Open WebUI) để không phải chat trong terminal.',
    },
    {
      title: 'Bước ④: Nạp tài liệu nội bộ tạo Workspace RAG',
      description: 'Kéo thả file PDF/Markdown vào Workspace để AI trả lời bám sát tài liệu kèm trích dẫn.',
    },
    {
      title: 'Bước ⑤: Tắt Wi-Fi kiểm chứng & quản lý dung lượng',
      description: 'Kiểm tra hoạt động hoàn toàn offline và biết cách liệt kê/xóa model thừa.',
    },
  ],
  stepDetails: [
    {
      stepNumber: '①',
      title: 'Kiểm tra RAM & chọn kích thước model phù hợp',
      phase: 'Tránh giật lag máy',
      targetInput: 'powershell',
      promptTitle: 'Xem nhanh dung lượng RAM trên Windows PowerShell',
      promptTemplate: `[math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1)`,
      inputSummary: 'Kiểm tra tổng RAM trước khi tải model để chọn bản tối ưu cho laptop cá nhân.',
      agentActions: 'Chưa cần chạy AI.',
      humanActions: 'Dưới 12 GB RAM → chọn bản 3B/4B (~2–2.5 GB). Từ 16 GB RAM trở lên → chọn bản 7B/8B (~4.7 GB).',
      doneSignal: 'Bạn biết rõ RAM máy mình và chọn đúng kích thước model phù hợp.',
    },
    {
      stepNumber: '②',
      title: 'Cài Ollama & chạy thử model hỗ trợ tiếng Việt tốt',
      phase: 'Cài động cơ AI cục bộ',
      targetInput: 'powershell',
      promptTitle: 'Cài Ollama bằng winget và tải model nhẹ qwen2.5:3b',
      promptTemplate: `winget install Ollama.Ollama
ollama run qwen2.5:3b`,
      inputSummary: 'Cài Ollama chính thức và kéo model đầu tiên hỗ trợ tiếng Việt tốt trên cả máy văn phòng.',
      agentActions: 'Tải model về máy (chỉ cần Internet đúng 1 lần đầu tiên).',
      humanActions: 'Khi hiện dấu nhắc >>>, gõ thử: "Tóm tắt 3 lợi ích của tự động hóa quy trình bằng tiếng Việt ngắn gọn". Gõ /bye để thoát.',
      doneSignal: 'Model trả lời tiếng Việt mạch lạc ngay trên terminal mà không cần API Key hay đăng ký tài khoản.',
      commandsSeen: ['winget install Ollama.Ollama', 'ollama run qwen2.5:3b', 'ollama list'],
      troubleshooting: [
        {
          symptom: "'ollama' is not recognized",
          cause: 'Cửa sổ PowerShell cũ chưa nhận biến môi trường sau khi cài.',
          fix: 'Đóng và mở lại cửa sổ PowerShell mới rồi chạy lại ollama --version.',
        },
        {
          symptom: 'Trả lời quá chậm (vài giây mới ra 1 chữ)',
          cause: 'Model quá lớn so với RAM/CPU máy.',
          fix: 'Chuyển sang bản nhỏ hơn (ví dụ qwen2.5:1.5b hoặc gemma3:4b tùy máy).',
        },
      ],
    },
    {
      stepNumber: '③',
      title: 'Cài giao diện chat thân thiện (AnythingLLM hoặc Open WebUI)',
      phase: 'Trải nghiệm như ChatGPT offline',
      targetInput: 'manual',
      inputSummary: 'Thay vì gõ trong màn hình đen, kết nối Ollama với giao diện đồ họa desktop.',
      agentActions: 'Tự động phát hiện dịch vụ Ollama đang chạy ở http://localhost:11434.',
      humanActions: 'Tải AnythingLLM Desktop (hoặc Cherry Studio). Trong phần LLM Provider chọn Ollama → chọn đúng model qwen2.5:3b vừa tải.',
      doneSignal: 'Gửi câu hỏi trong cửa sổ chat đồ họa và nhận phản hồi trực tiếp.',
    },
    {
      stepNumber: '④',
      title: 'Nạp tài liệu nội bộ để hỏi đáp đúng nguồn (Local RAG)',
      phase: 'Tự động hóa tra cứu',
      targetInput: 'manual',
      inputSummary: 'Đưa file PDF/DOCX/Markdown nội bộ vào Workspace để AI chỉ trả lời dựa trên tài liệu bạn cung cấp.',
      agentActions: 'Tự động cắt nhỏ tài liệu, lập chỉ mục vector cục bộ trên ổ đĩa của bạn.',
      humanActions: 'Tạo Workspace mới → Upload file mẫu → bấm Move to Workspace → Save and Embed. Hỏi 1 câu cụ thể có con số nằm trong file để kiểm chứng.',
      doneSignal: 'AI trả lời đúng con số trong tài liệu kèm đường dẫn trích nguồn tên file.',
    },
    {
      stepNumber: '⑤',
      title: 'Tắt Wi-Fi kiểm chứng thật & dọn model cũ',
      phase: 'Nghiệm thu bảo mật & dung lượng',
      targetInput: 'powershell',
      promptTitle: 'Liệt kê và xóa model không còn dùng',
      promptTemplate: `ollama list
# Khi cần xóa 1 model để giải phóng ổ cứng:
# ollama rm qwen2.5:3b`,
      inputSummary: 'Tắt Wi-Fi gửi thử câu hỏi trong Workspace để xác nhận bảo mật 100% offline.',
      agentActions: 'Chạy hoàn toàn bằng CPU/GPU trên máy không cần mạng.',
      humanActions: 'Bật lại mạng sau khi kiểm chứng xong; lưu ý định kỳ kiểm tra dung lượng ổ cứng bằng ollama list.',
      doneSignal: 'AI vẫn trả lời đúng khi đã ngắt Wi-Fi hoàn toàn.',
    },
  ],
  slides: [
    {
      number: 1,
      chapter: 'Khi nào nên dùng AI Offline?',
      title: 'Bảo mật tối đa cho hợp đồng, bảng lương & dữ liệu nghiên cứu',
      bullets: [
        { label: '0 byte gửi lên cloud', detail: 'Phù hợp tài liệu nội bộ không được phép tải lên ChatGPT/Gemini.', tone: 'teal' },
        { label: 'Không tốn phí API', detail: 'Chạy không giới hạn trên laptop sẵn có sau 1 lần tải model.', tone: 'navy' },
        { label: 'Giới hạn cần biết', detail: 'Model nhỏ (3B–8B) trả lời ngắn/tóm tắt tốt nhưng kém hơn model cloud lớn ở bài toán suy luận cực sâu.', tone: 'amber' },
      ],
    },
  ],
  validationNote:
    'Đối chiếu theo tài liệu chính thức của Ollama & AnythingLLM, biên tập theo tiêu chí VibeLab ngày 26/12/2026.',
};
