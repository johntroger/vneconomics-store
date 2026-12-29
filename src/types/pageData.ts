import type {
  Resource,
  TechCompanyCategorySlug,
  TechCompanyCity,
  TechCompanySize,
  TechCompanyType,
} from './index';

/** Các gói dữ liệu nhỏ theo trang, tạo lúc build (scripts/lib/vite-page-data.mjs), đã đúng ngôn ngữ. */

export interface InlineLinkMatch {
  /** Cụm từ khớp chính xác trong văn bản để gắn liên kết ngữ cảnh. */
  term: string;
  /** Đường dẫn nội bộ chuẩn không chứa prefix ngôn ngữ (vd: '/san-pham/ollama'). */
  href: string;
}

export interface HubLinkSummary {
  slug: string;
  name: string;
  href: string;
  count?: number;
}

export interface CompanyLinkSummary {
  id: number;
  slug: string;
  name: string;
  category: string;
  tagline: string;
}

export interface ToolLinkSummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  stars: number | null;
}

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
  /** Các lĩnh vực ngành nghề liên quan (/linh-vuc/:slug). */
  domains?: HubLinkSummary[];
  /** Các công ty công nghệ Việt Nam cùng mảng kỹ thuật (/san-cong-ty/:slug). */
  relatedCompanies?: CompanyLinkSummary[];
  /** Có gợi ý cầu nối sang Thị trường Model AI (/thi-truong-ai) hay không. */
  aiMarketLink?: boolean;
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
  /** Các cặp từ khóa → URL nội bộ gắn tự động trong phần mô tả công ty. */
  inlineLinks?: InlineLinkMatch[];
  /** Lĩnh vực công cụ mã nguồn mở tương ứng (/linh-vuc/:slug). */
  domainHub?: HubLinkSummary;
  /** Công cụ mã nguồn mở cùng ngăn xếp kỹ thuật (/san-pham/:slug). */
  relatedTools?: ToolLinkSummary[];
  /** Bài hướng dẫn thực hành liên quan (/huong-dan/:slug). */
  relatedGuides?: GuideSummary[];
  /** Có gợi ý cầu nối sang Thị trường Model AI (/thi-truong-ai) hay không. */
  aiMarketLink?: boolean;
}

/** Dữ liệu liên kết nội bộ đa chiều tính sẵn cho từng bài /huong-dan/:slug. */
export interface GuideLinkData {
  inlineLinks: InlineLinkMatch[];
  relatedGuides: GuideSummary[];
  relatedToolSlugs: string[];
  categories: HubLinkSummary[];
  domains: HubLinkSummary[];
  relatedCompanies: CompanyLinkSummary[];
  aiMarketLink: boolean;
}

/** Dữ liệu liên kết chéo cho các trang Hub (/danh-muc/:slug, /linh-vuc/:slug, /thi-truong-ai). */
export interface HubCrossLinksMap {
  categories: Record<
    string,
    {
      siblingCategories: HubLinkSummary[];
      domains: HubLinkSummary[];
      guides: GuideSummary[];
    }
  >;
  domains: Record<
    string,
    {
      siblingDomains: HubLinkSummary[];
      categories: HubLinkSummary[];
      guides: GuideSummary[];
      companyHubHref: string;
      companyHubLabel: string;
    }
  >;
  aiMarket: {
    tools: ToolLinkSummary[];
    guides: GuideSummary[];
    categories: HubLinkSummary[];
    companies: CompanyLinkSummary[];
  };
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
