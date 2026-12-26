import { Guide, GuideStepDetail, GuideSlide } from '../../types';

interface MocStudioVariant {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  prerequisites: string;
  readTime: string;
  toolName: string;
  folderName: string;
  setupStepSummary: string;
  setupAgentActions: string;
  setupHumanActions: string;
  setupDoneSignal: string;
  reviewGuidance: string;
  relatedResourceSlugs: string[];
  validationNote: string;
  extraTrouble: {
    symptom: string;
    cause: string;
    fix: string;
  }[];
}

function buildMocStudioSteps(v: MocStudioVariant): GuideStepDetail[] {
  const promptCreate = `Tôi mới học và đang ở thư mục ${v.folderName} trống trên Windows.
Hãy đề xuất ngắn gọn phương án landing page cho dịch vụ chụp ảnh sản phẩm HƯ CẤU Mộc Studio; chờ tôi đồng ý trước khi viết mã.
Mã trang chỉ gồm index.html và style.css, UTF-8, lang=vi, mở trực tiếp bằng trình duyệt.
Có hero, lợi ích, 3 dịch vụ, quy trình 3 bước và vùng liên hệ minh họa.
H1: "Ảnh đẹp để sản phẩm lên tiếng". CTA "Xem cách liên hệ" dẫn tới #lien-he.
Ghi rõ đây là thông tin minh họa, chưa nhận đặt lịch. Không bịa khách hàng, giá, đánh giá hoặc cam kết.
Không JavaScript, form, ảnh/font ngoài, thư viện, API, analytics, package hoặc triển khai.
Chỉ đọc/ghi thư mục bài tập. Không sửa hay xóa checkpoint-v1 nếu có.
Sau khi tôi duyệt, tạo hai file rồi giải thích cách mở và tự kiểm tra. Không nói đã chạy thử nếu chưa chạy.`;

  return [
    {
      stepNumber: '①',
      title: `Chuẩn bị ${v.toolName}`,
      phase: 'Thiết lập công cụ & chế độ duyệt',
      targetInput: 'manual',
      inputSummary: v.setupStepSummary,
      agentActions: v.setupAgentActions,
      humanActions: v.setupHumanActions,
      doneSignal: v.setupDoneSignal,
      troubleshooting: v.extraTrouble,
    },
    {
      stepNumber: '②',
      title: 'Tạo thư mục bài tập riêng trên Windows',
      phase: 'Cô lập môi trường',
      targetInput: 'powershell',
      promptTitle: 'Khối lệnh PowerShell tạo thư mục sạch (dán vào PowerShell, không dán vào AI)',
      promptTemplate: `& {
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Name ${v.folderName} -ErrorAction Stop
Set-Location -LiteralPath .\\${v.folderName}
Get-Location
}`,
      inputSummary: 'Mở PowerShell native tại thư mục trống dành cho việc học và chạy khối lệnh tạo thư mục riêng.',
      agentActions: 'Chưa dùng tới AI ở bước này.',
      humanActions: `Mở chính thư mục ${v.folderName} vừa tạo làm nơi làm việc trong ${v.toolName}.`,
      doneSignal: `Đường dẫn kết thúc bằng ${v.folderName}. Nếu tên đã tồn tại, lệnh dừng ngay không ghi đè.`,
      commandsSeen: ['New-Item -ItemType Directory', 'Set-Location', 'Get-Location'],
    },
    {
      stepNumber: '③',
      title: 'Giao đề bài & Duyệt phương án',
      phase: 'Sinh mã có kiểm soát',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt giao đề bài Mộc Studio (HTML + CSS thuần)',
      formulaTags: ['Bối cảnh', 'Đầu ra', 'Ràng buộc', 'Kiểm soát'],
      promptTemplate: promptCreate,
      inputSummary: 'Dán prompt vào ô chat của agent. Landing page là trang giới thiệu tập trung một mục đích.',
      agentActions: 'Đề xuất phương án ngắn gọn trước, chờ bạn đồng ý rồi mới tạo index.html và style.css.',
      humanActions: v.reviewGuidance,
      doneSignal: 'Phương án chỉ có 2 file, đủ các phần, không thêm đăng nhập, mua hàng, framework hay dịch vụ ngoài.',
      troubleshooting: [
        {
          symptom: 'Agent viết code luôn không chờ duyệt phương án',
          cause: 'Agent bỏ qua yêu cầu chờ đồng ý hoặc đang bật chế độ tự chấp nhận.',
          fix: 'Bấm dừng, kiểm tra file đã tạo và yêu cầu trình bày phương án trước khi tiếp tục.',
        },
      ],
    },
    {
      stepNumber: '④',
      title: 'Kiểm tra file thật & Mở trang trên trình duyệt',
      phase: 'Xác minh đầu ra thực tế',
      targetInput: 'powershell',
      promptTitle: 'Kiểm tra 2 file tồn tại cùng thư mục',
      promptTemplate: `Get-Item -LiteralPath .\\index.html, .\\style.css`,
      inputSummary: 'Kiểm tra file thật trên ổ đĩa (không chỉ nhìn đoạn mã trong khung chat) và mở bằng trình duyệt.',
      agentActions: 'Hoàn tất ghi file vào đúng thư mục bài tập.',
      humanActions: 'Nhấp đúp index.html trong File Explorer. Kiểm tra địa chỉ bắt đầu bằng file:/// và tên file không bị thành index.html.txt.',
      doneSignal: 'Nhìn thấy tiêu đề "Ảnh đẹp để sản phẩm lên tiếng", màu và bố cục CSS có hiệu lực.',
      troubleshooting: [
        {
          symptom: 'Trang hiện chữ trơn không có màu/bố cục CSS',
          cause: 'Sai tên file style.css, khác thư mục hoặc thiếu thẻ <link> trong index.html.',
          fix: 'Kiểm tra hai file nằm cùng thư mục và yêu cầu agent sửa lại đúng đường dẫn style.css.',
        },
      ],
    },
    {
      stepNumber: '⑤',
      title: 'Tự thử liên kết CTA & Màn hình hẹp (390px / 320px)',
      phase: 'Kiểm thử trực quan',
      targetInput: 'manual',
      inputSummary: 'Không coi lời "đã xong" của AI là bằng chứng trang chạy đúng — tự bấm thử trên trình duyệt.',
      agentActions: 'Chờ phản hồi nếu phát hiện lỗi.',
      humanActions: 'Bấm "Xem cách liên hệ" xem URL có #lien-he và cuộn đúng vùng hay không; thu hẹp cửa sổ về 390px và 320px kiểm tra tràn ngang.',
      doneSignal: 'CTA cuộn đúng #lien-he, vùng liên hệ ghi rõ thông tin minh họa, không có form gửi dữ liệu và không tràn ngang ở 320px.',
    },
    {
      stepNumber: '⑥',
      title: 'Giữ bản mốc checkpoint-v1 trước khi sửa',
      phase: 'Tạo điểm quay lui an toàn',
      targetInput: 'powershell',
      promptTitle: 'Sao chép 2 file gốc vào thư mục checkpoint-v1',
      promptTemplate: `& {
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Name checkpoint-v1 -ErrorAction Stop
Copy-Item -LiteralPath .\\index.html, .\\style.css -Destination .\\checkpoint-v1\\ -ErrorAction Stop
Get-ChildItem -LiteralPath .\\checkpoint-v1
}`,
      inputSummary: 'Tạo bản mốc trước khi yêu cầu AI chỉnh sửa bất kỳ chi tiết nào.',
      agentActions: 'Không đụng vào checkpoint-v1.',
      humanActions: 'Chạy nguyên khối PowerShell trong thư mục bài tập.',
      doneSignal: 'Thư mục checkpoint-v1 chứa đủ index.html và style.css.',
    },
    {
      stepNumber: '⑦',
      title: 'Yêu cầu một thay đổi nhỏ (Chỉ đổi H1)',
      phase: 'Sửa đúng phạm vi',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt sửa hẹp phạm vi',
      promptTemplate: `Chỉ đổi h1 trong index.html thành "Hình ảnh chỉn chu cho sản phẩm của bạn". Giữ nguyên style.css, các liên kết và checkpoint-v1. Không cài thêm hoặc triển khai. Nêu file đã đổi và cách kiểm tra.`,
      inputSummary: 'Thử giao một sửa đổi nhỏ có giới hạn và kiểm tra xem AI có sửa lan sang file khác không.',
      agentActions: 'Chỉ sửa thẻ <h1> trong index.html, giữ nguyên style.css và checkpoint-v1.',
      humanActions: 'Xem diff trước khi duyệt, sau đó nhấn Ctrl+R trên trình duyệt để tự quan sát tiêu đề mới.',
      doneSignal: 'Chỉ tiêu đề H1 thay đổi, CSS và checkpoint-v1 giữ nguyên nguyên vẹn.',
    },
    {
      stepNumber: '⑧',
      title: 'Thử quay về bản mốc checkpoint-v1',
      phase: 'Thực hành khôi phục',
      targetInput: 'powershell',
      promptTitle: 'Khôi phục nguyên trạng từ checkpoint-v1',
      promptTemplate: `& {
$ErrorActionPreference = 'Stop'
Get-Item -LiteralPath .\\checkpoint-v1\\index.html, .\\checkpoint-v1\\style.css -ErrorAction Stop | Out-Null
Copy-Item -LiteralPath .\\checkpoint-v1\\index.html -Destination .\\index.html -Force -ErrorAction Stop
Copy-Item -LiteralPath .\\checkpoint-v1\\style.css -Destination .\\style.css -Force -ErrorAction Stop
Get-Item -LiteralPath .\\index.html, .\\style.css
}`,
      inputSummary: 'Chỉ chạy khi muốn bỏ thay đổi ở Bước ⑦ để quay lại bản mốc ban đầu.',
      agentActions: 'Không can thiệp.',
      humanActions: 'Chạy khối lệnh trong đúng thư mục bài tập rồi nhấn Ctrl+R kiểm tra lại trên trình duyệt.',
      doneSignal: 'Trang quay lại đúng tiêu đề cũ "Ảnh đẹp để sản phẩm lên tiếng", CTA và bố cục giữ nguyên.',
    },
  ];
}

function buildMocStudioSlides(toolName: string, folderName: string): GuideSlide[] {
  return [
    {
      number: 1,
      chapter: 'Mục tiêu bài nhập môn',
      title: `Làm landing page Mộc Studio với ${toolName}`,
      bullets: [
        { label: 'Đầu ra gọn nhẹ', detail: 'Chỉ gồm 2 file index.html và style.css mở trực tiếp bằng trình duyệt.', tone: 'teal' },
        { label: 'Không cần server', detail: 'Không cài Node.js, không database, không triển khai mạng.', tone: 'navy' },
        { label: 'Kỹ năng cốt lõi', detail: 'Giao việc rõ ràng, duyệt thay đổi, tạo bản mốc và khôi phục an toàn.', tone: 'amber' },
      ],
    },
    {
      number: 2,
      chapter: 'Quy trình 3 vòng an toàn',
      title: 'Tạo mốc → Sửa hẹp → Kiểm chứng & Khôi phục',
      bullets: [
        { label: `Thư mục riêng (${folderName})`, detail: 'Không bao giờ thực hành trực tiếp trên thư mục website thật.', tone: 'coral' },
        { label: 'Checkpoint-v1', detail: 'Luôn sao lưu bản chạy tốt trước khi nhờ AI chỉnh sửa.', tone: 'teal' },
        { label: 'Tự kiểm chứng', detail: 'Tự bấm CTA #lien-he và thu nhỏ màn hình 390px / 320px.', tone: 'amber' },
      ],
    },
  ];
}

function createMocStudioGuide(v: MocStudioVariant): Guide {
  const details = buildMocStudioSteps(v);
  return {
    id: v.id,
    slug: v.slug,
    title: v.title,
    excerpt: v.excerpt,
    prerequisites: v.prerequisites,
    readTime: v.readTime,
    track: 'starter',
    level: 'Cơ bản · Offline',
    difficulty: 'beginner',
    durationMinutes: 25,
    runMode: 'offline',
    audience: ['Người mới tinh', 'Sinh viên'],
    outcomeTag: 'Landing page HTML/CSS đầu tiên + bản mốc khôi phục',
    version: 'v1.1',
    updatedAt: '2026-10-25',
    author: {
      name: 'ThS. Trần Thanh Tùng',
      role: 'Phó Trưởng bộ môn Kinh tế số (NTTU) · Founder Vneconomics',
      profileUrl: '/founder',
    },
    tools: [v.toolName, 'PowerShell', 'HTML/CSS thuần'],
    relatedResourceSlugs: v.relatedResourceSlugs,
    steps: [
      {
        title: `Bước 1–3: Chuẩn bị ${v.toolName}, tạo thư mục ${v.folderName} & duyệt phương án`,
        description: 'Cô lập thư mục sạch trên Windows, giao đề bài Mộc Studio (HTML/CSS thuần) và đọc kỹ phương án trước khi sinh mã.',
      },
      {
        title: 'Bước 4–5: Kiểm tra file thật & thử nghiệm 390px / 320px',
        description: 'Mở index.html trực tiếp trên trình duyệt, bấm CTA #lien-he và kiểm tra không bị tràn ngang trên màn hình hẹp.',
      },
      {
        title: 'Bước 6–8: Tạo checkpoint-v1, sửa 1 thẻ H1 & khôi phục',
        description: 'Sao lưu bản mốc bằng PowerShell, sửa đúng 1 tiêu đề H1 giữ nguyên CSS, rồi thực hành quay lại bản mốc ban đầu.',
      },
    ],
    stepDetails: details,
    slides: buildMocStudioSlides(v.toolName, v.folderName),
    homeChecklist: [
      `Đã cài đặt ${v.toolName} và kiểm tra quyền truy cập tài khoản.`,
      'Máy Windows hỗ trợ PowerShell native (không dán lệnh PowerShell vào Bash/WSL).',
      'Chuẩn bị sẵn một thư mục trống có quyền ghi, dùng dữ liệu hư cấu Mộc Studio.',
    ],
    validationNote: v.validationNote,
  };
}

export const mocStudioGuides: Guide[] = [
  createMocStudioGuide({
    id: 'antigravity-functional-trial',
    slug: 'antigravity-functional-trial',
    title: 'Mộc Studio với Antigravity IDE: Thử đầu ra, sửa và khôi phục',
    excerpt:
      'Từ thư mục mới tới trang HTML/CSS đầu tiên với Antigravity IDE trên Windows: giao việc, đọc Implementation Plan trong Artifacts, tự kiểm tra, sửa H1 và khôi phục checkpoint.',
    prerequisites:
      'Antigravity IDE trên Windows, mở thư mục local và dùng bảng Agent. Chọn Review-driven development khi thiết lập cách agent làm việc; không cần Node, database hay server.',
    readTime: '7 phút đọc · 25 phút thực hành',
    toolName: 'Antigravity IDE',
    folderName: 'moc-studio-antigravity',
    setupStepSummary: 'Cài Antigravity IDE bản Windows theo codelab chính thức, đăng nhập Google và chọn Review-driven development.',
    setupAgentActions: 'Chờ tại bảng Agent sau khi bạn mở đúng thư mục bài tập.',
    setupHumanActions: 'Kiểm tra điều kiện tài khoản Google và hạn mức hiển thị; đọc yêu cầu quyền đọc/ghi thư mục trước khi đồng ý.',
    setupDoneSignal: 'Đã vào đúng Antigravity IDE (có vùng soạn mã và bảng Agent), tài khoản có quyền dùng.',
    reviewGuidance: 'Đọc Implementation Plan trong Artifacts trước khi bấm Proceed; xem code diff và walkthrough sau khi agent làm xong.',
    relatedResourceSlugs: ['github-cli', 'codex'],
    validationNote:
      'Đã kiểm thử chức năng ngày 25/10/2026 trên Windows (Antigravity IDE 2.26.0.0): 88 kiểm tra sau sửa, 15 kiểm tra khôi phục và 88 kiểm tra sau khôi phục đạt. HTML/CSS sau phục hồi trùng byte checkpoint.',
    extraTrouble: [
      {
        symptom: 'Mở nhầm sản phẩm hoặc không thấy vùng soạn mã',
        cause: 'Đang mở giao diện quản lý khác hoặc nhầm bố cục.',
        fix: 'Kiểm tra đang ở Antigravity IDE với vùng soạn mã và bảng Agent.',
      },
      {
        symptom: 'Đăng nhập hoặc model không dùng được',
        cause: 'Tài khoản chưa được hỗ trợ hoặc đã hết hạn mức.',
        fix: 'Đọc thông báo quyền tài khoản/hạn mức; không đổi vùng hay tạo tài khoản vòng.',
      },
    ],
  }),
  createMocStudioGuide({
    id: 'claude-functional-trial',
    slug: 'claude-functional-trial',
    title: 'Mộc Studio với Claude Code: Thử sửa tiêu đề và khôi phục',
    excerpt:
      'Từ thư mục mới tới trang HTML/CSS đầu tiên với Claude Code (tab Code, môi trường Local trên Windows): giao việc, duyệt diff chế độ Manual, kiểm chứng và khôi phục.',
    prerequisites:
      'Claude Code trong tab Code của ứng dụng Claude desktop (môi trường Local trên Windows), gói Pro/Max/Team/Enterprise có quyền dùng. Các lệnh dùng PowerShell native.',
    readTime: '6 phút đọc · 25 phút thực hành',
    toolName: 'Claude Code',
    folderName: 'moc-studio-claude',
    setupStepSummary: 'Mở hướng dẫn desktop chính thức, cài bản Windows, chọn tab Code -> Local và bật chế độ Manual.',
    setupAgentActions: 'Chỉ đề xuất thay đổi trong khung diff để bạn duyệt từng file.',
    setupHumanActions: 'Giữ chế độ Manual (không chuyển sang tự chấp nhận để làm nhanh) và mở đúng thư mục moc-studio-claude.',
    setupDoneSignal: 'Đã vào đúng tab Code (Local), tài khoản có quyền dùng và biết nơi chọn thư mục.',
    reviewGuidance: 'Đọc phương án rồi mới gửi câu đồng ý; mở phần diff để kiểm tra các dòng thêm/xóa trước khi duyệt 2 file.',
    relatedResourceSlugs: ['claude-code-best-practice', 'github-cli'],
    validationNote:
      'Đã kiểm thử chức năng ngày 25/10/2026 với Claude Code trên Windows: 40 kiểm tra sau sửa, 15 kiểm tra khôi phục và 40 kiểm tra sau khôi phục đạt. HTML/CSS sau phục hồi trùng byte checkpoint.',
    extraTrouble: [
      {
        symptom: 'Không thấy tab Code hoặc bị yêu cầu nâng cấp',
        cause: 'Tài khoản chat miễn phí chưa bao gồm quyền dùng Claude Code.',
        fix: 'Kiểm tra đăng nhập và quyền gói; dừng trước yêu cầu mua gói nếu chưa muốn chi tiền.',
      },
      {
        symptom: 'Agent thấy đường dẫn Linux (/home/...)',
        cause: 'Đang chọn nhầm môi trường WSL thay vì Local Windows.',
        fix: 'Đổi bộ chọn môi trường về Local trên Windows.',
      },
    ],
  }),
  createMocStudioGuide({
    id: 'lam-landing-page-moc-studio-voi-codex-tren-windows',
    slug: 'lam-landing-page-moc-studio-voi-codex-tren-windows',
    title: 'Làm landing page Mộc Studio với Codex trên Windows',
    excerpt:
      'Khôi phục bài thực hành chuẩn hóa với OpenAI Codex trên Windows: khởi tạo thư mục sạch, giao đề bài 2 file HTML/CSS, kiểm tra responsive 390px/320px, tạo checkpoint và khôi phục.',
    prerequisites:
      'Ứng dụng hoặc CLI Codex được cấu hình trên Windows, tài khoản có quyền dùng và một thư mục mới có quyền ghi. Lệnh dùng PowerShell native.',
    readTime: '7 phút đọc · 25 phút thực hành',
    toolName: 'OpenAI Codex',
    folderName: 'moc-studio-codex',
    setupStepSummary: 'Mở Codex trên Windows tại thư mục bài tập riêng và chọn chế độ yêu cầu duyệt trước khi ghi file hoặc chạy lệnh.',
    setupAgentActions: 'Đọc bối cảnh thư mục sạch, đề xuất kế hoạch 2 file và chờ xác nhận.',
    setupHumanActions: 'Kiểm tra quyền đọc/ghi chỉ giới hạn trong thư mục moc-studio-codex.',
    setupDoneSignal: 'Codex nhận đúng đường dẫn Windows thư mục bài tập và sẵn sàng nhận đề bài.',
    reviewGuidance: 'Đọc kỹ bản kế hoạch của Codex để chắc chắn không cài package npm hay sinh thêm JavaScript ngoài yêu cầu.',
    relatedResourceSlugs: ['codex', 'github-cli'],
    validationNote:
      'Đã kiểm thử replay đầu ra Codex trên Windows PowerShell 5.1 & 7.6.5 (22/10/2026): kiểm trang trên Edge 1440/390/320px, CTA hợp lệ, đổi H1 giữ nguyên CSS và phục hồi byte chính xác từ checkpoint-v1.',
    extraTrouble: [
      {
        symptom: 'Codex đề xuất tạo thêm script Node hoặc file cấu hình phụ',
        cause: 'Mặc định công cụ quen tạo dự án web hiện đại.',
        fix: 'Nhắc rõ chỉ tạo duy nhất index.html và style.css mở trực tiếp qua file:///.',
      },
    ],
  }),
];
