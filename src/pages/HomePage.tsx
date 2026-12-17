import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { resources } from '../data/resources';
import { categories } from '../data/categories';
import { guides } from '../data/guides';
import { useSEO } from '../utils/useSEO';
import { searchResources } from '../utils/search';
import { getRepoFact, REPO_FACTS_DATE } from '../utils/facetExtractor';
import { DOMAIN_OPTIONS } from '../utils/domainClassifier';
import { Resource } from '../types';
import {
  ArrowRight,
  BarChart3,
  BookMarked,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Code2,
  Container,
  Cpu,
  ExternalLink,
  FileText,
  Film,
  FolderArchive,
  GitBranch,
  GitFork,
  Globe,
  GraduationCap,
  HeartPulse,
  Landmark,
  Languages,
  LayoutGrid,
  Layers,
  Megaphone,
  Monitor,
  Palette,
  Puzzle,
  Scale,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sprout,
  Terminal,
  Truck,
  Video,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const SITE = 'https://store.vneconomics.com';

const ICONS: Record<string, LucideIcon> = {
  FileText, BookOpen, GitFork, Cpu, Terminal, Zap, Palette, Video, LayoutGrid, FolderArchive,
  BarChart3, Megaphone, Briefcase, Wallet, GraduationCap, Landmark, Film, HeartPulse, Code2, Truck,
};

const ecosystemSites = [
  { name: 'VNEconomics.com', tag: 'Trang mẹ', desc: 'Chuyên trang Kinh tế số, Tài sản số, AI, Digital Marketing và Nghiên cứu khoa học tại Việt Nam.', url: 'https://vneconomics.com/', icon: Globe, color: 'text-brand-600 bg-brand-50 border-brand-200' },
  { name: 'Marketing2Student', tag: 'Học tập', desc: 'Thư viện kiến thức Digital Marketing, AI Marketing và Phòng Lab dự án sinh viên thực chiến.', url: 'https://marketing2student.com/', icon: GraduationCap, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
  { name: 'VNEconomics Testing', tag: 'Khảo thí', desc: 'Hệ thống khảo thí trực tuyến mobile-first, tối ưu cho kiểm tra đánh giá học phần.', url: 'https://staging-store.vneconomics.com/', icon: ClipboardCheck, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  { name: 'Yêu Trồng Cây', tag: 'Đời sống', desc: 'Cẩm nang cây bản địa Việt Nam, tủ thuốc xanh gia đình và chẩn đoán bệnh lá bằng AI.', url: 'https://yeutrongcay.com/', icon: Sprout, color: 'text-lime-700 bg-lime-50 border-lime-200' },
  { name: 'IELTS Practice Vietnamese', tag: 'Ngoại ngữ', desc: 'Luyện IELTS bằng tiếng Việt với bộ máy AI đa mô hình, luyện tập cục bộ.', url: 'https://ielts-practice-vietnamese.vercel.app/', icon: Languages, color: 'text-rose-600 bg-rose-50 border-rose-200' },
  { name: 'Từ điển Phương pháp Nghiên cứu', tag: 'Nghiên cứu', desc: 'Từ điển học thuật song ngữ Anh–Việt: thuật ngữ nghiên cứu, trích dẫn APA, chỉ số thực nghiệm.', url: 'https://vnresearch-dictionary.vercel.app/', icon: BookMarked, color: 'text-amber-700 bg-amber-50 border-amber-200' },
];

/** Gợi ý theo việc cần làm, dẫn tới chuyên mục hoặc lĩnh vực tương ứng. */
const intents = [
  { label: 'Chuyển PDF, Word sang Markdown', to: '/danh-muc/tai-lieu-va-cong-viec-van-phong' },
  { label: 'Chạy AI trên máy riêng', to: '/danh-muc/ai-tren-may-va-khong-gian-tro-chuyen' },
  { label: 'Tự động hóa không cần code', to: '/danh-muc/workflow-va-ung-dung-truc-quan' },
  { label: 'Lập trình cùng AI agent', to: '/danh-muc/coding-agent-va-cach-lam-du-an' },
  { label: 'Marketing, SEO, CRM', to: '/linh-vuc/marketing-ban-hang' },
  { label: 'Dashboard và phân tích dữ liệu', to: '/danh-muc/phan-tich-du-lieu-va-bi' },
];

/** Lọc nhanh theo điều kiện sử dụng, dùng đúng tham số URL của /tai-nguyen. */
const conditionFilters: { label: string; desc: string; to: string; icon: LucideIcon }[] = [
  { label: 'Dùng ngay trên trình duyệt', desc: 'Không phải cài đặt nặng', to: '/tai-nguyen?plat=web', icon: Globe },
  { label: 'Ứng dụng máy tính', desc: 'Windows, macOS, Linux', to: '/tai-nguyen?plat=desktop', icon: Monitor },
  { label: 'Tự host bằng Docker', desc: 'Dữ liệu nằm trên máy chủ của bạn', to: '/tai-nguyen?plat=docker', icon: Container },
  { label: 'Chạy nhẹ, không cần GPU', desc: 'Máy văn phòng vẫn dùng được', to: '/tai-nguyen?hw=light', icon: Cpu },
  { label: 'Dùng thương mại thoải mái', desc: 'MIT, Apache, BSD và còn bảo trì', to: '/tai-nguyen?lic=permissive&act=6m', icon: Scale },
  { label: 'Vừa cập nhật mã nguồn', desc: 'Có commit trong 30 ngày qua', to: '/tai-nguyen?act=30d&sort=updated', icon: GitBranch },
  { label: 'Có ứng dụng điện thoại', desc: 'iOS hoặc Android', to: '/tai-nguyen?plat=mobile', icon: Smartphone },
  { label: 'Tiện ích mở rộng, plugin', desc: 'Trình duyệt, VS Code, Obsidian, Zotero', to: '/tai-nguyen?plat=extension', icon: Puzzle },
  { label: 'Dòng lệnh và thư viện', desc: 'Cho người viết script, lập trình', to: '/tai-nguyen?plat=cli', icon: Terminal },
  { label: 'Tận dụng GPU', desc: 'Máy có card NVIDIA hoặc Apple Silicon', to: '/tai-nguyen?hw=gpu', icon: Zap },
];

const curationSteps = [
  { title: 'Chọn từ nguồn gốc', desc: 'Chỉ đưa vào công cụ có kho mã nguồn hoặc trang chính thức của tác giả, dẫn link thẳng về đó.', icon: GitBranch },
  { title: 'Tóm tắt bằng tiếng Việt', desc: 'Công dụng, đối tượng phù hợp, cách cài và những giới hạn cần biết trước khi dùng.', icon: BookOpen },
  { title: 'Ghi rõ điều kiện', desc: 'Giấy phép, nền tảng chạy, yêu cầu phần cứng và chi phí được nêu riêng cho từng công cụ.', icon: Scale },
  { title: 'Theo dõi tình trạng', desc: 'Số sao, ngày cập nhật mã và trạng thái lưu trữ lấy từ dữ liệu GitHub, làm mới định kỳ.', icon: ShieldCheck },
];

const faqs = [
  {
    q: 'VibeLab Việt là gì?',
    a: 'VibeLab Việt là thư viện công cụ số có biên tập do VNEconomics vận hành. Mỗi công cụ có bài tóm tắt tiếng Việt về công dụng, điều kiện cài đặt, giấy phép và link về kho gốc của tác giả, giúp bạn chọn đúng công cụ trước khi bỏ thời gian cài thử.',
  },
  {
    q: 'Các công cụ trên sàn có mất phí không?',
    a: 'Phần lớn là phần mềm mã nguồn mở, tải và dùng miễn phí từ kho gốc. Một số có bản dịch vụ trả phí hoặc giới hạn dùng thương mại; điều này được ghi ở mục giấy phép của từng công cụ. VibeLab không bán lại phần mềm.',
  },
  {
    q: 'Làm sao biết công cụ còn được phát triển?',
    a: 'Mỗi công cụ hiển thị ngày cập nhật mã gần nhất và trạng thái lưu trữ lấy từ GitHub. Trong sàn, dùng bộ lọc "Tình trạng phát triển" hoặc sắp xếp "Mới cập nhật mã" để ưu tiên công cụ còn được bảo trì.',
  },
  {
    q: 'Có được dùng các công cụ này cho doanh nghiệp không?',
    a: 'Tùy giấy phép. Nhóm MIT, Apache, BSD cho phép dùng và tích hợp thương mại khá thoải mái; GPL, AGPL có nghĩa vụ công khai mã khi phân phối; một số giấy phép khác hạn chế dùng thương mại. Dùng bộ lọc giấy phép trong sàn và luôn đọc tệp LICENSE gốc trước khi triển khai.',
  },
];

type TabKey = 'featured' | 'updated' | 'new' | 'stars';

const daysBetween = (from: string, to: string) => {
  const a = Date.parse(from);
  const b = Date.parse(to);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / 86400000) : -1;
};

const formatDate = (iso: string) => {
  const [y, m, d] = (iso || '').split('-');
  return y && m && d ? `${d}/${m}/${y}` : '';
};

const shortName = (title: string) => title.split(/\s*[:—–]\s*|\s+-\s+/)[0].trim();

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [tab, setTab] = useState<TabKey>('featured');
  const blurTimer = useRef<number>();

  const data = useMemo(() => {
    const byStars = [...resources].sort((a, b) => (b.stars || 0) - (a.stars || 0));
    const pushed = new Map<number, string>();
    let active6m = 0;
    for (const r of resources) {
      const f = getRepoFact(r);
      if (f?.p) {
        pushed.set(r.id, f.p);
        const d = daysBetween(f.p, REPO_FACTS_DATE);
        if (!f.a && d >= 0 && d <= 182) active6m++;
      }
    }

    const catStats = categories.map((c) => {
      const items = byStars.filter((r) => r.category === c.name);
      return { c, count: items.length, top: items.slice(0, 3) };
    });

    // Nổi bật: công cụ nhiều sao nhất của mỗi chuyên mục, để trang chủ đa dạng thay vì dồn một chủ đề
    const featured = catStats.map((s) => s.top[0]).filter(Boolean).slice(0, 12) as Resource[];
    const updated = resources
      .filter((r) => pushed.has(r.id) && !getRepoFact(r)?.a)
      .sort((a, b) => (pushed.get(b.id) || '').localeCompare(pushed.get(a.id) || '') || (b.stars || 0) - (a.stars || 0))
      .slice(0, 12);
    const fresh = [...resources]
      .sort((a, b) => (b.observed_at || '').localeCompare(a.observed_at || '') || b.id - a.id)
      .slice(0, 12);

    const domainStats = DOMAIN_OPTIONS.map((d) => ({
      d,
      count: resources.filter((r) => r.domains?.includes(d.key)).length,
    })).filter((x) => x.count > 0);

    const latestObserved = resources.reduce((m, r) => (r.observed_at > m ? r.observed_at : m), '');

    return { byStars, catStats, featured, updated, fresh, domainStats, active6m, latestObserved };
  }, []);

  const tabs: { key: TabKey; label: string; hint: string; items: Resource[]; more: string }[] = [
    { key: 'featured', label: 'Nổi bật mỗi chuyên mục', hint: 'Công cụ nhiều sao GitHub nhất của từng chuyên mục', items: data.featured, more: '/tai-nguyen' },
    { key: 'updated', label: 'Mới cập nhật mã', hint: `Theo ngày đẩy mã gần nhất trên GitHub (dữ liệu ngày ${formatDate(REPO_FACTS_DATE)})`, items: data.updated, more: '/tai-nguyen?sort=updated' },
    { key: 'new', label: 'Mới vào sàn', hint: 'Công cụ vừa được biên tập và thêm vào thư viện', items: data.fresh, more: '/tai-nguyen?sort=latest' },
    { key: 'stars', label: 'Nhiều sao nhất', hint: 'Được cộng đồng GitHub quan tâm nhiều nhất', items: data.byStars.slice(0, 12), more: '/tai-nguyen?sort=stars' },
  ];
  const current = tabs.find((t) => t.key === tab) || tabs[0];

  const suggestions = useMemo(() => (query.trim().length >= 2 ? searchResources(resources, query, 6) : []), [query]);

  const submitSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (activeIdx >= 0 && suggestions[activeIdx]) {
      navigate(`/san-pham/${suggestions[activeIdx].slug}`);
      return;
    }
    const q = query.trim();
    navigate(q ? `/tai-nguyen?q=${encodeURIComponent(q)}` : '/tai-nguyen');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!suggestions.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setShowSuggest(true);
      setActiveIdx((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      setShowSuggest(false);
      setActiveIdx(-1);
    }
  };

  const total = resources.length.toLocaleString('vi-VN');

  useSEO({
    title: `VibeLab Việt — Thư viện ${total} công cụ số, AI và mã nguồn mở có biên tập`,
    description: `Tra cứu ${total} công cụ AI, phần mềm mã nguồn mở và công cụ số cho văn phòng, marketing, dữ liệu, nghiên cứu. Tóm tắt tiếng Việt, ghi rõ giấy phép, điều kiện cài đặt và dẫn về kho gốc.`,
    canonicalUrl: `${SITE}/`,
    ogImage: `${SITE}/logo.png`,
    keywords: ['VibeLab Việt', 'công cụ AI miễn phí', 'phần mềm mã nguồn mở', 'công cụ số', 'thư viện công cụ', 'vneconomics store'],
    jsonLdSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'VibeLab Việt',
        alternateName: 'VNEconomics Store',
        url: `${SITE}/`,
        inLanguage: 'vi-VN',
        description: 'Thư viện công cụ số, AI và phần mềm mã nguồn mở có biên tập dành cho người Việt',
        publisher: { '@type': 'Organization', name: 'VNEconomics', url: 'https://vneconomics.com/' },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE}/tai-nguyen?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'VNEconomics',
        url: 'https://vneconomics.com/',
        logo: `${SITE}/logo.png`,
        sameAs: ecosystemSites.map((s) => s.url).filter((u) => !u.includes('staging')),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  });

  const stats = [
    { value: total, label: 'công cụ có bài tóm tắt' },
    { value: String(categories.length), label: 'chuyên mục theo nhu cầu' },
    { value: data.active6m.toLocaleString('vi-VN'), label: 'cập nhật mã trong 6 tháng' },
    { value: String(guides.length), label: 'hướng dẫn thực hành' },
  ];

  return (
    <div className="bg-surface-100 min-h-screen pb-16 text-ink-900">
      {/* 1. Hero: định vị + ô tìm kiếm theo việc cần làm */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#182334] via-[#141d2c] to-[#0f1724] text-white">
        <div className="absolute inset-0 pointer-events-none opacity-60" aria-hidden="true">
          <div className="absolute -top-32 -left-20 w-[28rem] h-[28rem] bg-brand-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 right-0 w-[32rem] h-[32rem] bg-cyan-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Thư viện công cụ số có biên tập cho người Việt</span>
          </div>
          <h1 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
            Tìm đúng công cụ. <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-cyan-200">Hiểu trước khi dùng.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {total} công cụ AI và phần mềm mã nguồn mở, mỗi công cụ có tóm tắt tiếng Việt về công dụng, giấy phép, điều kiện cài đặt và link về kho gốc của tác giả.
          </p>

          <div className="mt-7 max-w-2xl mx-auto relative text-left">
            <form onSubmit={submitSearch} role="search" className="relative flex items-center">
              <label htmlFor="home-search" className="sr-only">Tìm công cụ</label>
              <Search className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" aria-hidden="true" />
              <input
                id="home-search"
                type="search"
                value={query}
                autoComplete="off"
                role="combobox"
                aria-expanded={showSuggest && suggestions.length > 0}
                aria-controls="home-search-list"
                aria-autocomplete="list"
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggest(true);
                  setActiveIdx(-1);
                }}
                onFocus={() => setShowSuggest(true)}
                onBlur={() => {
                  blurTimer.current = window.setTimeout(() => setShowSuggest(false), 150);
                }}
                onKeyDown={onKeyDown}
                placeholder="Bạn cần làm gì? Ví dụ: đọc PDF, ghi chú..."
                className="w-full pl-12 pr-28 sm:pr-32 py-3.5 sm:py-4 rounded-2xl bg-white text-ink-900 text-sm sm:text-base placeholder:text-ink-400 shadow-xl focus:outline-none focus:ring-4 focus:ring-brand-500/40"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 bottom-2 px-4 sm:px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold flex items-center gap-1.5 transition-colors"
              >
                <span>Tìm</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {showSuggest && suggestions.length > 0 && (
              <ul
                id="home-search-list"
                role="listbox"
                className="absolute z-30 left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 text-ink-900"
                onMouseDown={() => window.clearTimeout(blurTimer.current)}
              >
                {suggestions.map((r, i) => (
                  <li key={r.id} role="option" aria-selected={i === activeIdx}>
                    <Link
                      to={`/san-pham/${r.slug}`}
                      className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-colors ${i === activeIdx ? 'bg-slate-100' : 'hover:bg-slate-50'}`}
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold truncate">{shortName(r.title)}</span>
                        <span className="block text-xs text-ink-500 truncate">{r.excerpt}</span>
                      </span>
                      <span className="text-[11px] font-medium text-brand-700 bg-brand-50 px-2 py-0.5 rounded shrink-0 hidden sm:inline">{r.category}</span>
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => submitSearch()}
                    className="w-full mt-1 px-3 py-2 rounded-xl text-xs font-semibold text-brand-700 hover:bg-brand-50 text-left"
                  >
                    Xem tất cả kết quả cho “{query.trim()}” →
                  </button>
                </li>
              </ul>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {intents.map((it) => (
              <Link
                key={it.to}
                to={it.to}
                className="text-xs font-medium text-slate-200 bg-white/5 hover:bg-white/15 border border-white/10 hover:border-white/25 px-3 py-1.5 rounded-full transition-colors"
              >
                {it.label}
              </Link>
            ))}
          </div>

          <dl className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-white/5 border border-white/10 px-4 py-3">
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-xl sm:text-2xl font-extrabold text-white">{s.value}</dd>
                <dd className="text-[11px] sm:text-xs text-slate-400 mt-0.5">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 space-y-8 pt-8">
        {/* 2. Chuyên mục: icon riêng, số công cụ thật, công cụ tiêu biểu */}
        <section aria-labelledby="home-categories" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <div className="flex items-end justify-between gap-3 mb-5">
            <div>
              <h2 id="home-categories" className="text-lg sm:text-xl font-bold text-ink-900">Chọn theo nhu cầu</h2>
              <p className="text-xs sm:text-sm text-ink-500 mt-1">{categories.length} chuyên mục, sắp theo việc bạn muốn hoàn thành</p>
            </div>
            <Link to="/tai-nguyen" className="text-xs sm:text-sm text-brand-600 font-semibold hover:underline flex items-center shrink-0">
              Toàn bộ sàn <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2.5 sm:gap-3">
            {data.catStats.map(({ c, count, top }) => {
              const Icon = ICONS[c.iconName] || Layers;
              return (
                <div key={c.id} className="group relative p-3 sm:p-4 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-white hover:border-brand-400 hover:shadow-card transition-all flex flex-col">
                  <div className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-brand-600 shrink-0 group-hover:bg-brand-600 group-hover:text-white group-hover:border-brand-600 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[13px] sm:text-sm font-bold text-ink-900 leading-snug">
                        <Link to={`/danh-muc/${c.slug}`} className="after:absolute after:inset-0 group-hover:text-brand-700">
                          {c.name}
                        </Link>
                      </h3>
                      <p className="text-xs text-ink-500 mt-0.5">{count} công cụ</p>
                    </div>
                  </div>
                  <p className="hidden sm:block text-xs text-ink-600 mt-3 mb-3 leading-snug line-clamp-2">{c.description}</p>
                  {top.length > 0 && (
                    <p className="hidden sm:block text-[11px] text-ink-400 mt-auto pt-3 border-t border-slate-100 line-clamp-1">
                      Tiêu biểu: <span className="text-ink-600">{top.map((r) => shortName(r.title)).join(', ')}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Công cụ theo tab: nổi bật, mới cập nhật, mới vào sàn, nhiều sao */}
        <section aria-labelledby="home-showcase" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
            <div>
              <h2 id="home-showcase" className="text-lg sm:text-xl font-bold text-ink-900">Khám phá công cụ</h2>
              <p className="text-xs sm:text-sm text-ink-500 mt-1">{current.hint}</p>
            </div>
            <div role="tablist" aria-label="Cách sắp xếp công cụ" className="flex gap-1.5 overflow-x-auto -mx-1 px-1 pb-1">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  role="tab"
                  type="button"
                  aria-selected={tab === t.key}
                  aria-controls="home-showcase-panel"
                  onClick={() => setTab(t.key)}
                  className={`whitespace-nowrap px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
                    tab === t.key
                      ? 'bg-ink-900 text-white border-ink-900'
                      : 'bg-white text-ink-600 border-slate-200 hover:border-slate-300 hover:text-ink-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div id="home-showcase-panel" role="tabpanel" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {current.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="text-center pt-6">
            <Link
              to={current.more}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-ink-700 hover:border-brand-500 hover:text-brand-700 transition-colors"
            >
              Xem thêm trong sàn <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* 4. Lọc nhanh theo điều kiện + theo ngành */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section aria-labelledby="home-conditions" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
            <h2 id="home-conditions" className="text-lg font-bold text-ink-900">Lọc theo điều kiện của bạn</h2>
            <p className="text-xs sm:text-sm text-ink-500 mt-1 mb-4">Biết trước công cụ chạy ở đâu, cần máy gì và dùng thương mại được không</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {conditionFilters.map((f) => {
                const Icon = f.icon;
                return (
                  <Link key={f.to} to={f.to} className="group flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-brand-400 hover:bg-brand-50/40 transition-colors">
                    <span className="w-9 h-9 rounded-lg bg-slate-100 text-ink-700 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-brand-600">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-ink-900 group-hover:text-brand-700">{f.label}</span>
                      <span className="block text-xs text-ink-500">{f.desc}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="home-domains" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
            <h2 id="home-domains" className="text-lg font-bold text-ink-900">Công cụ theo ngành nghề</h2>
            <p className="text-xs sm:text-sm text-ink-500 mt-1 mb-4">Gom công cụ hữu ích cho từng lĩnh vực công việc</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {data.domainStats.map(({ d, count }) => {
                const Icon = ICONS[d.iconName] || Layers;
                return (
                  <Link key={d.slug} to={`/linh-vuc/${d.slug}`} className="group flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-brand-400 hover:bg-brand-50/40 transition-colors">
                    <span className="w-9 h-9 rounded-lg bg-slate-100 text-ink-700 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-brand-600">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink-900 group-hover:text-brand-700 truncate">{d.shortLabel}</span>
                      <span className="block text-xs text-ink-500">{count} công cụ</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-ink-300 group-hover:text-brand-600 shrink-0" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        {/* 5. Cách biên tập: nói rõ làm gì, không cam kết điều không kiểm chứng được */}
        <section aria-labelledby="home-method" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
            <div>
              <h2 id="home-method" className="text-lg sm:text-xl font-bold text-ink-900">VibeLab biên tập mỗi công cụ thế nào</h2>
              <p className="text-xs sm:text-sm text-ink-500 mt-1">Mục tiêu: bạn biết công cụ làm được gì và có hợp với mình không trước khi cài.</p>
            </div>
            <Link to="/tieu-chi" className="text-xs sm:text-sm text-brand-600 font-semibold hover:underline flex items-center shrink-0">
              Đọc tiêu chí biên tập <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {curationSteps.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.title} className="p-4 rounded-xl bg-slate-50/60 border border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-bold text-ink-400">BƯỚC {i + 1}</span>
                  </div>
                  <h3 className="text-sm font-bold text-ink-900 mt-3">{s.title}</h3>
                  <p className="text-xs text-ink-600 mt-1 leading-relaxed">{s.desc}</p>
                </li>
              );
            })}
          </ol>
          <p className="text-[11px] text-ink-400 mt-4 flex items-start gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-px" />
            <span>
              VibeLab không bán lại phần mềm và không thay tác giả bảo đảm an toàn. Luôn tải từ kho gốc và đọc giấy phép trước khi dùng.
              {data.latestObserved && ` Thư viện cập nhật gần nhất ngày ${formatDate(data.latestObserved)}.`}
            </span>
          </p>
        </section>

        {/* 6. Hướng dẫn thực hành */}
        {guides.length > 0 && (
          <section aria-labelledby="home-guides" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <h2 id="home-guides" className="text-lg sm:text-xl font-bold text-ink-900">Hướng dẫn thực hành</h2>
                <p className="text-xs sm:text-sm text-ink-500 mt-1">Đi từng bước với công cụ thật, viết cho người mới</p>
              </div>
              <Link to="/huong-dan" className="text-xs sm:text-sm text-brand-600 font-semibold hover:underline flex items-center shrink-0">
                Tất cả hướng dẫn <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {guides.slice(0, 3).map((g) => (
                <Link
                  key={g.id}
                  to={`/huong-dan/${g.slug}`}
                  className="group p-4 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-white hover:border-brand-400 hover:shadow-card transition-all"
                >
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-400">
                    {g.isFlagship && (
                      <span className="px-1.5 py-0.5 rounded bg-brand-600 text-white text-[10px] font-bold">MỚI {g.version || ''}</span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {g.readTime}
                    </span>
                    <span aria-hidden="true">•</span>
                    <span className="text-brand-600 font-medium">{g.stepDetails?.length || g.steps.length} bước</span>
                  </div>
                  <h3 className="text-sm font-bold text-ink-900 group-hover:text-brand-700 mt-2 line-clamp-2">{g.title}</h3>
                  <p className="text-xs text-ink-500 mt-1.5 line-clamp-3 leading-relaxed">{g.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 7. Câu hỏi thường gặp */}
        <section aria-labelledby="home-faq" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <h2 id="home-faq" className="text-lg sm:text-xl font-bold text-ink-900 mb-4">Câu hỏi thường gặp</h2>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {faqs.map((f) => (
              <details key={f.q} className="group py-3">
                <summary className="flex items-center justify-between gap-3 cursor-pointer list-none text-sm font-semibold text-ink-900 hover:text-brand-700">
                  {f.q}
                  <ChevronDown className="w-4 h-4 text-ink-400 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="text-sm text-ink-600 mt-2 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 8. Hệ sinh thái VNEconomics */}
        <section aria-labelledby="home-eco" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <div className="flex items-end justify-between gap-3 mb-5 flex-wrap">
            <div>
              <h2 id="home-eco" className="text-lg sm:text-xl font-bold text-ink-900">Hệ sinh thái VNEconomics</h2>
              <p className="text-xs sm:text-sm text-ink-500 mt-1">Các website cùng hệ thống do VNEconomics xây dựng và vận hành</p>
            </div>
            <a href="https://vneconomics.com/" className="text-xs sm:text-sm text-brand-600 font-semibold hover:underline flex items-center gap-1">
              Về trang mẹ <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ecosystemSites.map((site) => {
              const Icon = site.icon;
              return (
                <a
                  key={site.url}
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-4 rounded-xl border border-slate-200 hover:border-brand-400 hover:shadow-card transition-all bg-slate-50/40 hover:bg-white flex gap-3"
                >
                  <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${site.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-ink-900 group-hover:text-brand-600 transition-colors">{site.name}</h3>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-ink-600 border border-slate-200">{site.tag}</span>
                    </div>
                    <p className="text-xs text-ink-500 mt-1 leading-snug line-clamp-3">{site.desc}</p>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* 9. Kêu gọi hành động cuối trang */}
        <section className="rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold">Chưa biết bắt đầu từ đâu?</h2>
            <p className="text-sm text-white/80 mt-1">Mở sàn, chọn điều kiện máy và giấy phép, rồi đọc bài tóm tắt trước khi cài.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/tai-nguyen" className="px-5 py-2.5 rounded-lg bg-white text-brand-700 text-sm font-bold hover:bg-slate-100 transition-colors">
              Mở sàn công cụ
            </Link>
            <Link to="/huong-dan" className="px-5 py-2.5 rounded-lg border border-white/40 text-white text-sm font-semibold hover:bg-white/10 transition-colors">
              Xem hướng dẫn
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
