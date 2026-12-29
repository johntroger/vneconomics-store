/**
 * Engine Đồ thị Liên kết Nội bộ Lai 2 Tầng chạy lúc Build (Two-Layer Hybrid Build-Time Internal Link Engine).
 *
 * CHỈ chạy ở môi trường Node lúc build / dev server / prerender / test kiểm toán.
 * Không import file này vào mã trình duyệt để giữ bundle client = 0 KB.
 *
 * Tầng 1 (In-Content Contextual Auto-Linker):
 *   - Tự động xây dựng Từ điển Thực thể đa ngôn ngữ (VI / EN / ZH) có kiểm soát độ thuần ngôn ngữ
 *     và bộ lọc chống trùng danh từ chung.
 *   - Quét bằng Cây tiền tố (Longest-Match-First Trie) trên bộ phân tích HTML an toàn:
 *     chỉ chèn liên kết trong <p> và <li>, bỏ qua tiêu đề <h1>-<h6>, <a>, <code>, <pre>, <strong>, <b>.
 *   - Giới hạn ngân sách liên kết (tối đa 4 link/bài, 2 link/đoạn, mỗi URL đích tối đa 1 lần, cấm self-link).
 *
 * Tầng 2 (Multi-Signal Similarity + Soft In-Degree Regularization Graph):
 *   - Kết hợp TF-IDF vector thưa + Facet (category, need, coreDomains, techDomains, track, difficulty)
 *     + tín hiệu chất lượng (repo còn cập nhật 6 tháng, số sao, bài trọng điểm).
 *   - Điều tiết bậc vào mềm: Score(u -> v) = S(u, v) - lambda * ln(1 + inDegree(v)) + detTieBreak(u, v)
 *     kèm pha cứu trợ Zero-Orphan để không trang nào bị bỏ rơi dù quy mô mở rộng lên hàng chục nghìn trang.
 *   - Bắc cầu xuyên 4 trụ cột: Sàn Công cụ ↔ Hướng dẫn ↔ Sàn Công ty CNTT ↔ Thị trường Model AI.
 */

import type { CategoryInfo, Guide, Resource, TechCompany, TechCompanyCategorySlug } from '../../types';
import type { SupportedLanguage } from '../../core/i18n/i18nService';
import type { GuideTranslationDict, ResourceMetaDict } from '../../core/i18n/localeDataService';
import {
  CATEGORY_TRANSLATIONS,
  DOMAIN_TRANSLATIONS,
  NEED_TRANSLATIONS,
} from '../../core/i18n/taxonomy';
import { DOMAIN_OPTIONS, type DomainInfo, type DomainKey } from '../../utils/domainClassifier';
import { getRepoFact, REPO_FACTS_DATE } from '../../utils/facetExtractor';
import { resourceSlugAliases } from '../resourceAliases';
import { getTechCompanyDisplayName } from '../techCompanies';

// ============================================================================
// 1. Hằng số kiểm soát thuần ngôn ngữ & Stoplist chống bắt nhầm danh từ chung
// ============================================================================

const VN_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;
const CJK_RE = /[\u4e00-\u9fff]/;

/** Kiểm tra cụm từ không vi phạm quy tắc thuần ngôn ngữ của dự án. */
export function isLanguagePure(text: string, lang: SupportedLanguage): boolean {
  if (!text) return false;
  if (lang === 'vi') return !CJK_RE.test(text);
  if (lang === 'en') return !VN_RE.test(text) && !CJK_RE.test(text);
  return !VN_RE.test(text);
}

/**
 * Các tên dự án mã nguồn mở trùng với danh từ/động từ thông dụng tiếng Anh hoặc tên phần mềm phổ thông
 * (Word, Excel...) — không tự động bắt làm anchor text đơn lẻ để tránh gắn nhầm ngữ cảnh.
 */
const AMBIGUOUS_SINGLE_WORD_STOPLIST = new Set([
  'act', 'age', 'air', 'amp', 'arc', 'arch', 'art', 'ask', 'bat', 'bear', 'bit', 'box', 'brook',
  'bruno', 'bun', 'byte', 'calm', 'carbon', 'charm', 'chat', 'chef', 'clean', 'clear', 'cli',
  'clip', 'cloud', 'code', 'cog', 'continue', 'cool', 'copy', 'core', 'craft', 'crush', 'crystal',
  'cube', 'cue', 'cup', 'curl', 'cut', 'dag', 'dart', 'dash', 'data', 'dawn', 'day', 'deck',
  'deep', 'delta', 'den', 'desk', 'dev', 'dia', 'dice', 'dig', 'dive', 'doc', 'docs', 'dog',
  'dot', 'draw', 'drift', 'drive', 'drop', 'dub', 'duck', 'dune', 'dust', 'earth', 'echo', 'edge',
  'edit', 'elm', 'env', 'era', 'eva', 'excel', 'exo', 'eye', 'fabric', 'fast', 'fiber', 'fig',
  'file', 'find', 'fire', 'fish', 'flow', 'flux', 'fly', 'foam', 'focus', 'fold', 'font', 'forge',
  'form', 'fox', 'frame', 'free', 'fresh', 'fuel', 'fuse', 'garden', 'gate', 'gear', 'gem',
  'ghost', 'gift', 'git', 'glance', 'glass', 'gleam', 'glide', 'glow', 'glue', 'gold', 'goose',
  'grain', 'graph', 'green', 'grid', 'grip', 'grow', 'guide', 'gum', 'halo', 'hand', 'harbor',
  'hawk', 'head', 'heart', 'helix', 'helm', 'help', 'hero', 'hex', 'hive', 'home', 'hook', 'hop',
  'host', 'hub', 'hue', 'hut', 'hyper', 'ice', 'icon', 'idea', 'ink', 'iris', 'iron', 'jade',
  'jam', 'jan', 'jar', 'jet', 'job', 'jose', 'joy', 'juice', 'july', 'jump', 'june', 'just',
  'keen', 'keep', 'key', 'kind', 'kit', 'kite', 'knot', 'lab', 'lake', 'lamp', 'lane', 'lark',
  'laser', 'leaf', 'leap', 'lens', 'lift', 'light', 'lima', 'lime', 'line', 'link', 'lion',
  'list', 'lite', 'live', 'load', 'local', 'lock', 'log', 'loom', 'loop', 'lotus', 'lucid',
  'lume', 'luna', 'magic', 'mail', 'make', 'map', 'march', 'mark', 'mars', 'mask', 'mass',
  'mast', 'mate', 'math', 'matrix', 'max', 'may', 'maze', 'meal', 'memo', 'menu', 'mesa', 'mesh',
  'meta', 'meter', 'micro', 'mile', 'milk', 'mill', 'mind', 'mine', 'mint', 'mirror', 'mist',
  'mix', 'mode', 'monk', 'mono', 'moon', 'moss', 'motion', 'moto', 'mount', 'mouse', 'move',
  'muse', 'music', 'nano', 'near', 'neat', 'nest', 'net', 'next', 'nice', 'nine', 'node', 'noise',
  'nomad', 'note', 'notes', 'nova', 'oak', 'oasis', 'ocean', 'olive', 'omni', 'once', 'one',
  'onion', 'onyx', 'open', 'opera', 'orbit', 'orca', 'order', 'origin', 'otter', 'outline',
  'oven', 'owl', 'pack', 'page', 'paint', 'pair', 'palm', 'pan', 'panda', 'panel', 'paper',
  'park', 'part', 'pass', 'path', 'pause', 'peak', 'pearl', 'pen', 'pepper', 'perch', 'petal',
  'phase', 'phoenix', 'photo', 'piano', 'pick', 'pier', 'pilot', 'pin', 'pine', 'ping', 'pink',
  'pipe', 'pixel', 'place', 'plan', 'plane', 'plant', 'plate', 'play', 'plaza', 'plot', 'plug',
  'plum', 'plus', 'pocket', 'pod', 'poem', 'point', 'polar', 'pole', 'pond', 'pool', 'pop',
  'port', 'post', 'power', 'powerpoint', 'press', 'prime', 'print', 'prism', 'pro', 'probe',
  'prompt', 'proof', 'prose', 'proxy', 'puck', 'pulse', 'pump', 'pure', 'push', 'quest', 'quick',
  'quiet', 'quill', 'quota', 'rabbit', 'race', 'rack', 'radar', 'radio', 'raft', 'rail', 'rain',
  'range', 'rank', 'rapid', 'rare', 'rate', 'raven', 'ray', 'reach', 'react', 'read', 'ready',
  'real', 'realm', 'record', 'red', 'reed', 'reef', 'relay', 'rest', 'rich', 'ride', 'ridge',
  'rill', 'ring', 'rise', 'river', 'road', 'roam', 'robin', 'robot', 'roc', 'rock', 'rocket',
  'rod', 'role', 'roll', 'roof', 'room', 'root', 'rope', 'rose', 'route', 'rover', 'row', 'ruby',
  'rule', 'run', 'rush', 'rust', 'safe', 'saga', 'sage', 'sail', 'salt', 'sand', 'save', 'scale',
  'scan', 'scene', 'scope', 'score', 'scout', 'screen', 'script', 'sea', 'seal', 'search', 'seat',
  'seed', 'seek', 'self', 'send', 'sense', 'serve', 'server', 'set', 'shade', 'shadow', 'shape',
  'share', 'shark', 'sharp', 'sheet', 'shelf', 'shell', 'shield', 'shift', 'shine', 'ship',
  'shop', 'shore', 'short', 'shot', 'show', 'side', 'sight', 'sign', 'signal', 'silk', 'silver',
  'simple', 'sing', 'sink', 'site', 'six', 'size', 'skill', 'skills', 'skin', 'sky', 'slate',
  'sleep', 'slide', 'slim', 'slip', 'slot', 'slow', 'small', 'smart', 'smile', 'smoke', 'smooth',
  'snap', 'snow', 'soap', 'social', 'socket', 'soda', 'soft', 'soil', 'solar', 'solid', 'solo',
  'solve', 'sonar', 'song', 'sonic', 'sort', 'soul', 'sound', 'soup', 'source', 'south', 'space',
  'span', 'spark', 'speak', 'spec', 'speed', 'spell', 'sphere', 'spice', 'spider', 'spike',
  'spin', 'spirit', 'split', 'spot', 'spring', 'sprint', 'sprout', 'square', 'stack', 'stage',
  'stamp', 'stand', 'star', 'start', 'state', 'status', 'stay', 'steam', 'steel', 'stem', 'step',
  'stick', 'still', 'stock', 'stone', 'stop', 'store', 'storm', 'story', 'stream', 'street',
  'stride', 'strike', 'string', 'strip', 'stroke', 'strong', 'studio', 'study', 'style', 'sugar',
  'suite', 'sum', 'summer', 'summit', 'sun', 'super', 'surf', 'surge', 'swan', 'swap', 'swarm',
  'sweet', 'swift', 'swim', 'swing', 'switch', 'sync', 'system', 'table', 'tag', 'tail', 'take',
  'tale', 'talk', 'tall', 'tank', 'tap', 'tape', 'target', 'task', 'taste', 'tea', 'teach',
  'team', 'tear', 'tech', 'tempo', 'ten', 'tend', 'tent', 'term', 'terra', 'test', 'text',
  'theme', 'thin', 'thing', 'think', 'thread', 'three', 'thrive', 'tick', 'tide', 'tiger',
  'tile', 'time', 'tiny', 'tip', 'titan', 'title', 'toast', 'today', 'token', 'tone', 'tool',
  'tools', 'top', 'topic', 'torch', 'total', 'touch', 'tour', 'tower', 'town', 'trace', 'track',
  'trade', 'trail', 'train', 'trait', 'transit', 'trap', 'travel', 'tray', 'tree', 'trend',
  'trial', 'tribe', 'trick', 'trim', 'trio', 'trip', 'true', 'trunk', 'trust', 'truth', 'tube',
  'tune', 'turbo', 'turn', 'turtle', 'twenty', 'twin', 'twist', 'two', 'type', 'ultra', 'union',
  'unit', 'unity', 'urban', 'use', 'user', 'vale', 'valid', 'valley', 'value', 'valve', 'van',
  'vapor', 'vault', 'vector', 'velvet', 'venue', 'verb', 'verge', 'verse', 'ert', 'vert', 'vest',
  'vibe', 'video', 'view', 'villa', 'vine', 'vinyl', 'violet', 'viper', 'vision', 'vista',
  'vital', 'vivid', 'voice', 'void', 'volt', 'volume', 'vote', 'voyage', 'wait', 'wake', 'walk',
  'wall', 'wand', 'ward', 'warm', 'warp', 'wash', 'watch', 'water', 'wave', 'wax', 'way',
  'wealth', 'weave', 'web', 'wedge', 'week', 'weight', 'well', 'west', 'whale', 'wheel',
  'whisper', 'white', 'whole', 'wide', 'wild', 'will', 'wind', 'window', 'windows', 'wine',
  'wing', 'winter', 'wire', 'wise', 'wish', 'wolf', 'wonder', 'wood', 'word', 'work', 'world',
  'worm', 'wrap', 'write', 'yard', 'yarn', 'year', 'yellow', 'yield', 'yoga', 'young', 'zeal',
  'zen', 'zero', 'zest', 'zinc', 'zone', 'zoom',
]);

/** Các tên CLI viết thường ngắn nhưng là định danh công cụ đặc trưng an toàn khi khớp đúng chữ thường/hoa. */
const SAFE_LOWERCASE_IDENTIFIERS = new Set([
  'n8n', 'mpv', 'jrnl', 'wger', 'dlt', 'lnd', 'htop', 'tmux', 'nvim',
]);

const TOKEN_STOPWORDS = new Set([
  'va', 'cua', 'cho', 'voi', 'cac', 'mot', 'nhung', 'trong', 'tren', 'duoc', 'giup', 'cong', 'cu',
  'phan', 'mem', 'ung', 'dung', 'nguoi', 'dung', 'ho', 'tro', 'tu', 'den', 'theo', 'nhu', 'hay',
  'hoac', 'khi', 'khong', 'can', 'co', 'la', 'de', 've', 'tai', 'ban', 'ma', 'nguon', 'mo', 'mien',
  'phi', 'chay', 'tren', 'may', 'tinh', 'viet', 'nam', 'doanh', 'nghiep', ' giai', 'phap',
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'your', 'into', 'open', 'source', 'free',
  'tool', 'tools', 'software', 'app', 'application', 'platform', 'system', 'based', 'using',
  'built', 'fast', 'modern', 'simple', 'easy', 'data', 'code', 'web', 'file', 'files',
]);

// ============================================================================
// 2. Hàm băm tất định (FNV-1a) & Chuẩn hóa đường dẫn đa ngôn ngữ
// ============================================================================

/** Băm FNV-1a tất định sang số thực [0, 1) để kết quả build giống hệt nhau trên mọi HĐH. */
export function detHash01(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 4294967296;
}

/** Chuẩn hóa slug công cụ qua bảng alias để không bao giờ sinh link tới URL 301 cũ. */
export function resolveCanonicalToolSlug(slug: string): string {
  return resourceSlugAliases[slug] || slug;
}

/** Gắn tiền tố ngôn ngữ cho đường dẫn nội bộ thô (dùng trong HTML tĩnh và dangerouslySetInnerHTML). */
export function localizeInternalHref(canonicalPath: string, lang: SupportedLanguage): string {
  const clean = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  if (lang === 'vi') return clean;
  return clean === '/' ? `/${lang}/` : `/${lang}${clean}`;
}

// ============================================================================
// 3. Tầng 1: Từ điển Thực thể & Cây tiền tố Longest-Match Trie Auto-Linker
// ============================================================================

export interface LexiconEntry {
  term: string;
  /** Đường dẫn chuẩn không chứa prefix ngôn ngữ (vd: '/san-pham/ollama'). */
  canonicalHref: string;
  priority: number;
  caseSensitive: boolean;
}

interface TrieNode {
  children: Map<string, TrieNode>;
  entries?: LexiconEntry[];
}

export interface CompiledLexicon {
  lang: SupportedLanguage;
  root: TrieNode;
  entryCount: number;
}

const STRATEGIC_CONCEPTS: Array<{
  href: string;
  priority: number;
  terms: Record<SupportedLanguage, string[]>;
}> = [
  {
    href: '/thi-truong-ai',
    priority: 88,
    terms: {
      vi: ['mô hình ngôn ngữ lớn', 'thị trường model AI', 'bảng xếp hạng model AI', 'OpenRouter'],
      en: ['large language models', 'large language model', 'AI model benchmarks', 'OpenRouter'],
      zh: ['大语言模型', 'AI 模型市场', 'OpenRouter'],
    },
  },
  {
    href: '/thi-truong-ai/so-sanh',
    priority: 90,
    terms: {
      vi: ['so sánh model AI', 'so sánh thông số LLM', 'chi phí token AI'],
      en: ['compare AI models', 'LLM price comparison', 'AI token pricing'],
      zh: ['AI 模型对比', '大模型参数对比'],
    },
  },
  {
    href: '/danh-muc/ai-tren-may-va-khong-gian-tro-chuyen',
    priority: 82,
    terms: {
      vi: ['LLM cục bộ', 'chạy AI offline', 'AI cục bộ'],
      en: ['local LLM', 'local LLMs', 'offline AI'],
      zh: ['本地大模型', '本地运行大模型', '离线 AI'],
    },
  },
  {
    href: '/danh-muc/coding-agent-va-cach-lam-du-an',
    priority: 82,
    terms: {
      vi: ['trợ lý lập trình AI', 'coding agent'],
      en: ['AI coding assistant', 'coding agents', 'coding agent'],
      zh: ['AI 编程助手', '编程智能体'],
    },
  },
  {
    href: '/danh-muc/workflow-va-ung-dung-truc-quan',
    priority: 80,
    terms: {
      vi: ['tự động hóa luồng công việc', 'tự động hóa quy trình', 'workflow automation'],
      en: ['workflow automation', 'no-code automation'],
      zh: ['工作流自动化', '无代码自动化'],
    },
  },
  {
    href: '/danh-muc/ghi-chu-va-tri-thuc-ca-nhan',
    priority: 80,
    terms: {
      vi: ['bộ não thứ hai', 'Second Brain', 'quản lý tri thức cá nhân'],
      en: ['Second Brain', 'personal knowledge management'],
      zh: ['第二大脑', '个人知识管理'],
    },
  },
  {
    href: '/danh-muc/tai-lieu-va-cong-viec-van-phong',
    priority: 78,
    terms: {
      vi: ['chuyển đổi tài liệu', 'tài liệu PDF scan'],
      en: ['document conversion', 'scanned PDF documents'],
      zh: ['文档格式转换', '扫描版 PDF'],
    },
  },
  {
    href: '/danh-muc/phan-tich-du-lieu-va-bi',
    priority: 78,
    terms: {
      vi: ['trực quan hóa dữ liệu', 'trực quan hóa số liệu', 'Business Intelligence'],
      en: ['data visualization', 'Business Intelligence'],
      zh: ['数据可视化', '商业智能'],
    },
  },
  {
    href: '/linh-vuc/marketing-ban-hang',
    priority: 76,
    terms: {
      vi: ['Marketing Automation', 'email marketing', 'quản lý quan hệ khách hàng'],
      en: ['Marketing Automation', 'email marketing', 'customer relationship management'],
      zh: ['营销自动化', '邮件营销', '客户关系管理'],
    },
  },
  {
    href: '/linh-vuc/tai-chinh-ke-toan-ngan-hang',
    priority: 76,
    terms: {
      vi: ['kế toán kép', 'giao dịch định lượng', 'báo cáo tài chính'],
      en: ['double-entry accounting', 'quantitative trading', 'financial statements'],
      zh: ['复式记账', '量化交易', '财务报表'],
    },
  },
  {
    href: '/linh-vuc/giao-duc-nghien-cuu',
    priority: 76,
    terms: {
      vi: ['quản lý trích dẫn', 'quản lý tài liệu trích dẫn', 'kinh tế lượng', 'bài báo khoa học'],
      en: ['citation management', 'econometrics', 'academic papers'],
      zh: ['文献引用管理', '计量经济学', '学术论文'],
    },
  },
  {
    href: '/linh-vuc/quan-tri-nhan-su-phap-ly',
    priority: 76,
    terms: {
      vi: ['ký tên điện tử', 'quản trị nhân sự'],
      en: ['electronic signature', 'human resource management'],
      zh: ['电子签名', '人力资源管理'],
    },
  },
  {
    href: '/linh-vuc/media-video-am-thanh',
    priority: 75,
    terms: {
      vi: ['phụ đề tự động', 'chuyển văn bản thành giọng nói', 'nhận diện giọng nói'],
      en: ['automatic subtitles', 'text-to-speech', 'speech recognition'],
      zh: ['自动字幕', '语音转文字', '文本转语音'],
    },
  },
  {
    href: '/san-cong-ty',
    priority: 74,
    terms: {
      vi: ['công ty công nghệ Việt Nam', 'doanh nghiệp phần mềm Việt Nam'],
      en: ['Vietnamese tech companies', 'Vietnam software outsourcing'],
      zh: ['越南科技企业', '越南软件外包'],
    },
  },
  {
    href: '/huong-dan',
    priority: 74,
    terms: {
      vi: ['hướng dẫn thực hành từng bước', 'cẩm nang thực hành'],
      en: ['step-by-step practice guides', 'hands-on practice guides'],
      zh: ['分步实战指南', '实战操作手册'],
    },
  },
  {
    href: '/tieu-chi',
    priority: 72,
    terms: {
      vi: ['tiêu chí VibeLab', 'tiêu chí biên tập'],
      en: ['VibeLab standards', 'editorial criteria'],
      zh: ['VibeLab 标准', '编辑标准'],
    },
  },
  {
    href: '/linh-vuc/lap-trinh-ai-it',
    priority: 75,
    terms: {
      vi: ['trí tuệ nhân tạo', 'điện toán đám mây', 'an ninh mạng', 'chuyển đổi số', 'gia công phần mềm', 'hạ tầng đám mây'],
      en: ['artificial intelligence', 'cloud computing', 'cybersecurity', 'digital transformation', 'cloud infrastructure'],
      zh: ['人工智能', '云计算', '网络安全', '数字化转型', '云基础设施'],
    },
  },
  {
    href: '/linh-vuc/du-lieu-phan-tich',
    priority: 76,
    terms: {
      vi: ['kho dữ liệu', 'dữ liệu lớn', 'Big Data', 'học máy', 'Machine Learning', 'phân tích số liệu'],
      en: ['data warehouse', 'Big Data', 'machine learning', 'data analytics'],
      zh: ['数据仓库', '大数据', '机器学习', '数据分析'],
    },
  },
  {
    href: '/linh-vuc/tai-chinh-ke-toan-ngan-hang',
    priority: 75,
    terms: {
      vi: ['công nghệ tài chính', 'ngân hàng số', 'thanh toán số', 'hóa đơn điện tử', 'Fintech'],
      en: ['digital banking', 'digital payments', 'e-invoicing', 'Fintech'],
      zh: ['金融科技', '数字银行', '电子发票'],
    },
  },
  {
    href: '/linh-vuc/quan-tri-nhan-su-phap-ly',
    priority: 75,
    terms: {
      vi: ['hệ thống ERP', 'quản trị doanh nghiệp', 'chữ ký số'],
      en: ['ERP systems', 'enterprise resource planning', 'digital signature'],
      zh: ['企业资源计划', 'ERP 系统', '数字签名'],
    },
  },
  {
    href: '/linh-vuc/logistics-chuoi-cung-ung-xnk',
    priority: 75,
    terms: {
      vi: ['chuỗi cung ứng', 'quản lý kho vận', 'thương mại điện tử'],
      en: ['supply chain management', 'warehouse management', 'e-commerce'],
      zh: ['供应链管理', '仓储管理', '电子商务'],
    },
  },
  {
    href: '/linh-vuc/y-te-suc-khoe',
    priority: 76,
    terms: {
      vi: ['y tế số', 'bệnh án điện tử', 'chẩn đoán hình ảnh'],
      en: ['digital health', 'electronic health records', 'medical imaging'],
      zh: ['数字医疗', '电子病历', '医学影像'],
    },
  },
  {
    href: '/linh-vuc/thiet-ke-sang-tao',
    priority: 75,
    terms: {
      vi: ['thiết kế UI/UX', 'thiết kế giao diện', 'đồ họa vector', 'dựng hình 3D'],
      en: ['UI/UX design', 'vector graphics', '3D modeling'],
      zh: ['UI/UX 设计', '矢量图形', '3D 建模'],
    },
  },
  {
    href: '/danh-muc/tai-lieu-va-cong-viec-van-phong',
    priority: 77,
    terms: {
      vi: ['định dạng Markdown', 'trích xuất văn bản', 'nhận dạng ký tự quang học'],
      en: ['Markdown format', 'text extraction', 'optical character recognition'],
      zh: ['Markdown 格式', '文本提取', '光学字符识别'],
    },
  },
  {
    href: '/huong-dan/hoi-dap-kho-pdf-nghien-cuu-rieng-tu-100-offline-voi-anythingllm',
    priority: 84,
    terms: {
      vi: ['ứng dụng RAG', 'hệ thống RAG', 'Retrieval-Augmented Generation'],
      en: ['RAG applications', 'RAG pipelines', 'Retrieval-Augmented Generation'],
      zh: ['检索增强生成', 'RAG 应用'],
    },
  },
];

function extractCleanToolBrand(rawTitle: string): { term: string; caseSensitive: boolean } | null {
  const short = rawTitle.split(/[:：]/)[0].trim();
  if (!short || short.length < 3 || short.length > 38) return null;
  // Loại bỏ ngoặc phụ nếu có (vd "ToolName (v2)" -> "ToolName")
  const cleaned = short.replace(/\s*\([^)]*\)\s*$/, '').trim();
  if (cleaned.length < 3) return null;

  const isMultiWord = /\s/.test(cleaned);
  const lower = cleaned.toLowerCase();

  if (!isMultiWord) {
    if (AMBIGUOUS_SINGLE_WORD_STOPLIST.has(lower)) return null;
    // Từ đơn viết thường toàn bộ và không chứa chữ số/gạch nối -> chỉ nhận nếu nằm trong allowlist an toàn
    const isAllLowerAlpha = /^[a-z]+$/.test(cleaned);
    if (isAllLowerAlpha && cleaned.length <= 5 && !SAFE_LOWERCASE_IDENTIFIERS.has(cleaned)) {
      return null;
    }
    // Tên đơn ngắn (<= 5 ký tự) bắt buộc khớp đúng chữ hoa/thường để không bao giờ bắt nhầm từ thường
    const caseSensitive = cleaned.length <= 5 || /[A-Z].*[A-Z]|[0-9]/.test(cleaned);
    return { term: cleaned, caseSensitive };
  }

  return { term: cleaned, caseSensitive: false };
}

export function buildEntityLexicon(params: {
  lang: SupportedLanguage;
  resources: Resource[];
  meta: ResourceMetaDict;
  categories: CategoryInfo[];
  companies: TechCompany[];
  guides: Guide[];
  guideTr: GuideTranslationDict;
}): CompiledLexicon {
  const { lang, resources, meta, categories, companies, guides, guideTr } = params;
  const candidateMap = new Map<string, LexiconEntry>();

  const register = (term: string, canonicalHref: string, priority: number, caseSensitive: boolean) => {
    const trimmed = term.trim();
    if (!trimmed || trimmed.length < 3) return;
    if (!isLanguagePure(trimmed, lang)) return;
    // Với cụm thuần CJK không có khoảng trắng, yêu cầu tối thiểu 3 ký tự Hán để tránh khớp âm tiết lẻ
    if (CJK_RE.test(trimmed) && !/[A-Za-z0-9]/.test(trimmed) && trimmed.length < 3) return;

    const key = `${trimmed.toLowerCase()}::${caseSensitive ? 'CS' : 'CI'}`;
    const existing = candidateMap.get(key);
    if (!existing || priority > existing.priority) {
      candidateMap.set(key, { term: trimmed, canonicalHref, priority, caseSensitive });
    }
  };

  // 1. Khái niệm chiến lược & Pillar Hubs
  for (const concept of STRATEGIC_CONCEPTS) {
    for (const phrase of concept.terms[lang] || []) {
      register(phrase, concept.href, concept.priority, false);
    }
  }

  // 2. Danh mục (/danh-muc/:slug) & Lĩnh vực (/linh-vuc/:slug)
  for (const cat of categories) {
    const tr = CATEGORY_TRANSLATIONS[cat.slug];
    const name = lang === 'vi' ? cat.name : tr?.name?.[lang] || '';
    if (name && name.length >= 6) {
      register(name, `/danh-muc/${cat.slug}`, 70, false);
    }
  }
  for (const dom of DOMAIN_OPTIONS) {
    const tr = DOMAIN_TRANSLATIONS[dom.key];
    const name = lang === 'vi' ? dom.name : tr?.name?.[lang] || '';
    const shortLabel = lang === 'vi' ? dom.shortLabel : tr?.shortLabel?.[lang] || '';
    if (name && name.length >= 6) register(name, `/linh-vuc/${dom.slug}`, 72, false);
    if (shortLabel && shortLabel.length >= 6) register(shortLabel, `/linh-vuc/${dom.slug}`, 71, false);
  }

  // 3. Tên 1.127 công cụ (/san-pham/:slug) — sắp theo sao tăng dần để công cụ nhiều sao hơn ghi đè nếu trùng tên ngắn
  const sortedTools = [...resources].sort((a, b) => (a.stars || 0) - (b.stars || 0));
  for (const r of sortedTools) {
    const canonicalSlug = resolveCanonicalToolSlug(r.slug);
    const locTitle = lang === 'vi' ? r.title : meta[r.slug]?.title || r.title;
    const brand = extractCleanToolBrand(locTitle);
    if (brand) {
      const starBonus = Math.min(8, Math.log10(1 + (r.stars || 0)));
      register(brand.term, `/san-pham/${canonicalSlug}`, 92 + starBonus, brand.caseSensitive);
    }
  }

  // 4. Các bài hướng dẫn có liên kết công cụ đặc trưng (/huong-dan/:slug)
  for (const g of guides) {
    const tr = lang === 'vi' ? g : { ...g, ...guideTr[g.slug] };
    if (tr.title && tr.title.length >= 14 && tr.title.length <= 72) {
      register(tr.title, `/huong-dan/${g.slug}`, 95, false);
    }
  }

  // 5. Doanh nghiệp công nghệ tiêu biểu tại Việt Nam (/san-cong-ty/:slug)
  for (const c of companies) {
    if (!c.featured && c.companySize !== 'Enterprise (1,000+)') continue;
    const displayName = getTechCompanyDisplayName(c, lang).trim();
    if (displayName.length < 4 || displayName.length > 36) continue;
    if (!/\s/.test(displayName) && AMBIGUOUS_SINGLE_WORD_STOPLIST.has(displayName.toLowerCase())) {
      continue;
    }
    register(displayName, `/san-cong-ty/${c.slug}`, c.featured ? 86 : 83, true);
  }

  // Đóng gói vào cây tiền tố theo ký tự viết thường
  const root: TrieNode = { children: new Map() };
  let entryCount = 0;
  for (const entry of candidateMap.values()) {
    const lower = entry.term.toLowerCase();
    let node = root;
    for (let i = 0; i < lower.length; i += 1) {
      const ch = lower[i];
      let next = node.children.get(ch);
      if (!next) {
        next = { children: new Map() };
        node.children.set(ch, next);
      }
      node = next;
    }
    if (!node.entries) node.entries = [];
    node.entries.push(entry);
    entryCount += 1;
  }

  return { lang, root, entryCount };
}

function isNonCjkWordChar(ch: string): boolean {
  if (!ch) return false;
  if (CJK_RE.test(ch)) return false;
  return /[\p{L}\p{N}_]/u.test(ch);
}

function hasCleanBoundaries(text: string, start: number, end: number, matchedTerm: string): boolean {
  const prev = start > 0 ? text[start - 1] : '';
  const next = end < text.length ? text[end] : '';
  const afterNext = end + 1 < text.length ? text[end + 1] : '';

  const startsWithCjk = CJK_RE.test(matchedTerm[0]);
  const endsWithCjk = CJK_RE.test(matchedTerm[matchedTerm.length - 1]);

  if (!startsWithCjk) {
    if (isNonCjkWordChar(prev)) return false;
    // Không khớp bên trong URL (/ollama), flag (--ollama), email (@ollama), tên file (.ollama)
    if (prev === '/' || prev === '@' || prev === '-' || prev === '.') return false;
  }

  if (!endsWithCjk) {
    if (isNonCjkWordChar(next)) return false;
    if (next === '/' || next === '-' || next === '@') return false;
    // Cho phép dấu chấm kết câu ("cài đặt Ollama."), nhưng chặn tên miền/file ("ollama.com", "ollama.py")
    if (next === '.' && isNonCjkWordChar(afterNext)) return false;
  }

  return true;
}

interface TextMatchSpan {
  start: number;
  end: number;
  entry: LexiconEntry;
}

/** Quét một đoạn văn bản thuần bằng Trie (Longest-Match-First), trả về các vị trí khớp không chồng lấp. */
function findMatchesInPlainText(
  text: string,
  lexicon: CompiledLexicon,
  seenTargets: Set<string>,
  remainingBudget: number
): TextMatchSpan[] {
  if (remainingBudget <= 0 || text.length < 3) return [];
  const lower = text.toLowerCase();
  const spans: TextMatchSpan[] = [];
  let i = 0;

  while (i < text.length && spans.length < remainingBudget) {
    // Nhảy nhanh qua vị trí nằm giữa một từ Latin/Việt để tiết kiệm chu kỳ quét
    if (i > 0 && !CJK_RE.test(text[i]) && isNonCjkWordChar(text[i - 1]) && isNonCjkWordChar(text[i])) {
      i += 1;
      continue;
    }

    let node: TrieNode | undefined = lexicon.root;
    let bestEnd = -1;
    let bestEntry: LexiconEntry | null = null;

    for (let j = i; j < lower.length; j += 1) {
      node = node.children.get(lower[j]);
      if (!node) break;
      if (node.entries) {
        const end = j + 1;
        const rawSlice = text.slice(i, end);
        for (const cand of node.entries) {
          if (seenTargets.has(cand.canonicalHref)) continue;
          if (cand.caseSensitive && rawSlice !== cand.term) continue;
          if (!hasCleanBoundaries(text, i, end, rawSlice)) continue;
          // Longest-match-first: độ dài lớn hơn luôn thắng; cùng độ dài xét priority
          if (end > bestEnd || (end === bestEnd && (!bestEntry || cand.priority > bestEntry.priority))) {
            bestEnd = end;
            bestEntry = cand;
          }
        }
      }
    }

    if (bestEntry && bestEnd > i) {
      spans.push({ start: i, end: bestEnd, entry: bestEntry });
      seenTargets.add(bestEntry.canonicalHref);
      i = bestEnd;
    } else {
      i += 1;
    }
  }

  return spans;
}

const FORBIDDEN_HTML_TAGS = new Set([
  'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'code', 'pre', 'kbd', 'samp',
  'script', 'style', 'button', 'strong', 'b', 'th', 'dt', 'figcaption',
]);

const ALLOWED_PROSE_CONTAINERS = new Set(['p', 'li', 'dd']);

const INTERNAL_ANCHOR_CLASS =
  'text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-800 hover:decoration-brand-600 font-medium';

/**
 * Tự động gắn liên kết ngữ cảnh an toàn vào chuỗi HTML (ví dụ Resource.content).
 * Bảo toàn 100% cấu trúc thẻ và thực thể HTML, chỉ chèn <a> trong văn xuôi của <p>, <li>, <dd>.
 */
export function injectContextualLinksHtml(
  html: string,
  options: {
    selfCanonicalPath: string;
    lang: SupportedLanguage;
    lexicon: CompiledLexicon;
    maxLinksTotal?: number;
    maxLinksPerBlock?: number;
  }
): { html: string; linkedPaths: string[] } {
  if (!html) return { html: '', linkedPaths: [] };
  const {
    selfCanonicalPath,
    lang,
    lexicon,
    maxLinksTotal = 4,
    maxLinksPerBlock = 2,
  } = options;

  const seenTargets = new Set<string>([selfCanonicalPath]);
  const linkedPaths: string[] = [];

  // Tách HTML thành danh sách token: comment | tag | text
  const tokens = html.match(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g);
  if (!tokens) return { html, linkedPaths };

  let forbiddenDepth = 0;
  let proseDepth = 0;
  let blockUsed = 0;
  const out: string[] = [];

  for (const tok of tokens) {
    if (tok.startsWith('<!--')) {
      out.push(tok);
      continue;
    }

    if (tok.startsWith('<')) {
      const m = tok.match(/^<\s*(\/?)\s*([a-zA-Z0-9-]+)([^>]*)>$/);
      if (!m) {
        out.push(tok);
        continue;
      }
      const isClosing = m[1] === '/';
      const tagName = m[2].toLowerCase();
      const isSelfClosing = !isClosing && (/\/\s*>$/.test(tok) || tagName === 'br' || tagName === 'hr' || tagName === 'img');

      if (!isSelfClosing) {
        if (FORBIDDEN_HTML_TAGS.has(tagName)) {
          forbiddenDepth = isClosing ? Math.max(0, forbiddenDepth - 1) : forbiddenDepth + 1;
        }
        if (ALLOWED_PROSE_CONTAINERS.has(tagName)) {
          if (isClosing) {
            proseDepth = Math.max(0, proseDepth - 1);
            blockUsed = 0;
          } else {
            proseDepth += 1;
            blockUsed = 0;
          }
        }
      }

      // Nếu bài viết đã có sẵn thẻ <a href="/..."> thủ công, ghi nhận để không lặp đích
      if (!isClosing && tagName === 'a') {
        const hrefMatch = tok.match(/\bhref=["']([^"']+)["']/i);
        if (hrefMatch && hrefMatch[1].startsWith('/')) {
          const cleanTarget = hrefMatch[1].replace(/^\/(?:en|zh)(?=\/|$)/, '') || '/';
          seenTargets.add(cleanTarget);
        }
      }

      out.push(tok);
      continue;
    }

    // Text node: chỉ quét khi đang trong <p>/<li>/<dd>, không nằm trong vùng cấm và còn ngân sách
    const remainingTotal = maxLinksTotal - linkedPaths.length;
    const remainingBlock = maxLinksPerBlock - blockUsed;
    const budget = Math.min(remainingTotal, remainingBlock);

    if (proseDepth > 0 && forbiddenDepth === 0 && budget > 0) {
      // Tránh quét cắt ngang HTML entities (như &amp; &quot;) bằng cách bỏ qua span đè lên &...;
      const spans = findMatchesInPlainText(tok, lexicon, seenTargets, budget);
      if (spans.length > 0) {
        let cursor = 0;
        let built = '';
        for (const sp of spans) {
          // Kiểm tra không nằm giữa ký hiệu HTML entity (&...;)
          const beforeAmp = tok.lastIndexOf('&', sp.start);
          const beforeSemi = tok.lastIndexOf(';', sp.start);
          if (beforeAmp > beforeSemi && tok.indexOf(';', sp.start) !== -1) {
            continue;
          }
          const matchedText = tok.slice(sp.start, sp.end);
          const href = localizeInternalHref(sp.entry.canonicalHref, lang);
          built += tok.slice(cursor, sp.start);
          built += `<a href="${href}" data-internal-link="true" class="${INTERNAL_ANCHOR_CLASS}">${matchedText}</a>`;
          cursor = sp.end;
          linkedPaths.push(sp.entry.canonicalHref);
          blockUsed += 1;
        }
        built += tok.slice(cursor);
        out.push(built);
        continue;
      }
    }

    out.push(tok);
  }

  return { html: out.join(''), linkedPaths };
}

/**
 * Rút trích danh sách cặp { term, href } khớp tự nhiên trong mảng đoạn văn thuần (cho React <Link> ở Guide & Company).
 */
export function extractInlineLinksFromTexts(
  texts: string[],
  options: {
    selfCanonicalPath: string;
    lexicon: CompiledLexicon;
    maxLinks?: number;
  }
): Array<{ term: string; href: string }> {
  const { selfCanonicalPath, lexicon, maxLinks = 4 } = options;
  const seenTargets = new Set<string>([selfCanonicalPath]);
  const results: Array<{ term: string; href: string }> = [];

  for (const text of texts) {
    if (!text || results.length >= maxLinks) break;
    const spans = findMatchesInPlainText(text, lexicon, seenTargets, maxLinks - results.length);
    for (const sp of spans) {
      results.push({
        term: text.slice(sp.start, sp.end),
        href: sp.entry.canonicalHref,
      });
    }
  }
  return results;
}

// ============================================================================
// 4. Tầng 2: Engine Vector Thưa TF-IDF & Bộ giải Đồ thị Cân bằng Bậc vào
// ============================================================================

interface WeightedText {
  text: string;
  weight: number;
}

interface SparseTfIdfCorpus {
  vectors: Array<Map<number, number>>;
  inverted: Map<number, Array<{ docIdx: number; weight: number }>>;
}

function tokenizeText(raw: string): string[] {
  if (!raw) return [];
  const plain = raw.replace(/<[^>]+>/g, ' ').toLowerCase();
  const tokens: string[] = [];

  // Token từ chữ Latin / tiếng Việt có dấu / chữ số
  const wordMatches = plain.match(/[\p{L}\p{N}#+.-]{2,}/gu);
  if (wordMatches) {
    for (const w of wordMatches) {
      if (CJK_RE.test(w)) continue;
      const trimmed = w.replace(/^[.-]+|[.-]+$/g, '');
      if (trimmed.length >= 2 && !TOKEN_STOPWORDS.has(trimmed) && !/^\d+$/.test(trimmed)) {
        tokens.push(trimmed);
      }
    }
  }

  // CJK 2-grams (nếu có)
  const cjkRuns = plain.match(/[\u4e00-\u9fff]{2,}/g);
  if (cjkRuns) {
    for (const run of cjkRuns) {
      for (let i = 0; i < run.length - 1; i += 1) {
        tokens.push(run.slice(i, i + 2));
      }
    }
  }

  return tokens;
}

function buildTfIdfCorpus(docs: WeightedText[][]): SparseTfIdfCorpus {
  const N = docs.length;
  const vocab = new Map<string, number>();
  const docTermFreqs: Array<Map<number, number>> = [];
  const df = new Map<number, number>();

  for (const fields of docs) {
    const tf = new Map<number, number>();
    for (const { text, weight } of fields) {
      for (const tok of tokenizeText(text)) {
        let termId = vocab.get(tok);
        if (termId === undefined) {
          termId = vocab.size;
          vocab.set(tok, termId);
        }
        tf.set(termId, (tf.get(termId) || 0) + weight);
      }
    }
    for (const termId of tf.keys()) {
      df.set(termId, (df.get(termId) || 0) + 1);
    }
    docTermFreqs.push(tf);
  }

  const maxDf = Math.max(3, Math.floor(N * 0.6));
  const idf = new Map<number, number>();
  for (const [termId, count] of df) {
    if (count > maxDf) continue;
    idf.set(termId, Math.log(1 + N / (1 + count)));
  }

  const vectors: Array<Map<number, number>> = [];
  const inverted = new Map<number, Array<{ docIdx: number; weight: number }>>();

  for (let docIdx = 0; docIdx < N; docIdx += 1) {
    const tf = docTermFreqs[docIdx];
    const vec = new Map<number, number>();
    let normSq = 0;
    for (const [termId, freq] of tf) {
      const idfVal = idf.get(termId);
      if (!idfVal) continue;
      const w = (1 + Math.log(freq)) * idfVal;
      vec.set(termId, w);
      normSq += w * w;
    }
    const norm = Math.sqrt(normSq) || 1;
    // Chỉ giữ tối đa 32 đặc trưng mạnh nhất mỗi tài liệu để tăng tốc nhân ma trận thưa
    const topEntries = [...vec.entries()]
      .map(([termId, w]) => [termId, w / norm] as const)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 32);

    const normalizedVec = new Map<number, number>();
    for (const [termId, w] of topEntries) {
      normalizedVec.set(termId, w);
      let post = inverted.get(termId);
      if (!post) {
        post = [];
        inverted.set(termId, post);
      }
      post.push({ docIdx, weight: w });
    }
    vectors.push(normalizedVec);
  }

  return { vectors, inverted };
}

function queryTfIdfSimilarities(corpus: SparseTfIdfCorpus, docIdx: number): Map<number, number> {
  const scores = new Map<number, number>();
  const vec = corpus.vectors[docIdx];
  for (const [termId, w] of vec) {
    const postings = corpus.inverted.get(termId);
    if (!postings) continue;
    for (const p of postings) {
      if (p.docIdx === docIdx) continue;
      scores.set(p.docIdx, (scores.get(p.docIdx) || 0) + w * p.weight);
    }
  }
  return scores;
}

function queryExternalVectorAgainstCorpus(
  corpus: SparseTfIdfCorpus,
  queryVec: Map<number, number>
): Map<number, number> {
  const scores = new Map<number, number>();
  for (const [termId, w] of queryVec) {
    const postings = corpus.inverted.get(termId);
    if (!postings) continue;
    for (const p of postings) {
      scores.set(p.docIdx, (scores.get(p.docIdx) || 0) + w * p.weight);
    }
  }
  return scores;
}

export interface BalancedGraphStats {
  nodeCount: number;
  outDegree: number;
  minInDegree: number;
  medianInDegree: number;
  maxInDegree: number;
  zeroInDegreeCount: number;
}

/**
 * Bộ giải Đồ thị có hướng cân bằng bậc vào (Soft In-Degree Regularization + Zero-Orphan Rescue).
 */
export function solveBalancedDirectedGraph(params: {
  nodeIds: string[];
  outDegree: number;
  minInDegree: number;
  lambda: number;
  maxCandidates?: number;
  getCandidates: (uIdx: number) => Array<{ vIdx: number; score: number }>;
}): { adj: number[][]; inDegrees: number[]; stats: BalancedGraphStats } {
  const {
    nodeIds,
    outDegree,
    minInDegree,
    lambda,
    maxCandidates = 48,
    getCandidates,
  } = params;
  const N = nodeIds.length;
  if (N === 0) {
    return {
      adj: [],
      inDegrees: [],
      stats: {
        nodeCount: 0,
        outDegree,
        minInDegree: 0,
        medianInDegree: 0,
        maxInDegree: 0,
        zeroInDegreeCount: 0,
      },
    };
  }

  const effectiveOut = Math.min(outDegree, Math.max(0, N - 1));
  const effectiveMinIn = Math.min(minInDegree, effectiveOut);

  const candidatesOf: Array<Array<{ vIdx: number; score: number }>> = new Array(N);
  const reverseCandidatesOf: Array<Array<{ uIdx: number; score: number }>> = Array.from(
    { length: N },
    () => []
  );
  const nicheScore = new Float64Array(N);

  for (let u = 0; u < N; u += 1) {
    const raw = getCandidates(u)
      .filter((c) => c.vIdx !== u && c.score > 0)
      .sort((a, b) => b.score - a.score || detHash01(nodeIds[a.vIdx]) - detHash01(nodeIds[b.vIdx]))
      .slice(0, maxCandidates);
    candidatesOf[u] = raw;

    let topSum = 0;
    for (let k = 0; k < Math.min(5, raw.length); k += 1) topSum += raw[k].score;
    nicheScore[u] = topSum;

    for (const c of raw) {
      reverseCandidatesOf[c.vIdx].push({ uIdx: u, score: c.score });
    }
  }

  // Xử lý các đỉnh ngách (ít ứng viên mạnh hơn) trước để chúng được chọn hàng xóm sát nghĩa nhất
  const order = Array.from({ length: N }, (_, i) => i).sort(
    (a, b) => nicheScore[a] - nicheScore[b] || detHash01(nodeIds[a]) - detHash01(nodeIds[b])
  );

  const adj: number[][] = Array.from({ length: N }, () => []);
  const inDegrees = new Array<number>(N).fill(0);

  // Pha 1: Tham lam có phạt bậc vào mềm ln(1 + inDegree)
  for (const u of order) {
    const cands = candidatesOf[u];
    const scored = cands.map((c) => ({
      vIdx: c.vIdx,
      eff:
        c.score -
        lambda * Math.log(1 + inDegrees[c.vIdx]) +
        1e-4 * detHash01(`${nodeIds[u]}->${nodeIds[c.vIdx]}`),
    }));
    scored.sort((a, b) => b.eff - a.eff);

    const chosen: number[] = [];
    for (let k = 0; k < Math.min(effectiveOut, scored.length); k += 1) {
      const v = scored[k].vIdx;
      chosen.push(v);
      inDegrees[v] += 1;
    }

    // Nếu một đỉnh quá cô lập có ít hơn effectiveOut ứng viên trong top-48, bù tất định từ tập còn lại
    if (chosen.length < effectiveOut) {
      const chosenSet = new Set<number>([u, ...chosen]);
      const fallbacks = Array.from({ length: N }, (_, idx) => idx)
        .filter((idx) => !chosenSet.has(idx))
        .sort(
          (a, b) =>
            inDegrees[a] - inDegrees[b] ||
            detHash01(`${nodeIds[u]}~${nodeIds[a]}`) - detHash01(`${nodeIds[u]}~${nodeIds[b]}`)
        );
      for (const fb of fallbacks) {
        if (chosen.length >= effectiveOut) break;
        chosen.push(fb);
        inDegrees[fb] += 1;
      }
    }

    adj[u] = chosen;
  }

  // Pha 2: Cứu trợ Zero-Orphan / Under-Linked (đảm bảo mọi trang nhận ít nhất effectiveMinIn liên kết)
  const underLinked = Array.from({ length: N }, (_, i) => i)
    .filter((i) => inDegrees[i] < effectiveMinIn)
    .sort((a, b) => inDegrees[a] - inDegrees[b] || detHash01(nodeIds[a]) - detHash01(nodeIds[b]));

  for (const w of underLinked) {
    // Kết hợp cả danh sách những ai coi w là ứng viên VÀ những ai w coi là ứng viên gần nhất
    const donorMap = new Map<number, number>();
    for (const rev of reverseCandidatesOf[w]) {
      donorMap.set(rev.uIdx, Math.max(donorMap.get(rev.uIdx) || 0, rev.score));
    }
    for (const fwd of candidatesOf[w]) {
      donorMap.set(fwd.vIdx, Math.max(donorMap.get(fwd.vIdx) || 0, fwd.score * 0.9));
    }

    const donors = [...donorMap.entries()]
      .sort(
        (a, b) =>
          b[1] - a[1] ||
          detHash01(`${nodeIds[a[0]]}=>${nodeIds[w]}`) - detHash01(`${nodeIds[b[0]]}=>${nodeIds[w]}`)
      )
      .map(([uIdx]) => uIdx);

    for (const u of donors) {
      if (inDegrees[w] >= effectiveMinIn) break;
      const out = adj[u];
      if (out.includes(w) || out.length === 0) continue;

      // Tìm vị trí cuối cùng trong out[u] mà đích hiện tại đang dư bậc vào (> effectiveMinIn)
      let replacePos = -1;
      for (let pos = out.length - 1; pos >= Math.max(1, out.length - 2); pos -= 1) {
        if (inDegrees[out[pos]] > effectiveMinIn) {
          replacePos = pos;
          break;
        }
      }
      if (replacePos !== -1) {
        const dropped = out[replacePos];
        out[replacePos] = w;
        inDegrees[dropped] -= 1;
        inDegrees[w] += 1;
      }
    }
  }

  const sortedIn = [...inDegrees].sort((a, b) => a - b);
  const stats: BalancedGraphStats = {
    nodeCount: N,
    outDegree: effectiveOut,
    minInDegree: sortedIn[0] ?? 0,
    medianInDegree: sortedIn[Math.floor(sortedIn.length / 2)] ?? 0,
    maxInDegree: sortedIn[sortedIn.length - 1] ?? 0,
    zeroInDegreeCount: sortedIn.filter((d) => d === 0).length,
  };

  return { adj, inDegrees, stats };
}

// ============================================================================
// 5. Xây dựng Toàn bộ Đồ thị Xuyên 4 Trụ cột (Canonical Site-Wide Link Graph)
// ============================================================================

const COMPANY_CAT_TO_DOMAIN: Record<TechCompanyCategorySlug, DomainKey> = {
  'software-outsourcing': 'lap-trinh-ai-it',
  'enterprise-erp-saas': 'quan-tri-nhan-su-phap-ly',
  'cloud-telecom-infra': 'lap-trinh-ai-it',
  'ai-data-analytics': 'du-lieu-phan-tich',
  'fintech-digital-finance': 'tai-chinh-ke-toan-ngan-hang',
  cybersecurity: 'lap-trinh-ai-it',
  'consumer-tech-superapp': 'marketing-ban-hang',
  'edtech-healthtech-proptech': 'giao-duc-nghien-cuu',
  'game-web3-digital-media': 'media-video-am-thanh',
  'hardware-iot-semiconductor': 'logistics-chuoi-cung-ung-xnk',
};

const COMPANY_CAT_TO_TOOL_CATEGORIES: Record<TechCompanyCategorySlug, string[]> = {
  'software-outsourcing': ['coding-agent-va-cach-lam-du-an', 'du-lieu-va-giao-dien-ung-dung'],
  'enterprise-erp-saas': ['quan-tri-doanh-nghiep-va-thuong-mai', 'workflow-va-ung-dung-truc-quan'],
  'cloud-telecom-infra': ['du-lieu-va-giao-dien-ung-dung', 'luu-tru-va-cong-cu-ca-nhan'],
  'ai-data-analytics': ['ai-tren-may-va-khong-gian-tro-chuyen', 'phan-tich-du-lieu-va-bi'],
  'fintech-digital-finance': ['tai-chinh-ke-toan-va-dau-tu', 'phan-tich-du-lieu-va-bi'],
  cybersecurity: ['luu-tru-va-cong-cu-ca-nhan', 'du-lieu-va-giao-dien-ung-dung'],
  'consumer-tech-superapp': ['marketing-crm-va-cham-soc-khach-hang', 'du-lieu-va-giao-dien-ung-dung'],
  'edtech-healthtech-proptech': ['giao-duc-va-nghien-cuu-khoa-hoc', 'tai-lieu-va-cong-viec-van-phong'],
  'game-web3-digital-media': ['thiet-ke-va-hinh-anh', 'am-thanh-va-video'],
  'hardware-iot-semiconductor': ['workflow-va-ung-dung-truc-quan', 'quan-tri-doanh-nghiep-va-thuong-mai'],
};

const AI_TOOL_CATEGORY_SLUGS = new Set([
  'ai-tren-may-va-khong-gian-tro-chuyen',
  'coding-agent-va-cach-lam-du-an',
  'skills-va-phuong-phap-lam-viec',
]);

const AI_KEYWORD_RE =
  /\b(llm|llms|gpt|claude|gemini|ollama|openrouter|vllm|rag|agent|agents|openai|deepseek|qwen|mistral|llama|model ai|ai model|prompt)\b/i;

export interface CanonicalSiteGraph {
  /** tool.slug -> danh sách 5 tool.slug liên quan cân bằng bậc vào */
  toolToTools: Map<string, string[]>;
  /** tool.slug -> danh sách tối đa 3 guide.slug liên quan */
  toolToGuides: Map<string, string[]>;
  /** tool.slug -> danh sách tối đa 2 domain.slug liên quan */
  toolToDomains: Map<string, DomainKey[]>;
  /** tool.slug -> danh sách tối đa 3 company.slug liên quan */
  toolToCompanies: Map<string, string[]>;
  /** tool.slug -> có gắn cầu nối sang /thi-truong-ai không */
  toolAiMarket: Set<string>;

  /** company.slug -> danh sách 4 company.slug liên quan cân bằng bậc vào */
  companyToCompanies: Map<string, string[]>;
  /** company.slug -> domain.slug phù hợp nhất */
  companyToDomain: Map<string, DomainKey>;
  /** company.slug -> danh sách tối đa 4 tool.slug liên quan */
  companyToTools: Map<string, string[]>;
  /** company.slug -> danh sách tối đa 2 guide.slug liên quan */
  companyToGuides: Map<string, string[]>;
  /** company.slug -> có gắn cầu nối sang /thi-truong-ai không */
  companyAiMarket: Set<string>;

  /** guide.slug -> danh sách 4 guide.slug tiếp theo / cùng lộ trình cân bằng bậc vào */
  guideToGuides: Map<string, string[]>;
  /** guide.slug -> danh sách tối đa 6 tool.slug (gồm cả khai báo tay + tự động khớp) */
  guideToTools: Map<string, string[]>;
  /** guide.slug -> danh sách tối đa 2 category.slug */
  guideToCategories: Map<string, string[]>;
  /** guide.slug -> danh sách tối đa 2 domain.slug */
  guideToDomains: Map<string, DomainKey[]>;
  /** guide.slug -> danh sách tối đa 3 company.slug */
  guideToCompanies: Map<string, string[]>;
  /** guide.slug -> có gắn cầu nối sang /thi-truong-ai không */
  guideAiMarket: Set<string>;

  /** category.slug -> liên kết chéo cho CategoryPage */
  categoryHubs: Map<
    string,
    { siblingCategories: string[]; domains: DomainKey[]; guides: string[] }
  >;
  /** domain.slug -> liên kết chéo cho DomainPage */
  domainHubs: Map<
    DomainKey,
    {
      siblingDomains: DomainKey[];
      categories: string[];
      guides: string[];
      companyCategorySlug: TechCompanyCategorySlug;
    }
  >;
  /** Liên kết chéo cho trang /thi-truong-ai và /thi-truong-ai/so-sanh */
  aiMarketHub: {
    tools: string[];
    guides: string[];
    categories: string[];
    companies: string[];
  };

  stats: {
    tools: BalancedGraphStats;
    companies: BalancedGraphStats;
    guides: BalancedGraphStats;
  };
}

let cachedGraphKey = '';
let cachedGraph: CanonicalSiteGraph | null = null;

export function buildCanonicalSiteGraph(params: {
  resources: Resource[];
  categories: CategoryInfo[];
  guides: Guide[];
  companies: TechCompany[];
  enMeta?: ResourceMetaDict;
}): CanonicalSiteGraph {
  const { resources, categories, guides, companies, enMeta = {} } = params;
  const cacheKey = `${resources.length}:${categories.length}:${guides.length}:${companies.length}:${resources[0]?.observed_at || ''}`;
  if (cachedGraph && cachedGraphKey === cacheKey) return cachedGraph;

  const catNameToSlug = new Map<string, string>(
    categories.map((c) => [c.name.toLowerCase(), c.slug])
  );
  const toolIdxBySlug = new Map<string, number>(resources.map((r, i) => [r.slug, i]));

  // --- A. Corpus hợp nhất (Unified Vocabulary) để có thể so khớp chéo Tool ↔ Guide ↔ Company ---
  const unifiedDocs: WeightedText[][] = [];

  for (const r of resources) {
    const enTr = enMeta[r.slug];
    const fact = getRepoFact(r);
    unifiedDocs.push([
      { text: `${r.title} ${enTr?.title || ''}`, weight: 3.0 },
      { text: `${r.need} ${r.category} ${(r.tags || []).join(' ')} ${(fact?.t || []).join(' ')} ${fact?.l || ''}`, weight: 2.5 },
      { text: `${r.excerpt} ${enTr?.excerpt || ''}`, weight: 1.6 },
      { text: r.requirements || '', weight: 0.7 },
    ]);
  }
  const guideOffset = resources.length;
  for (const g of guides) {
    const stepTitles = (g.stepDetails?.length ? g.stepDetails : g.steps)
      .map((s) => s.title)
      .join(' ');
    unifiedDocs.push([
      { text: g.title, weight: 3.0 },
      { text: `${(g.tools || []).join(' ')} ${(g.relatedResourceSlugs || []).join(' ')} ${g.track || ''} ${g.outcomeTag || ''}`, weight: 2.8 },
      { text: g.excerpt, weight: 1.6 },
      { text: `${stepTitles} ${g.prerequisites || ''}`, weight: 0.9 },
    ]);
  }
  const companyOffset = guideOffset + guides.length;
  for (const c of companies) {
    unifiedDocs.push([
      { text: `${c.name} ${c.nameEn || ''}`, weight: 2.2 },
      { text: `${c.techDomains.join(' ')} ${c.tags.join(' ')} ${c.solutions.join(' ')} ${c.solutionsEn.join(' ')}`, weight: 3.0 },
      { text: `${c.category} ${c.categoryEn} ${c.tagline} ${c.taglineEn}`, weight: 1.6 },
      { text: `${c.excerpt} ${c.excerptEn}`, weight: 1.0 },
    ]);
  }

  const unifiedCorpus = buildTfIdfCorpus(unifiedDocs);

  // Tách corpus con cho từng nhóm để truy vấn nhanh trong nội bộ nhóm
  const toolCorpus: SparseTfIdfCorpus = {
    vectors: unifiedCorpus.vectors.slice(0, resources.length),
    inverted: new Map(),
  };
  const guideCorpus: SparseTfIdfCorpus = {
    vectors: unifiedCorpus.vectors.slice(guideOffset, companyOffset),
    inverted: new Map(),
  };
  const companyCorpus: SparseTfIdfCorpus = {
    vectors: unifiedCorpus.vectors.slice(companyOffset),
    inverted: new Map(),
  };

  for (let i = 0; i < resources.length; i += 1) {
    for (const [termId, w] of toolCorpus.vectors[i]) {
      let post = toolCorpus.inverted.get(termId);
      if (!post) {
        post = [];
        toolCorpus.inverted.set(termId, post);
      }
      post.push({ docIdx: i, weight: w });
    }
  }
  for (let i = 0; i < guides.length; i += 1) {
    for (const [termId, w] of guideCorpus.vectors[i]) {
      let post = guideCorpus.inverted.get(termId);
      if (!post) {
        post = [];
        guideCorpus.inverted.set(termId, post);
      }
      post.push({ docIdx: i, weight: w });
    }
  }
  for (let i = 0; i < companies.length; i += 1) {
    for (const [termId, w] of companyCorpus.vectors[i]) {
      let post = companyCorpus.inverted.get(termId);
      if (!post) {
        post = [];
        companyCorpus.inverted.set(termId, post);
      }
      post.push({ docIdx: i, weight: w });
    }
  }

  // --- B. Đồ thị 1: Tool → Tool (1.127 đỉnh, K = 5, minInDegree = 3) ---
  const toolActiveBonus = resources.map((r) => {
    const fact = getRepoFact(r);
    if (!fact?.p || fact.a) return 0;
    const days = Math.round((Date.parse(REPO_FACTS_DATE) - Date.parse(fact.p)) / 86400000);
    return days >= 0 && days <= 182 ? 0.45 : 0.1;
  });
  const toolStarBonus = resources.map((r) => Math.min(0.45, Math.log10(1 + (r.stars || 0)) * 0.09));
  const byCategoryTools = new Map<string, number[]>();
  const byNeedTools = new Map<string, number[]>();
  for (let i = 0; i < resources.length; i += 1) {
    const r = resources[i];
    byCategoryTools.set(r.category, [...(byCategoryTools.get(r.category) || []), i]);
    byNeedTools.set(r.need, [...(byNeedTools.get(r.need) || []), i]);
  }

  const toolGraph = solveBalancedDirectedGraph({
    nodeIds: resources.map((r) => r.slug),
    outDegree: 5,
    minInDegree: 3,
    lambda: 2.3,
    getCandidates(uIdx) {
      const u = resources[uIdx];
      const sims = queryTfIdfSimilarities(toolCorpus, uIdx);
      const pool = new Set<number>([
        ...sims.keys(),
        ...(byCategoryTools.get(u.category) || []),
        ...(byNeedTools.get(u.need) || []),
      ]);
      const uCore = new Set(u.coreDomains || []);
      const uDom = new Set(u.domains || []);
      const uLang = getRepoFact(u)?.l || '';

      const list: Array<{ vIdx: number; score: number }> = [];
      for (const vIdx of pool) {
        if (vIdx === uIdx) continue;
        const v = resources[vIdx];
        let score = (sims.get(vIdx) || 0) * 6.5;
        if (v.need === u.need) score += 2.8;
        if (v.category === u.category) score += 2.2;
        for (const cd of v.coreDomains || []) {
          if (uCore.has(cd)) score += 2.0;
        }
        for (const d of v.domains || []) {
          if (uDom.has(d)) score += 0.7;
        }
        if (uLang && getRepoFact(v)?.l === uLang) score += 0.5;
        if (score > 0.4) {
          score += toolActiveBonus[vIdx] + toolStarBonus[vIdx];
          list.push({ vIdx, score });
        }
      }
      return list;
    },
  });

  const toolToTools = new Map<string, string[]>();
  for (let i = 0; i < resources.length; i += 1) {
    toolToTools.set(
      resources[i].slug,
      toolGraph.adj[i].map((vIdx) => resources[vIdx].slug)
    );
  }

  // --- C. Đồ thị 2: Company → Company (1.000 đỉnh, K = 4, minInDegree = 2) ---
  const byCompanyCat = new Map<TechCompanyCategorySlug, number[]>();
  for (let i = 0; i < companies.length; i += 1) {
    const c = companies[i];
    byCompanyCat.set(c.categorySlug, [...(byCompanyCat.get(c.categorySlug) || []), i]);
  }
  const companyTechSets = companies.map(
    (c) => new Set([...c.techDomains, ...c.tags].map((x) => x.toLowerCase()))
  );

  const companyGraph = solveBalancedDirectedGraph({
    nodeIds: companies.map((c) => c.slug),
    outDegree: 4,
    minInDegree: 2,
    lambda: 2.2,
    getCandidates(uIdx) {
      const u = companies[uIdx];
      const sims = queryTfIdfSimilarities(companyCorpus, uIdx);
      const pool = new Set<number>([
        ...sims.keys(),
        ...(byCompanyCat.get(u.categorySlug) || []),
        ...(u.secondaryCategories || []).flatMap((sc) => byCompanyCat.get(sc) || []),
      ]);
      const uTech = companyTechSets[uIdx];
      const uSec = new Set(u.secondaryCategories || []);
      const uCities = new Set(u.cities);

      const list: Array<{ vIdx: number; score: number }> = [];
      for (const vIdx of pool) {
        if (vIdx === uIdx) continue;
        const v = companies[vIdx];
        let score = (sims.get(vIdx) || 0) * 6.0;
        if (v.categorySlug === u.categorySlug) score += 3.8;
        if (uSec.has(v.categorySlug) || v.secondaryCategories?.includes(u.categorySlug)) {
          score += 2.0;
        }
        let sharedTech = 0;
        for (const t of companyTechSets[vIdx]) {
          if (uTech.has(t)) sharedTech += 1;
        }
        score += Math.min(3.2, sharedTech * 0.8);
        if (v.companyType === u.companyType) score += 0.7;
        if (v.cities.some((ct) => uCities.has(ct))) score += 0.35;
        if (v.featured) score += 0.2;
        if (score > 0.5) list.push({ vIdx, score });
      }
      return list;
    },
  });

  const companyToCompanies = new Map<string, string[]>();
  for (let i = 0; i < companies.length; i += 1) {
    companyToCompanies.set(
      companies[i].slug,
      companyGraph.adj[i].map((vIdx) => companies[vIdx].slug)
    );
  }

  // --- D. Đồ thị 3: Guide → Guide (50 đỉnh, K = 4, minInDegree = 3) ---
  const diffRank: Record<string, number> = { beginner: 1, intermediate: 2, advanced: 3 };
  const guideToolSets = guides.map(
    (g) =>
      new Set([
        ...(g.relatedResourceSlugs || []).map(resolveCanonicalToolSlug),
        ...(g.tools || []).map((t) => t.toLowerCase()),
      ])
  );

  const guideGraph = solveBalancedDirectedGraph({
    nodeIds: guides.map((g) => g.slug),
    outDegree: 4,
    minInDegree: 3,
    lambda: 1.9,
    getCandidates(uIdx) {
      const u = guides[uIdx];
      const sims = queryTfIdfSimilarities(guideCorpus, uIdx);
      const uTools = guideToolSets[uIdx];
      const uRank = diffRank[u.difficulty || 'beginner'] || 1;
      const uAud = new Set(u.audience || []);

      const list: Array<{ vIdx: number; score: number }> = [];
      for (let vIdx = 0; vIdx < guides.length; vIdx += 1) {
        if (vIdx === uIdx) continue;
        const v = guides[vIdx];
        let score = (sims.get(vIdx) || 0) * 6.0;
        if (u.track && v.track === u.track) {
          score += 3.2;
          const vRank = diffRank[v.difficulty || 'beginner'] || 1;
          // Ưu tiên bài nâng cấp độ khó tiếp theo trên cùng lộ trình (beginner -> intermediate -> advanced)
          if (vRank === uRank + 1) score += 1.6;
          else if (vRank === uRank) score += 0.9;
        }
        for (const t of guideToolSets[vIdx]) {
          if (uTools.has(t)) score += 2.2;
        }
        for (const a of v.audience || []) {
          if (uAud.has(a)) score += 0.5;
        }
        if (v.isFlagship) score += 0.3;
        if (score > 0.1) list.push({ vIdx, score });
      }
      return list;
    },
  });

  const guideToGuides = new Map<string, string[]>();
  for (let i = 0; i < guides.length; i += 1) {
    guideToGuides.set(
      guides[i].slug,
      guideGraph.adj[i].map((vIdx) => guides[vIdx].slug)
    );
  }

  // --- E. Cầu nối Xuyên Trụ cột: Tool ↔ Guide (hai chiều, cân bằng bậc vào) ---
  const guideInFromTools = new Array<number>(guides.length).fill(0);
  const toolInFromGuides = new Array<number>(resources.length).fill(0);
  const guideToTools = new Map<string, string[]>();
  const explicitToolGuides = new Map<string, number[]>();

  // Chiều Guide -> Tool (tối đa 6 công cụ mỗi bài hướng dẫn)
  for (let gIdx = 0; gIdx < guides.length; gIdx += 1) {
    const g = guides[gIdx];
    const chosenIdxs: number[] = [];
    const seen = new Set<number>();

    // 1. Giữ nguyên mọi công cụ đã khai báo thủ công trong relatedResourceSlugs
    for (const rawSlug of g.relatedResourceSlugs || []) {
      const cSlug = resolveCanonicalToolSlug(rawSlug);
      const tIdx = toolIdxBySlug.get(cSlug);
      if (tIdx !== undefined && !seen.has(tIdx)) {
        seen.add(tIdx);
        chosenIdxs.push(tIdx);
        toolInFromGuides[tIdx] += 1;
        explicitToolGuides.set(cSlug, [...(explicitToolGuides.get(cSlug) || []), gIdx]);
      }
    }

    // 2. Tự động khớp thêm công cụ nhắc trong guide.tools hoặc sát nghĩa TF-IDF nhất (lên tới 5-6 công cụ)
    const toolNameLower = (g.tools || []).map((t) => t.toLowerCase().trim());
    const sims = queryExternalVectorAgainstCorpus(toolCorpus, guideCorpus.vectors[gIdx]);
    const cands: Array<{ tIdx: number; score: number }> = [];

    for (let tIdx = 0; tIdx < resources.length; tIdx += 1) {
      if (seen.has(tIdx)) continue;
      const r = resources[tIdx];
      const shortLower = r.title.split(/[:：]/)[0].trim().toLowerCase();
      let score = (sims.get(tIdx) || 0) * 7.0;
      if (toolNameLower.some((tn) => tn === shortLower || tn === r.slug || (tn.length >= 4 && shortLower.includes(tn)))) {
        score += 12.0;
      }
      if (score > 0.9) {
        const eff =
          score -
          0.9 * Math.log(1 + toolInFromGuides[tIdx]) +
          toolActiveBonus[tIdx] +
          1e-4 * detHash01(`${g.slug}->${r.slug}`);
        cands.push({ tIdx, score: eff });
      }
    }
    cands.sort((a, b) => b.score - a.score);
    const targetCount = Math.max(chosenIdxs.length, Math.min(6, Math.max(4, chosenIdxs.length + 2)));
    for (const c of cands) {
      if (chosenIdxs.length >= targetCount) break;
      chosenIdxs.push(c.tIdx);
      seen.add(c.tIdx);
      toolInFromGuides[c.tIdx] += 1;
    }

    guideToTools.set(
      g.slug,
      chosenIdxs.map((idx) => resources[idx].slug)
    );
  }

  // Chiều Tool -> Guide (tối đa 3 bài hướng dẫn mỗi công cụ)
  const toolToGuides = new Map<string, string[]>();
  for (let tIdx = 0; tIdx < resources.length; tIdx += 1) {
    const r = resources[tIdx];
    const shortLower = r.title.split(/[:：]/)[0].trim().toLowerCase();
    const explicit = [...(explicitToolGuides.get(r.slug) || [])].sort((a, b) => {
      const ga = guides[a];
      const gb = guides[b];
      const aDirect = Number(
        ga.slug.includes(r.slug) || ga.title.toLowerCase().includes(shortLower)
      );
      const bDirect = Number(
        gb.slug.includes(r.slug) || gb.title.toLowerCase().includes(shortLower)
      );
      return bDirect - aDirect;
    });
    const chosen = [...explicit];
    const seen = new Set<number>(chosen);
    for (const gIdx of chosen) guideInFromTools[gIdx] += 1;

    if (chosen.length < 3) {
      const sims = queryExternalVectorAgainstCorpus(guideCorpus, toolCorpus.vectors[tIdx]);
      const cands: Array<{ gIdx: number; eff: number }> = [];

      for (let gIdx = 0; gIdx < guides.length; gIdx += 1) {
        if (seen.has(gIdx)) continue;
        const g = guides[gIdx];
        let score = (sims.get(gIdx) || 0) * 7.5;
        if (guideToTools.get(g.slug)?.includes(r.slug)) score += 6.0;
        if ((g.tools || []).some((tn) => tn.toLowerCase().includes(shortLower) && shortLower.length >= 4)) {
          score += 5.0;
        }
        // Khớp theo nhóm chuyên mục ↔ track hướng dẫn
        const cSlug = catNameToSlug.get(r.category.toLowerCase()) || '';
        if (
          (g.track === 'office-research' &&
            (cSlug.includes('tai-lieu') || cSlug.includes('giao-duc') || cSlug.includes('ghi-chu') || cSlug.includes('phan-tich'))) ||
          (g.track === 'automation' &&
            (cSlug.includes('workflow') || cSlug.includes('ai-tren-may') || cSlug.includes('marketing'))) ||
          ((g.track === 'project' || g.track === 'starter') &&
            (cSlug.includes('coding-agent') || cSlug.includes('skills') || cSlug.includes('du-lieu-va-giao-dien')))
        ) {
          score += 1.4;
        }

        if (score >= 1.35) {
          const eff =
            score -
            1.1 * Math.log(1 + guideInFromTools[gIdx]) +
            1e-4 * detHash01(`${r.slug}=>${g.slug}`);
          cands.push({ gIdx, eff });
        }
      }

      cands.sort((a, b) => b.eff - a.eff);
      for (const c of cands) {
        if (chosen.length >= 3) break;
        chosen.push(c.gIdx);
        guideInFromTools[c.gIdx] += 1;
      }
    }

    toolToGuides.set(
      r.slug,
      chosen.slice(0, 3).map((gIdx) => guides[gIdx].slug)
    );
  }

  // --- F. Cầu nối Tool ↔ Domain & Tech Company; Company ↔ Tool, Guide & Domain ---
  const toolToDomains = new Map<string, DomainKey[]>();
  const toolAiMarket = new Set<string>();
  for (const r of resources) {
    const primaryDoms =
      r.coreDomains && r.coreDomains.length > 0
        ? (r.coreDomains as DomainKey[])
        : ((r.domains || []).slice(0, 1) as DomainKey[]);
    toolToDomains.set(r.slug, [...new Set(primaryDoms)].slice(0, 2));

    const cSlug = catNameToSlug.get(r.category.toLowerCase()) || '';
    if (AI_TOOL_CATEGORY_SLUGS.has(cSlug) || AI_KEYWORD_RE.test(`${r.title} ${r.excerpt}`)) {
      toolAiMarket.add(r.slug);
    }
  }

  const companyToDomain = new Map<string, DomainKey>();
  const companyToTools = new Map<string, string[]>();
  const companyToGuides = new Map<string, string[]>();
  const companyAiMarket = new Set<string>();
  const toolInFromCompanies = new Array<number>(resources.length).fill(0);
  const guideInFromCompanies = new Array<number>(guides.length).fill(0);

  for (let cIdx = 0; cIdx < companies.length; cIdx += 1) {
    const c = companies[cIdx];
    let domKey: DomainKey = COMPANY_CAT_TO_DOMAIN[c.categorySlug] || 'lap-trinh-ai-it';
    const blobLower = `${c.taglineEn} ${c.solutionsEn.join(' ')} ${c.tags.join(' ')}`.toLowerCase();
    if (c.categorySlug === 'edtech-healthtech-proptech' && /\b(health|medical|hospital|clinic|pharma|biotech)\b/.test(blobLower)) {
      domKey = 'y-te-suc-khoe';
    } else if (c.categorySlug === 'game-web3-digital-media' && /\b(design|3d|ui\/ux|creative|animation|studio)\b/.test(blobLower)) {
      domKey = 'thiet-ke-sang-tao';
    } else if (c.categorySlug === 'enterprise-erp-saas' && /\b(logistics|supply chain|warehouse|fleet|freight)\b/.test(blobLower)) {
      domKey = 'logistics-chuoi-cung-ung-xnk';
    }
    companyToDomain.set(c.slug, domKey);

    if (
      c.categorySlug === 'ai-data-analytics' ||
      c.secondaryCategories?.includes('ai-data-analytics') ||
      AI_KEYWORD_RE.test(`${c.techDomains.join(' ')} ${c.solutionsEn.join(' ')}`)
    ) {
      companyAiMarket.add(c.slug);
    }

    // Company -> 4 Tools cùng tech stack / ngành nghề
    const preferredToolCats = new Set(COMPANY_CAT_TO_TOOL_CATEGORIES[c.categorySlug] || []);
    const toolSims = queryExternalVectorAgainstCorpus(toolCorpus, companyCorpus.vectors[cIdx]);
    const toolCands: Array<{ tIdx: number; eff: number }> = [];

    for (const [tIdx, sim] of toolSims) {
      const r = resources[tIdx];
      const rCatSlug = catNameToSlug.get(r.category.toLowerCase()) || '';
      let score = sim * 7.0;
      if (preferredToolCats.has(rCatSlug)) score += 2.2;
      if (r.coreDomains?.includes(domKey)) score += 2.0;
      else if (r.domains?.includes(domKey)) score += 0.9;
      if (score > 1.1) {
        const eff =
          score -
          1.4 * Math.log(1 + toolInFromCompanies[tIdx]) +
          toolActiveBonus[tIdx] +
          1e-4 * detHash01(`${c.slug}->${r.slug}`);
        toolCands.push({ tIdx, eff });
      }
    }
    toolCands.sort((a, b) => b.eff - a.eff);
    const chosenTools = toolCands.slice(0, 4).map((x) => {
      toolInFromCompanies[x.tIdx] += 1;
      return resources[x.tIdx].slug;
    });
    companyToTools.set(c.slug, chosenTools);

    // Company -> 2 Guides phù hợp lĩnh vực
    const guideSims = queryExternalVectorAgainstCorpus(guideCorpus, companyCorpus.vectors[cIdx]);
    const guideCands: Array<{ gIdx: number; eff: number }> = [];
    for (let gIdx = 0; gIdx < guides.length; gIdx += 1) {
      const g = guides[gIdx];
      let score = (guideSims.get(gIdx) || 0) * 6.5;
      if (
        (domKey === 'lap-trinh-ai-it' && (g.track === 'project' || g.track === 'starter' || g.track === 'safety')) ||
        ((domKey === 'du-lieu-phan-tich' || domKey === 'giao-duc-nghien-cuu') && g.track === 'office-research') ||
        ((domKey === 'marketing-ban-hang' || domKey === 'quan-tri-nhan-su-phap-ly') && g.track === 'automation')
      ) {
        score += 1.8;
      }
      if (score > 0.8) {
        const eff =
          score -
          1.3 * Math.log(1 + guideInFromCompanies[gIdx]) +
          1e-4 * detHash01(`${c.slug}=>${g.slug}`);
        guideCands.push({ gIdx, eff });
      }
    }
    guideCands.sort((a, b) => b.eff - a.eff);
    companyToGuides.set(
      c.slug,
      guideCands.slice(0, 2).map((x) => {
        guideInFromCompanies[x.gIdx] += 1;
        return guides[x.gIdx].slug;
      })
    );
  }

  // Tool -> 3 Companies cùng mảng kỹ thuật (cân bằng bậc vào trên 1.000 công ty)
  const companyInFromTools = new Array<number>(companies.length).fill(0);
  const toolToCompanies = new Map<string, string[]>();
  for (let tIdx = 0; tIdx < resources.length; tIdx += 1) {
    const r = resources[tIdx];
    const rDoms = new Set(toolToDomains.get(r.slug) || []);
    const compSims = queryExternalVectorAgainstCorpus(companyCorpus, toolCorpus.vectors[tIdx]);
    const cands: Array<{ cIdx: number; eff: number }> = [];

    for (const [cIdx, sim] of compSims) {
      const c = companies[cIdx];
      const cDom = companyToDomain.get(c.slug);
      let score = sim * 7.0;
      if (cDom && rDoms.has(cDom)) score += 2.2;
      if (c.featured) score += 0.25;
      if (score > 1.2) {
        const eff =
          score -
          1.6 * Math.log(1 + companyInFromTools[cIdx]) +
          1e-4 * detHash01(`${r.slug}->${c.slug}`);
        cands.push({ cIdx, eff });
      }
    }
    cands.sort((a, b) => b.eff - a.eff);
    toolToCompanies.set(
      r.slug,
      cands.slice(0, 3).map((x) => {
        companyInFromTools[x.cIdx] += 1;
        return companies[x.cIdx].slug;
      })
    );
  }

  // Guide -> Categories, Domains, Companies & AI Market
  const guideToCategories = new Map<string, string[]>();
  const guideToDomains = new Map<string, DomainKey[]>();
  const guideToCompanies = new Map<string, string[]>();
  const guideAiMarket = new Set<string>();
  const companyInFromGuides = new Array<number>(companies.length).fill(0);

  for (let gIdx = 0; gIdx < guides.length; gIdx += 1) {
    const g = guides[gIdx];
    const linkedToolSlugs = guideToTools.get(g.slug) || [];
    const catFreq = new Map<string, number>();
    const domFreq = new Map<DomainKey, number>();

    for (const tSlug of linkedToolSlugs) {
      const tIdx = toolIdxBySlug.get(tSlug);
      if (tIdx === undefined) continue;
      const r = resources[tIdx];
      const cSlug = catNameToSlug.get(r.category.toLowerCase());
      if (cSlug) catFreq.set(cSlug, (catFreq.get(cSlug) || 0) + 1);
      for (const dk of toolToDomains.get(r.slug) || []) {
        domFreq.set(dk, (domFreq.get(dk) || 0) + 1);
      }
    }

    const topCats = [...catFreq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([slug]) => slug);
    const topDoms = [...domFreq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([dk]) => dk);

    guideToCategories.set(
      g.slug,
      topCats.length ? topCats : ['skills-va-phuong-phap-lam-viec']
    );
    guideToDomains.set(
      g.slug,
      topDoms.length ? topDoms : ['lap-trinh-ai-it']
    );

    if (
      AI_KEYWORD_RE.test(`${g.title} ${g.excerpt} ${(g.tools || []).join(' ')}`) ||
      linkedToolSlugs.some((s) => toolAiMarket.has(s))
    ) {
      guideAiMarket.add(g.slug);
    }

    const compSims = queryExternalVectorAgainstCorpus(companyCorpus, guideCorpus.vectors[gIdx]);
    const gDomSet = new Set(guideToDomains.get(g.slug) || []);
    const compCands: Array<{ cIdx: number; eff: number }> = [];
    for (let cIdx = 0; cIdx < companies.length; cIdx += 1) {
      const c = companies[cIdx];
      const cDom = companyToDomain.get(c.slug);
      let score = (compSims.get(cIdx) || 0) * 6.5;
      if (cDom && gDomSet.has(cDom)) score += 2.2;
      if (c.hiringFreshers) score += 0.3;
      if (score > 1.0) {
        const eff =
          score -
          1.5 * Math.log(1 + companyInFromGuides[cIdx]) +
          1e-4 * detHash01(`${g.slug}=>${c.slug}`);
        compCands.push({ cIdx, eff });
      }
    }
    compCands.sort((a, b) => b.eff - a.eff);
    guideToCompanies.set(
      g.slug,
      compCands.slice(0, 3).map((x) => {
        companyInFromGuides[x.cIdx] += 1;
        return companies[x.cIdx].slug;
      })
    );
  }

  // --- G. Hub Cross-Links cho CategoryPage (15), DomainPage (10) & AI Models Market ---
  const categoryHubs = new Map<
    string,
    { siblingCategories: string[]; domains: DomainKey[]; guides: string[] }
  >();
  for (let i = 0; i < categories.length; i += 1) {
    const cat = categories[i];
    const items = resources.filter((r) => r.category === cat.name);
    const domCount = new Map<DomainKey, number>();
    for (const r of items) {
      for (const dk of (r.coreDomains?.length ? r.coreDomains : r.domains) || []) {
        domCount.set(dk as DomainKey, (domCount.get(dk as DomainKey) || 0) + 1);
      }
    }
    const topDoms = [...domCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([dk]) => dk);

    // Chọn 3 danh mục anh em có giao thoa lĩnh vực gần nhất (xoay vòng cân bằng)
    const sibs = categories
      .filter((other) => other.slug !== cat.slug)
      .map((other, idx) => {
        const otherItems = resources.filter((r) => r.category === other.name);
        let overlap = 0;
        for (const r of otherItems) {
          if ((r.coreDomains || []).some((d) => topDoms.includes(d as DomainKey))) overlap += 1;
        }
        return {
          slug: other.slug,
          score: overlap / Math.max(1, otherItems.length) + 0.05 * ((idx + i) % 5),
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.slug);

    const catGuides = guides
      .filter((g) => guideToCategories.get(g.slug)?.includes(cat.slug))
      .slice(0, 3)
      .map((g) => g.slug);
    if (catGuides.length < 2) {
      for (const g of guides) {
        if (catGuides.length >= 2) break;
        if (!catGuides.includes(g.slug) && (guideToDomains.get(g.slug) || []).some((d) => topDoms.includes(d))) {
          catGuides.push(g.slug);
        }
      }
    }

    categoryHubs.set(cat.slug, {
      siblingCategories: sibs,
      domains: topDoms.slice(0, 2),
      guides: catGuides,
    });
  }

  const domainToCompanyCat: Record<DomainKey, TechCompanyCategorySlug> = {
    'tai-chinh-ke-toan-ngan-hang': 'fintech-digital-finance',
    'marketing-ban-hang': 'consumer-tech-superapp',
    'thiet-ke-sang-tao': 'game-web3-digital-media',
    'media-video-am-thanh': 'game-web3-digital-media',
    'giao-duc-nghien-cuu': 'edtech-healthtech-proptech',
    'quan-tri-nhan-su-phap-ly': 'enterprise-erp-saas',
    'du-lieu-phan-tich': 'ai-data-analytics',
    'y-te-suc-khoe': 'edtech-healthtech-proptech',
    'lap-trinh-ai-it': 'software-outsourcing',
    'logistics-chuoi-cung-ung-xnk': 'enterprise-erp-saas',
  };

  const domainHubs = new Map<
    DomainKey,
    {
      siblingDomains: DomainKey[];
      categories: string[];
      guides: string[];
      companyCategorySlug: TechCompanyCategorySlug;
    }
  >();

  for (let i = 0; i < DOMAIN_OPTIONS.length; i += 1) {
    const dom = DOMAIN_OPTIONS[i];
    const items = resources.filter((r) => r.domains?.includes(dom.key));
    const catCount = new Map<string, number>();
    for (const r of items) {
      const cSlug = catNameToSlug.get(r.category.toLowerCase());
      if (cSlug) catCount.set(cSlug, (catCount.get(cSlug) || 0) + 1);
    }
    const topCats = [...catCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([slug]) => slug);

    const sibDomains = DOMAIN_OPTIONS.filter((d) => d.key !== dom.key)
      .map((other, idx) => ({
        key: other.key,
        score: ((i * 3 + idx * 7) % DOMAIN_OPTIONS.length) + (other.key === 'du-lieu-phan-tich' ? 0.5 : 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.key);

    const domGuides = guides
      .filter((g) => guideToDomains.get(g.slug)?.includes(dom.key))
      .slice(0, 3)
      .map((g) => g.slug);

    domainHubs.set(dom.key, {
      siblingDomains: sibDomains,
      categories: topCats,
      guides: domGuides.length ? domGuides : guides.slice(0, 2).map((g) => g.slug),
      companyCategorySlug: domainToCompanyCat[dom.key],
    });
  }

  // AI Market Hub: chọn top công cụ AI chạy máy/LLM/Agent, bài hướng dẫn AI & công ty AI tiêu biểu
  const topAiTools = [...resources]
    .filter((r) => toolAiMarket.has(r.slug))
    .sort((a, b) => (b.stars || 0) - (a.stars || 0))
    .slice(0, 6)
    .map((r) => r.slug);
  const topAiGuides = guides
    .filter((g) => guideAiMarket.has(g.slug))
    .sort((a, b) => Number(Boolean(b.isFlagship)) - Number(Boolean(a.isFlagship)))
    .slice(0, 4)
    .map((g) => g.slug);
  const topAiCompanies = companies
    .filter((c) => c.categorySlug === 'ai-data-analytics')
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, 4)
    .map((c) => c.slug);

  const aiMarketHub = {
    tools: topAiTools,
    guides: topAiGuides,
    categories: [
      'ai-tren-may-va-khong-gian-tro-chuyen',
      'coding-agent-va-cach-lam-du-an',
      'skills-va-phuong-phap-lam-viec',
    ].filter((s) => categories.some((c) => c.slug === s)),
    companies: topAiCompanies,
  };

  cachedGraph = {
    toolToTools,
    toolToGuides,
    toolToDomains,
    toolToCompanies,
    toolAiMarket,
    companyToCompanies,
    companyToDomain,
    companyToTools,
    companyToGuides,
    companyAiMarket,
    guideToGuides,
    guideToTools,
    guideToCategories,
    guideToDomains,
    guideToCompanies,
    guideAiMarket,
    categoryHubs,
    domainHubs,
    aiMarketHub,
    stats: {
      tools: toolGraph.stats,
      companies: companyGraph.stats,
      guides: guideGraph.stats,
    },
  };
  cachedGraphKey = cacheKey;
  return cachedGraph;
}

export function getLocalizedDomainInfo(dom: DomainInfo, lang: SupportedLanguage): { slug: string; name: string } {
  if (lang === 'vi') return { slug: dom.slug, name: dom.name };
  const tr = DOMAIN_TRANSLATIONS[dom.key];
  return { slug: dom.slug, name: tr?.name?.[lang] || dom.name };
}

export function getLocalizedCategoryInfo(cat: CategoryInfo, lang: SupportedLanguage): { slug: string; name: string } {
  if (lang === 'vi') return { slug: cat.slug, name: cat.name };
  const tr = CATEGORY_TRANSLATIONS[cat.slug];
  return { slug: cat.slug, name: tr?.name?.[lang] || cat.name };
}

export { NEED_TRANSLATIONS };
