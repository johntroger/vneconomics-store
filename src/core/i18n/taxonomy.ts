import type { CategoryInfo, NeedInfo } from '../../types';
import type { DomainInfo, DomainKey } from '../../utils/domainClassifier';
import type {
  ActivityKey,
  HardwareKey,
  LicenseGroupKey,
  PlatformKey,
  SubTagKey,
  UseCaseKey,
} from '../../utils/facetExtractor';
import { getLanguage, type SupportedLanguage } from './i18nService';

export interface TrilingualText {
  vi: string;
  en: string;
  zh: string;
}

export interface TrilingualDescItem {
  name: TrilingualText;
  description: TrilingualText;
}

export const CATEGORY_TRANSLATIONS: Record<string, TrilingualDescItem> = {
  'tai-lieu-va-cong-viec-van-phong': {
    name: {
      vi: 'Tài liệu và công việc văn phòng',
      en: 'Documents & Office Productivity',
      zh: '文档处理与办公效率',
    },
    description: {
      vi: 'Chuyển đổi PDF, Markdown, tự động hóa tài liệu và xử lý văn bản chuyên nghiệp.',
      en: 'PDF conversion, Markdown workflows, document automation, and professional text processing.',
      zh: 'PDF 转换、Markdown 处理、文档自动化与专业文本编辑工具。',
    },
  },
  'ghi-chu-va-tri-thuc-ca-nhan': {
    name: {
      vi: 'Ghi chú và tri thức cá nhân',
      en: 'Notes & Personal Knowledge',
      zh: '笔记与个人知识管理',
    },
    description: {
      vi: 'Quản lý kiến thức (PKM), kết nối ý tưởng và xây dựng bộ não thứ hai (Second Brain).',
      en: 'Personal Knowledge Management (PKM), idea linking, and building a Second Brain.',
      zh: '个人知识管理（PKM）、灵感关联与构建第二大脑。',
    },
  },
  'workflow-va-ung-dung-truc-quan': {
    name: {
      vi: 'Workflow và ứng dụng trực quan',
      en: 'Workflows & Visual Apps',
      zh: '工作流与可视化应用',
    },
    description: {
      vi: 'Tự động hóa luồng làm việc, kết nối API và tạo công cụ không cần viết mã.',
      en: 'Automate workflows, connect APIs, and build tools visually without coding.',
      zh: '自动化工作流程、连接 API 与无代码可视化应用构建。',
    },
  },
  'ai-tren-may-va-khong-gian-tro-chuyen': {
    name: {
      vi: 'AI trên máy và không gian trò chuyện',
      en: 'Local AI & Chat Workspaces',
      zh: '本地 AI 与对话工作区',
    },
    description: {
      vi: 'Chạy mô hình ngôn ngữ lớn (LLM) cục bộ, bảo mật tuyệt đối dữ liệu doanh nghiệp.',
      en: 'Run Large Language Models (LLMs) locally with strict enterprise data privacy.',
      zh: '在本地运行大语言模型（LLM），全面保护企业与个人数据隐私。',
    },
  },
  'coding-agent-va-cach-lam-du-an': {
    name: {
      vi: 'Coding agent và cách làm dự án',
      en: 'Coding Agents & Project Workflows',
      zh: 'Coding Agent 与项目开发',
    },
    description: {
      vi: 'Trợ lý lập trình viên AI hỗ trợ sinh mã nguồn, tự động kiểm thử và refactor.',
      en: 'AI coding assistants for code generation, automated testing, and refactoring.',
      zh: 'AI 编程助手，辅助代码生成、自动化测试与代码重构。',
    },
  },
  'skills-va-phuong-phap-lam-viec': {
    name: {
      vi: 'Skills và phương pháp làm việc',
      en: 'Skills & Work Methodologies',
      zh: 'Skills 技能与工作方法论',
    },
    description: {
      vi: 'Bộ kỹ năng, quy chuẩn prompt và quy trình nâng cao hiệu suất làm việc số.',
      en: 'Skill packs, prompt standards, and workflows to boost digital productivity.',
      zh: 'AI 技能库、Prompt 规范与提升数字工作效率的方法流程。',
    },
  },
  'thiet-ke-va-hinh-anh': {
    name: {
      vi: 'Thiết kế và hình ảnh',
      en: 'Design & Visual Graphics',
      zh: '设计与图像创作',
    },
    description: {
      vi: 'Xử lý hình ảnh, UI/UX, đồ họa vector và thiết kế thương hiệu chuẩn nhận diện.',
      en: 'Image editing, UI/UX design, vector graphics, and brand identity tools.',
      zh: '图像处理、UI/UX 设计、矢量绘图与品牌视觉设计工具。',
    },
  },
  'am-thanh-va-video': {
    name: {
      vi: 'Âm thanh và video',
      en: 'Audio & Video Production',
      zh: '音频与视频制作',
    },
    description: {
      vi: 'Biên tập đa phương tiện, lọc ồn, phụ đề tự động và chuyển đổi giọng nói.',
      en: 'Multimedia editing, noise removal, auto-subtitles, and speech synthesis.',
      zh: '多媒体剪辑、音频降噪、自动字幕与语音合成工具。',
    },
  },
  'du-lieu-va-giao-dien-ung-dung': {
    name: {
      vi: 'Dữ liệu và giao diện ứng dụng',
      en: 'Data & App Interfaces',
      zh: '数据架构与应用界面',
    },
    description: {
      vi: 'Cơ sở dữ liệu, thư viện giao diện, backend và hạ tầng cho người xây dựng ứng dụng.',
      en: 'Databases, UI component libraries, backends, and infrastructure for app builders.',
      zh: '面向应用开发者的数据库、UI 组件库、后端与基础设施。',
    },
  },
  'luu-tru-va-cong-cu-ca-nhan': {
    name: {
      vi: 'Lưu trữ và công cụ cá nhân',
      en: 'Storage & Personal Utilities',
      zh: '存储与个人实用工具',
    },
    description: {
      vi: 'Quản trị mật khẩu, đồng bộ tệp tin đám mây và các tiện ích bảo mật hàng ngày.',
      en: 'Password management, private cloud file sync, and everyday security utilities.',
      zh: '密码管理、私有云文件同步与日常隐私安全实用工具。',
    },
  },
  'phan-tich-du-lieu-va-bi': {
    name: {
      vi: 'Phân tích dữ liệu và BI',
      en: 'Data Analytics & BI',
      zh: '数据分析与商业智能 BI',
    },
    description: {
      vi: 'Bảng điều khiển BI, notebook, thống kê, dự báo và trực quan hóa số liệu cho người phân tích.',
      en: 'BI dashboards, notebooks, statistics, forecasting, and data visualization for analysts.',
      zh: '商业智能仪表盘、Notebook、统计分析、预测建模与数据可视化。',
    },
  },
  'marketing-crm-va-cham-soc-khach-hang': {
    name: {
      vi: 'Marketing, CRM và chăm sóc khách hàng',
      en: 'Marketing, CRM & Customer Support',
      zh: '营销、CRM 与客户服务',
    },
    description: {
      vi: 'Đo lường website, SEO, email marketing, mạng xã hội, CRM và hỗ trợ khách hàng.',
      en: 'Web analytics, SEO, email marketing, social media, CRM, and customer support.',
      zh: '网站流量分析、SEO、邮件营销、社交媒体、CRM 与客户支持系统。',
    },
  },
  'quan-tri-doanh-nghiep-va-thuong-mai': {
    name: {
      vi: 'Quản trị doanh nghiệp và thương mại',
      en: 'Enterprise Management & Commerce',
      zh: '企业管理与电子商务',
    },
    description: {
      vi: 'ERP, nhân sự, bán hàng online, kho vận, logistics và phần mềm vận hành chuyên ngành.',
      en: 'ERP, HR, e-commerce, warehousing, logistics, and operations management software.',
      zh: 'ERP、人力资源、在线电商、仓储物流及行业运营管理软件。',
    },
  },
  'tai-chinh-ke-toan-va-dau-tu': {
    name: {
      vi: 'Tài chính, kế toán và đầu tư',
      en: 'Finance, Accounting & Investing',
      zh: '财务、会计与投资分析',
    },
    description: {
      vi: 'Kế toán, hóa đơn, tài chính cá nhân, phân tích đầu tư và giao dịch định lượng.',
      en: 'Accounting, invoicing, personal finance, investment research, and quantitative trading.',
      zh: '财务会计、发票管理、个人理财、投资分析与量化交易工具。',
    },
  },
  'giao-duc-va-nghien-cuu-khoa-hoc': {
    name: {
      vi: 'Giáo dục và nghiên cứu khoa học',
      en: 'Education & Academic Research',
      zh: '教育与科学研究',
    },
    description: {
      vi: 'Nền tảng dạy học, thống kê, khảo sát, quản lý trích dẫn và công cụ nghiên cứu.',
      en: 'Teaching platforms, statistics, surveys, citation management, and research tools.',
      zh: '在线教学平台、统计分析、问卷调查、文献引用管理与科研工具。',
    },
  },
};

const CATEGORY_BY_VI_NAME = new Map<string, { slug: string; entry: TrilingualDescItem }>();
for (const [slug, entry] of Object.entries(CATEGORY_TRANSLATIONS)) {
  CATEGORY_BY_VI_NAME.set(entry.name.vi.toLowerCase(), { slug, entry });
}

export function getCategoryTranslation(slugOrName: string): TrilingualDescItem | undefined {
  const key = (slugOrName || '').trim();
  if (!key) return undefined;
  return CATEGORY_TRANSLATIONS[key] ?? CATEGORY_BY_VI_NAME.get(key.toLowerCase())?.entry;
}

export function getCategoryLabel(
  slugOrName: string,
  lang: SupportedLanguage = getLanguage()
): string {
  const tr = getCategoryTranslation(slugOrName);
  if (tr) return tr.name[lang];
  return slugOrName;
}

export function getLocalizedCategory(
  category: CategoryInfo,
  lang: SupportedLanguage = getLanguage()
): CategoryInfo {
  const tr = CATEGORY_TRANSLATIONS[category.slug] ?? getCategoryTranslation(category.name);
  if (!tr) return category;
  return {
    ...category,
    name: tr.name[lang],
    description: tr.description[lang],
  };
}

export const NEED_TRANSLATIONS: Record<string, TrilingualDescItem> = {
  'chuyen-doi-tai-lieu': {
    name: { vi: 'Chuyển đổi tài liệu', en: 'Document Conversion', zh: '文档转换' },
    description: {
      vi: 'Chuyển định dạng Word, PDF, Markdown',
      en: 'Convert between Word, PDF, and Markdown',
      zh: '在 Word、PDF 与 Markdown 格式间高效转换',
    },
  },
  'to-chuc-ghi-chu': {
    name: { vi: 'Tổ chức ghi chú', en: 'Note Organization', zh: '笔记整理' },
    description: {
      vi: 'Xây dựng Second Brain, liên kết ghi chú',
      en: 'Build a Second Brain and link knowledge notes',
      zh: '构建第二大脑与双向关联笔记网络',
    },
  },
  'tu-dong-hoa-cong-viec': {
    name: { vi: 'Tự động hóa công việc', en: 'Workflow Automation', zh: '工作流自动化' },
    description: {
      vi: 'Nối các ứng dụng, loại bỏ thao tác lặp lại',
      en: 'Connect apps and eliminate repetitive tasks',
      zh: '串联各类应用，消除重复性手工操作',
    },
  },
  'chon-moi-truong-ai': {
    name: { vi: 'Chọn môi trường AI', en: 'Local AI Runtime', zh: '选择 AI 运行环境' },
    description: {
      vi: 'Chạy AI offline trên máy, bảo mật tài liệu',
      en: 'Run AI offline locally with document privacy',
      zh: '本地离线运行 AI 模型，守护文档安全',
    },
  },
  'lam-viec-voi-coding-agent': {
    name: { vi: 'Làm việc với coding agent', en: 'Coding Agent Workflows', zh: '使用 Coding Agent' },
    description: {
      vi: 'AI hỗ trợ viết mã, tự động kiểm thử',
      en: 'AI-assisted coding and automated testing',
      zh: 'AI 辅助编写代码与自动化测试',
    },
  },
  'chon-skills-va-quy-trinh': {
    name: { vi: 'Chọn skills và quy trình', en: 'Skills & Playbooks', zh: '选择技能与流程' },
    description: {
      vi: 'Bộ quy chuẩn prompt và agent skills',
      en: 'Prompt standards and reusable agent skills',
      zh: 'Prompt 规范与可复用 Agent 技能集',
    },
  },
  'thiet-ke-noi-dung-truc-quan': {
    name: { vi: 'Thiết kế nội dung trực quan', en: 'Visual Content Design', zh: '视觉内容设计' },
    description: {
      vi: 'Tạo hình ảnh minh họa, banner và giao diện',
      en: 'Create illustrations, banners, and UI mockups',
      zh: '制作插画、横幅海报与 UI 界面设计',
    },
  },
  'xu-ly-noi-dung-da-phuong-tien': {
    name: { vi: 'Xử lý nội dung đa phương tiện', en: 'Multimedia Processing', zh: '多媒体内容处理' },
    description: {
      vi: 'Cắt ghép video, lọc ồn, phụ đề tự động',
      en: 'Video editing, noise reduction, and auto-captions',
      zh: '视频剪辑、音频降噪与自动生成字幕',
    },
  },
  'xay-dung-ung-dung-va-du-lieu': {
    name: { vi: 'Xây dựng ứng dụng và dữ liệu', en: 'App & Data Engineering', zh: '应用与数据构建' },
    description: {
      vi: 'Cơ sở dữ liệu, giao diện, backend cho ứng dụng',
      en: 'Databases, UI kits, and backends for apps',
      zh: '应用所需的数据库、前端界面与后端架构',
    },
  },
  'quan-ly-tep-va-ung-dung': {
    name: { vi: 'Quản lý tệp và ứng dụng', en: 'File & App Management', zh: '文件与应用管理' },
    description: {
      vi: 'Lưu trữ đám mây, sao lưu an toàn',
      en: 'Private cloud storage and secure backups',
      zh: '云端存储与个人数据安全备份',
    },
  },
  'phan-tich-du-lieu': {
    name: { vi: 'Phân tích dữ liệu', en: 'Data Analytics', zh: '数据分析' },
    description: {
      vi: 'Dashboard, thống kê, dự báo, trực quan hóa',
      en: 'Dashboards, statistics, forecasting, and charts',
      zh: '数据看板、统计分析、趋势预测与可视化',
    },
  },
  'tiep-thi-va-cham-soc-khach-hang': {
    name: { vi: 'Tiếp thị và chăm sóc khách hàng', en: 'Marketing & Customer Care', zh: '市场营销与客户关怀' },
    description: {
      vi: 'Đo lường, SEO, email, CRM, hỗ trợ khách hàng',
      en: 'Analytics, SEO, email, CRM, and support desks',
      zh: '流量统计、SEO、邮件营销、CRM 与客户支持',
    },
  },
  'van-hanh-doanh-nghiep': {
    name: { vi: 'Vận hành doanh nghiệp', en: 'Business Operations', zh: '企业运营管理' },
    description: {
      vi: 'ERP, nhân sự, bán hàng, kho vận',
      en: 'ERP, HR, retail sales, and inventory logistics',
      zh: 'ERP、人力资源、销售管理与仓储物流',
    },
  },
  'quan-ly-tai-chinh': {
    name: { vi: 'Quản lý tài chính', en: 'Financial Management', zh: '财务管理' },
    description: {
      vi: 'Kế toán, hóa đơn, thu chi, đầu tư',
      en: 'Accounting, invoicing, cashflow, and investing',
      zh: '会计记账、发票开具、收支管理与投资研究',
    },
  },
  'hoc-tap-va-nghien-cuu': {
    name: { vi: 'Học tập và nghiên cứu', en: 'Learning & Research', zh: '学习与科研' },
    description: {
      vi: 'Dạy học trực tuyến, thống kê, trích dẫn',
      en: 'Online teaching, statistics, and citations',
      zh: '在线教学、统计分析与学术文献引用',
    },
  },
};

const NEED_BY_VI_NAME = new Map<string, TrilingualDescItem>();
for (const entry of Object.values(NEED_TRANSLATIONS)) {
  NEED_BY_VI_NAME.set(entry.name.vi.toLowerCase(), entry);
}

export function getNeedLabel(
  idOrName: string,
  lang: SupportedLanguage = getLanguage()
): string {
  const key = (idOrName || '').trim();
  const tr = NEED_TRANSLATIONS[key] ?? NEED_BY_VI_NAME.get(key.toLowerCase());
  return tr ? tr.name[lang] : idOrName;
}

export function getLocalizedNeed(
  need: NeedInfo,
  lang: SupportedLanguage = getLanguage()
): NeedInfo {
  const tr = NEED_TRANSLATIONS[need.id] ?? NEED_BY_VI_NAME.get(need.name.toLowerCase());
  if (!tr) return need;
  return {
    ...need,
    name: tr.name[lang],
    description: tr.description[lang],
  };
}

export const DOMAIN_TRANSLATIONS: Record<
  DomainKey,
  { name: TrilingualText; shortLabel: TrilingualText; description: TrilingualText }
> = {
  'tai-chinh-ke-toan-ngan-hang': {
    name: {
      vi: 'Tài chính, Kế toán & Ngân hàng',
      en: 'Finance, Accounting & Banking',
      zh: '金融、会计与银行',
    },
    shortLabel: {
      vi: 'Tài chính & Kế toán',
      en: 'Finance & Accounting',
      zh: '金融会计',
    },
    description: {
      vi: 'Phần mềm kế toán kép, xuất hóa đơn, phân tích đầu tư định lượng (Quant), Core Banking, chuyển mạch thanh toán và bóc tách báo cáo tài chính PDF.',
      en: 'Double-entry accounting, invoicing, quantitative investing, core banking, payment routing, and PDF financial statement parsing.',
      zh: '复式记账软件、电子发票、量化投资分析、核心银行系统、支付路由与 PDF 财报解析工具。',
    },
  },
  'marketing-ban-hang': {
    name: {
      vi: 'Marketing, SEO & Thương mại',
      en: 'Marketing, SEO & Commerce',
      zh: '营销、SEO 与电商',
    },
    shortLabel: {
      vi: 'Marketing & SEO',
      en: 'Marketing & SEO',
      zh: '营销与 SEO',
    },
    description: {
      vi: 'Công cụ Marketing Automation, quản lý quan hệ khách hàng (CRM), A/B Testing, Email Newsletter, rút gọn link UTM, phân tích web và thương mại điện tử.',
      en: 'Marketing automation, CRM, A/B testing, email newsletters, UTM link shorteners, web analytics, and e-commerce.',
      zh: '营销自动化、客户关系管理（CRM）、A/B 测试、邮件订阅、UTM 短链接、网站分析与电子商务工具。',
    },
  },
  'thiet-ke-sang-tao': {
    name: {
      vi: 'Thiết kế & Sáng tạo Trực quan',
      en: 'Design & Visual Creativity',
      zh: '设计与视觉创意',
    },
    shortLabel: {
      vi: 'Thiết kế & Đồ họa',
      en: 'Design & Graphics',
      zh: '设计与图形',
    },
    description: {
      vi: 'Ứng dụng thiết kế UI/UX, đồ họa vector, chỉnh sửa ảnh, dựng hình 3D/CAD, vẽ sơ đồ, bảng trắng và quản lý font chữ.',
      en: 'UI/UX design apps, vector graphics, photo editing, 3D/CAD modeling, diagramming, whiteboards, and font management.',
      zh: 'UI/UX 设计、矢量图形、图片编辑、3D/CAD 建模、架构绘图、白板协作与字体管理工具。',
    },
  },
  'media-video-am-thanh': {
    name: {
      vi: 'Media, Video & Âm thanh',
      en: 'Media, Video & Audio',
      zh: '媒体、视频与音频',
    },
    shortLabel: {
      vi: 'Media & Video',
      en: 'Media & Video',
      zh: '音视频媒体',
    },
    description: {
      vi: 'Công cụ dựng phim, quay màn hình, nhận diện giọng nói tạo phụ đề tự động (ASR), chuyển văn bản thành giọng nói (TTS) và xử lý âm thanh.',
      en: 'Video editing, screen recording, automatic speech recognition (ASR) subtitles, text-to-speech (TTS), and audio processing.',
      zh: '视频剪辑、屏幕录制、自动语音识别字幕（ASR）、文本转语音（TTS）与音频处理工具。',
    },
  },
  'giao-duc-nghien-cuu': {
    name: {
      vi: 'Giáo dục & Nghiên cứu Học thuật',
      en: 'Education & Academic Research',
      zh: '教育与学术研究',
    },
    shortLabel: {
      vi: 'Giáo dục & Nghiên cứu',
      en: 'Education & Research',
      zh: '教育与科研',
    },
    description: {
      vi: 'Phần mềm quản lý tài liệu trích dẫn (Zotero), soạn thảo học thuật (LaTeX/Typst), phân tích kinh tế lượng, ghi chú tri thức và hỗ trợ giảng dạy.',
      en: 'Reference managers (Zotero), academic typesetting (LaTeX/Typst), econometric analysis, knowledge notes, and teaching tools.',
      zh: '文献引用管理（Zotero）、学术排版（LaTeX/Typst）、计量经济分析、知识笔记与教学辅助平台。',
    },
  },
  'quan-tri-nhan-su-phap-ly': {
    name: {
      vi: 'Quản trị, Nhân sự & Pháp lý',
      en: 'Management, HR & Legal',
      zh: '企业管理、人力与法务',
    },
    shortLabel: {
      vi: 'Quản trị & Pháp lý',
      en: 'Management & Legal',
      zh: '管理与法务',
    },
    description: {
      vi: 'Hệ thống quản trị nhân sự (HRM), chấm công, ký tên điện tử (E-Sign), số hóa công văn/hợp đồng (OCR) và quản lý dự án doanh nghiệp.',
      en: 'HR management systems (HRM), attendance tracking, e-signatures, contract OCR digitization, and enterprise project management.',
      zh: '人力资源管理系统（HRM）、考勤打卡、电子签名（E-Sign）、合同 OCR 数字化与企业项目管理。',
    },
  },
  'du-lieu-phan-tich': {
    name: {
      vi: 'Phân tích Dữ liệu & BI',
      en: 'Data Analytics & BI',
      zh: '数据分析与 BI',
    },
    shortLabel: {
      vi: 'Dữ liệu & BI',
      en: 'Data & BI',
      zh: '数据与 BI',
    },
    description: {
      vi: 'Nền tảng Business Intelligence (BI), trực quan hóa dashboard, cơ sở dữ liệu phân tích hiệu năng cao, ETL và xử lý bảng tính lớn.',
      en: 'Business Intelligence (BI) platforms, dashboard visualization, high-performance analytical databases, ETL, and large spreadsheets.',
      zh: '商业智能（BI）平台、可视化仪表盘、高性能分析型数据库、ETL 管道与大表处理工具。',
    },
  },
  'y-te-suc-khoe': {
    name: {
      vi: 'Y tế, Sinh học & Sức khỏe',
      en: 'Healthcare, Bio & Medical',
      zh: '医疗、生物与健康',
    },
    shortLabel: {
      vi: 'Y tế & Sinh học',
      en: 'Healthcare & Bio',
      zh: '医疗与生物',
    },
    description: {
      vi: 'Hệ thống bệnh án điện tử (EMR/EHR), máy chủ PACS & trình xem ảnh y khoa DICOM, AI chẩn đoán hình ảnh, chuẩn HL7 FHIR và tin sinh học.',
      en: 'Electronic Medical Records (EMR/EHR), PACS servers & DICOM viewers, medical imaging AI, HL7 FHIR standards, and bioinformatics.',
      zh: '电子病历系统（EMR/EHR）、PACS 服务器与 DICOM 医学影像浏览、AI 影像辅助诊断、HL7 FHIR 标准与生物信息学。',
    },
  },
  'lap-trinh-ai-it': {
    name: {
      vi: 'Lập trình, AI & Hạ tầng IT',
      en: 'Software, AI & IT Infrastructure',
      zh: '软件开发、AI 与 IT 基础设施',
    },
    shortLabel: {
      vi: 'Lập trình & IT',
      en: 'Software & IT',
      zh: '编程与 IT',
    },
    description: {
      vi: 'Coding Agents, trợ lý lập trình, DevOps, Docker/Kubernetes, an ninh mạng, RAG/LLM cục bộ và công cụ kỹ thuật phần mềm.',
      en: 'Coding agents, developer assistants, DevOps, Docker/Kubernetes, cybersecurity, local RAG/LLMs, and software engineering tools.',
      zh: 'Coding Agents、编程助手、DevOps、Docker/Kubernetes、网络安全、本地 RAG/LLM 与软件工程工具。',
    },
  },
  'logistics-chuoi-cung-ung-xnk': {
    name: {
      vi: 'Logistics, Chuỗi cung ứng & Xuất nhập khẩu',
      en: 'Logistics, Supply Chain & Trade',
      zh: '物流、供应链与进出口',
    },
    shortLabel: {
      vi: 'Logistics & XNK',
      en: 'Logistics & Trade',
      zh: '物流与供应链',
    },
    description: {
      vi: 'Hệ thống quản lý kho vận (WMS), điều phối vận tải (TMS), giám sát đội xe GPS, tối ưu lộ trình giao hàng (VRP), xếp hàng container và chứng từ điện tử EDI/xuất nhập khẩu.',
      en: 'Warehouse Management Systems (WMS), Transport Management (TMS), GPS fleet tracking, route optimization (VRP), container loading, and EDI trade docs.',
      zh: '仓储管理系统（WMS）、运输调度（TMS）、GPS 车队监控、路径优化（VRP）、集装箱装载与 EDI 进出口单证。',
    },
  },
};

export function getLocalizedDomain(
  domain: DomainInfo,
  lang: SupportedLanguage = getLanguage()
): DomainInfo {
  const tr = DOMAIN_TRANSLATIONS[domain.key];
  if (!tr) return domain;
  return {
    ...domain,
    name: tr.name[lang],
    shortLabel: tr.shortLabel[lang],
    description: tr.description[lang],
  };
}

export const PLATFORM_TRANSLATIONS: Record<PlatformKey, TrilingualDescItem> = {
  web: {
    name: { vi: 'Chạy trên trình duyệt', en: 'Runs in browser', zh: '浏览器直接运行' },
    description: {
      vi: 'Dùng qua web, không cần cài đặt nặng',
      en: 'Use via web browser with zero heavy installation',
      zh: '网页端直接使用，无需繁重安装',
    },
  },
  desktop: {
    name: { vi: 'Ứng dụng máy tính', en: 'Desktop app', zh: '桌面客户端' },
    description: {
      vi: 'Windows, macOS hoặc Linux',
      en: 'Windows, macOS, or Linux',
      zh: '支持 Windows、macOS 或 Linux',
    },
  },
  mobile: {
    name: { vi: 'Di động (iOS / Android)', en: 'Mobile (iOS / Android)', zh: '移动端 (iOS / Android)' },
    description: {
      vi: 'Có ứng dụng điện thoại hoặc máy tính bảng',
      en: 'Dedicated smartphone or tablet app available',
      zh: '提供手机或平板电脑客户端',
    },
  },
  docker: {
    name: { vi: 'Tự host / Docker', en: 'Self-hosted / Docker', zh: '自托管 / Docker' },
    description: {
      vi: 'Cài trên máy chủ riêng bằng Docker / container',
      en: 'Deploy on your own server via Docker or containers',
      zh: '通过 Docker / 容器部署至私有服务器',
    },
  },
  cli: {
    name: { vi: 'Dòng lệnh / thư viện', en: 'CLI / Library', zh: '命令行 / 开发库' },
    description: {
      vi: 'Công cụ terminal, SDK hoặc thư viện lập trình',
      en: 'Terminal tool, SDK, or programming library',
      zh: '终端命令行工具、SDK 或编程开发库',
    },
  },
  extension: {
    name: { vi: 'Tiện ích mở rộng / plugin', en: 'Extension / Plugin', zh: '扩展程序 / 插件' },
    description: {
      vi: 'Tiện ích trình duyệt, VS Code, Obsidian, Zotero...',
      en: 'Extensions for browser, VS Code, Obsidian, Zotero...',
      zh: '适用于浏览器、VS Code、Obsidian、Zotero 等插件',
    },
  },
};

export const LICENSE_TRANSLATIONS: Record<LicenseGroupKey, TrilingualDescItem> = {
  permissive: {
    name: { vi: 'Tự do thương mại (MIT, Apache, BSD)', en: 'Permissive Commercial (MIT, Apache, BSD)', zh: '宽松商用许可 (MIT, Apache, BSD)' },
    description: {
      vi: 'Dùng, sửa, tích hợp vào sản phẩm thương mại thoải mái, chỉ cần giữ thông báo bản quyền',
      en: 'Use, modify, and embed in commercial products freely while keeping copyright notices',
      zh: '可自由使用、修改并集成至商业产品，仅需保留版权声明',
    },
  },
  'weak-copyleft': {
    name: { vi: 'Copyleft nhẹ (LGPL, MPL, EPL)', en: 'Weak Copyleft (LGPL, MPL, EPL)', zh: '弱著佐权许可 (LGPL, MPL, EPL)' },
    description: {
      vi: 'Dùng thương mại được; chỉ phải mở phần mã của chính thư viện nếu sửa nó',
      en: 'Commercial use allowed; only modifications to the library itself must be shared',
      zh: '允许商业使用；仅当修改该库本身代码时需开源修改部分',
    },
  },
  copyleft: {
    name: { vi: 'Copyleft mạnh (GPL, AGPL)', en: 'Strong Copyleft (GPL, AGPL)', zh: '强著佐权许可 (GPL, AGPL)' },
    description: {
      vi: 'Phân phối lại (AGPL: cả khi cung cấp qua mạng) phải công khai mã nguồn cùng giấy phép',
      en: 'Redistribution (and network SaaS under AGPL) requires disclosing source under the same license',
      zh: '再分发（AGPL 包含通过网络提供服务）须以相同许可证公开源码',
    },
  },
  content: {
    name: { vi: 'Nội dung mở (Creative Commons, OFL)', en: 'Open Content (Creative Commons, OFL)', zh: '开放内容许可 (Creative Commons, OFL)' },
    description: {
      vi: 'Sách, tài liệu, phông chữ, dữ liệu theo giấy phép nội dung',
      en: 'Books, docs, fonts, and datasets under open content licenses',
      zh: '采用开放内容许可的书籍、文档、字体与数据集',
    },
  },
  restricted: {
    name: { vi: 'Mã công khai có hạn chế', en: 'Source-available / Restricted', zh: '源代码可用但受限' },
    description: {
      vi: 'Fair-code, Elastic, BUSL, SSPL...: xem được mã nhưng giới hạn dùng thương mại',
      en: 'Fair-code, Elastic, BUSL, SSPL: source is readable but commercial hosting is restricted',
      zh: 'Fair-code、Elastic、BUSL、SSPL 等：可查看源码但限制商业化托管使用',
    },
  },
  unknown: {
    name: { vi: 'Giấy phép riêng / chưa rõ', en: 'Custom / Unspecified License', zh: '自定义 / 未明确许可证' },
    description: {
      vi: 'GitHub không nhận diện được; đọc tệp LICENSE trước khi dùng',
      en: 'Not auto-detected by GitHub; read the LICENSE file before using',
      zh: 'GitHub 未自动识别许可证；使用前请仔细阅读 LICENSE 文件',
    },
  },
};

export const ACTIVITY_TRANSLATIONS: Record<ActivityKey, TrilingualDescItem> = {
  '30d': {
    name: { vi: 'Có cập nhật trong 30 ngày', en: 'Updated within 30 days', zh: '30 天内有更新' },
    description: {
      vi: 'Mã nguồn được đẩy lên GitHub trong 30 ngày gần nhất',
      en: 'Code pushed to GitHub within the last 30 days',
      zh: '过去 30 天内向 GitHub 推送过代码',
    },
  },
  '6m': {
    name: { vi: 'Có cập nhật trong 6 tháng', en: 'Updated within 6 months', zh: '6 个月内有更新' },
    description: {
      vi: 'Còn được bảo trì trong nửa năm gần đây',
      en: 'Actively maintained within the past 6 months',
      zh: '近半年内仍处于持续维护状态',
    },
  },
  '1y': {
    name: { vi: 'Có cập nhật trong 1 năm', en: 'Updated within 1 year', zh: '1 年内有更新' },
    description: {
      vi: 'Có thay đổi mã trong 12 tháng gần đây',
      en: 'Code commits recorded in the past 12 months',
      zh: '过去 12 个月内有代码更新记录',
    },
  },
  stale: {
    name: { vi: 'Hơn 1 năm chưa cập nhật', en: 'Over 1 year without updates', zh: '超过 1 年未更新' },
    description: {
      vi: 'Có thể đã ổn định hoặc ít được bảo trì',
      en: 'May be feature-complete or minimally maintained',
      zh: '可能已趋于稳定或较少维护',
    },
  },
  archived: {
    name: { vi: 'Đã ngừng phát triển (archived)', en: 'Archived (read-only)', zh: '已归档停更 (Archived)' },
    description: {
      vi: 'Chủ kho đã khóa lưu trữ, không nhận cập nhật',
      en: 'Repository archived by owner; no further updates',
      zh: '仓库已被原作者归档锁定，不再接收更新',
    },
  },
};

export const HARDWARE_TRANSLATIONS: Record<HardwareKey, TrilingualDescItem> = {
  light: {
    name: { vi: 'Chạy nhẹ (CPU / trình duyệt)', en: 'Lightweight (CPU / Browser)', zh: '轻量运行 (CPU / 浏览器)' },
    description: {
      vi: 'Không yêu cầu card đồ họa rời',
      en: 'No dedicated GPU required',
      zh: '无需独立显卡即可流畅运行',
    },
  },
  gpu: {
    name: { vi: 'Cần GPU / VRAM', en: 'GPU / VRAM Recommended', zh: '需要 GPU / 显存' },
    description: {
      vi: 'Tối ưu hoặc cần GPU NVIDIA / Apple Silicon',
      en: 'Optimized for or requires NVIDIA GPU / Apple Silicon',
      zh: '针对或需要 NVIDIA 显卡 / Apple Silicon 芯片优化',
    },
  },
};

export const SUBTAG_TRANSLATIONS: Record<SubTagKey, TrilingualText> = {
  'ai-llm': { vi: 'AI Agent & LLM', en: 'AI Agent & LLM', zh: 'AI Agent 与大模型' },
  'local-offline': { vi: 'Offline & Bảo mật nội bộ', en: 'Offline & Local Privacy', zh: '离线运行与本地隐私' },
  'pdf-ocr': { vi: 'PDF, OCR & Văn bản', en: 'PDF, OCR & Documents', zh: 'PDF、OCR 与文档处理' },
  academic: { vi: 'Học thuật, Zotero & LaTeX', en: 'Academic, Zotero & LaTeX', zh: '学术研究、Zotero 与 LaTeX' },
  'rag-vector': { vi: 'RAG & Vector Search', en: 'RAG & Vector Search', zh: 'RAG 与向量检索' },
  'data-bi': { vi: 'Dữ liệu & Dashboard BI', en: 'Data & BI Dashboards', zh: '数据与 BI 仪表盘' },
  'design-diagram': { vi: 'Thiết kế, Ảnh & Sơ đồ', en: 'Design, Images & Diagrams', zh: '设计、图像与流程图' },
  'notes-pkm': { vi: 'Ghi chú & Second Brain', en: 'Notes & Second Brain', zh: '笔记与第二大脑' },
  'audio-voice': { vi: 'Âm thanh, TTS & Chép lời', en: 'Audio, TTS & Transcription', zh: '音频、TTS 与语音转写' },
  'video-media': { vi: 'Video, Phụ đề & Media', en: 'Video, Subtitles & Media', zh: '视频、字幕与多媒体' },
  'devops-sec': { vi: 'DevOps, Giám sát & Bảo mật', en: 'DevOps, Monitoring & Security', zh: 'DevOps、监控与安全' },
  'no-code': { vi: 'Trực quan / No-code', en: 'Visual / No-code', zh: '可视化 / 无代码' },
};

export const USE_CASE_TRANSLATIONS: Record<UseCaseKey, TrilingualText> = {
  seo: { vi: 'SEO & hiệu năng web', en: 'SEO & Web Performance', zh: 'SEO 与网页性能' },
  analytics: { vi: 'Đo lường website', en: 'Web Analytics', zh: '网站流量分析' },
  email: { vi: 'Email & Newsletter', en: 'Email & Newsletter', zh: '邮件与订阅通讯' },
  social: { vi: 'Mạng xã hội', en: 'Social Media', zh: '社交媒体运营' },
  crm: { vi: 'CRM & bán hàng', en: 'CRM & Sales', zh: 'CRM 与销售管理' },
  support: { vi: 'Chăm sóc khách hàng', en: 'Customer Support', zh: '客户支持与客服' },
  ecommerce: { vi: 'Thương mại điện tử', en: 'E-Commerce', zh: '电子商务' },
  forms: { vi: 'Biểu mẫu & khảo sát', en: 'Forms & Surveys', zh: '表单与问卷调查' },
  links: { vi: 'Rút gọn link & UTM', en: 'Link Shortener & UTM', zh: '短链接与 UTM 追踪' },
  landing: { vi: 'Website & Landing page', en: 'Websites & Landing Pages', zh: '网站与落地页构建' },
  experiment: { vi: 'A/B test & feature flag', en: 'A/B Testing & Feature Flags', zh: 'A/B 测试与功能开关' },
  automation: { vi: 'Marketing automation', en: 'Marketing Automation', zh: '营销自动化' },
};

export const GITHUB_LANG_SPECIAL_TRANSLATIONS: Record<string, TrilingualText> = {
  'khong-ma': {
    vi: 'Tài liệu / danh sách (không có mã)',
    en: 'Docs / Curated Lists (no code)',
    zh: '文档 / 精选清单（无代码）',
  },
  khac: {
    vi: 'Ngôn ngữ khác',
    en: 'Other languages',
    zh: '其他编程语言',
  },
};

export const PRESET_TRANSLATIONS: Record<string, TrilingualDescItem> = {
  'no-install': {
    name: { vi: 'Dùng ngay trên Web', en: 'Run in Browser', zh: '网页直接使用' },
    description: {
      vi: 'Chạy thẳng trình duyệt, không cần cài đặt',
      en: 'Works directly in browser without installation',
      zh: '直接在浏览器运行，免安装',
    },
  },
  'office-pdf': {
    name: { vi: 'Văn phòng & PDF/OCR', en: 'Office & PDF/OCR', zh: '办公与 PDF/OCR' },
    description: {
      vi: 'Chuyển đổi Word, Excel, OCR, PDF',
      en: 'Convert Word, Excel, OCR, and PDF files',
      zh: '转换 Word、Excel、OCR 与 PDF 文档',
    },
  },
  academic: {
    name: { vi: 'Nghiên cứu & Học thuật', en: 'Academic & Research', zh: '学术与科研' },
    description: {
      vi: 'Zotero, LaTeX, trích dẫn, kinh tế lượng',
      en: 'Zotero, LaTeX, citations, and econometrics',
      zh: 'Zotero、LaTeX、文献引用与计量分析',
    },
  },
  'offline-ai': {
    name: { vi: 'AI Offline bảo mật', en: 'Private Offline AI', zh: '本地离线隐私 AI' },
    description: {
      vi: 'Chạy cục bộ trên máy, bảo mật dữ liệu',
      en: 'Runs locally on your device for full privacy',
      zh: '在本地设备离线运行，保护数据隐私',
    },
  },
  'self-hosted': {
    name: { vi: 'Self-host Docker', en: 'Self-host Docker', zh: 'Docker 私有部署' },
    description: {
      vi: 'Triển khai máy chủ nội bộ qua Docker',
      en: 'Deploy on private servers using Docker',
      zh: '通过 Docker 部署到私有服务器',
    },
  },
  'business-safe': {
    name: { vi: 'An toàn cho doanh nghiệp', en: 'Business-safe', zh: '企业商用安全' },
    description: {
      vi: 'Giấy phép tự do thương mại, còn cập nhật trong 6 tháng',
      en: 'Permissive commercial license, updated within 6 months',
      zh: '宽松商用许可且近 6 个月内有更新',
    },
  },
  'top-coding': {
    name: { vi: 'Coding Agent nổi bật', en: 'Top Coding Agents', zh: '热门 Coding Agent' },
    description: {
      vi: 'Trợ lý lập trình AI được đánh giá cao',
      en: 'Top-rated AI coding assistants',
      zh: '高评分 AI 编程助手',
    },
  },
};

export function getPlatformLabel(key: PlatformKey, lang: SupportedLanguage = getLanguage()): string {
  return PLATFORM_TRANSLATIONS[key]?.name[lang] ?? key;
}

export function getPlatformDesc(key: PlatformKey, lang: SupportedLanguage = getLanguage()): string {
  return PLATFORM_TRANSLATIONS[key]?.description[lang] ?? '';
}

export function getLicenseGroupLabel(key: LicenseGroupKey, lang: SupportedLanguage = getLanguage()): string {
  return LICENSE_TRANSLATIONS[key]?.name[lang] ?? key;
}

export function getLicenseGroupDesc(key: LicenseGroupKey, lang: SupportedLanguage = getLanguage()): string {
  return LICENSE_TRANSLATIONS[key]?.description[lang] ?? '';
}

export function getActivityLabel(key: ActivityKey, lang: SupportedLanguage = getLanguage()): string {
  return ACTIVITY_TRANSLATIONS[key]?.name[lang] ?? key;
}

export function getActivityDesc(key: ActivityKey, lang: SupportedLanguage = getLanguage()): string {
  return ACTIVITY_TRANSLATIONS[key]?.description[lang] ?? '';
}

export function getHardwareLabel(key: HardwareKey, lang: SupportedLanguage = getLanguage()): string {
  return HARDWARE_TRANSLATIONS[key]?.name[lang] ?? key;
}

export function getHardwareDesc(key: HardwareKey, lang: SupportedLanguage = getLanguage()): string {
  return HARDWARE_TRANSLATIONS[key]?.description[lang] ?? '';
}

export function getSubTagLabel(key: SubTagKey, lang: SupportedLanguage = getLanguage()): string {
  return SUBTAG_TRANSLATIONS[key]?.[lang] ?? key;
}

export function getUseCaseLabel(key: UseCaseKey, lang: SupportedLanguage = getLanguage()): string {
  return USE_CASE_TRANSLATIONS[key]?.[lang] ?? key;
}

export function getPresetLabel(id: string, fallback: string, lang: SupportedLanguage = getLanguage()): string {
  return PRESET_TRANSLATIONS[id]?.name[lang] ?? fallback;
}

export function getPresetDesc(id: string, fallback: string, lang: SupportedLanguage = getLanguage()): string {
  return PRESET_TRANSLATIONS[id]?.description[lang] ?? fallback;
}

export function getSpecialLanguageLabel(slug: string, fallback: string, lang: SupportedLanguage = getLanguage()): string {
  return GITHUB_LANG_SPECIAL_TRANSLATIONS[slug]?.[lang] ?? fallback;
}
