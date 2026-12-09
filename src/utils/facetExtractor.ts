import { Resource } from '../types';
import { classifyResourceDomains, DomainKey } from './domainClassifier';
import { shortLicense } from './license';

export type PlatformKey = 'web' | 'desktop' | 'docker' | 'cli' | 'mobile';
export type LanguageKey = 'python' | 'nodejs' | 'rust' | 'go';
export type LicenseGroupKey = 'permissive' | 'copyleft' | 'other';
export type HardwareKey = 'light' | 'gpu';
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
  { key: 'web', label: 'Chạy trên Trình duyệt', description: 'Dùng qua web hoặc SaaS, không cần cài đặt nặng' },
  { key: 'desktop', label: 'Ứng dụng Máy tính', description: 'Windows, macOS hoặc Linux Desktop' },
  { key: 'docker', label: 'Tự host / Docker', description: 'Triển khai nội bộ bằng Docker / Container' },
  { key: 'cli', label: 'Dòng lệnh (CLI / SDK)', description: 'Công cụ terminal hoặc thư viện tích hợp code' },
  { key: 'mobile', label: 'Di động (iOS / Android)', description: 'Hỗ trợ điện thoại hoặc máy tính bảng' },
];

export const LANGUAGE_OPTIONS: FacetOption<LanguageKey>[] = [
  { key: 'python', label: 'Python' },
  { key: 'nodejs', label: 'Node.js / TypeScript' },
  { key: 'go', label: 'Go (Golang)' },
  { key: 'rust', label: 'Rust' },
];

export const LICENSE_OPTIONS: FacetOption<LicenseGroupKey>[] = [
  { key: 'permissive', label: 'Thương mại tự do (MIT, Apache, BSD)', description: 'Thoải mái tích hợp sản phẩm thương mại' },
  { key: 'copyleft', label: 'Mã nguồn mở Copyleft (GPL, AGPL, MPL)', description: 'Bắt buộc giữ mã mở khi phân phối lại' },
  { key: 'other', label: 'Giấy phép mở khác', description: 'Creative Commons, Fair-code hoặc tùy chỉnh' },
];

export const HARDWARE_OPTIONS: FacetOption<HardwareKey>[] = [
  { key: 'light', label: 'Chạy nhẹ (CPU / Trình duyệt)', description: 'Không yêu cầu card đồ họa rời' },
  { key: 'gpu', label: 'Yêu cầu GPU / VRAM', description: 'Tối ưu hoặc cần GPU NVIDIA / Apple Silicon' },
];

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

export interface EnrichedResource {
  resource: Resource;
  domains: DomainKey[];
  coreDomains: DomainKey[];
  platforms: PlatformKey[];
  languages: LanguageKey[];
  licenseGroup: LicenseGroupKey;
  licenseShort: string;
  hardware: HardwareKey;
  subTags: SubTagKey[];
  hasGuide: boolean;
}

function extractPlatforms(req: string, text: string): PlatformKey[] {
  const result: PlatformKey[] = [];
  if (/(trình duyệt|browser|web\b|chrome|firefox|trực tuyến|saas|web app)/i.test(req)) {
    result.push('web');
  }
  if (/(windows|macos|\bmac\b|linux|ubuntu|debian|desktop|\.exe|\.msi|\.dmg|homebrew|appimage|flatpak|ứng dụng máy tính)/i.test(req)) {
    result.push('desktop');
  }
  if (/(docker|self-host|selfhost|container|kubernetes|k8s|compose|máy chủ cá nhân)/i.test(req)) {
    result.push('docker');
  }
  if (/(cli\b|terminal|dòng lệnh|pip\b|npm\b|npx\b|cargo\b|sdk|library|thư viện|api\b)/i.test(req)) {
    result.push('cli');
  }
  if (/(ios|android|mobile|di động|iphone|ipad)/i.test(req + ' ' + text)) {
    result.push('mobile');
  }
  if (result.length === 0) {
    result.push('desktop');
  }
  return result;
}

function extractLanguages(req: string): LanguageKey[] {
  const result: LanguageKey[] = [];
  if (/(python|pip\b|\buv\b|conda|pytorch|fastapi|django)/i.test(req)) result.push('python');
  if (/(node\.?js|\bnpm\b|\bnpx\b|\bbun\b|\bpnpm\b|typescript|javascript|react|next\.js|vite)/i.test(req)) result.push('nodejs');
  if (/(rust|cargo\b)/i.test(req)) result.push('rust');
  if (/(\bgo\b|golang)/i.test(req)) result.push('go');
  return result;
}

function extractLicense(licenseRaw: string): { group: LicenseGroupKey; short: string } {
  const upper = (licenseRaw || '').toUpperCase();
  if (upper.includes('AGPL')) return { group: 'copyleft', short: 'AGPL' };
  if (upper.includes('LGPL')) return { group: 'copyleft', short: 'LGPL' };
  if (upper.includes('GPL')) return { group: 'copyleft', short: 'GPL' };
  if (upper.includes('MPL')) return { group: 'copyleft', short: 'MPL-2.0' };
  if (upper.includes('APACHE')) return { group: 'permissive', short: 'Apache-2.0' };
  if (upper.includes('MIT')) return { group: 'permissive', short: 'MIT' };
  if (upper.includes('BSD')) return { group: 'permissive', short: 'BSD' };
  if (upper.includes('ISC')) return { group: 'permissive', short: 'ISC' };
  if (upper.includes('UNLICENSE')) return { group: 'permissive', short: 'Unlicense' };
  if (upper.includes('ZLIB')) return { group: 'permissive', short: 'Zlib' };
  if (upper.includes('UPL')) return { group: 'permissive', short: 'UPL-1.0' };
  if (upper.includes('POSTGRESQL')) return { group: 'permissive', short: 'PostgreSQL' };
  if (upper.includes('CC0') || upper.includes('CC-BY') || upper.includes('CREATIVE COMMONS')) {
    return { group: 'other', short: 'Creative Commons' };
  }
  return { group: 'other', short: 'Open Source' };
}

function extractHardware(req: string): HardwareKey {
  if (/(gpu|vram|cuda|nvidia|rocm|apple silicon)/i.test(req)) {
    return 'gpu';
  }
  return 'light';
}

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
  const license = extractLicense(item.license || '');
  const subTags = extractSubTags(item);
  const domainInfo = classifyResourceDomains(item);
  return {
    resource: item,
    domains: domainInfo.domains,
    coreDomains: domainInfo.coreDomains,
    platforms: extractPlatforms(req, brief),
    languages: extractLanguages(req),
    licenseGroup: license.group,
    licenseShort: shortLicense(item.license),
    hardware: extractHardware(req),
    subTags,
    hasGuide: /hướng dẫn|thực hành|claude|antigravity/i.test(brief),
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
