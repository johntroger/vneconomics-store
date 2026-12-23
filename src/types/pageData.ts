import type {
  Resource,
  TechCompanyCategorySlug,
  TechCompanyCity,
  TechCompanySize,
  TechCompanyType,
} from './index';

/** Các gói dữ liệu nhỏ theo trang, tạo lúc build (scripts/lib/vite-page-data.mjs), đã đúng ngôn ngữ. */

export interface GuideSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  readTime: string;
  version?: string;
  isFlagship?: boolean;
  stepCount: number;
}

export interface HomeData {
  active6m: number;
  /** Ngày lấy số liệu GitHub (YYYY-MM-DD). */
  factsDate: string;
  latestObserved: string;
  /** Mọi công cụ có mặt trên trang chủ; các danh sách bên dưới trỏ tới `id`. */
  tools: Resource[];
  featured: number[];
  updated: number[];
  fresh: number[];
  stars: number[];
  categories: { slug: string; count: number; top: number[] }[];
  domains: { key: string; count: number }[];
  guides: GuideSummary[];
}

/** /data/tool/<lang>/<slug>.json */
export interface ToolPageData {
  resource: Resource;
  related: Resource[];
  guides: GuideSummary[];
}

/** Đủ cho thẻ công ty và bộ lọc của /san-cong-ty. */
export interface TechCompanySummary {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  excerpt: string;
  category: string;
  categorySlug: TechCompanyCategorySlug;
  secondaryCategories?: TechCompanyCategorySlug[];
  companyType: TechCompanyType;
  cities: TechCompanyCity[];
  companySize: TechCompanySize;
  foundedYear?: number;
  officialUrl: string;
  /** Hai giải pháp đầu tiên; tổng số nằm ở solutionCount. */
  topSolutions: string[];
  solutionCount: number;
  hiringFreshers: boolean;
  featured?: boolean;
}

export interface TechCompanyDetail extends TechCompanySummary {
  description: string;
  headquarters: string;
  parentGroup?: string;
  stockTicker?: string;
  solutions: string[];
  techDomains: string[];
  notableProductsOrClients: string[];
  strengths: string[];
  careerOpportunity: string;
  tags: string[];
}

/** /data/company/<lang>/<slug>.json */
export interface CompanyPageData {
  company: TechCompanyDetail;
  related: TechCompanySummary[];
}

/** Chuỗi đã chuẩn hóa của cả 3 ngôn ngữ, dùng để tìm công ty. */
export interface TechCompanySearchEntry {
  id: number;
  exactName: string;
  name: string;
  tagline: string;
  cat: string;
  solutions: string;
  meta: string;
}
