import { CategoryInfo, NeedInfo } from '../types';

export const categories: CategoryInfo[] = [
  {
    id: 'tai-lieu-va-cong-viec-van-phong',
    slug: 'tai-lieu-va-cong-viec-van-phong',
    name: 'Tài liệu và công việc văn phòng',
    description: 'Chuyển đổi PDF, Markdown, tự động hóa tài liệu và xử lý văn bản chuyên nghiệp.',
    iconName: 'FileText'
  },
  {
    id: 'ghi-chu-va-tri-thuc-ca-nhan',
    slug: 'ghi-chu-va-tri-thuc-ca-nhan',
    name: 'Ghi chú và tri thức cá nhân',
    description: 'Quản lý kiến thức (PKM), kết nối ý tưởng và xây dựng bộ não thứ hai (Second Brain).',
    iconName: 'BookOpen'
  },
  {
    id: 'workflow-va-ung-dung-truc-quan',
    slug: 'workflow-va-ung-dung-truc-quan',
    name: 'Workflow và ứng dụng trực quan',
    description: 'Tự động hóa luồng làm việc, kết nối API và tạo công cụ không cần viết mã.',
    iconName: 'GitFork'
  },
  {
    id: 'ai-tren-may-va-khong-gian-tro-chuyen',
    slug: 'ai-tren-may-va-khong-gian-tro-chuyen',
    name: 'AI trên máy và không gian trò chuyện',
    description: 'Chạy mô hình ngôn ngữ lớn (LLM) cục bộ, bảo mật tuyệt đối dữ liệu doanh nghiệp.',
    iconName: 'Cpu'
  },
  {
    id: 'coding-agent-va-cach-lam-du-an',
    slug: 'coding-agent-va-cach-lam-du-an',
    name: 'Coding agent và cách làm dự án',
    description: 'Trợ lý lập trình viên AI hỗ trợ sinh mã nguồn, tự động kiểm thử và refactor.',
    iconName: 'Terminal'
  },
  {
    id: 'skills-va-phuong-phap-lam-viec',
    slug: 'skills-va-phuong-phap-lam-viec',
    name: 'Skills và phương pháp làm việc',
    description: 'Bộ kỹ năng, quy chuẩn prompt và quy trình nâng cao hiệu suất làm việc số.',
    iconName: 'Zap'
  },
  {
    id: 'thiet-ke-va-hinh-anh',
    slug: 'thiet-ke-va-hinh-anh',
    name: 'Thiết kế và hình ảnh',
    description: 'Xử lý hình ảnh, UI/UX, đồ họa vector và thiết kế thương hiệu chuẩn nhận diện.',
    iconName: 'Palette'
  },
  {
    id: 'am-thanh-va-video',
    slug: 'am-thanh-va-video',
    name: 'Âm thanh và video',
    description: 'Biên tập đa phương tiện, lọc ồn, phụ đề tự động và chuyển đổi giọng nói.',
    iconName: 'Video'
  },
  {
    id: 'du-lieu-va-giao-dien-ung-dung',
    slug: 'du-lieu-va-giao-dien-ung-dung',
    name: 'Dữ liệu và giao diện ứng dụng',
    description: 'Cơ sở dữ liệu, thư viện giao diện, backend và hạ tầng cho người xây dựng ứng dụng.',
    iconName: 'LayoutGrid'
  },
  {
    id: 'luu-tru-va-cong-cu-ca-nhan',
    slug: 'luu-tru-va-cong-cu-ca-nhan',
    name: 'Lưu trữ và công cụ cá nhân',
    description: 'Quản trị mật khẩu, đồng bộ tệp tin đám mây và các tiện ích bảo mật hàng ngày.',
    iconName: 'FolderArchive'
  },
  {
    id: 'phan-tich-du-lieu-va-bi',
    slug: 'phan-tich-du-lieu-va-bi',
    name: 'Phân tích dữ liệu và BI',
    description: 'Bảng điều khiển BI, notebook, thống kê, dự báo và trực quan hóa số liệu cho người phân tích.',
    iconName: 'BarChart3'
  },
  {
    id: 'marketing-crm-va-cham-soc-khach-hang',
    slug: 'marketing-crm-va-cham-soc-khach-hang',
    name: 'Marketing, CRM và chăm sóc khách hàng',
    description: 'Đo lường website, SEO, email marketing, mạng xã hội, CRM và hỗ trợ khách hàng.',
    iconName: 'Megaphone'
  },
  {
    id: 'quan-tri-doanh-nghiep-va-thuong-mai',
    slug: 'quan-tri-doanh-nghiep-va-thuong-mai',
    name: 'Quản trị doanh nghiệp và thương mại',
    description: 'ERP, nhân sự, bán hàng online, kho vận, logistics và phần mềm vận hành chuyên ngành.',
    iconName: 'Briefcase'
  },
  {
    id: 'tai-chinh-ke-toan-va-dau-tu',
    slug: 'tai-chinh-ke-toan-va-dau-tu',
    name: 'Tài chính, kế toán và đầu tư',
    description: 'Kế toán, hóa đơn, tài chính cá nhân, phân tích đầu tư và giao dịch định lượng.',
    iconName: 'Wallet'
  },
  {
    id: 'giao-duc-va-nghien-cuu-khoa-hoc',
    slug: 'giao-duc-va-nghien-cuu-khoa-hoc',
    name: 'Giáo dục và nghiên cứu khoa học',
    description: 'Nền tảng dạy học, thống kê, khảo sát, quản lý trích dẫn và công cụ nghiên cứu.',
    iconName: 'GraduationCap'
  }
];

export const needs: NeedInfo[] = [
  { id: 'chuyen-doi-tai-lieu', name: 'Chuyển đổi tài liệu', description: 'Chuyển định dạng Word, PDF, Markdown' },
  { id: 'to-chuc-ghi-chu', name: 'Tổ chức ghi chú', description: 'Xây dựng Second Brain, liên kết ghi chú' },
  { id: 'tu-dong-hoa-cong-viec', name: 'Tự động hóa công việc', description: 'Nối các ứng dụng, loại bỏ thao tác lặp lại' },
  { id: 'chon-moi-truong-ai', name: 'Chọn môi trường AI', description: 'Chạy AI offline trên máy, bảo mật tài liệu' },
  { id: 'lam-viec-voi-coding-agent', name: 'Làm việc với coding agent', description: 'AI hỗ trợ viết mã, tự động kiểm thử' },
  { id: 'chon-skills-va-quy-trinh', name: 'Chọn skills và quy trình', description: 'Bộ quy chuẩn prompt và agent skills' },
  { id: 'thiet-ke-noi-dung-truc-quan', name: 'Thiết kế nội dung trực quan', description: 'Tạo hình ảnh minh họa, banner và giao diện' },
  { id: 'xu-ly-noi-dung-da-phuong-tien', name: 'Xử lý nội dung đa phương tiện', description: 'Cắt ghép video, lọc ồn, phụ đề tự động' },
  { id: 'xay-dung-ung-dung-va-du-lieu', name: 'Xây dựng ứng dụng và dữ liệu', description: 'Cơ sở dữ liệu, giao diện, backend cho ứng dụng' },
  { id: 'quan-ly-tep-va-ung-dung', name: 'Quản lý tệp và ứng dụng', description: 'Lưu trữ đám mây, sao lưu an toàn' },
  { id: 'phan-tich-du-lieu', name: 'Phân tích dữ liệu', description: 'Dashboard, thống kê, dự báo, trực quan hóa' },
  { id: 'tiep-thi-va-cham-soc-khach-hang', name: 'Tiếp thị và chăm sóc khách hàng', description: 'Đo lường, SEO, email, CRM, hỗ trợ khách hàng' },
  { id: 'van-hanh-doanh-nghiep', name: 'Vận hành doanh nghiệp', description: 'ERP, nhân sự, bán hàng, kho vận' },
  { id: 'quan-ly-tai-chinh', name: 'Quản lý tài chính', description: 'Kế toán, hóa đơn, thu chi, đầu tư' },
  { id: 'hoc-tap-va-nghien-cuu', name: 'Học tập và nghiên cứu', description: 'Dạy học trực tuyến, thống kê, trích dẫn' }
];
