import { Resource } from '../types';
import { classifyResourceDomains, DomainKey } from './domainClassifier';
import { shortLicense } from './license';
import repoFacts from '../data/repoFacts.json';

export type PlatformKey = 'web' | 'desktop' | 'docker' | 'cli' | 'mobile' | 'extension';
/** Ngôn ngữ chính của kho mã theo GitHub, dạng slug (python, typescript, ...). */
export type LanguageKey = string;
export type LicenseGroupKey = 'permissive' | 'weak-copyleft' | 'copyleft' | 'content' | 'restricted' | 'unknown';
export type HardwareKey = 'light' | 'gpu';
export type ActivityKey = '30d' | '6m' | '1y' | 'stale' | 'archived';
export type SubTagKey =
  | 'pdf-ocr'
  | 'academic'
  | 'ai-llm'
  | 'rag-vector'
  | 'local-offline'
  | 'audio-voice'
  | 'video-media'
  | 'design-diagram'
  | 'notes-pkm'
  | 'data-bi'
  | 'devops-sec'
  | 'no-code';

export interface FacetOption<T extends string = string> {
  key: T;
  label: string;
  description?: string;
}

export const PLATFORM_OPTIONS: FacetOption<PlatformKey>[] = [
  { key: 'web', label: 'Chạy trên trình duyệt', description: 'Dùng qua web, không cần cài đặt nặng' },
  { key: 'desktop', label: 'Ứng dụng máy tính', description: 'Windows, macOS hoặc Linux' },
  { key: 'mobile', label: 'Di động (iOS / Android)', description: 'Có ứng dụng điện thoại hoặc máy tính bảng' },
  { key: 'docker', label: 'Tự host / Docker', description: 'Cài trên máy chủ riêng bằng Docker / container' },
  { key: 'cli', label: 'Dòng lệnh / thư viện', description: 'Công cụ terminal, SDK hoặc thư viện lập trình' },
  { key: 'extension', label: 'Tiện ích mở rộng / plugin', description: 'Tiện ích trình duyệt, VS Code, Obsidian, Zotero...' },
];

export const LICENSE_OPTIONS: FacetOption<LicenseGroupKey>[] = [
  { key: 'permissive', label: 'Tự do thương mại (MIT, Apache, BSD)', description: 'Dùng, sửa, tích hợp vào sản phẩm thương mại thoải mái, chỉ cần giữ thông báo bản quyền' },
  { key: 'weak-copyleft', label: 'Copyleft nhẹ (LGPL, MPL, EPL)', description: 'Dùng thương mại được; chỉ phải mở phần mã của chính thư viện nếu sửa nó' },
  { key: 'copyleft', label: 'Copyleft mạnh (GPL, AGPL)', description: 'Phân phối lại (AGPL: cả khi cung cấp qua mạng) phải công khai mã nguồn cùng giấy phép' },
  { key: 'content', label: 'Nội dung mở (Creative Commons, OFL)', description: 'Sách, tài liệu, phông chữ, dữ liệu theo giấy phép nội dung' },
  { key: 'restricted', label: 'Mã công khai có hạn chế', description: 'Fair-code, Elastic, BUSL, SSPL...: xem được mã nhưng giới hạn dùng thương mại' },
  { key: 'unknown', label: 'Giấy phép riêng / chưa rõ', description: 'GitHub không nhận diện được; đọc tệp LICENSE trước khi dùng' },
];

export const ACTIVITY_OPTIONS: FacetOption<ActivityKey>[] = [
  { key: '30d', label: 'Có cập nhật trong 30 ngày', description: 'Mã nguồn được đẩy lên GitHub trong 30 ngày gần nhất' },
  { key: '6m', label: 'Có cập nhật trong 6 tháng', description: 'Còn được bảo trì trong nửa năm gần đây' },
  { key: '1y', label: 'Có cập nhật trong 1 năm', description: 'Có thay đổi mã trong 12 tháng gần đây' },
  { key: 'stale', label: 'Hơn 1 năm chưa cập nhật', description: 'Có thể đã ổn định hoặc ít được bảo trì' },
  { key: 'archived', label: 'Đã ngừng phát triển (archived)', description: 'Chủ kho đã khóa lưu trữ, không nhận cập nhật' },
];

export const HARDWARE_OPTIONS: FacetOption<HardwareKey>[] = [
  { key: 'light', label: 'Chạy nhẹ (CPU / trình duyệt)', description: 'Không yêu cầu card đồ họa rời' },
  { key: 'gpu', label: 'Cần GPU / VRAM', description: 'Tối ưu hoặc cần GPU NVIDIA / Apple Silicon' },
];

// Ngôn ngữ GitHub -> slug + nhãn hiển thị
const LANGUAGE_LABELS: Record<string, string> = {
  python: 'Python',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  go: 'Go',
  rust: 'Rust',
  java: 'Java',
  php: 'PHP',
  cpp: 'C++',
  c: 'C',
  csharp: 'C#',
  ruby: 'Ruby',
  swift: 'Swift',
  kotlin: 'Kotlin',
  dart: 'Dart',
  shell: 'Shell',
  jupyter: 'Jupyter Notebook',
  html: 'HTML / CSS',
  vue: 'Vue',
  svelte: 'Svelte',
  elixir: 'Elixir',
  scala: 'Scala',
  r: 'R',
  julia: 'Julia',
  lua: 'Lua',
  zig: 'Zig',
  haskell: 'Haskell',
  clojure: 'Clojure',
  'khong-ma': 'Tài liệu / danh sách (không có mã)',
  khac: 'Ngôn ngữ khác',
};

function languageSlug(githubLanguage: string): string {
  const l = githubLanguage.trim().toLowerCase();
  if (!l) return '';
  const map: Record<string, string> = {
    'c++': 'cpp',
    'c#': 'csharp',
    'jupyter notebook': 'jupyter',
    css: 'html',
    scss: 'html',
    html: 'html',
    'objective-c': 'swift',
    powershell: 'shell',
    batchfile: 'shell',
    'emacs lisp': 'khac',
    tex: 'khong-ma',
    markdown: 'khong-ma',
    mdx: 'khong-ma',
  };
  const slug = map[l] ?? l;
  return LANGUAGE_LABELS[slug] ? slug : 'khac';
}

export const LANGUAGE_KEYS: string[] = Object.keys(LANGUAGE_LABELS);

export function languageLabel(slug: string): string {
  return LANGUAGE_LABELS[slug] || slug;
}

export const SUBTAG_OPTIONS: FacetOption<SubTagKey>[] = [
  { key: 'ai-llm', label: 'AI Agent & LLM' },
  { key: 'local-offline', label: 'Offline & Bảo mật nội bộ' },
  { key: 'pdf-ocr', label: 'PDF, OCR & Văn bản' },
  { key: 'academic', label: 'Học thuật, Zotero & LaTeX' },
  { key: 'rag-vector', label: 'RAG & Vector Search' },
  { key: 'data-bi', label: 'Dữ liệu & Dashboard BI' },
  { key: 'design-diagram', label: 'Thiết kế, Ảnh & Sơ đồ' },
  { key: 'notes-pkm', label: 'Ghi chú & Second Brain' },
  { key: 'audio-voice', label: 'Âm thanh, TTS & Chép lời' },
  { key: 'video-media', label: 'Video, Phụ đề & Media' },
  { key: 'devops-sec', label: 'DevOps, Giám sát & Bảo mật' },
  { key: 'no-code', label: 'Trực quan / No-code' },
];

/**
 * Nhu cầu nghiệp vụ trong lĩnh vực Marketing (hàng chọn nhanh trên trang Marketing).
 * Chỉ gán cho công cụ thuộc lĩnh vực marketing-ban-hang để tránh khớp nhầm ở nơi khác.
 */
export type UseCaseKey =
  | 'seo'
  | 'analytics'
  | 'email'
  | 'social'
  | 'crm'
  | 'support'
  | 'ecommerce'
  | 'forms'
  | 'links'
  | 'landing'
  | 'experiment'
  | 'automation';

export const USE_CASE_OPTIONS: { key: UseCaseKey; label: string; re: RegExp }[] = [
  { key: 'seo', label: 'SEO & hiệu năng web', re: /\bseo\b|lighthouse|core web vitals|sitemap|schema\.org|xếp hạng tìm kiếm/i },
  { key: 'analytics', label: 'Đo lường website', re: /web analytics|analytics|phân tích (lưu lượng|web|hành vi|sản phẩm)|lưu lượng (truy cập|web)|google analytics|session replay|heatmap/i },
  { key: 'email', label: 'Email & Newsletter', re: /email|e-mail|newsletter|bản tin|mail server|\bsmtp\b|hộp thư/i },
  { key: 'social', label: 'Mạng xã hội', re: /mạng xã hội|social media|lên lịch đăng|đăng bài|facebook|instagram|tiktok|linkedin|twitter|\bx\.com\b|youtube/i },
  { key: 'crm', label: 'CRM & bán hàng', re: /\bcrm\b|quan hệ khách hàng|quản lý khách hàng|pipeline bán hàng|sales pipeline|bán hàng|\bsales\b/i },
  { key: 'support', label: 'Chăm sóc khách hàng', re: /chăm sóc khách hàng|hỗ trợ khách hàng|live ?chat|helpdesk|help desk|ticket|chatbot|tổng đài|đa kênh/i },
  { key: 'ecommerce', label: 'Thương mại điện tử', re: /thương mại điện tử|e-?commerce|cửa hàng (trực tuyến|online)|headless commerce|giỏ hàng|shopify|woocommerce|bán hàng online/i },
  { key: 'forms', label: 'Biểu mẫu & khảo sát', re: /biểu mẫu|khảo sát|form builder|\bforms?\b|survey|typeform|thu thập (ý kiến|phản hồi)/i },
  { key: 'links', label: 'Rút gọn link & UTM', re: /rút gọn|url shortener|short ?link|\butm\b|liên kết ngắn/i },
  { key: 'landing', label: 'Website & Landing page', re: /landing page|trang đích|website builder|kéo thả|\bcms\b|blog|xuất bản/i },
  { key: 'experiment', label: 'A/B test & feature flag', re: /a\/b|ab test|feature flag|thử nghiệm|experiment/i },
  { key: 'automation', label: 'Marketing automation', re: /marketing automation|tự động hóa (marketing|tiếp thị)|customer journey|hành trình khách hàng|drip|thông báo đa kênh|notification/i },
];

function extractUseCases(item: Resource, topics: string[], domains: DomainKey[]): UseCaseKey[] {
  if (!domains.includes('marketing-ban-hang')) return [];
  const text = `${item.title} ${item.excerpt} ${topics.join(' ').replace(/-/g, ' ')}`;
  return USE_CASE_OPTIONS.filter((o) => o.re.test(text)).map((o) => o.key);
}

export interface EnrichedResource {
  resource: Resource;
  domains: DomainKey[];
  coreDomains: DomainKey[];
  platforms: PlatformKey[];
  /** Ngôn ngữ chính (slug); rỗng nếu không có dữ liệu */
  language: LanguageKey;
  /** Giữ để tương thích: [language] hoặc [] */
  languages: LanguageKey[];
  licenseGroup: LicenseGroupKey;
  licenseShort: string;
  hardware: HardwareKey;
  subTags: SubTagKey[];
  hasGuide: boolean;
  /** Dữ liệu GitHub (repoFacts.json) */
  topics: string[];
  pushedAt: string;
  /** Số ngày từ lần đẩy mã gần nhất tới ngày lấy dữ liệu; -1 nếu không rõ */
  daysSincePush: number;
  archived: boolean;
  activity: ActivityKey | '';
  useCases: UseCaseKey[];
}

interface RepoFact {
  l?: string;
  s?: string;
  p?: string;
  st?: number;
  t?: string[];
  a?: number;
}

const FACTS = repoFacts as { fetchedAt: string; repos: Record<string, RepoFact> };
/** Ngày lấy dữ liệu GitHub (YYYY-MM-DD), dùng làm mốc tính "cập nhật trong N ngày". */
export const REPO_FACTS_DATE: string = FACTS.fetchedAt || '';

function repoKey(url: string): string {
  const m = (url || '').match(/github\.com\/([^/#?\s]+)\/([^/#?\s]+)/i);
  return m ? `${m[1]}/${m[2].replace(/\.git$/i, '')}`.toLowerCase() : '';
}

export function getRepoFact(item: Resource): RepoFact | undefined {
  return FACTS.repos[repoKey(item.source_url)];
}

function daysBetween(from: string, to: string): number {
  const a = Date.parse(from);
  const b = Date.parse(to);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return -1;
  return Math.max(0, Math.round((b - a) / 86400000));
}

function activityOf(days: number, archived: boolean): ActivityKey | '' {
  if (archived) return 'archived';
  if (days < 0) return '';
  if (days <= 30) return '30d';
  if (days <= 182) return '6m';
  if (days <= 365) return '1y';
  return 'stale';
}

/** Một công cụ có khớp mức "tình trạng phát triển" đã chọn không (30d ⊂ 6m ⊂ 1y). */
export function matchesActivity(item: EnrichedResource, key: ActivityKey): boolean {
  if (key === 'archived') return item.archived;
  if (key === 'stale') return item.activity === 'stale';
  if (item.archived || item.daysSincePush < 0) return false;
  const limit = key === '30d' ? 30 : key === '6m' ? 182 : 365;
  return item.daysSincePush <= limit;
}

const TOPIC_PLATFORM: [RegExp, PlatformKey][] = [
  [/^(cli|command-line|terminal|tui|sdk|library|python-library|npm-package)$/, 'cli'],
  [/^(docker|self-hosted|selfhosted|kubernetes|helm|docker-compose|homelab)$/, 'docker'],
  [/^(android|ios|mobile|flutter|react-native|mobile-app|iphone)$/, 'mobile'],
  [/^(desktop|desktop-app|electron|tauri|macos|windows|linux-desktop|gtk|qt)$/, 'desktop'],
  [/(extension|plugin|addon|add-on|userscript)$/, 'extension'],
  [/^(webapp|web-app|pwa|saas|web-application)$/, 'web'],
];

function extractPlatforms(req: string, text: string, topics: string[]): PlatformKey[] {
  const result = new Set<PlatformKey>();
  if (/(trình duyệt|browser|web\b|trực tuyến|saas|web app|pwa)/i.test(req)) result.add('web');
  if (/(windows|macos|\bmac\b|linux|ubuntu|debian|desktop|\.exe|\.msi|\.dmg|homebrew|appimage|flatpak|ứng dụng máy tính)/i.test(req)) {
    result.add('desktop');
  }
  if (/(docker|self-host|selfhost|container|kubernetes|k8s|compose|máy chủ cá nhân|tự host)/i.test(req)) result.add('docker');
  if (/(cli\b|terminal|dòng lệnh|pip\b|npm\b|npx\b|cargo\b|sdk|library|thư viện|api\b)/i.test(req)) result.add('cli');
  if (/(\bios\b|android|ứng dụng di động|iphone|ipad)/i.test(req + ' ' + text)) result.add('mobile');
  if (/(extension|tiện ích mở rộng|plugin|add-on|chrome web store|vs ?code marketplace)/i.test(req + ' ' + text)) {
    result.add('extension');
  }
  for (const t of topics) {
    for (const [re, key] of TOPIC_PLATFORM) if (re.test(t)) result.add(key);
  }
  return [...result];
}

function extractLanguageFallback(req: string): LanguageKey {
  if (/(python|pip\b|\buv\b|conda|pytorch|fastapi|django)/i.test(req)) return 'python';
  if (/(typescript)/i.test(req)) return 'typescript';
  if (/(node\.?js|\bnpm\b|\bnpx\b|\bbun\b|\bpnpm\b|javascript)/i.test(req)) return 'javascript';
  if (/(rust|cargo\b)/i.test(req)) return 'rust';
  if (/(\bgo\b|golang)/i.test(req)) return 'go';
  return '';
}

const SPDX_GROUP: [RegExp, LicenseGroupKey][] = [
  [/^(AGPL|GPL)-/, 'copyleft'],
  [/^(OSL|EUPL|CECILL)-/, 'copyleft'],
  [/^(LGPL|MPL|EPL|CDDL|MS-PL|MS-RL)-?/, 'weak-copyleft'],
  [/^(CC0|CC-BY|OFL|ODbL)/, 'content'],
  [/^(Elastic|BUSL|SSPL|Commons-Clause)/i, 'restricted'],
  [/^(MIT|MIT-0|Apache|BSD|0BSD|ISC|Unlicense|Zlib|BSL-1\.0|PostgreSQL|UPL|WTFPL|NCSA|Artistic|PSF|Python|X11|curl|AFL|BlueOak)/, 'permissive'],
];

function licenseGroupFromText(raw: string): LicenseGroupKey {
  const t = raw || '';
  if (/fair[- ]?code|sustainable use|elastic|busl|business source|sspl|commons clause|source[- ]available/i.test(t)) return 'restricted';
  if (/\bAGPL|\bGPL|GNU General|\bOSL\b|\bEUPL/i.test(t) && !/\bLGPL/i.test(t)) return 'copyleft';
  if (/\bLGPL|\bMPL|Mozilla Public|\bEPL\b|Eclipse Public/i.test(t)) return 'weak-copyleft';
  if (/CC0|CC[- ]BY|Creative Commons|\bOFL\b/i.test(t)) return 'content';
  if (/\bMIT\b|Apache|\bBSD\b|\bISC\b|Unlicense|Zlib|PostgreSQL|\bUPL\b|\bAFL\b|NCSA/i.test(t)) return 'permissive';
  return 'unknown';
}

function extractLicenseGroup(spdx: string, raw: string): LicenseGroupKey {
  // Mô tả biên tập ghi rõ hạn chế (vd giấy phép hỗn hợp) được ưu tiên
  const fromText = licenseGroupFromText(raw);
  if (fromText === 'restricted') return 'restricted';
  if (spdx && spdx !== 'NOASSERTION' && spdx !== 'OTHER') {
    for (const [re, group] of SPDX_GROUP) if (re.test(spdx)) return group;
  }
  return fromText;
}

function extractHardware(req: string): HardwareKey {
  if (/(gpu|vram|cuda|nvidia|rocm|apple silicon)/i.test(req)) {
    return 'gpu';
  }
  return 'light';
}

const TOPIC_SUBTAG: [RegExp, SubTagKey][] = [
  [/^(llm|llms|ai|ai-agent|ai-agents|agent|agents|chatgpt|openai|ollama|claude|gemini|gpt|mcp|generative-ai|genai|rag|prompt-engineering)$/, 'ai-llm'],
  [/^(rag|vector-database|vector-search|embeddings|semantic-search|retrieval-augmented-generation)$/, 'rag-vector'],
  [/^(ocr|pdf|document-conversion|markdown-converter|docx|epub)$/, 'pdf-ocr'],
  [/^(self-hosted|selfhosted|local-first|offline|privacy|privacy-first|local)$/, 'local-offline'],
  [/^(tts|text-to-speech|speech-recognition|speech-to-text|asr|whisper|audio|voice)$/, 'audio-voice'],
  [/^(video|ffmpeg|subtitles|video-editor|streaming|screen-recorder)$/, 'video-media'],
  [/^(data-visualization|dashboard|business-intelligence|bi|analytics|sql|database|data-analysis|data-science)$/, 'data-bi'],
  [/^(note-taking|notes|pkm|knowledge-base|knowledge-management|second-brain|obsidian|wiki|zettelkasten)$/, 'notes-pkm'],
  [/^(devops|security|monitoring|observability|kubernetes|infosec|ci-cd)$/, 'devops-sec'],
  [/^(no-code|nocode|low-code|lowcode|workflow-automation|automation|workflow)$/, 'no-code'],
  [/^(design|diagram|diagrams|svg|figma|image-editor|whiteboard|drawing|3d|ui-design)$/, 'design-diagram'],
  [/^(latex|zotero|research|academic|bibliography|citation|statistics|econometrics|science)$/, 'academic'],
];

function extractSubTags(item: Resource): SubTagKey[] {
  const tags: SubTagKey[] = [];
  const metaText = `${item.title} ${item.excerpt} ${item.requirements} ${item.category}`.toLowerCase();

  if (/(pdf|ocr|markdown|pandoc|word|docx|excel|xlsx|scan|chuyển đổi tài liệu|e-sign|ebook|epub)/i.test(metaText)) {
    tags.push('pdf-ocr');
  }
  if (/(zotero|latex|học thuật|nghiên cứu|academic|luận văn|kinh tế lượng|econometric|citation|trích dẫn|bibtex)/i.test(metaText)) {
    tags.push('academic');
  }
  if (/(llm|agent|ai\b|chatgpt|claude|gemini|ollama|mcp\b|prompt|copilot|openai)/i.test(metaText)) {
    tags.push('ai-llm');
  }
  if (/(rag\b|vector|embedding|qdrant|chroma|milvus|weaviate|semantic search|tìm kiếm ngữ nghĩa)/i.test(metaText)) {
    tags.push('rag-vector');
  }
  if (/(offline|cục bộ|local-first|local\b|trên máy|riêng tư|bảo mật|mật khẩu|mã hóa|encrypted|self-host)/i.test(metaText)) {
    tags.push('local-offline');
  }
  if (/(tts|asr|speech|voice|audio|giọng nói|âm thanh|nhạc|daw|lọc ồn|whisper|chép lời)/i.test(metaText)) {
    tags.push('audio-voice');
  }
  if (/(video|phụ đề|subtitle|screen record|quay màn hình|transcod|ffmpeg|media server|render)/i.test(metaText)) {
    tags.push('video-media');
  }
  if (/(thiết kế|design|ảnh|image|vector|svg|3d|cad|diagram|sơ đồ|erd|mindmap|whiteboard|font|pixel|ui\/ux|figma)/i.test(metaText)) {
    tags.push('design-diagram');
  }
  if (/(ghi chú|note|second brain|pkm|obsidian|knowledge|tri thức|wiki|bookmark)/i.test(metaText)) {
    tags.push('notes-pkm');
  }
  if (/(dữ liệu|data|dashboard|biểu đồ|chart|sql|database|cơ sở dữ liệu|analytics|spreadsheet|csv)/i.test(metaText)) {
    tags.push('data-bi');
  }
  if (/(devops|kubernetes|k8s|observability|monitoring|giám sát|security|bảo mật|gitops|ci\/cd|homelab|iam|auth)/i.test(metaText)) {
    tags.push('devops-sec');
  }
  if (/(no-code|không cần code|trực quan|kéo thả|drag|workflow|tự động hóa|automation|giao diện web)/i.test(metaText)) {
    tags.push('no-code');
  }

  return tags;
}

export function enrichResource(item: Resource): EnrichedResource {
  const req = item.requirements || '';
  const brief = `${item.title} ${item.excerpt}`;
  const fact = getRepoFact(item);
  const topics = fact?.t || [];
  const subTags = extractSubTags(item);
  for (const t of topics) {
    for (const [re, tag] of TOPIC_SUBTAG) if (re.test(t) && !subTags.includes(tag)) subTags.push(tag);
  }
  const domainInfo = classifyResourceDomains(item);
  const language = fact ? (fact.l ? languageSlug(fact.l) : 'khong-ma') : extractLanguageFallback(req);
  const pushedAt = fact?.p || '';
  const archived = Boolean(fact?.a);
  const daysSincePush = pushedAt ? daysBetween(pushedAt, REPO_FACTS_DATE) : -1;
  return {
    resource: item,
    domains: domainInfo.domains,
    coreDomains: domainInfo.coreDomains,
    platforms: extractPlatforms(req, brief, topics),
    language,
    languages: language ? [language] : [],
    licenseGroup: extractLicenseGroup(fact?.s || '', item.license || ''),
    licenseShort: shortLicense(item.license),
    hardware: extractHardware(req),
    subTags,
    hasGuide: /hướng dẫn|thực hành|claude|antigravity/i.test(brief),
    topics,
    pushedAt,
    daysSincePush,
    archived,
    activity: activityOf(daysSincePush, archived),
    useCases: extractUseCases(item, topics, domainInfo.domains),
  };
}

let cachedEnriched: EnrichedResource[] | null = null;

export function getEnrichedResources(items: Resource[]): EnrichedResource[] {
  if (cachedEnriched && cachedEnriched.length === items.length) {
    return cachedEnriched;
  }
  cachedEnriched = items.map(enrichResource);
  return cachedEnriched;
}
