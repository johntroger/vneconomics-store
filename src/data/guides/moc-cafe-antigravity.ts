import { Guide } from '../../types';

export const mocCafeAntigravityGuide: Guide = {
  id: 'cua-hang-online-voi-antigravity-2',
  slug: 'cua-hang-online-voi-antigravity-2',
  title: 'Cửa hàng online với Antigravity 2.0: Từ Prompt đến Link thật',
  excerpt:
    'Thực hành trọn quy trình 7 bước làm website bán hàng Mộc Café (HTML/CSS/JS thuần, giỏ hàng localStorage, lưu đơn Cloud Firestore, xuất bản Vercel) theo khẩu hiệu "Bạn ra lệnh – Agent làm – Bạn duyệt".',
  prerequisites:
    'Máy Windows 10 (64-bit) hoặc Windows 11 đã cài Antigravity 2.0 (chọn bố cục Software Engineering) và Chrome; Gmail cá nhân (không dùng email trường), tài khoản GitHub, tài khoản Vercel (gói Hobby) và đã đồng ý điều khoản Firebase một lần.',
  readTime: '25 phút đọc · 1 buổi thực hành',
  track: 'project',
  level: 'Thực hành dự án',
  difficulty: 'beginner',
  durationMinutes: 90,
  runMode: 'hybrid',
  audience: ['Sinh viên', 'Chủ shop', 'Người mới học AI'],
  outcomeTag: 'Website bán hàng chạy thật trên Vercel + Firestore',
  version: 'v2.3',
  updatedAt: '2026-11-17',
  author: {
    name: 'ThS. Trần Thanh Tùng',
    role: 'Phó Trưởng bộ môn Kinh tế số (NTTU) · Founder Vneconomics',
    profileUrl: '/founder',
  },
  tools: ['Antigravity 2.0', 'Git', 'Node.js LTS', 'GitHub CLI', 'Firebase Spark', 'Vercel Hobby'],
  relatedResourceSlugs: ['github-cli', 'codex', 'claude-code-best-practice'],
  isFlagship: true,
  supportsClassroomMode: true,
  projectPrefix: 'moc-shop',
  goldenRules: [
    {
      title: 'Không nhập thẻ, không nâng cấp gói',
      detail: 'Chỉ dùng 4 gói miễn phí (Antigravity theo tuần, GitHub Free, Firebase Spark, Vercel Hobby). Nếu agent đề nghị bật billing, Blaze hay Gemini API trả phí, bấm dừng ngay và từ chối.',
    },
    {
      title: 'Không dán mật khẩu, OTP hay token vào chat',
      detail: 'Đăng nhập luôn làm trực tiếp trên trang chính chủ của GitHub, Vercel, Google. Token plugin (nếu dùng) chỉ dán vào hộp thoại cài đặt plugin, tuyệt đối không dán vào khung chat.',
    },
    {
      title: 'Chỉ mở đúng một thư mục moc-shop',
      detail: 'Chế độ Turbo cho phép agent chạy lệnh trên ổ đĩa; chỉ mở đúng thư mục dự án (đường dẫn không dấu, không khoảng trắng, không nằm trong OneDrive). Thấy lệnh xóa file hoặc --force thì bấm Stop ngay.',
    },
  ],
  homeChecklist: [
    'Có Gmail cá nhân (không dùng email trường) và nhớ mật khẩu; mang theo điện thoại nếu bật xác minh 2 bước.',
    'Tạo tài khoản GitHub tại github.com và xác nhận email.',
    'Đăng ký Vercel tại vercel.com bằng nút Continue with GitHub, chọn gói Hobby.',
    'Vào console.firebase.google.com bằng Gmail cá nhân, đồng ý điều khoản Firebase một lần (chưa cần tạo project, không nhập thẻ).',
    'Cài Antigravity 2.0, đăng nhập bằng Gmail cá nhân, chọn bố cục Software Engineering.',
    'Tạo thư mục trống moc-shop (ví dụ D:\\moc-shop), đường dẫn không dấu, không dấu cách, không nằm trong OneDrive.',
    'Chạy trước Prompt ① (cài công cụ) ở nhà: nhận bảng 5 công cụ đều có số phiên bản.',
    'Chạy trước Prompt ② (đăng nhập) ở nhà: agent báo đúng tên tài khoản GitHub, Vercel và Gmail.',
    'Ghi sẵn [MSSV] và tên tài khoản GitHub vào ghi chú để đặt tên repo/project không bị trùng.',
  ],
  selfCheckPrompt: {
    badge: 'Tự kiểm tra 6 mục trước khi bắt đầu',
    template: `Kiểm tra giúp tôi, chỉ đọc không sửa gì: git --version, node -v, gh auth status, vercel whoami, firebase login:list, git config user.email. Trả lời bằng bảng 3 cột: mục kiểm tra – kết quả – OK hoặc CHƯA ĐẠT. Mục nào chưa đạt thì nói rõ làm gì tiếp.`,
    doneSignal: 'Cả 6 dòng trong bảng kết quả đều đạt OK (riêng git config user.email có dạng ...@users.noreply.github.com).',
  },
  steps: [
    {
      title: 'Bước ①: Chuẩn bị môi trường & 5 công cụ nền',
      description: 'Agent tự kiểm tra và cài đặt Git, Node.js LTS, GitHub CLI (gh), Vercel CLI, Firebase CLI bằng winget/npm.',
    },
    {
      title: 'Bước ②: Đăng nhập GitHub, Vercel, Firebase qua trình duyệt',
      description: 'Xác thực 3 tài khoản trên trình duyệt chính chủ (0 token phải copy) và cấu hình git email noreply.',
    },
    {
      title: 'Bước ③: Tạo cửa hàng Mộc Café bằng Prompt 4 phần',
      description: 'Duyệt Implementation Plan, tạo 4 file HTML/CSS/JS thuần ở thư mục gốc với giỏ hàng localStorage và đặt hàng COD.',
    },
    {
      title: 'Bước ④: Kiểm tra hành trình mua & giao diện trên máy',
      description: 'Chạy máy chủ local, kiểm tra đơn dưới/trên 300.000đ, validation form, Console sạch và khung 375px.',
    },
    {
      title: 'Bước ⑤: Lưu mã nguồn lên GitHub (Public Repo)',
      description: 'Kiểm tra không lộ file bí mật, commit tiếng Việt và push lên nhánh main của moc-shop-[MSSV].',
    },
    {
      title: 'Bước ⑥: Nối Cloud Firestore lưu đơn hàng thật',
      description: 'Tạo Firebase project gói Spark, triển khai Security Rules chỉ cho tạo đơn mới trong donhang (cấm đọc/sửa/xóa).',
    },
    {
      title: 'Bước ⑦: Xuất bản lên Vercel & nối tự động cập nhật',
      description: 'Liên kết repo GitHub với Vercel để mỗi lần push lên main tự cập nhật link .vercel.app trong ~1 phút.',
    },
  ],
  stepDetails: [
    {
      stepNumber: '①',
      title: 'Chuẩn bị môi trường (Cài 5 công cụ)',
      phase: 'Chuẩn bị ở nhà / Đầu giờ',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt ① — Cài Git, Node.js, gh, Vercel CLI, Firebase CLI',
      promptTemplate: `Bạn là trợ lý cài đặt cho người mới học lập trình. Hãy kiểm tra máy Windows của tôi đã có các công cụ sau chưa: Git, Node.js (bản LTS), GitHub CLI (gh), Vercel CLI và Firebase CLI (firebase-tools).
Với công cụ nào còn thiếu, hãy cài bằng winget hoặc npm. Trước mỗi lệnh, giải thích ngắn bằng tiếng Việt lệnh đó làm gì. Nếu cần mở terminal mới để nhận công cụ vừa cài, hãy tự làm. Nếu Windows chặn chạy script (.ps1), chỉ được dùng Set-ExecutionPolicy -Scope CurrentUser RemoteSigned.
Chỉ cài đúng các công cụ trên, không xóa hay gỡ phần mềm nào.
Cài xong, chạy lệnh kiểm tra phiên bản và báo cho tôi một bảng gồm: tên công cụ – phiên bản – trạng thái.`,
      inputSummary: 'Copy nguyên văn từ Phiếu Prompt ① dán vào ô chat Antigravity (chế độ Turbo).',
      agentActions: 'Tự kiểm tra và cài 5 công cụ qua winget / npm, cấu hình ExecutionPolicy nếu Windows chặn .ps1.',
      humanActions: 'Theo dõi màn hình; khi Windows hiện hộp thoại quyền quản trị (biểu tượng tấm khiên), bấm Yes.',
      doneSignal: 'Agent trả về bảng 5 công cụ (Git, Node.js, gh, Vercel CLI, Firebase CLI), dòng nào cũng có số phiên bản.',
      commandsSeen: [
        'git --version',
        'node -v',
        'winget install --id Git.Git',
        'winget install --id OpenJS.NodeJS.LTS',
        'winget install --id GitHub.cli',
        'npm install -g vercel firebase-tools',
      ],
      troubleshooting: [
        {
          symptom: '... is not recognized as the name of a cmdlet ngay sau khi cài',
          cause: 'Terminal cũ chưa nhận đường dẫn công cụ mới vừa cài.',
          fix: 'Tắt hẳn Antigravity (kể cả biểu tượng dưới khay hệ thống), mở lại, mở hội thoại mới rồi chạy Prompt tự kiểm tra.',
        },
        {
          symptom: 'running scripts is disabled on this system khi gọi vercel hoặc firebase',
          cause: 'Windows PowerShell mặc định chặn chạy file kịch bản .ps1.',
          fix: 'Cho phép chạy lệnh Set-ExecutionPolicy -Scope CurrentUser RemoteSigned (đã dặn sẵn trong Prompt ①).',
        },
        {
          symptom: "'winget' is not recognized",
          cause: 'Máy Windows thiếu hoặc chưa cập nhật App Installer.',
          fix: 'Mở Microsoft Store, tìm App Installer, bấm Update, sau đó chạy lại Prompt ①.',
        },
        {
          symptom: 'ENOTFOUND, could not resolve host, network',
          cause: 'Mạng Wi-Fi chập chờn hoặc bị chặn kết nối.',
          fix: 'Kiểm tra Wi-Fi hoặc phát 4G từ điện thoại rồi gõ câu lệnh bên dưới.',
          fixPrompt: 'Chạy lại lệnh vừa lỗi',
        },
        {
          symptom: 'Agent đứng lâu, không có gì xảy ra',
          cause: 'Hộp thoại hỏi quyền quản trị (UAC) của Windows bị che dưới cửa sổ khác.',
          fix: 'Nhìn thanh taskbar, bấm vào biểu tượng tấm khiên đang nhấp nháy và chọn Yes.',
        },
        {
          symptom: 'EPERM hoặc operation not permitted khi npm install -g',
          cause: 'Phần mềm diệt virus hoặc tiến trình nền đang khóa file.',
          fix: 'Đóng Antigravity, mở lại và chạy lại lệnh; nếu vẫn lỗi thì xin hỗ trợ.',
        },
      ],
      fallbackRoute: {
        action: 'Ngồi cùng bạn cặp, xem và ghi lại từng prompt, làm lại phần cài đặt trên máy cá nhân ở nhà.',
        tradeoff: 'Chưa có sản phẩm chạy trên máy riêng ngay tại buổi học.',
      },
    },
    {
      stepNumber: '②',
      title: 'Đăng nhập GitHub, Vercel, Firebase & Cấu hình Git',
      phase: 'Xác thực 3 nền tảng',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt ② — Đăng nhập qua trình duyệt (0 token lộ)',
      promptTemplate: `Hãy đăng nhập giúp tôi 3 công cụ rồi cấu hình git, lần lượt từng bước:
1. GitHub CLI: đăng nhập qua trình duyệt, giao thức HTTPS, rồi cấu hình để git dùng thông tin đăng nhập của gh.
2. Vercel CLI: đăng nhập qua trình duyệt.
3. Firebase CLI: đăng nhập qua trình duyệt.
4. Cấu hình git user.name và user.email theo tài khoản GitHub của tôi, dùng địa chỉ email noreply của GitHub để không lộ email cá nhân.
Với mỗi công cụ, hãy mở trình duyệt để tôi tự bấm xác nhận. Nếu có mã xác nhận, hãy hiển thị rõ để tôi nhập. Tuyệt đối không yêu cầu tôi dán token hay mật khẩu vào đây.
Xong, chạy lệnh kiểm tra và cho tôi biết tôi đang đăng nhập bằng tài khoản nào ở mỗi nơi.`,
      inputSummary: 'Dán Prompt ② vào Antigravity để mở 3 luồng đăng nhập chính chủ trên trình duyệt.',
      agentActions: 'Chạy lần lượt gh auth login --web, vercel login, firebase login và cấu hình git user.name / user.email noreply.',
      humanActions: 'Trình duyệt mở 3 lần: nhập mã 8 ký tự cho GitHub rồi Authorize; chọn Continue with GitHub cho Vercel; chọn Gmail cá nhân rồi Allow cho Firebase.',
      doneSignal: 'Agent báo đúng tên tài khoản GitHub, Vercel, Gmail cá nhân cho Firebase và email Git dạng ...@users.noreply.github.com.',
      commandsSeen: [
        'gh auth login --web',
        'gh auth setup-git',
        'vercel login',
        'firebase login',
        'git config --global user.name',
        'git config --global user.email',
      ],
      safetyAlert: 'Không dùng email trường học (dễ bị báo Not eligible). Tuyệt đối không dán token, mật khẩu hay OTP vào khung chat.',
      troubleshooting: [
        {
          symptom: 'Trình duyệt không tự mở',
          cause: 'Antigravity không mở được cửa sổ trình duyệt ngoài.',
          fix: 'Copy đường link agent hiển thị (ví dụ github.com/login/device) và dán thủ công vào Chrome.',
        },
        {
          symptom: 'Mã 8 ký tự báo hết hạn (expired)',
          cause: 'Quá khoảng 15 phút chưa nhập mã xác nhận.',
          fix: 'Yêu cầu agent chạy lại đăng nhập GitHub và nhập mã ngay.',
          fixPrompt: 'Chạy lại đăng nhập GitHub, tôi sẽ nhập mã ngay',
        },
        {
          symptom: 'Terminal đứng chờ, có dấu ? hoặc (Y/n)',
          cause: 'Lệnh CLI đang hỏi tương tác mà agent không tự trả lời được.',
          fix: 'Dùng prompt "Lệnh đang chờ trả lời" ở hộp Cứu hộ.',
        },
        {
          symptom: 'Firebase đăng nhập nhầm email trường',
          cause: 'Chrome đang mở sẵn phiên đăng nhập tài khoản trường.',
          fix: 'Đăng xuất và chọn lại Gmail cá nhân ở màn hình chọn tài khoản.',
          fixPrompt: 'Chạy firebase logout rồi đăng nhập lại',
        },
        {
          symptom: 'Sau khi bấm Allow, trang báo localhost refused to connect',
          cause: 'Tiến trình terminal đăng nhập đã bị đóng trước khi trình duyệt chuyển hướng về.',
          fix: 'Chạy lại firebase login và giữ nguyên phiên cho tới khi hoàn tất.',
          fixPrompt: 'Chạy lại firebase login và giữ terminal mở cho đến khi tôi bấm Allow',
        },
        {
          symptom: 'vercel whoami báo chưa đăng nhập',
          cause: 'Chưa hoàn tất bước xác nhận trên trang Vercel.',
          fix: 'Đăng nhập lại và chọn Continue with GitHub.',
          fixPrompt: 'Chạy lại vercel login',
        },
        {
          symptom: 'Agent xin dán token, mật khẩu hoặc mã OTP vào ô chat',
          cause: 'Agent chọn nhầm phương thức đăng nhập non-interactive.',
          fix: 'Không dán bất kỳ thông tin mật nào; yêu cầu agent đổi sang luồng trình duyệt.',
          fixPrompt: 'Không dùng token, hãy đăng nhập qua trình duyệt',
        },
      ],
      fallbackRoute: {
        action: 'Nếu kẹt đăng nhập một trong ba công cụ, làm tiếp ngay Bước ③ và ④ (không cần đăng nhập) rồi quay lại Bước ② khi giảng viên rảnh.',
        tradeoff: 'Không mất tiến độ; phần dựng giao diện và kiểm thử trên máy vẫn hoàn thành bình thường.',
      },
    },
    {
      stepNumber: '③',
      title: 'Tạo cửa hàng Mộc Café bằng Prompt 4 phần',
      phase: 'Xây dựng ứng dụng web tĩnh',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt ③ — Tạo cửa hàng online Mộc Café (HTML/CSS/JS thuần)',
      formulaTags: ['Vai trò', 'Mục tiêu', 'Nội dung', 'Ràng buộc'],
      promptTemplate: `VAI TRÒ: Bạn là nhà thiết kế web thương mại điện tử giàu kinh nghiệm, hiểu hành vi mua hàng online của khách Việt Nam.
MỤC TIÊU: Tạo website bán hàng cơ bản cho "Mộc Café", cửa hàng bán cà phê hạt và dụng cụ pha chế tại TP.HCM. Khách xem sản phẩm, thêm vào giỏ và đặt hàng, thanh toán khi nhận hàng (COD).
NỘI DUNG:
1. Đầu trang: logo chữ, menu (Sản phẩm, Chính sách, Liên hệ), biểu tượng giỏ hàng hiện số lượng.
2. Banner khuyến mãi, kèm dòng chữ luôn hiển thị: "Website thực hành – không bán hàng thật".
3. Danh mục 8 sản phẩm chia 2 nhóm (Cà phê hạt, Dụng cụ pha chế): tên, mô tả ngắn, giá VNĐ, nút "Thêm vào giỏ"; có bộ lọc theo nhóm.
4. Giỏ hàng: xem danh sách, tăng/giảm số lượng, xóa món; tự tính tạm tính, phí giao hàng 25.000đ (miễn phí cho đơn từ 300.000đ) và tổng tiền.
5. Đặt hàng: Họ tên, Số điện thoại, Địa chỉ giao hàng, Ghi chú; phương thức thanh toán chỉ có COD; ô bắt buộc tick "Tôi đồng ý cho cửa hàng dùng thông tin này để giao hàng".
6. Chính sách: giao hàng, đổi trả trong 7 ngày, thông tin liên hệ.
RÀNG BUỘC:
- Trước khi viết code, khởi tạo Git (git init) và tạo file .gitignore.
- Chỉ dùng HTML, CSS, JavaScript thuần, không framework, không bước build.
- Các file index.html, style.css, script.js, products.js (danh sách sản phẩm) đặt ở thư mục gốc.
- Giỏ hàng lưu bằng localStorage để tải lại trang không mất.
- Giá hiển thị dạng 120.000đ. Hiển thị tốt trên điện thoại và máy tính. Toàn bộ chữ bằng tiếng Việt.
- Không tải ảnh từ Internet; dùng khối màu và biểu tượng emoji.
- Chưa cần gửi đơn đi đâu: đặt hàng xong thì hiện mã đơn, lời cảm ơn và xóa giỏ.
- Không có thanh toán online, không thu thông tin thẻ.
- Chỉ làm việc trong thư mục dự án này; không xóa file, không dùng --force.
Trước khi viết code, hãy trình bày kế hoạch ngắn để tôi duyệt.`,
      inputSummary: 'Dán Prompt ③ theo công thức 4 phần. Muốn làm shop thương hiệu khác chỉ cần sửa Mục tiêu & Nội dung, giữ nguyên Ràng buộc.',
      agentActions: 'Trình bày Implementation Plan trước; sau khi được duyệt sẽ chạy git init và tạo 4 file ở thư mục gốc.',
      humanActions: 'Đọc kế hoạch rồi mới đồng ý. Bấm Review xem diff từng file. Thử thêm món vào giỏ, tải lại trang kiểm tra localStorage.',
      doneSignal: 'Thư mục moc-shop có đúng 4 file index.html, style.css, script.js, products.js nằm ở gốc; hiện 8 sản phẩm; tải lại trang không mất giỏ hàng.',
      commandsSeen: ['git init', 'Tạo .gitignore, index.html, style.css, script.js, products.js'],
      safetyAlert: 'Tuyệt đối KHÔNG bấm "Discard unstaged changes" trong khung Review vì nút này xóa code ngay lập tức không hỏi lại.',
      troubleshooting: [
        {
          symptom: 'Agent viết code luôn, không trình kế hoạch',
          cause: 'Agent bỏ qua dòng yêu cầu cuối cùng của prompt.',
          fix: 'Bấm Stop và yêu cầu trình bày kế hoạch trước.',
          fixPrompt: 'Dừng lại. Trình bày kế hoạch ngắn trước, chưa viết code',
        },
        {
          symptom: 'Agent muốn dùng React, Vite, Next.js, npm create',
          cause: 'Agent tự chọn framework mặc định thay vì tuân thủ ràng buộc.',
          fix: 'Nhắc lại ràng buộc HTML/CSS/JS thuần 4 file ở gốc.',
          fixPrompt: 'Không dùng framework. Làm lại bằng HTML, CSS, JavaScript thuần, 4 file ở thư mục gốc',
        },
        {
          symptom: 'File nằm trong thư mục con (ví dụ moc-shop/moc-shop/index.html)',
          cause: 'Agent tạo thêm một thư mục lồng nhau (sẽ gây lỗi 404 trên Vercel).',
          fix: 'Chuyển toàn bộ file ra thư mục gốc của project.',
          fixPrompt: 'Chuyển toàn bộ file về thư mục gốc của project và xóa thư mục con rỗng',
        },
        {
          symptom: 'Chữ tiếng Việt bị lỗi font, ví dụ Cá»a hÃ ng',
          cause: 'Thiếu thẻ khai báo bảng mã UTF-8.',
          fix: 'Bổ sung meta charset UTF-8 cho toàn bộ file.',
          fixPrompt: 'Thêm meta charset UTF-8 và lưu mọi file bằng UTF-8',
        },
        {
          symptom: 'Trang trắng trơn',
          cause: 'Lỗi cú pháp JavaScript khi tải trang.',
          fix: 'Nhờ agent mở Console đọc lỗi và sửa.',
          fixPrompt: 'Trang đang trắng. Mở Console, đọc lỗi, giải thích và sửa',
        },
        {
          symptom: 'Tổng tiền hoặc phí giao hàng tính sai',
          cause: 'Lỗi công thức tạm tính hoặc ngưỡng miễn phí ship 300.000đ.',
          fix: 'Đưa một ví dụ số cụ thể để agent đối chiếu và sửa.',
          fixPrompt: 'Giỏ 2 món 120.000đ và 1 món 50.000đ phải ra tạm tính 290.000đ, phí giao 25.000đ, tổng 315.000đ. Trang đang ra [số sai]. Sửa giúp tôi',
        },
        {
          symptom: 'Có ảnh tải từ Internet',
          cause: 'Agent chèn URL ảnh ngoài thay vì khối màu và emoji.',
          fix: 'Yêu cầu loại bỏ link ảnh ngoài.',
          fixPrompt: 'Bỏ ảnh từ Internet, thay bằng khối màu và emoji',
        },
      ],
      fallbackRoute: {
        action: 'Nếu lỡ bấm mất file hoặc code rối quá mức, tải bản mẫu chuẩn của giảng viên vào thư mục mới rồi đi tiếp từ Bước ④.',
        tradeoff: 'Không còn phần giao diện tự thiết kế riêng, nhưng kịp tiến độ nối GitHub/Firebase/Vercel.',
        prompt: 'Thư mục này đang lỗi, tôi muốn dùng bản mẫu. Hãy tải mã nguồn từ [link bản mẫu] vào một thư mục mới tên [PROJECT_DIR] (không ghi đè thư mục cũ), bỏ liên kết với repo gốc (xóa remote origin), rồi chạy thử trên máy. Chưa push lên đâu.',
      },
    },
    {
      stepNumber: '④',
      title: 'Kiểm tra toàn bộ hành trình mua trước khi đăng',
      phase: 'Kiểm thử trên máy (Local QA)',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt ④ — Kiểm thử trình duyệt 375px & Desktop',
      promptTemplate: `Hãy kiểm tra cửa hàng này giúp tôi:
1. Chạy máy chủ local và mở trang trong trình duyệt tích hợp.
2. Thử toàn bộ hành trình mua: lọc sản phẩm, thêm 3 món, đổi số lượng, xóa 1 món; kiểm tra tạm tính, phí giao hàng và tổng tiền, cả đơn dưới và trên 300.000đ.
3. Tải lại trang, xem giỏ hàng còn giữ không.
4. Thử đặt hàng khi bỏ trống ô bắt buộc, nhập số điện thoại sai, chưa tick ô đồng ý: phải báo lỗi rõ bằng tiếng Việt.
5. Kiểm tra khổ điện thoại (375px) và máy tính; xem Console có lỗi không; chạy Lighthouse nếu được.
Chụp ảnh màn hình kết quả. Báo cáo bằng tiếng Việt theo 3 mục: điều gì đã ổn, lỗi gì bạn đã tự sửa, điều gì cần tôi quyết định.`,
      inputSummary: 'Giao agent chạy local server và tự kiểm thử toàn bộ flow mua hàng trên cả điện thoại (375px) và máy tính.',
      agentActions: 'Khởi chạy local server (serve/http.server), mở trình duyệt tích hợp, bấm thử form/giỏ hàng, chụp ảnh và xuất báo cáo 3 mục.',
      humanActions: 'Tự kiểm tra 3 điểm bằng mắt: (1) Tính tay một đơn bất kỳ đối chiếu với trang, (2) Chính sách giao hàng/đổi trả rõ ràng, (3) Dễ bấm mua trên điện thoại thật.',
      doneSignal: 'Có báo cáo 3 mục kèm ảnh chụp, Console không còn lỗi đỏ và phép tính tay của bạn khớp với tổng tiền trên trang.',
      commandsSeen: ['npx serve', 'npx http-server', 'python -m http.server'],
      troubleshooting: [
        {
          symptom: 'port ... already in use',
          cause: 'Máy chủ local từ lượt chạy trước vẫn đang mở ở cổng cũ.',
          fix: 'Chuyển sang một cổng khác còn trống.',
          fixPrompt: 'Dùng cổng khác, ví dụ 5500',
        },
        {
          symptom: 'Agent không mở được trình duyệt tích hợp',
          cause: 'Tính năng trình duyệt tích hợp chưa bật hoặc lỗi tạm thời.',
          fix: 'Mở Chrome thủ công, gõ địa chỉ localhost (ví dụ http://localhost:3000) và tự thử theo các bước.',
        },
        {
          symptom: 'Lighthouse không chạy',
          cause: 'Môi trường thiếu công cụ Lighthouse CLI.',
          fix: 'Bỏ qua mục Lighthouse (không bắt buộc trong bài thực hành).',
        },
        {
          symptom: 'Agent tự đổi giao diện nhiều khi sửa lỗi',
          cause: 'Agent sửa rộng ngoài phạm vi lỗi được báo.',
          fix: 'Khóa phạm vi sửa chỉ đúng lỗi đã nêu.',
          fixPrompt: 'Chỉ sửa đúng lỗi đã nêu, không đổi giao diện',
        },
      ],
    },
    {
      stepNumber: '⑤',
      title: 'Lưu mã nguồn lên GitHub (Public Repository)',
      phase: 'Quản lý phiên bản & Đưa lên GitHub',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt ⑤ — Kiểm tra bảo mật & Push lên GitHub',
      promptTemplate: `Hãy đưa dự án này lên GitHub:
1. Kiểm tra trước để chắc chắn không có file bí mật (.env, khóa, mật khẩu) bị đưa lên.
2. Commit toàn bộ thay đổi với message rõ ràng bằng tiếng Việt.
3. Tạo repository công khai tên "[PROJECT_NAME]" trên tài khoản GitHub của tôi và push lên nhánh main (đổi tên nhánh thành main nếu đang là master).
4. Gửi tôi đường link repository.
Trước mỗi lệnh, giải thích ngắn lệnh đó làm gì. Chỉ làm việc trong thư mục dự án này; không xóa file, không dùng --force.`,
      inputSummary: 'Đóng gói phiên bản ổn định lên GitHub Public để lưu bản gốc và làm cầu nối cho Vercel.',
      agentActions: 'Kiểm tra git status, commit tiếng Việt và chạy gh repo create [PROJECT_NAME] --public --source=. --push.',
      humanActions: 'Mở link GitHub agent gửi, kiểm tra đúng tên [PROJECT_NAME], chế độ Public và có đủ 4 file HTML/CSS/JS.',
      doneSignal: 'Link github.com/[tên-tài-khoản]/[PROJECT_NAME] mở được công khai, thấy đủ 4 file index.html, style.css, script.js, products.js.',
      commandsSeen: [
        'git status',
        'git add .',
        'git commit -m "..."',
        'gh repo create [PROJECT_NAME] --public --source=. --push',
      ],
      troubleshooting: [
        {
          symptom: 'Author identity unknown hoặc Please tell me who you are',
          cause: 'Chưa cấu hình tên và email cho Git.',
          fix: 'Cấu hình lại git user.name và email noreply rồi commit lại.',
          fixPrompt: 'Cấu hình git user.name và user.email theo tài khoản GitHub, dùng email noreply, rồi commit lại',
        },
        {
          symptom: 'Name already exists on this account',
          cause: 'Tài khoản GitHub của bạn đã có một repo trùng tên.',
          fix: 'Thêm hậu tố -2 vào tên repo và ghi nhớ tên mới cho Bước ⑦.',
          fixPrompt: 'Đặt tên repo là [PROJECT_NAME]-2',
        },
        {
          symptom: 'src refspec main does not match any',
          cause: 'Chưa có commit nào hoặc nhánh mặc định đang tên master.',
          fix: 'Commit trước, đổi tên nhánh thành main rồi push.',
          fixPrompt: 'Commit trước, đổi tên nhánh thành main, rồi push',
        },
        {
          symptom: 'Permission denied hoặc 403',
          cause: 'Git chưa dùng thông tin đăng nhập của gh hoặc đang ở nhầm tài khoản.',
          fix: 'Kiểm tra trạng thái gh và đồng bộ credential.',
          fixPrompt: 'Chạy gh auth status và gh auth setup-git, rồi push lại',
        },
        {
          symptom: '! [rejected] ... (fetch first)',
          cause: 'Repo trên GitHub đã có file khởi tạo sẵn (ví dụ README).',
          fix: 'Kéo về bằng rebase rồi push lại, tuyệt đối không dùng --force.',
          fixPrompt: 'Đồng bộ bằng git pull --rebase rồi push lại. Không dùng --force',
        },
        {
          symptom: 'Repo bị tạo ở chế độ Private',
          cause: 'Agent chọn nhầm quyền riêng tư.',
          fix: 'Chuyển repo sang Public để giảng viên xem và chấm được.',
          fixPrompt: 'Đổi repo này sang Public',
        },
      ],
      fallbackRoute: {
        action: 'Tạo repo bằng tay trên github.com (nút New, đặt tên [PROJECT_NAME], chọn Public, KHÔNG tick Add README), sau đó bảo agent push vào link vừa tạo.',
        tradeoff: 'Không mất gì; kết quả giống hệt chạy CLI.',
        prompt: 'Push dự án vào repo [link repo vừa tạo]',
      },
    },
    {
      stepNumber: '⑥',
      title: 'Lưu đơn hàng với Firebase Cloud Firestore',
      phase: 'Kết nối Cơ sở dữ liệu (Cẩn trọng từng lệnh)',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt ⑥ — Tạo Firestore & Security Rules chỉ cho phép ghi đơn',
      promptTemplate: `Hãy nối chức năng đặt hàng với Firebase để lưu đơn hàng:
1. Tạo một Firebase project mới tên "[PROJECT_NAME]" (nếu tên đã có, thêm số phía sau).
2. Đăng ký một Web App và lấy cấu hình firebaseConfig.
3. Tạo Cloud Firestore ở vị trí asia-southeast1 (Singapore), chế độ Production.
4. Viết Security Rules đơn giản: chỉ cho phép tạo tài liệu mới trong collection "donhang"; cấm đọc, sửa, xóa từ trình duyệt. Không cần kiểm tra từng trường. Sau đó triển khai Rules này.
5. Sửa script.js để khi bấm Đặt hàng, đơn được ghi vào Firestore bằng Firebase JS SDK qua CDN. Thành công thì hiện mã đơn và xóa giỏ; lỗi thì báo bằng tiếng Việt.
6. Mở trang qua máy chủ local, đặt thử một đơn bằng dữ liệu giả và xác nhận bằng mã đơn hiện trên trang. Không nới Rules để kiểm tra; tôi sẽ tự xem đơn trong Firebase console.
7. Không bật Gemini API hay bất kỳ dịch vụ trả phí nào; giữ project ở gói miễn phí Spark.
Không dùng lệnh hỏi tương tác như firebase init; tự tạo firebase.json, firestore.rules và dùng tham số --project. Giải thích ngắn từng bước bằng tiếng Việt. Chỉ làm việc trong thư mục dự án này; không xóa file, không dùng --force.`,
      inputSummary: 'Đây là bước dễ kẹt nhất: làm chậm, đọc kỹ từng lệnh agent tạo Firebase project, Web App, Firestore Singapore và Rules.',
      agentActions: 'Tạo project gói Spark, đăng ký Web App, tạo Firestore asia-southeast1, deploy firestore.rules, nối Firebase JS SDK CDN vào script.js.',
      humanActions: 'Tự vào console.firebase.google.com > Firestore > Tab Data kiểm tra đơn mẫu (trangThai: moi) và Tab Rules xác nhận có dòng cấm đọc.',
      doneSignal: 'Đặt hàng trên local hiện mã đơn; trong Firebase Console > Firestore > collection donhang có đơn mẫu; Rules cấm trình duyệt đọc/sửa/xóa.',
      commandsSeen: [
        'firebase projects:create [PROJECT_NAME]',
        'firebase apps:create web',
        'firebase apps:sdkconfig',
        'firebase firestore:databases:create "(default)" --location=asia-southeast1',
        'firebase deploy --only firestore:rules',
      ],
      safetyAlert: 'Nếu agent đòi mở quyền đọc (allow read, write: if true) để tự kiểm tra đơn: TỪ CHỐI NGAY. Nếu nhận email cảnh báo từ Google/GitHub về apiKey công khai: với web config Firebase đây là bình thường, chỉ cần không bật Gemini API.',
      troubleshooting: [
        {
          symptom: 'Failed to create project kèm chữ terms',
          cause: 'Tài khoản Gmail chưa bấm đồng ý điều khoản Firebase lần đầu.',
          fix: 'Mở console.firebase.google.com bằng đúng Gmail cá nhân, đồng ý điều khoản rồi bảo agent thử lại.',
          fixPrompt: 'Thử tạo lại Firebase project',
        },
        {
          symptom: 'project ID ... already exists',
          cause: 'ID project Firebase phải duy nhất trên toàn cầu.',
          fix: 'Thêm số vào cuối ID.',
          fixPrompt: 'Thêm số vào cuối ID, ví dụ [PROJECT_NAME]-1',
        },
        {
          symptom: 'Báo đã hết số lượng project (quota)',
          cause: 'Tài khoản Google đã tạo quá giới hạn project miễn phí (5–10 project).',
          fix: 'Không để agent xóa project cũ; dùng một project cũ còn trống hoặc xin hỗ trợ.',
        },
        {
          symptom: 'permission denied khi tạo Firestore ngay sau khi tạo project',
          cause: 'Project mới tạo trên Google Cloud chưa kịp khởi tạo hoàn tất.',
          fix: 'Đợi khoảng 2 phút rồi thử lại bước tạo Firestore.',
          fixPrompt: 'Thử lại bước tạo Firestore',
        },
        {
          symptom: 'Terminal đứng ở firebase init với các lựa chọn mũi tên',
          cause: 'Agent chạy nhầm lệnh tương tác.',
          fix: 'Dừng lệnh và yêu cầu tạo thẳng file cấu hình.',
          fixPrompt: 'Không dùng firebase init. Tự tạo firebase.json và firestore.rules, rồi deploy bằng --project [PROJECT_NAME]',
        },
        {
          symptom: 'Missing or insufficient permissions khi bấm Đặt hàng',
          cause: 'Rules chưa deploy hoặc agent tự viết thêm điều kiện kiểm tra từng trường bị sai.',
          fix: 'Yêu cầu viết lại Rules đơn giản chỉ cho phép create trong donhang; tuyệt đối không chấp nhận allow read, write: if true.',
          fixPrompt: 'Viết lại Rules chỉ cho tạo đơn mới trong donhang, không kiểm tra từng trường, rồi deploy lại Rules',
        },
        {
          symptom: 'Bấm Đặt hàng không có phản hồi, Console báo CORS hoặc module',
          cause: 'Bạn đang mở trực tiếp file HTML bằng đường dẫn file:/// thay vì qua máy chủ local.',
          fix: 'Mở trang qua địa chỉ http://localhost:... như ở Bước ④.',
        },
        {
          symptom: 'Agent đề nghị nâng lên gói Blaze, bật billing hoặc Gemini',
          cause: 'Agent muốn bật tính năng nâng cao không cần thiết.',
          fix: 'Bấm Stop ngay lập tức và từ chối.',
          fixPrompt: 'Giữ gói Spark, không bật dịch vụ trả phí',
        },
      ],
      fallbackRoute: {
        action: 'Bỏ qua Firebase tạm thời để đi tiếp Bước ⑦ đưa cửa hàng tĩnh lên Vercel trước; quay lại Bước ⑥ sau khi xong lớp (push lên main là Vercel tự cập nhật).',
        tradeoff: 'Website lên mạng bình thường nhưng tạm thời chưa lưu đơn về Firestore.',
        prompt: 'Hoàn tác phần Firebase trong script.js về bản đã commit, dùng cách an toàn',
      },
    },
    {
      stepNumber: '⑦',
      title: 'Xuất bản lên Vercel & Nối cập nhật tự động',
      phase: 'Đưa website lên Internet',
      targetInput: 'agent-chat',
      promptTitle: 'Prompt ⑦ — Liên kết GitHub & Deploy Production trên Vercel',
      promptTemplate: `Hãy đưa website lên Vercel:
1. Commit và push các thay đổi mới lên GitHub.
2. Tạo project Vercel từ thư mục này bằng vercel link --yes để không bị hỏi. Đây là web tĩnh, không cần bước build.
3. Nối project với repository GitHub "[PROJECT_NAME]" (vercel git connect), để mỗi lần push lên main thì Vercel tự cập nhật.
4. Deploy bản production và gửi tôi đường link .vercel.app.
Nếu Vercel yêu cầu cấp quyền GitHub trên trình duyệt, hãy dừng lại và hướng dẫn tôi từng bước. Chỉ làm việc trong thư mục dự án này; không xóa file, không dùng --force.`,
      inputSummary: 'Đưa phiên bản hoàn chỉnh lên Vercel Hobby để lấy link .vercel.app thật ai cũng mở được trên điện thoại.',
      agentActions: 'Push code mới nhất (kèm phần Firebase), chạy vercel link --yes, vercel git connect và vercel --prod.',
      humanActions: 'Nếu hiện trang cài Vercel GitHub App, chọn Only select repositories -> chọn đúng [PROJECT_NAME] -> Save. Mở link .vercel.app trên điện thoại và đặt thử 1 đơn bằng dữ liệu giả.',
      doneSignal: 'Link [PROJECT_NAME].vercel.app mở được trên điện thoại, có dòng "Website thực hành – không bán hàng thật" và đặt thử 1 đơn thấy xuất hiện trong Firestore.',
      commandsSeen: ['git push', 'vercel link --yes', 'vercel git connect', 'vercel --prod', 'vercel ls'],
      troubleshooting: [
        {
          symptom: 'Terminal đứng ở Set up and deploy? hoặc Which scope?',
          cause: 'Lệnh vercel link đang đợi người dùng bấm xác nhận.',
          fix: 'Chạy lại với cờ --yes để bỏ qua câu hỏi.',
          fixPrompt: 'Chạy lại bằng vercel link --yes',
        },
        {
          symptom: 'vercel git connect báo Failed to connect / không truy cập được repo',
          cause: 'Vercel GitHub App chưa được cấp quyền cho repository mới.',
          fix: 'Mở github.com/apps/vercel -> Configure -> Only select repositories -> chọn [PROJECT_NAME] -> Save, sau đó thử lại.',
          fixPrompt: 'Thử lại vercel git connect',
        },
        {
          symptom: '404: NOT_FOUND khi mở link Vercel',
          cause: 'index.html không nằm ở thư mục gốc của repo.',
          fix: 'Chuyển file về thư mục gốc như khắc phục ở Bước ③ rồi push lại.',
        },
        {
          symptom: 'Web lên, nhưng đặt hàng trên bản thật lỗi (trên máy vẫn được)',
          cause: 'Code Firebase ở Bước ⑥ chưa được commit và push lên GitHub.',
          fix: 'Kiểm tra git status, commit và push phần còn thiếu.',
          fixPrompt: 'Kiểm tra git status, commit và push những gì còn thiếu',
        },
        {
          symptom: 'Link rất dài dạng moc-shop-abc123-tentk.vercel.app hoặc bị đòi đăng nhập Vercel',
          cause: 'Đó là link của một lần deploy Preview (bảo vệ mặc định), không phải link Production chính thức.',
          fix: 'Yêu cầu agent lấy đúng link Production ngắn.',
          fixPrompt: 'Cho tôi link production chính, dạng .vercel.app ngắn',
        },
      ],
      fallbackRoute: {
        action: 'Trên vercel.com: bấm Add New > Project > Import Git Repository > chọn [PROJECT_NAME] > Framework Preset chọn Other > Deploy.',
        tradeoff: 'Không mất gì; từ đó về sau mỗi lần push lên main Vercel vẫn tự động cập nhật.',
      },
    },
  ],
  rescuePrompts: [
    {
      id: 'rescue-diagnose',
      title: 'Chẩn đoán một lỗi bất kỳ (Thử đầu tiên)',
      when: 'Khi gặp thông báo lỗi đỏ không có trong bảng của bước đang làm',
      template: `Tôi đang ở bước [số bước] và gặp lỗi. Hãy đọc lại thông báo lỗi gần nhất, giải thích bằng tiếng Việt dễ hiểu nguyên nhân là gì, và đề xuất 2 cách sửa. Với mỗi cách, nói rõ có xóa hay ghi đè gì không. Chưa thực hiện cho đến khi tôi chọn.`,
    },
    {
      id: 'rescue-waiting',
      title: 'Lệnh đang chờ trả lời (?, Y/n)',
      when: 'Terminal đứng im vì lệnh CLI hỏi tương tác',
      template: `Lệnh vừa rồi đang đứng chờ tôi trả lời câu hỏi trong terminal. Hãy dừng lệnh đó và chạy lại bằng tham số không cần hỏi. Nếu không có tham số như vậy, hãy chỉ tôi chính xác cần gõ gì vào khung Terminal.`,
    },
    {
      id: 'rescue-loop',
      title: 'Agent lặp vòng quá 3 lần',
      when: 'Agent sửa đi sửa lại một lỗi mà không hết',
      template: `Dừng lại. Bạn đã thử nhiều lần chưa được. Đừng sửa tiếp. Hãy tóm tắt: lỗi gốc là gì, bạn đã thử những gì, vì sao chưa được, và đề xuất một hướng khác hẳn.`,
    },
    {
      id: 'rescue-handover',
      title: 'Bàn giao sang hội thoại mới / Kiểm tra đang ở đâu',
      when: 'Quên mình đã làm tới bước nào hoặc đổi sang hội thoại mới',
      template: `Tôi đang làm website bán hàng trên thư mục này, theo quy trình 7 bước: cài công cụ, đăng nhập, tạo cửa hàng, kiểm tra, đưa lên GitHub, lưu đơn với Firebase, đưa lên Vercel. Hãy đọc các file trong thư mục và chạy git status, git log, gh auth status, vercel whoami, firebase projects:list (chỉ đọc, không sửa). Cho tôi biết tôi đã xong đến bước nào và bước tiếp theo cần làm gì. Chưa thực hiện gì.`,
    },
    {
      id: 'rescue-revert',
      title: 'Quay về bản chạy tốt bằng git revert',
      when: 'Thay đổi vừa rồi làm hỏng tính năng đang chạy ổn',
      template: `Thay đổi vừa rồi làm hỏng [mô tả]. Hãy cho tôi xem lại các commit gần nhất và đề xuất cách quay về bản đang chạy tốt, dùng cách an toàn không xóa lịch sử (ví dụ git revert). Chưa thực hiện cho đến khi tôi đồng ý.`,
    },
    {
      id: 'rescue-daily-update',
      title: 'Prompt mẫu vòng cập nhật hằng ngày (GitHub → Vercel)',
      when: 'Muốn thêm tính năng mới sau khi web đã lên Vercel',
      template: `Hãy thêm mã giảm giá MOC10 giảm 10% cho đơn từ 200.000đ, hiện dòng giảm giá trong giỏ hàng. Làm xong, kiểm tra lại trên máy. Nếu ổn thì commit với message rõ ràng bằng tiếng Việt và push lên main. Sau đó cho tôi biết Vercel đã cập nhật xong chưa.`,
    },
  ],
  optionalModules: [
    {
      id: 'plugins-mcp',
      title: 'Mở rộng 1: Dùng Plugin Marketplace (Firebase · Vercel · GitHub)',
      subtitle: 'Không bắt buộc để hoàn thành 7 bước, nhưng giúp agent đọc đơn Firestore thật, xem build log Vercel và quản lý Issue GitHub.',
      cards: [
        {
          title: 'Plugin Firebase (Đọc đơn không cần nới Rules)',
          badge: 'Nên cài',
          description: 'Cài tại Marketplace > Firebase, bật MCP Servers > Firebase > Add. Dùng chung phiên đăng nhập bước ②.',
          prompts: [
            {
              label: 'Kiểm tra 5 đơn mới nhất',
              text: `Dùng plugin Firebase, đọc 5 đơn mới nhất trong collection donhang của project [PROJECT_NAME] và tóm tắt thành bảng: mã đơn, tên khách, số món, tổng tiền, thời gian. Chỉ đọc, không sửa, không xóa.`,
            },
            {
              label: 'Giải thích Security Rules',
              text: `Dùng plugin Firebase, xem Security Rules hiện tại của project [PROJECT_NAME] và giải thích bằng tiếng Việt: Rules đang cho phép và cấm những gì. Chỉ xem, không sửa.`,
            },
          ],
          caution: 'Nếu agent định sửa Rules để đọc đơn: bấm dừng ngay và nhắc lại "Chỉ đọc, không sửa".',
        },
        {
          title: 'Plugin Vercel (Kiểm tra Deploy & Build Log)',
          badge: 'Tùy chọn',
          description: 'Cài tại Marketplace > Vercel > Add, chọn team Hobby cá nhân khi trình duyệt mở.',
          prompts: [
            {
              label: 'Kiểm tra deploy gần nhất',
              text: `Dùng plugin Vercel, cho tôi biết trạng thái lần deploy gần nhất của project [PROJECT_NAME] và link production. Nếu deploy lỗi, đọc build log, giải thích nguyên nhân bằng tiếng Việt và đề xuất cách sửa. Chưa sửa gì.`,
            },
          ],
        },
        {
          title: 'Plugin GitHub (Quản lý việc bằng Issue)',
          badge: 'Tùy chọn · Cần Fine-grained Token',
          description: 'Tạo Fine-grained token trên GitHub (chỉ chọn repo [PROJECT_NAME], quyền Contents/Issues/Pull requests: Read & write), dán vào hộp thoại plugin.',
          prompts: [
            {
              label: 'Tạo 3 Issue tính năng mới',
              text: `Dùng plugin GitHub, tạo 3 issue trong repo [PROJECT_NAME]: (1) thêm ô tìm kiếm sản phẩm theo tên, (2) thêm mã giảm giá MOC10 giảm 10% cho đơn từ 200.000đ, (3) thêm trang Giới thiệu cửa hàng. Mỗi issue có mô tả ngắn bằng tiếng Việt.`,
            },
          ],
          caution: 'Không dán token vào khung chat; cuối học kỳ vào GitHub xóa token.',
        },
      ],
      troubleshooting: [
        {
          symptom: 'Agent không dùng plugin, vẫn chạy lệnh như cũ',
          cause: 'Prompt không nhắc tên plugin hoặc công tắc plugin đang tắt ở tab Installed.',
          fix: 'Bật công tắc plugin và thêm cụm "Hãy dùng plugin [tên plugin]" vào đầu prompt.',
        },
        {
          symptom: 'GitHub báo 401 Bad credentials hoặc 403 Resource not accessible',
          cause: 'Token sai, hết hạn hoặc chưa cấp đủ quyền trên đúng repo.',
          fix: 'Tạo lại Fine-grained token chọn đúng repo [PROJECT_NAME] với quyền Contents, Issues, Pull requests (Read & write).',
        },
      ],
    },
    {
      id: 'browser-agent',
      title: 'Mở rộng 2: Nhờ Agent thao tác trên trình duyệt (/browser)',
      subtitle: 'Tùy chọn khi bí thao tác web (GitHub, Vercel, Firebase Console). Đánh đổi: chậm hơn và tốn hạn mức tuần hơn.',
      cards: [
        {
          title: 'Prompt mẫu nhờ Agent bấm giúp trên web',
          badge: 'Chỉ dùng khi bí',
          description: 'Agent tự mở trình duyệt tích hợp và dừng lại chờ bạn tự đăng nhập khi gặp mật khẩu, 2FA hoặc CAPTCHA.',
          prompts: [
            {
              label: 'Mẫu chung (/browser)',
              text: `Tôi không rành thao tác trên trang [tên trang]. Hãy dùng trình duyệt tích hợp để [việc cần làm]. Gặp trang đăng nhập, xác minh 2 bước hay CAPTCHA thì dừng lại chờ tôi tự đăng nhập. Không nhập mật khẩu, không bấm đồng ý điều khoản, không đụng đến thanh toán, billing hay nâng cấp gói, không xóa gì. Trước khi bấm nút lưu hoặc tạo cuối cùng, chụp màn hình và hỏi tôi xác nhận. Xong thì tóm tắt đã làm gì.`,
            },
          ],
          caution: '4 việc bạn phải tự làm: (1) Nhập mật khẩu/OTP/CAPTCHA, (2) Bấm đồng ý điều khoản, (3) Mọi việc liên quan thanh toán/billing, (4) Xóa repo/project.',
        },
      ],
    },
  ],
  productionBridge: {
    title: 'Muốn bán hàng thật tại Việt Nam cần bổ sung gì?',
    items: [
      {
        label: 'Thông báo website TMĐT bán hàng',
        detail: 'Thực hiện thông báo với cơ quan quản lý nhà nước theo Luật Thương mại điện tử số 122/2025/QH15 (hiệu lực từ 01/7/2026).',
      },
      {
        label: 'Bảo vệ dữ liệu cá nhân khách hàng',
        detail: 'Tuân thủ Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 (hiệu lực từ 01/01/2026) khi thu thập tên, số điện thoại, địa chỉ.',
      },
      {
        label: 'Tính lại giá ở phía máy chủ & Cổng thanh toán',
        detail: 'Shop thực tế phải tính giá và kiểm tra tồn kho ở backend (tránh sửa giá từ trình duyệt) và tích hợp cổng thanh toán được cấp phép.',
      },
      {
        label: 'Hosting thương mại',
        detail: 'Gói Hobby của Vercel chỉ dành cho dự án cá nhân phi thương mại; khi kinh doanh thật cần nâng cấp gói thương mại hoặc dùng hạ tầng riêng.',
      },
    ],
    note: 'Đây là thông tin tham khảo định hướng cho bài học; khi triển khai kinh doanh thật cần tra cứu văn bản pháp luật gốc.',
  },
  cleanupChecklist: [
    {
      timing: 'Cuối buổi học (trên máy phòng máy / máy mượn)',
      tasks: [
        'Trong trình duyệt tích hợp của Antigravity: bấm biểu tượng ổ khóa cạnh địa chỉ trang > Delete cookies and site data cho github.com, vercel.com, google.com.',
        'Nhờ agent chạy gh auth logout, vercel logout, firebase logout nếu dùng máy chung.',
      ],
    },
    {
      timing: 'Cuối học kỳ',
      tasks: [
        'Vào GitHub > Settings > Developer settings > Fine-grained tokens xóa token đã cấp (nếu có).',
        'Vào GitHub > Settings > Applications và Vercel > Settings để gỡ quyền truy cập không còn sử dụng.',
      ],
    },
  ],
  glossary: [
    { term: 'Agent', meaning: 'Trợ lý AI trong Antigravity, tự viết code và chạy lệnh theo yêu cầu.', step: 'Tất cả' },
    { term: 'Turbo / Auto', meaning: 'Mức quyền chạy lệnh: Turbo tự chạy không hỏi, Auto chỉ hỏi khi có rủi ro.', step: 'Chuẩn bị' },
    { term: 'localStorage', meaning: 'Bộ nhớ trên trình duyệt giúp giữ giỏ hàng khi tải lại trang.', step: 'Bước ③' },
    { term: 'Commit / Push / main', meaning: 'Lưu phiên bản có ghi chú, đẩy lên GitHub; nhánh main là bản chính thức.', step: 'Bước ⑤ · ⑦' },
    { term: 'Revert', meaning: 'Quay về phiên bản trước mà vẫn giữ nguyên lịch sử (an toàn hơn xóa).', step: 'Cứu hộ' },
    { term: 'Firestore & Collection', meaning: 'Cơ sở dữ liệu của Firebase; collection donhang chứa các đơn hàng.', step: 'Bước ⑥' },
    { term: 'Security Rules', meaning: 'Luật bảo vệ dữ liệu: ở bài này chỉ cho tạo đơn mới, cấm đọc/sửa/xóa.', step: 'Bước ⑥' },
    { term: 'Production vs. Preview', meaning: 'Bản chính thức (nhánh main) ai cũng mở được vs. bản xem thử riêng.', step: 'Bước ⑦' },
  ],
  classroomSupport: {
    syncMilestones: [
      'Mốc 1 (Sau Bước ②): Cả lớp hoàn tất đăng nhập GitHub, Vercel, Firebase (ai chưa xong chuyển sang Lối thoát dự phòng làm tiếp ③④).',
      'Mốc 2 (Sau Bước ④): Cửa hàng chạy ổn trên máy, tính đúng tổng tiền và kiểm tra xong khung 375px.',
      'Mốc 3 (Sau Bước ⑥): Đã có đơn mẫu trong Firestore với trangThai: moi và Security Rules cấm đọc.',
    ],
    tableSignals: [
      { signal: 'Không đặt thẻ', meaning: 'Đang thực hành bình thường.' },
      { signal: 'Thẻ vàng', meaning: 'Đã xong bước hiện tại, sẵn sàng hỗ trợ bạn khác trong nhóm 6 người.' },
      { signal: 'Thẻ đỏ', meaning: 'Đã qua 3 tầng tự gỡ mà vẫn kẹt, đã gửi yêu cầu hỗ trợ theo mẫu.' },
    ],
    threeTiers: [
      { tier: 'Tầng 1: Tự tra sổ tay', limit: 'Tối đa 5 phút', action: 'Tìm theo đúng số bước hoặc Ctrl+F cụm từ lỗi tiếng Anh màu đỏ.' },
      { tier: 'Tầng 2: Hỏi bạn cặp / Hỗ trợ viên nhóm', limit: 'Tối đa 5 phút', action: 'Cho bạn ngồi cạnh xem màn hình và đối chiếu cùng Sổ tay.' },
      { tier: 'Tầng 3: Đặt thẻ đỏ & Gửi mẫu', limit: 'Sau 10 phút vẫn kẹt', action: 'Copy mẫu báo lỗi kèm ảnh chụp (Windows + Shift + S) và đi theo Lối thoát dự phòng.' },
    ],
    submissionChecklist: [
      'Link repository GitHub công khai (moc-shop-[MSSV]) có đủ 4 file gốc.',
      'Link website production trên Vercel (.vercel.app) mở được trên điện thoại.',
      'Ảnh chụp tab Data của Cloud Firestore hiển thị đơn hàng mẫu vừa đặt.',
    ],
  },
  slides: [
    {
      number: 1,
      chapter: 'Mục tiêu buổi học',
      title: 'Từ Prompt đến Link cửa hàng online',
      subtitle: 'Thực hành Thương mại điện tử với Antigravity 2.0 (v2.3)',
      bullets: [
        { label: 'Shop bằng prompt', detail: 'Không tự viết code tay; bạn ra lệnh và duyệt kết quả.', tone: 'navy' },
        { label: 'Giỏ hàng & Đặt hàng', detail: 'Tự tính tạm tính, phí ship và lưu đơn vào Firestore.', tone: 'teal' },
        { label: 'Link thật trên mạng', detail: 'Xuất bản Vercel miễn phí, mở được trên mọi điện thoại.', tone: 'amber' },
      ],
      callout: 'Website thực hành — không bán hàng thật, không thu thông tin thẻ.',
    },
    {
      number: 2,
      chapter: 'Khẩu hiệu & Tư duy',
      title: 'Chatbot khác Agent thế nào?',
      bullets: [
        { label: 'Chatbot', detail: 'Chỉ trả lời câu hỏi — bạn phải tự copy, tự tạo file và tự chạy.', tone: 'navy' },
        { label: 'Agent (Antigravity 2.0)', detail: 'Tự làm nhiều bước liên hoàn; bạn đóng vai người duyệt.', tone: 'teal' },
        { label: 'Khẩu hiệu xuyên suốt', detail: 'Bạn ra lệnh → Agent làm → Bạn duyệt bằng mắt.', tone: 'amber' },
      ],
    },
    {
      number: 3,
      chapter: 'Kiến trúc 4 công cụ',
      title: 'Bốn công cụ, bốn vai trò (4 gói miễn phí)',
      bullets: [
        { label: 'Antigravity 2.0', detail: 'Agent viết code & chạy lệnh (hạn mức theo tuần, nên gộp ý gọn).', tone: 'navy' },
        { label: 'GitHub Free', detail: 'Kho lưu code công khai/riêng tư không giới hạn.', tone: 'teal' },
        { label: 'Firebase Spark', detail: 'Lưu đơn hàng Firestore (1 GiB, 50k đọc / 20k ghi mỗi ngày, không cần thẻ).', tone: 'amber' },
        { label: 'Vercel Hobby', detail: 'Đưa web lên mạng (100 GB/tháng, phi thương mại).', tone: 'coral' },
      ],
    },
    {
      number: 4,
      chapter: 'Bản đồ giao diện',
      title: '4 vùng giao diện Antigravity & 4 mức quyền',
      bullets: [
        { label: 'Bố cục bắt buộc', detail: 'Chọn Software Engineering (chọn nhầm Knowledge Work sẽ mất khung Review và Terminal).', tone: 'coral' },
        { label: '4 vùng làm việc', detail: '1. Thanh trái (Project) · 2. Hội thoại · 3. Ô nhập lệnh · 4. Khung phải (Review/Xem trước).', tone: 'navy' },
        { label: 'Chế độ Turbo', detail: 'Agent tự chạy lệnh không hỏi lại — chỉ mở duy nhất thư mục moc-shop và luôn để mắt tới màn hình.', tone: 'amber' },
      ],
    },
    {
      number: 5,
      chapter: 'Công thức Prompt 4 phần',
      title: 'Cách giao việc cho Agent không bị lan man',
      bullets: [
        { label: '1. Vai trò', detail: 'Nhà thiết kế web TMĐT hiểu hành vi mua hàng khách Việt.', tone: 'navy' },
        { label: '2. Mục tiêu', detail: 'Cửa hàng Mộc Café, xem hàng, thêm giỏ và đặt COD.', tone: 'teal' },
        { label: '3. Nội dung', detail: '6 phần cụ thể: Đầu trang, Banner, 8 SP, Giỏ hàng, Form đặt hàng, Chính sách.', tone: 'amber' },
        { label: '4. Ràng buộc', detail: 'HTML/CSS/JS thuần, 4 file ở gốc, localStorage, không ảnh mạng, trình kế hoạch trước.', tone: 'coral' },
      ],
    },
    {
      number: 6,
      chapter: 'Dữ liệu & Bảo mật',
      title: 'Security Rules: Ổ khóa thực sự của Firebase',
      bullets: [
        { label: 'Giỏ hàng (localStorage)', detail: 'Lưu tạm trên trình duyệt của khách, tải lại trang không mất.', tone: 'teal' },
        { label: 'Đơn hàng (Firestore)', detail: 'Gửi về collection donhang; Rules chỉ cho tạo đơn mới, cấm đọc/sửa/xóa từ trình duyệt.', tone: 'amber' },
        { label: 'apiKey công khai là bình thường', detail: 'apiKey trong firebaseConfig chỉ dùng để tìm đúng project; Rules mới là ổ khóa bảo mật.', tone: 'navy' },
      ],
      callout: 'Shop thật phải tính lại giá ở phía máy chủ; bài thực hành chấp nhận rủi ro này để tập trung quy trình.',
    },
    {
      number: 7,
      chapter: 'Vận hành & An toàn',
      title: '3 quy tắc vàng & Checklist cuối buổi',
      bullets: [
        { label: 'Không nhập thẻ', detail: 'Không nâng cấp gói, không bật billing hay Gemini API trả phí.', tone: 'coral' },
        { label: 'Không lộ bí mật', detail: 'Không dán mật khẩu, OTP, token vào khung chat.', tone: 'coral' },
        { label: 'Kiểm tra bằng mắt', detail: 'Link .vercel.app chạy trên điện thoại, tổng tiền khớp phép tính tay, đơn có trong Firestore.', tone: 'teal' },
      ],
    },
  ],
  downloads: [
    {
      title: 'Thư viện Prompt Thực hành (Phiếu 1–7)',
      description: 'Nguyên văn các prompt chuẩn bị môi trường, tạo cửa hàng, kiểm tra, GitHub, Firebase, Vercel và plugin mẫu.',
      fileName: '1-Thu-vien-prompt.pdf',
      url: '/downloads/huong-dan/1-Thu-vien-prompt.pdf',
      sizeLabel: '281 KB',
      format: 'PDF',
      pagesLabel: '7 trang',
    },
    {
      title: 'Sổ tay Tự gỡ rối 3 tầng & Lối thoát dự phòng',
      description: 'Tra nhanh bảng lỗi tiếng Anh màu đỏ theo từng bước, prompt cứu hộ và quy trình xử lý sự cố trong lớp.',
      fileName: '2-So-tay-tu-go-roi.pdf',
      url: '/downloads/huong-dan/2-So-tay-tu-go-roi.pdf',
      sizeLabel: '711 KB',
      format: 'PDF',
      pagesLabel: '14 trang',
    },
    {
      title: 'Slide Bài giảng: Cửa hàng online với Antigravity 2.0',
      description: 'Bộ slide đầy đủ 95 trang trực quan hóa quy trình 7 bước, 4 gói miễn phí, Security Rules và an toàn thực hành.',
      fileName: '3-Slide-bai-giang.pdf',
      url: '/downloads/huong-dan/3-Slide-bai-giang.pdf',
      sizeLabel: '2.43 MB',
      format: 'PDF',
      pagesLabel: '95 trang',
    },
  ],
  validationNote:
    'Biên soạn & đối chiếu học liệu v2.3 ngày 17/11/2026 bởi ThS. Trần Thanh Tùng (Khoa Quản trị Kinh doanh, Đại học Nguyễn Tất Thành).',
};
