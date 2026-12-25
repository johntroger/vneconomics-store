import { TechCompanyCategorySlug, TechCompanyCity, TechCompanyType } from '../../types';

export interface TechCompanyPreviewItem {
  slug: string;
  name: string;
  nameEn?: string;
  nameZh?: string;
  categorySlug: TechCompanyCategorySlug;
  category: string;
  categoryEn: string;
  categoryZh: string;
  tagline: string;
  taglineEn: string;
  taglineZh: string;
  companyType: TechCompanyType;
  cities: TechCompanyCity[];
  officialUrl: string;
}

export const TECH_COMPANY_COUNT = 1000;

export const FEATURED_TECH_COMPANIES_PREVIEW: TechCompanyPreviewItem[] = [
  {
    slug: 'fpt-software',
    name: 'FPT Software',
    categorySlug: 'software-outsourcing',
    category: 'Gia công & Xuất khẩu Phần mềm',
    categoryEn: 'Software Outsourcing & IT Services',
    categoryZh: '软件外包与 IT 服务',
    tagline: 'Công ty xuất khẩu phần mềm và dịch vụ CNTT hàng đầu Đông Nam Á',
    taglineEn: 'Southeast Asia’s leading global IT services and software engineering powerhouse',
    taglineZh: '东南亚领先的全球 IT 服务与软件工程巨头',
    companyType: 'Tech Corporation',
    cities: ['Hà Nội', 'TP.HCM', 'Đà Nẵng', 'Toàn quốc'],
    officialUrl: 'https://fptsoftware.com/',
  },
  {
    slug: 'viettel-solutions',
    name: 'Viettel Solutions',
    categorySlug: 'cloud-telecom-infra',
    category: 'Hạ tầng Số, Cloud & Viễn thông',
    categoryEn: 'Digital Infra, Cloud & Telecom',
    categoryZh: '数字基建、云计算与电信',
    tagline: 'Tổng công ty Giải pháp Doanh nghiệp Viettel dẫn đầu chuyển đổi số quốc gia',
    taglineEn: 'Viettel Business Solutions Corporation driving national digital transformation',
    taglineZh: '引领越南国家数字化转型的 Viettel 企业解决方案总公司',
    companyType: 'Tech Corporation',
    cities: ['Hà Nội', 'TP.HCM', 'Đà Nẵng', 'Toàn quốc'],
    officialUrl: 'https://solutions.viettel.vn/',
  },
  {
    slug: 'vng-corporation',
    name: 'VNG Corporation',
    categorySlug: 'consumer-tech-superapp',
    category: 'Nền tảng Tiêu dùng, TMĐT & Giao vận',
    categoryEn: 'Consumer Tech, E-Commerce & Logistics',
    categoryZh: '消费科技、电商与智慧物流',
    tagline: 'Kỳ lân công nghệ đầu tiên của Việt Nam với hệ sinh thái Zalo, VNGGames & ZaloPay',
    taglineEn: 'Vietnam’s first tech unicorn powering Zalo, VNGGames, ZaloPay, and VNG Cloud',
    taglineZh: '越南首家科技独角兽企业，构建 Zalo、游戏、支付与云计算生态',
    companyType: 'Tech Corporation',
    cities: ['TP.HCM', 'Hà Nội', 'Đà Nẵng'],
    officialUrl: 'https://www.vng.com.vn/',
  },
  {
    slug: 'misa',
    name: 'MISA',
    categorySlug: 'enterprise-erp-saas',
    category: 'Phần mềm Quản trị & SaaS Doanh nghiệp',
    categoryEn: 'Enterprise Software, ERP & SaaS',
    categoryZh: '企业管理软件与 SaaS',
    tagline: 'Doanh nghiệp phần mềm kế toán, tài chính và quản trị doanh nghiệp số 1 Việt Nam',
    taglineEn: 'Vietnam’s leading accounting, ERP, and enterprise management SaaS pioneer',
    taglineZh: '越南领先的财务会计、ERP 与企业管理 SaaS 软件龙头',
    companyType: 'Product & Startup',
    cities: ['Hà Nội', 'TP.HCM', 'Đà Nẵng', 'Toàn quốc'],
    officialUrl: 'https://www.misa.vn/',
  },
  {
    slug: 'momo',
    name: 'MoMo',
    categorySlug: 'fintech-digital-finance',
    category: 'Công nghệ Tài chính (Fintech)',
    categoryEn: 'Fintech & Digital Finance',
    categoryZh: '金融科技与数字支付',
    tagline: 'Siêu ứng dụng và trợ thủ tài chính AI hàng đầu Việt Nam',
    taglineEn: 'Vietnam’s leading FinTech super-app and AI-powered financial assistant',
    taglineZh: '越南领先的移动支付超级应用与 AI 数字金融助手',
    companyType: 'Tech Corporation',
    cities: ['TP.HCM', 'Hà Nội', 'Đà Nẵng'],
    officialUrl: 'https://www.momo.vn/',
  },
  {
    slug: 'tma-solutions',
    name: 'TMA Solutions',
    categorySlug: 'software-outsourcing',
    category: 'Gia công & Xuất khẩu Phần mềm',
    categoryEn: 'Software Outsourcing & IT Services',
    categoryZh: '软件外包与 IT 服务',
    tagline: 'Tập đoàn phát triển phần mềm hàng đầu với hơn 25 năm lịch sử tại TP.HCM',
    taglineEn: 'Premier Vietnamese software outsourcing and engineering leader with 25+ years of excellence',
    taglineZh: '总部位于胡志明市、拥有 25 年以上历史的越南头部软件工程企业',
    companyType: 'IT Services & Outsourcing',
    cities: ['TP.HCM', 'Toàn quốc'],
    officialUrl: 'https://www.tmasolutions.com/',
  },
];
