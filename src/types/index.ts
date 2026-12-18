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
  track?: 'project' | 'starter' | 'safety';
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
