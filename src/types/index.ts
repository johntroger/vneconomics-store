export interface Resource {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  need: string;
  stars: number | null;
  source_url: string;
  repo_id: string;
  requirements: string;
  license: string;
  observed_at: string;
  /** HTML bài viết. Có trong file nguồn; ở trình duyệt được tải riêng qua useResourceContent(). */
  content?: string;
  tags?: string[];
  /** Lĩnh vực đã phân loại sẵn lúc build (xem scripts/lib/vite-resource-split.mjs). */
  domains?: string[];
  coreDomains?: string[];
  /** Mã băm nội dung, dùng cho đường dẫn /data/content/<slug>.<hash>.json. */
  contentHash?: string;
  /** Mã băm nội dung tiếng Anh / Trung (nếu có). */
  contentHashEn?: string;
  contentHashZh?: string;
}

export interface GuideTroubleItem {
  id?: string;
  stepLabel?: string;
  symptom: string;
  cause: string;
  fix: string;
  fixPrompt?: string;
}

export interface GuideStepDetail {
  stepNumber: string;
  title: string;
  phase: string;
  targetInput: 'agent-chat' | 'powershell' | 'browser-agent' | 'manual';
  promptTitle?: string;
  promptTemplate?: string;
  formulaTags?: string[];
  inputSummary: string;
  agentActions: string;
  humanActions: string;
  doneSignal: string;
  commandsSeen?: string[];
  safetyAlert?: string;
  troubleshooting?: GuideTroubleItem[];
  fallbackRoute?: {
    action: string;
    tradeoff: string;
    prompt?: string;
  };
}

export interface GuideSlide {
  number: number;
  chapter: string;
  title: string;
  subtitle?: string;
  bullets: { label: string; detail: string; tone?: 'navy' | 'teal' | 'amber' | 'coral' }[];
  callout?: string;
}

export interface Guide {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  prerequisites: string;
  readTime: string;
  steps: {
    title: string;
    description: string;
  }[];
  content?: string;
  // Extended structured fields for Interactive Practice Hub v2
  track?: 'project' | 'starter' | 'safety' | 'automation' | 'office-research';
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  durationMinutes?: number;
  runMode?: 'offline' | 'cloud-free' | 'hybrid';
  audience?: string[];
  outcomeTag?: string;
  level?: string;
  version?: string;
  updatedAt?: string;
  author?: {
    name: string;
    role: string;
    profileUrl: string;
  };
  tools?: string[];
  relatedResourceSlugs?: string[];
  isFlagship?: boolean;
  supportsClassroomMode?: boolean;
  projectPrefix?: string;
  goldenRules?: { title: string; detail: string }[];
  homeChecklist?: string[];
  selfCheckPrompt?: {
    badge: string;
    template: string;
    doneSignal: string;
  };
  stepDetails?: GuideStepDetail[];
  slides?: GuideSlide[];
  rescuePrompts?: {
    id: string;
    title: string;
    when: string;
    template: string;
  }[];
  optionalModules?: {
    id: string;
    title: string;
    subtitle: string;
    cards: {
      title: string;
      badge?: string;
      description: string;
      prompts?: { label: string; text: string }[];
      caution?: string;
    }[];
    troubleshooting?: GuideTroubleItem[];
  }[];
  productionBridge?: {
    title: string;
    items: { label: string; detail: string }[];
    note: string;
  };
  cleanupChecklist?: {
    timing: string;
    tasks: string[];
  }[];
  glossary?: {
    term: string;
    meaning: string;
    step: string;
  }[];
  classroomSupport?: {
    syncMilestones: string[];
    tableSignals: { signal: string; meaning: string }[];
    threeTiers: { tier: string; limit: string; action: string }[];
    submissionChecklist: string[];
  };
  downloads?: {
    title: string;
    description: string;
    fileName: string;
    url: string;
    sizeLabel: string;
    format: 'PDF';
    pagesLabel: string;
  }[];
  validationNote?: string;
}

export interface CategoryInfo {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  count?: number;
}

export interface NeedInfo {
  id: string;
  name: string;
  description: string;
  count?: number;
}

export type TechCompanyCategorySlug =
  | 'software-outsourcing'
  | 'enterprise-erp-saas'
  | 'cloud-telecom-infra'
  | 'ai-data-analytics'
  | 'fintech-digital-finance'
  | 'cybersecurity'
  | 'consumer-tech-superapp'
  | 'edtech-healthtech-proptech'
  | 'game-web3-digital-media'
  | 'hardware-iot-semiconductor';

export type TechCompanyType =
  | 'Tech Corporation'
  | 'Product & Startup'
  | 'IT Services & Outsourcing'
  | 'Global Tech & R&D Center';

export type TechCompanyCity = 'TP.HCM' | 'Hà Nội' | 'Đà Nẵng' | 'Toàn quốc';

export type TechCompanySize =
  | 'Enterprise (1,000+)'
  | 'Large (200–1,000)'
  | 'Mid-size (50–200)'
  | 'Startup / Boutique (< 50)';

export interface TechCompanyCategoryInfo {
  id: TechCompanyCategorySlug;
  slug: TechCompanyCategorySlug;
  name: string;
  nameEn: string;
  nameZh: string;
  shortName: string;
  shortNameEn: string;
  shortNameZh: string;
  description: string;
  descriptionEn: string;
  descriptionZh: string;
}

export interface TechCompany {
  id: number;
  slug: string;
  name: string;
  nameEn?: string;
  nameZh?: string;
  tagline: string;
  taglineEn: string;
  taglineZh: string;
  excerpt: string;
  excerptEn: string;
  excerptZh: string;
  description: string;
  descriptionEn: string;
  descriptionZh: string;
  category: string;
  categoryEn: string;
  categoryZh: string;
  categorySlug: TechCompanyCategorySlug;
  secondaryCategories?: TechCompanyCategorySlug[];
  companyType: TechCompanyType;
  cities: TechCompanyCity[];
  headquarters: string;
  headquartersEn: string;
  headquartersZh: string;
  companySize: TechCompanySize;
  foundedYear?: number;
  parentGroup?: string;
  stockTicker?: string;
  officialUrl: string;
  solutions: string[];
  solutionsEn: string[];
  solutionsZh: string[];
  techDomains: string[];
  notableProductsOrClients: string[];
  strengths: string[];
  strengthsEn: string[];
  strengthsZh: string[];
  careerOpportunity: string;
  careerOpportunityEn: string;
  careerOpportunityZh: string;
  hiringFreshers: boolean;
  featured?: boolean;
  tags: string[];
  verifiedAt: string;
}

