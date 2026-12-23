import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { resources } from '../data/resources';
import { categories } from '../data/categories';
import { guides } from '../data/guides';
import { techCompanyCategories } from '../data/tech-companies/categories';
import {
  TECH_COMPANY_COUNT,
  FEATURED_TECH_COMPANIES_PREVIEW,
} from '../data/tech-companies/summary';
import { formatTechCity, formatTechCompanyType } from '../components/TechCompanyCard';
import { useSEO } from '../utils/useSEO';
import { searchResources } from '../utils/search';
import { getRepoFact, REPO_FACTS_DATE } from '../utils/facetExtractor';
import { DOMAIN_OPTIONS } from '../utils/domainClassifier';
import { Resource } from '../types';
import {
  useTranslation,
  getBrandName,
  getParentSiteUrl,
  getLocaleCode,
  getLocalizedResources,
  getLocalizedGuides,
  getLocalizedCategory,
  getLocalizedDomain,
  getCategoryLabel,
  formatNumberLocalized,
  formatDateLocalized,
} from '../core/i18n';
import {
  ArrowRight,
  BarChart3,
  BookMarked,
  BookOpen,
  Briefcase,
  Building2,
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
  FileText,
  BookOpen,
  GitFork,
  Cpu,
  Terminal,
  Zap,
  Palette,
  Video,
  LayoutGrid,
  FolderArchive,
  BarChart3,
  Megaphone,
  Briefcase,
  Wallet,
  GraduationCap,
  Landmark,
  Film,
  HeartPulse,
  Code2,
  Truck,
};

type TabKey = 'featured' | 'updated' | 'new' | 'stars';

const daysBetween = (from: string, to: string) => {
  const a = Date.parse(from);
  const b = Date.parse(to);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / 86400000) : -1;
};

const shortName = (title: string) => title.split(/\s*[:：—–]\s*|\s+-\s+/)[0].trim();

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { lang, tx, dataRev } = useTranslation();
  const [query, setQuery] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [tab, setTab] = useState<TabKey>('featured');
  const blurTimer = useRef<number>();

  const brandName = getBrandName(lang);
  const parentUrl = getParentSiteUrl(lang);

  const ecosystemSites = useMemo(
    () => [
      {
        name: 'VNEconomics.com',
        tag: tx({ vi: 'Trang mẹ', en: 'Main Portal', zh: '主站门户' }),
        desc: tx({
          vi: 'Chuyên trang Kinh tế số, Tài sản số, AI, Digital Marketing và Nghiên cứu khoa học tại Việt Nam.',
          en: 'Digital Economy, Digital Assets, AI, Digital Marketing, and Scientific Research portal.',
          zh: '聚焦数字经济、数字资产、人工智能、数字营销与学术研究的专业平台。',
        }),
        url: parentUrl,
        icon: Globe,
        color: 'text-brand-600 bg-brand-50 border-brand-200',
      },
      {
        name: 'Marketing2Student',
        tag: tx({ vi: 'Học tập', en: 'Learning', zh: '学习实战' }),
        desc: tx({
          vi: 'Thư viện kiến thức Digital Marketing, AI Marketing và Phòng Lab dự án sinh viên thực chiến.',
          en: 'Digital Marketing, AI Marketing knowledge library, and hands-on student project lab.',
          zh: '数字营销与 AI 营销知识库及高校学生实战项目实验室。',
        }),
        url: 'https://marketing2student.com/',
        icon: GraduationCap,
        color: 'text-indigo-600 bg-indigo-50 border-indigo-200',
      },
      {
        name: 'VNEconomics Testing',
        tag: tx({ vi: 'Khảo thí', en: 'Assessment', zh: '在线测评' }),
        desc: tx({
          vi: 'Hệ thống khảo thí trực tuyến mobile-first, tối ưu cho kiểm tra đánh giá học phần.',
          en: 'Mobile-first online examination platform optimized for university course assessments.',
          zh: '移动端优先的在线考试系统，专为高校课程测评优化设计。',
        }),
        url: 'https://staging-store.vneconomics.com/',
        icon: ClipboardCheck,
        color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
      },
      {
        name: tx({ vi: 'Yêu Trồng Cây', en: 'YeuTrongCay', zh: 'YeuTrongCay 植物百科' }),
        tag: tx({ vi: 'Đời sống', en: 'Botany & AI', zh: '生活百科' }),
        desc: tx({
          vi: 'Cẩm nang cây bản địa Việt Nam, tủ thuốc xanh gia đình và chẩn đoán bệnh lá bằng AI.',
          en: 'Native plant encyclopedia, herbal remedies guide, and AI-powered leaf disease diagnosis.',
          zh: '植物图鉴百科、草本指南及基于 AI 的叶片病害识别诊断系统。',
        }),
        url: 'https://yeutrongcay.com/',
        icon: Sprout,
        color: 'text-lime-700 bg-lime-50 border-lime-200',
      },
      {
        name: 'IELTS Practice Hub',
        tag: tx({ vi: 'Ngoại ngữ', en: 'Languages', zh: '语言备考' }),
        desc: tx({
          vi: 'Luyện IELTS với bộ máy AI đa mô hình, luyện tập cục bộ.',
          en: 'Multi-model AI IELTS practice workbench running with local privacy.',
          zh: '集成多模型 AI 引擎的雅思本地化备考练习平台。',
        }),
        url: 'https://ielts-practice-vietnamese.vercel.app/',
        icon: Languages,
        color: 'text-rose-600 bg-rose-50 border-rose-200',
      },
      {
        name: tx({
          vi: 'Từ điển Phương pháp Nghiên cứu',
          en: 'Research Methodology Dictionary',
          zh: '科研方法论双语词典',
        }),
        tag: tx({ vi: 'Nghiên cứu', en: 'Research', zh: '学术科研' }),
        desc: tx({
          vi: 'Từ điển học thuật song ngữ Anh–Việt: thuật ngữ nghiên cứu, trích dẫn APA, chỉ số thực nghiệm.',
          en: 'Bilingual academic dictionary covering research terminology, APA citations, and empirical metrics.',
          zh: '学术研究方法词典：涵盖科研术语、APA 引文规范与实证统计指标。',
        }),
        url: 'https://vnresearch-dictionary.vercel.app/',
        icon: BookMarked,
        color: 'text-amber-700 bg-amber-50 border-amber-200',
      },
    ],
    [lang, parentUrl]
  );

  const intents = useMemo(
    () => [
      {
        label: tx({
          vi: 'Chuyển PDF, Word sang Markdown',
          en: 'Convert PDF & Word to Markdown',
          zh: 'PDF / Word 转 Markdown',
        }),
        to: '/danh-muc/tai-lieu-va-cong-viec-van-phong',
      },
      {
        label: tx({
          vi: 'Chạy AI trên máy riêng',
          en: 'Run local AI offline',
          zh: '本地离线运行 AI',
        }),
        to: '/danh-muc/ai-tren-may-va-khong-gian-tro-chuyen',
      },
      {
        label: tx({
          vi: 'Tự động hóa không cần code',
          en: 'No-code workflow automation',
          zh: '无代码工作流自动化',
        }),
        to: '/danh-muc/workflow-va-ung-dung-truc-quan',
      },
      {
        label: tx({
          vi: 'Lập trình cùng AI agent',
          en: 'Code with AI agents',
          zh: '使用 AI Agent 编程',
        }),
        to: '/danh-muc/coding-agent-va-cach-lam-du-an',
      },
      {
        label: 'Marketing, SEO, CRM',
        to: '/linh-vuc/marketing-ban-hang',
      },
      {
        label: tx({
          vi: 'Dashboard và phân tích dữ liệu',
          en: 'Dashboards & Data Analytics',
          zh: '数据看板与商业分析',
        }),
        to: '/danh-muc/phan-tich-du-lieu-va-bi',
      },
    ],
    [lang]
  );

  const conditionFilters = useMemo<{ label: string; desc: string; to: string; icon: LucideIcon }[]>(
    () => [
      {
        label: tx({ vi: 'Dùng ngay trên trình duyệt', en: 'Run directly in browser', zh: '浏览器直接使用' }),
        desc: tx({ vi: 'Không phải cài đặt nặng', en: 'No heavy local installation', zh: '免繁琐安装部署' }),
        to: '/tai-nguyen?plat=web',
        icon: Globe,
      },
      {
        label: tx({ vi: 'Ứng dụng máy tính', en: 'Desktop applications', zh: '桌面客户端应用' }),
        desc: 'Windows, macOS, Linux',
        to: '/tai-nguyen?plat=desktop',
        icon: Monitor,
      },
      {
        label: tx({ vi: 'Tự host bằng Docker', en: 'Self-host with Docker', zh: 'Docker 私有化部署' }),
        desc: tx({ vi: 'Dữ liệu nằm trên máy chủ của bạn', en: 'Keep all data on your own server', zh: '数据完全保存在自有服务器' }),
        to: '/tai-nguyen?plat=docker',
        icon: Container,
      },
      {
        label: tx({ vi: 'Chạy nhẹ, không cần GPU', en: 'Lightweight, CPU-friendly', zh: '轻量运行，无需显卡' }),
        desc: tx({ vi: 'Máy văn phòng vẫn dùng được', en: 'Works smoothly on standard laptops', zh: '普通办公电脑即可流畅使用' }),
        to: '/tai-nguyen?hw=light',
        icon: Cpu,
      },
      {
        label: tx({ vi: 'Dùng thương mại thoải mái', en: 'Commercial-friendly licenses', zh: '支持商业化使用' }),
        desc: tx({ vi: 'MIT, Apache, BSD và còn bảo trì', en: 'MIT, Apache, BSD and actively maintained', zh: 'MIT、Apache、BSD 且持续维护' }),
        to: '/tai-nguyen?lic=permissive&act=6m',
        icon: Scale,
      },
      {
        label: tx({ vi: 'Vừa cập nhật mã nguồn', en: 'Recently updated code', zh: '近期代码活跃更新' }),
        desc: tx({ vi: 'Có commit trong 30 ngày qua', en: 'Commits pushed in the last 30 days', zh: '最近 30 天内有代码提交' }),
        to: '/tai-nguyen?act=30d&sort=updated',
        icon: GitBranch,
      },
      {
        label: tx({ vi: 'Có ứng dụng điện thoại', en: 'Mobile apps available', zh: '提供移动端应用' }),
        desc: tx({ vi: 'iOS hoặc Android', en: 'iOS or Android', zh: '支持 iOS 或 Android' }),
        to: '/tai-nguyen?plat=mobile',
        icon: Smartphone,
      },
      {
        label: tx({ vi: 'Tiện ích mở rộng, plugin', en: 'Extensions & plugins', zh: '浏览器与编辑器插件' }),
        desc: tx({ vi: 'Trình duyệt, VS Code, Obsidian, Zotero', en: 'Browser, VS Code, Obsidian, Zotero', zh: '浏览器、VS Code、Obsidian、Zotero' }),
        to: '/tai-nguyen?plat=extension',
        icon: Puzzle,
      },
      {
        label: tx({ vi: 'Dòng lệnh và thư viện', en: 'CLI tools & libraries', zh: '命令行工具与开发库' }),
        desc: tx({ vi: 'Cho người viết script, lập trình', en: 'For scripting, automation & developers', zh: '适合脚本编写与开发者集成' }),
        to: '/tai-nguyen?plat=cli',
        icon: Terminal,
      },
      {
        label: tx({ vi: 'Tận dụng GPU', en: 'GPU-accelerated tools', zh: 'GPU 硬件加速工具' }),
        desc: tx({ vi: 'Máy có card NVIDIA hoặc Apple Silicon', en: 'For NVIDIA GPUs or Apple Silicon', zh: '适合 NVIDIA 显卡或 Apple Silicon' }),
        to: '/tai-nguyen?hw=gpu',
        icon: Zap,
      },
    ],
    [lang]
  );

  const curationSteps = useMemo(
    () => [
      {
        title: tx({ vi: 'Chọn từ nguồn gốc', en: 'Sourced from originals', zh: '严选官方源头' }),
        desc: tx({
          vi: 'Chỉ đưa vào công cụ có kho mã nguồn hoặc trang chính thức của tác giả, dẫn link thẳng về đó.',
          en: 'Only tools with an official repository or vendor homepage are listed, with direct links back to authors.',
          zh: '仅收录拥有原作者官方代码库或官网的工具，并直连原项目地址。',
        }),
        icon: GitBranch,
      },
      {
        title: tx({ vi: 'Tóm tắt rõ ràng', en: 'Concise editorial briefs', zh: '精炼编辑摘要' }),
        desc: tx({
          vi: 'Công dụng, đối tượng phù hợp, cách cài và những giới hạn cần biết trước khi dùng.',
          en: 'Clear breakdown of capabilities, target users, setup flow, and practical limitations before installing.',
          zh: '清晰梳理核心功能、适用人群、安装方式以及使用前的注意事项。',
        }),
        icon: BookOpen,
      },
      {
        title: tx({ vi: 'Ghi rõ điều kiện', en: 'Explicit prerequisites', zh: '透明标注条件' }),
        desc: tx({
          vi: 'Giấy phép, nền tảng chạy, yêu cầu phần cứng và chi phí được nêu riêng cho từng công cụ.',
          en: 'License terms, supported OS/platforms, hardware needs, and costs are documented for every tool.',
          zh: '每款工具均单独标注开源许可证、运行平台、硬件需求与费用情况。',
        }),
        icon: Scale,
      },
      {
        title: tx({ vi: 'Theo dõi tình trạng', en: 'Tracked repository health', zh: '持续追踪动态' }),
        desc: tx({
          vi: 'Số sao, ngày cập nhật mã và trạng thái lưu trữ lấy từ dữ liệu GitHub, làm mới định kỳ.',
          en: 'GitHub stars, last push dates, and archive status are synced from real repository metadata.',
          zh: 'GitHub 星标数、最近提交日期与归档状态均同步自真实仓库数据。',
        }),
        icon: ShieldCheck,
      },
    ],
    [lang]
  );

  const faqs = useMemo(
    () => [
      {
        q: tx({
          vi: 'VibeLab Việt là gì?',
          en: 'What is VibeLab Viet?',
          zh: 'VibeLab Viet 是什么？',
        }),
        a: tx({
          vi: 'VibeLab Việt là thư viện công cụ số có biên tập do VNEconomics vận hành. Mỗi công cụ có bài tóm tắt tiếng Việt về công dụng, điều kiện cài đặt, giấy phép và link về kho gốc của tác giả, giúp bạn chọn đúng công cụ trước khi bỏ thời gian cài thử.',
          en: 'VibeLab Viet is an editorially curated digital tool library operated by VNEconomics. Every listing summarizes capabilities, installation prerequisites, licensing, and links straight to the original author repository.',
          zh: 'VibeLab Viet 是由 VNEconomics 运营的精选数字工具图书馆。每款工具均提供功能摘要、安装条件、许可证说明及原作者官方代码库直链，帮助您在安装试用前高效选型。',
        }),
      },
      {
        q: tx({
          vi: 'Các công cụ trên sàn có mất phí không?',
          en: 'Are the tools listed here free to use?',
          zh: '平台收录的工具是否收费？',
        }),
        a: tx({
          vi: 'Phần lớn là phần mềm mã nguồn mở, tải và dùng miễn phí từ kho gốc. Một số có bản dịch vụ trả phí hoặc giới hạn dùng thương mại; điều này được ghi ở mục giấy phép của từng công cụ. VibeLab không bán lại phần mềm.',
          en: 'Most entries are free, open-source software downloaded directly from the original repo. Some offer paid cloud tiers or commercial-use restrictions, which are noted in each tool’s license field. VibeLab does not resell software.',
          zh: '绝大多数收录工具为免费开源软件，直接从原作者仓库下载使用。部分工具提供付费云服务或限制商业用途，相关信息均在许可证栏位标明。VibeLab 不直接售卖软件。',
        }),
      },
      {
        q: tx({
          vi: 'Làm sao biết công cụ còn được phát triển?',
          en: 'How can I verify if a tool is actively maintained?',
          zh: '如何判断一款工具是否仍在持续维护？',
        }),
        a: tx({
          vi: 'Mỗi công cụ hiển thị ngày cập nhật mã gần nhất và trạng thái lưu trữ lấy từ GitHub. Trong sàn, dùng bộ lọc "Tình trạng phát triển" hoặc sắp xếp "Mới cập nhật mã" để ưu tiên công cụ còn được bảo trì.',
          en: 'Each listing tracks the latest code push date and archive flag from GitHub. In the Tool Mall, use the Development Activity filter or sort by "Recently Updated Code" to prioritize active projects.',
          zh: '每款工具均展示来自 GitHub 的最新代码推送日期与归档状态。在工具商城中，可使用“开发状态”筛选或按“最近代码更新”排序，优先挑选活跃维护的项目。',
        }),
      },
      {
        q: tx({
          vi: 'Có được dùng các công cụ này cho doanh nghiệp không?',
          en: 'Can these tools be used in commercial or enterprise projects?',
          zh: '这些工具可以用于商业或企业项目吗？',
        }),
        a: tx({
          vi: 'Tùy giấy phép. Nhóm MIT, Apache, BSD cho phép dùng và tích hợp thương mại khá thoải mái; GPL, AGPL có nghĩa vụ công khai mã khi phân phối; một số giấy phép khác hạn chế dùng thương mại. Dùng bộ lọc giấy phép trong sàn và luôn đọc tệp LICENSE gốc trước khi triển khai.',
          en: 'It depends on the license. MIT, Apache, and BSD are permissive for commercial adoption; GPL/AGPL require source disclosure on redistribution; Fair-code/BSL may restrict commercial hosting. Always filter by license and inspect the original LICENSE file before deploying.',
          zh: '取决于具体开源协议。MIT、Apache、BSD 允许自由商用；GPL/AGPL 在分发时要求公开源码；Fair-code 或 BSL 等则可能限制商业托管。部署前请结合许可证筛选器并阅读原仓库的 LICENSE 文件。',
        }),
      },
    ],
    [lang]
  );

  const localizedResources = useMemo(
    () => getLocalizedResources(resources, lang),
    [lang, dataRev]
  );

  const localizedGuides = useMemo(
    () => getLocalizedGuides(guides, lang),
    [lang, dataRev]
  );

  const data = useMemo(() => {
    const byStars = [...localizedResources].sort((a, b) => (b.stars || 0) - (a.stars || 0));
    const pushed = new Map<number, string>();
    let active6m = 0;
    for (const r of localizedResources) {
      const f = getRepoFact(r);
      if (f?.p) {
        pushed.set(r.id, f.p);
        const d = daysBetween(f.p, REPO_FACTS_DATE);
        if (!f.a && d >= 0 && d <= 182) active6m++;
      }
    }

    const catStats = categories.map((c) => {
      const items = byStars.filter((r) => r.category === c.name);
      return {
        c: getLocalizedCategory(c, lang),
        count: items.length,
        top: items.slice(0, 3),
      };
    });

    const featured = catStats.map((s) => s.top[0]).filter(Boolean).slice(0, 12) as Resource[];
    const updated = localizedResources
      .filter((r) => pushed.has(r.id) && !getRepoFact(r)?.a)
      .sort(
        (a, b) =>
          (pushed.get(b.id) || '').localeCompare(pushed.get(a.id) || '') ||
          (b.stars || 0) - (a.stars || 0)
      )
      .slice(0, 12);
    const fresh = [...localizedResources]
      .sort((a, b) => (b.observed_at || '').localeCompare(a.observed_at || '') || b.id - a.id)
      .slice(0, 12);

    const domainStats = DOMAIN_OPTIONS.map((d) => ({
      d: getLocalizedDomain(d, lang),
      count: localizedResources.filter((r) => r.domains?.includes(d.key)).length,
    })).filter((x) => x.count > 0);

    const latestObserved = localizedResources.reduce(
      (m, r) => (r.observed_at > m ? r.observed_at : m),
      ''
    );

    return { byStars, catStats, featured, updated, fresh, domainStats, active6m, latestObserved };
  }, [localizedResources, lang]);

  const tabs: { key: TabKey; label: string; hint: string; items: Resource[]; more: string }[] = [
    {
      key: 'featured',
      label: tx({ vi: 'Nổi bật mỗi chuyên mục', en: 'Top per Category', zh: '各分类精选' }),
      hint: tx({
        vi: 'Công cụ nhiều sao GitHub nhất của từng chuyên mục',
        en: 'Highest-starred GitHub tool from each category',
        zh: '每个分类中 GitHub 星标数最高的代表工具',
      }),
      items: data.featured,
      more: '/tai-nguyen',
    },
    {
      key: 'updated',
      label: tx({ vi: 'Mới cập nhật mã', en: 'Recently Updated', zh: '近期代码更新' }),
      hint: tx({
        vi: `Theo ngày đẩy mã gần nhất trên GitHub (dữ liệu ngày ${formatDateLocalized(REPO_FACTS_DATE, 'vi')})`,
        en: `Ordered by latest GitHub push date (synced ${formatDateLocalized(REPO_FACTS_DATE, 'en')})`,
        zh: `按 GitHub 最近代码提交日期排序（数据同步于 ${formatDateLocalized(REPO_FACTS_DATE, 'zh')}）`,
      }),
      items: data.updated,
      more: '/tai-nguyen?sort=updated',
    },
    {
      key: 'new',
      label: tx({ vi: 'Mới vào sàn', en: 'Newly Curated', zh: '最新收录' }),
      hint: tx({
        vi: 'Công cụ vừa được biên tập và thêm vào thư viện',
        en: 'Tools recently reviewed and added to the library',
        zh: '最新完成编辑梳理并收录入库的工具',
      }),
      items: data.fresh,
      more: '/tai-nguyen?sort=latest',
    },
    {
      key: 'stars',
      label: tx({ vi: 'Nhiều sao nhất', en: 'Most Starred', zh: '最多星标' }),
      hint: tx({
        vi: 'Được cộng đồng GitHub quan tâm nhiều nhất',
        en: 'Most popular across the GitHub open-source community',
        zh: 'GitHub 开源社区关注度最高的项目',
      }),
      items: data.byStars.slice(0, 12),
      more: '/tai-nguyen?sort=stars',
    },
  ];
  const current = tabs.find((t) => t.key === tab) || tabs[0];

  const suggestions = useMemo(
    () => (query.trim().length >= 2 ? searchResources(localizedResources, query, 6) : []),
    [localizedResources, query]
  );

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

  const total = formatNumberLocalized(resources.length, lang);

  useSEO({
    title: tx({
      vi: `VibeLab Việt — Thư viện ${total} công cụ số, AI và mã nguồn mở có biên tập`,
      en: `VibeLab Viet — Library of ${total} Curated Open-Source & AI Digital Tools`,
      zh: `VibeLab Viet — ${total} 款精选开源、AI 与数字工具图书馆`,
    }),
    description: tx({
      vi: `Tra cứu ${total} công cụ AI, phần mềm mã nguồn mở và công cụ số cho văn phòng, marketing, dữ liệu, nghiên cứu. Tóm tắt tiếng Việt, ghi rõ giấy phép, điều kiện cài đặt và dẫn về kho gốc.`,
      en: `Explore ${total} curated AI tools, open-source software, and digital utilities for office, marketing, data, and research. Transparent licenses, setup requirements, and direct repo links.`,
      zh: `检索 ${total} 款适用于办公、营销、数据分析与学术研究的 AI 工具与开源软件。清晰标注开源协议、安装条件与原作者仓库直链。`,
    }),
    canonicalUrl: `${SITE}/`,
    ogImage: `${SITE}/logo.png`,
    keywords: tx({
      vi: ['VibeLab Việt', 'công cụ AI miễn phí', 'phần mềm mã nguồn mở', 'công cụ số', 'thư viện công cụ', 'vneconomics store'],
      en: ['VibeLab Viet', 'free AI tools', 'open-source software', 'digital tools library', 'vneconomics store'],
      zh: ['VibeLab Viet', '免费 AI 工具', '开源软件', '数字工具库', 'vneconomics store'],
    }),
    jsonLdSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: brandName,
        alternateName: 'VNEconomics Store',
        url: `${SITE}/`,
        inLanguage: getLocaleCode(lang),
        description: tx({
          vi: 'Thư viện công cụ số, AI và phần mềm mã nguồn mở có biên tập dành cho người Việt',
          en: 'Editorially curated library of digital tools, AI utilities, and open-source software',
          zh: '独立编辑精选的数字工具、AI 应用与开源软件图书馆',
        }),
        publisher: { '@type': 'Organization', name: 'VNEconomics', url: parentUrl },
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
        url: parentUrl,
        logo: `${SITE}/logo.png`,
        sameAs: ecosystemSites.map((s) => s.url).filter((u) => !u.includes('staging')),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  });

  // Mỗi số liệu là một lối vào: bấm để mở đúng danh sách tương ứng
  const stats = [
    { value: total, label: tx({ vi: 'công cụ có bài tóm tắt', en: 'curated tools with briefs', zh: '款带摘要的工具' }), to: '/tai-nguyen' },
    { value: formatNumberLocalized(data.active6m, lang), label: tx({ vi: 'cập nhật mã trong 6 tháng', en: 'updated in past 6 months', zh: '近 6 个月代码活跃' }), to: '/tai-nguyen?act=6m&sort=updated' },
    { value: formatNumberLocalized(TECH_COMPANY_COUNT, lang), label: tx({ vi: 'công ty công nghệ Việt Nam', en: 'Vietnamese tech companies', zh: '家越南科技企业' }), to: '/san-cong-ty' },
    { value: String(guides.length), label: tx({ vi: 'hướng dẫn thực hành', en: 'hands-on practice guides', zh: '份实战指南' }), to: '/huong-dan' },
  ];

  return (
    <div className="bg-surface-100 min-h-screen pb-16 text-ink-900">
      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#182334] via-[#141d2c] to-[#0f1724] text-white">
        <div className="absolute inset-0 pointer-events-none opacity-60" aria-hidden="true">
          <div className="absolute -top-32 -left-20 w-[28rem] h-[28rem] bg-brand-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 right-0 w-[32rem] h-[32rem] bg-cyan-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {tx({
                vi: 'Thư viện công cụ số có biên tập cho người Việt',
                en: 'Editorially curated open-source & AI tool library',
                zh: '独立编辑精选开源与 AI 数字工具图书馆',
              })}
            </span>
          </div>
          <h1 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
            {tx({ vi: 'Tìm đúng công cụ.', en: 'Find the right tool.', zh: '选对数字工具，' })}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-cyan-200">
              {tx({ vi: 'Hiểu trước khi dùng.', en: 'Understand before you install.', zh: '安装前先看清。' })}
            </span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {tx({
              vi: `${total} công cụ AI và phần mềm mã nguồn mở, mỗi công cụ có tóm tắt tiếng Việt về công dụng, giấy phép, điều kiện cài đặt và link về kho gốc của tác giả.`,
              en: `${total} AI tools and open-source software packages—each summarized with clear use cases, license terms, setup requirements, and direct links to the author's repository.`,
              zh: `收录 ${total} 款 AI 工具与开源软件，每款均配有清晰的功能摘要、开源协议、安装条件与原作者代码库直链。`,
            })}
          </p>

          <div className="mt-7 max-w-2xl mx-auto relative text-left">
            <form onSubmit={submitSearch} role="search" className="relative flex items-center">
              <label htmlFor="home-search" className="sr-only">
                {tx({ vi: 'Tìm công cụ', en: 'Search tools', zh: '搜索工具' })}
              </label>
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
                placeholder={tx({
                  vi: 'Bạn cần làm gì? VD: đọc PDF...',
                  en: 'What do you need? e.g. parse PDF...',
                  zh: '您想做什么？例如：解析 PDF...',
                })}
                className="w-full pl-12 pr-28 sm:pr-32 py-3.5 sm:py-4 rounded-2xl bg-white text-ink-900 text-sm sm:text-base placeholder:text-ink-400 shadow-xl focus:outline-none focus:ring-4 focus:ring-brand-500/40"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 bottom-2 px-4 sm:px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold flex items-center gap-1.5 transition-colors"
              >
                <span>{tx({ vi: 'Tìm', en: 'Search', zh: '搜索' })}</span>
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
                      className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                        i === activeIdx ? 'bg-slate-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold truncate">{shortName(r.title)}</span>
                        <span className="block text-xs text-ink-500 truncate">{r.excerpt}</span>
                      </span>
                      <span className="text-[11px] font-medium text-brand-700 bg-brand-50 px-2 py-0.5 rounded shrink-0 hidden sm:inline">
                        {getCategoryLabel(r.category, lang)}
                      </span>
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => submitSearch()}
                    className="w-full mt-1 px-3 py-2 rounded-xl text-xs font-semibold text-brand-700 hover:bg-brand-50 text-left"
                  >
                    {tx({
                      vi: `Xem tất cả kết quả cho "${query.trim()}" →`,
                      en: `View all results for "${query.trim()}" →`,
                      zh: `查看 "${query.trim()}" 的全部结果 →`,
                    })}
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

          <ul className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {stats.map((s) => (
              <li key={s.to}>
                <Link
                  to={s.to}
                  className="group block h-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 hover:bg-white/10 hover:border-white/25 transition-colors"
                >
                  <span className="block text-xl sm:text-2xl font-extrabold text-white">{s.value}</span>
                  <span className="flex items-center justify-center gap-1 text-[11px] sm:text-xs text-slate-400 group-hover:text-slate-200 mt-0.5">
                    {s.label}
                    <ChevronRight className="w-3 h-3 opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 space-y-8 pt-8">
        {/* 2. Categories */}
        <section aria-labelledby="home-categories" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <div className="flex items-end justify-between gap-3 mb-5">
            <div>
              <h2 id="home-categories" className="text-lg sm:text-xl font-bold text-ink-900">
                {tx({ vi: 'Chọn theo nhu cầu', en: 'Browse by Need', zh: '按任务需求分类' })}
              </h2>
              <p className="text-xs sm:text-sm text-ink-500 mt-1">
                {tx({
                  vi: `${categories.length} chuyên mục, sắp theo việc bạn muốn hoàn thành`,
                  en: `${categories.length} categories organized around the tasks you want to get done`,
                  zh: `共 ${categories.length} 个分类，围绕您实际要完成的任务场景划分`,
                })}
              </p>
            </div>
            <Link to="/tai-nguyen" className="text-xs sm:text-sm text-brand-600 font-semibold hover:underline flex items-center shrink-0">
              {tx({ vi: 'Toàn bộ sàn', en: 'Full catalog', zh: '全部工具' })} <ChevronRight className="w-4 h-4" />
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
                      <p className="text-xs text-ink-500 mt-0.5">
                        {count} {tx({ vi: 'công cụ', en: 'tools', zh: '款工具' })}
                      </p>
                    </div>
                  </div>
                  <p className="hidden sm:block text-xs text-ink-600 mt-3 mb-3 leading-snug line-clamp-2">{c.description}</p>
                  {top.length > 0 && (
                    <p className="hidden sm:block text-[11px] text-ink-400 mt-auto pt-3 border-t border-slate-100 line-clamp-1">
                      {tx({ vi: 'Tiêu biểu:', en: 'Featured:', zh: '代表工具:' })}{' '}
                      <span className="text-ink-600">{top.map((r) => shortName(r.title)).join(', ')}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Showcase tabs */}
        <section aria-labelledby="home-showcase" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
            <div>
              <h2 id="home-showcase" className="text-lg sm:text-xl font-bold text-ink-900">
                {tx({ vi: 'Khám phá công cụ', en: 'Discover Tools', zh: '探索精选工具' })}
              </h2>
              <p className="text-xs sm:text-sm text-ink-500 mt-1">{current.hint}</p>
            </div>
            <div
              role="tablist"
              aria-label={tx({ vi: 'Cách sắp xếp công cụ', en: 'Sort tools by', zh: '工具排序方式' })}
              className="grid grid-cols-2 sm:flex gap-1.5"
            >
              {tabs.map((tItem) => (
                <button
                  key={tItem.key}
                  role="tab"
                  type="button"
                  aria-selected={tab === tItem.key}
                  aria-controls="home-showcase-panel"
                  onClick={() => setTab(tItem.key)}
                  className={`sm:whitespace-nowrap px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
                    tab === tItem.key
                      ? 'bg-ink-900 text-white border-ink-900'
                      : 'bg-white text-ink-600 border-slate-200 hover:border-slate-300 hover:text-ink-900'
                  }`}
                >
                  {tItem.label}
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
              {tx({ vi: 'Xem thêm trong sàn', en: 'Explore more in Mall', zh: '在商城查看更多' })}{' '}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* 4. Condition filters + Domains */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section aria-labelledby="home-conditions" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
            <h2 id="home-conditions" className="text-lg font-bold text-ink-900">
              {tx({ vi: 'Lọc theo điều kiện của bạn', en: 'Filter by Your Constraints', zh: '按运行与许可条件筛选' })}
            </h2>
            <p className="text-xs sm:text-sm text-ink-500 mt-1 mb-4">
              {tx({
                vi: 'Biết trước công cụ chạy ở đâu, cần máy gì và dùng thương mại được không',
                en: 'Know upfront where tools run, hardware needs, and commercial licensing',
                zh: '提前了解工具的运行平台、硬件需求以及是否允许商用',
              })}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {conditionFilters.map((f) => {
                const Icon = f.icon;
                return (
                  <Link
                    key={f.to}
                    to={f.to}
                    className="group flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-brand-400 hover:bg-brand-50/40 transition-colors"
                  >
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
            <h2 id="home-domains" className="text-lg font-bold text-ink-900">
              {tx({ vi: 'Công cụ theo ngành nghề', en: 'Tools by Industry Domain', zh: '按行业领域浏览工具' })}
            </h2>
            <p className="text-xs sm:text-sm text-ink-500 mt-1 mb-4">
              {tx({
                vi: 'Gom công cụ hữu ích cho từng lĩnh vực công việc',
                en: 'Curated tools grouped by professional domain and discipline',
                zh: '按专业工作领域归集的高实用度开源工具',
              })}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {data.domainStats.map(({ d, count }) => {
                const Icon = ICONS[d.iconName] || Layers;
                return (
                  <Link
                    key={d.slug}
                    to={`/linh-vuc/${d.slug}`}
                    className="group flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-brand-400 hover:bg-brand-50/40 transition-colors"
                  >
                    <span className="w-9 h-9 rounded-lg bg-slate-100 text-ink-700 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-brand-600">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink-900 group-hover:text-brand-700 truncate">{d.shortLabel}</span>
                      <span className="block text-xs text-ink-500">
                        {count} {tx({ vi: 'công cụ', en: 'tools', zh: '款工具' })}
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-ink-300 group-hover:text-brand-600 shrink-0" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        {/* 5. Vietnam Tech Companies Hub */}
        <section aria-labelledby="home-tech-hub" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold mb-2">
                <Building2 className="w-3.5 h-3.5" />
                <span>
                  {tx({
                    vi: `${TECH_COMPANY_COUNT} Công Ty Công Nghệ • ${techCompanyCategories.length} Nhóm Lĩnh Vực`,
                    en: `${TECH_COMPANY_COUNT} Tech Companies • ${techCompanyCategories.length} Tech Domains`,
                    zh: `${TECH_COMPANY_COUNT} 家科技企业 • ${techCompanyCategories.length} 大技术领域`,
                  })}
                </span>
              </div>
              <h2 id="home-tech-hub" className="text-lg sm:text-xl font-bold text-ink-900">
                {tx({
                  vi: 'Sàn Công Ty Công Nghệ & Phần Mềm Việt Nam',
                  en: 'Vietnam Technology & Software Companies Hub',
                  zh: '越南科技与软件企业目录',
                })}
              </h2>
              <p className="text-xs sm:text-sm text-ink-500 mt-1">
                {tx({
                  vi: 'Tra cứu tập đoàn công nghệ, công ty phần mềm, SaaS, Cloud, AI, Fintech, bảo mật và trung tâm R&D hàng đầu tại Việt Nam.',
                  en: 'Explore Vietnam’s leading tech corporations, software engineering firms, SaaS, Cloud, AI, Fintech, cybersecurity, and global R&D centers.',
                  zh: '探索越南领先的科技集团、软件开发、SaaS、云计算、AI、金融科技、网络安全及跨国研发中心。',
                })}
              </p>
            </div>
            <Link
              to="/san-cong-ty"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold transition-colors shrink-0"
            >
              <span>
                {tx({
                  vi: `Khám phá ${TECH_COMPANY_COUNT} công ty`,
                  en: `Explore ${TECH_COMPANY_COUNT} companies`,
                  zh: `浏览全部 ${TECH_COMPANY_COUNT} 家企业`,
                })}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {techCompanyCategories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/san-cong-ty?cat=${cat.slug}`}
                className="px-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 text-[11px] font-semibold text-ink-700 transition-colors"
              >
                {lang === 'zh' ? cat.shortNameZh : lang === 'en' ? cat.shortNameEn : cat.shortName}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {FEATURED_TECH_COMPANIES_PREVIEW.map((co) => {
              const coName =
                lang === 'zh' ? co.nameZh || co.nameEn || co.name : lang === 'en' ? co.nameEn || co.name : co.name;
              const coCat =
                lang === 'zh' ? co.categoryZh : lang === 'en' ? co.categoryEn : co.category;
              const coTagline =
                lang === 'zh' ? co.taglineZh : lang === 'en' ? co.taglineEn : co.tagline;
              return (
                <Link
                  key={co.slug}
                  to={`/san-cong-ty/${co.slug}`}
                  className="group p-4 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-white hover:border-indigo-400 hover:shadow-card transition-all flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 truncate">
                        {coCat}
                      </span>
                      <span className="text-[10px] font-semibold text-ink-400 shrink-0">
                        {formatTechCompanyType(co.companyType, lang, true)}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-ink-900 group-hover:text-indigo-700 mt-2">
                      {coName}
                    </h3>
                    <p className="text-xs text-ink-500 mt-1 line-clamp-2 leading-relaxed">{coTagline}</p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-ink-500 pt-2 border-t border-slate-100">
                    <span className="truncate">
                      {co.cities
                        .slice(0, 2)
                        .map((ct) => formatTechCity(ct, lang))
                        .join(', ')}
                    </span>
                    <span className="text-indigo-600 font-bold inline-flex items-center gap-0.5 shrink-0">
                      {tx({ vi: 'Chi tiết', en: 'Details', zh: '详情' })}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 6. Curation methodology */}
        <section aria-labelledby="home-method" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
            <div>
              <h2 id="home-method" className="text-lg sm:text-xl font-bold text-ink-900">
                {tx({
                  vi: 'VibeLab biên tập mỗi công cụ thế nào',
                  en: 'How VibeLab Curates Every Tool',
                  zh: 'VibeLab 如何编辑与核验每款工具',
                })}
              </h2>
              <p className="text-xs sm:text-sm text-ink-500 mt-1">
                {tx({
                  vi: 'Mục tiêu: bạn biết công cụ làm được gì và có hợp với mình không trước khi cài.',
                  en: 'Goal: know exactly what a tool does and whether it fits your setup before installing.',
                  zh: '目标：在动手安装前，明确知晓工具的能力边界与环境契合度。',
                })}
              </p>
            </div>
            <Link to="/tieu-chi" className="text-xs sm:text-sm text-brand-600 font-semibold hover:underline flex items-center shrink-0">
              {tx({ vi: 'Đọc tiêu chí biên tập', en: 'Read editorial criteria', zh: '阅读编辑标准' })}{' '}
              <ChevronRight className="w-4 h-4" />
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
                    <span className="text-[11px] font-bold text-ink-400">
                      {tx({ vi: `BƯỚC ${i + 1}`, en: `STEP ${i + 1}`, zh: `第 ${i + 1} 步` })}
                    </span>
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
              {tx({
                vi: 'VibeLab không bán lại phần mềm và không thay tác giả bảo đảm an toàn. Luôn tải từ kho gốc và đọc giấy phép trước khi dùng.',
                en: 'VibeLab does not resell software or provide vendor security warranties. Always download from original repos and review licenses before use.',
                zh: 'VibeLab 不转售软件，也不代原作者承担安全担保。请始终从官方原仓库下载并仔细阅读许可证条款。',
              })}
              {data.latestObserved &&
                tx({
                  vi: ` Thư viện cập nhật gần nhất ngày ${formatDateLocalized(data.latestObserved, 'vi')}.`,
                  en: ` Library last updated ${formatDateLocalized(data.latestObserved, 'en')}.`,
                  zh: ` 工具库最近更新于 ${formatDateLocalized(data.latestObserved, 'zh')}。`,
                })}
            </span>
          </p>
        </section>

        {/* 6. Practice Guides */}
        {localizedGuides.length > 0 && (
          <section aria-labelledby="home-guides" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <h2 id="home-guides" className="text-lg sm:text-xl font-bold text-ink-900">
                  {tx({ vi: 'Hướng dẫn thực hành', en: 'Hands-on Practice Guides', zh: '实战操作指南' })}
                </h2>
                <p className="text-xs sm:text-sm text-ink-500 mt-1">
                  {tx({
                    vi: 'Đi từng bước với công cụ thật, viết cho người mới',
                    en: 'Step-by-step workflows with real tools, designed for beginners',
                    zh: '面向新手的真实工具分步实战教程',
                  })}
                </p>
              </div>
              <Link to="/huong-dan" className="text-xs sm:text-sm text-brand-600 font-semibold hover:underline flex items-center shrink-0">
                {tx({ vi: 'Tất cả hướng dẫn', en: 'All guides', zh: '全部指南' })} <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {localizedGuides.slice(0, 3).map((g) => (
                <Link
                  key={g.id}
                  to={`/huong-dan/${g.slug}`}
                  className="group p-4 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-white hover:border-brand-400 hover:shadow-card transition-all"
                >
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-400">
                    {g.isFlagship && (
                      <span className="px-1.5 py-0.5 rounded bg-brand-600 text-white text-[10px] font-bold">
                        {tx({ vi: 'MỚI', en: 'NEW', zh: '最新' })} {g.version || ''}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {g.readTime}
                    </span>
                    <span aria-hidden="true">•</span>
                    <span className="text-brand-600 font-medium">
                      {g.stepDetails?.length || g.steps.length}{' '}
                      {tx({ vi: 'bước', en: 'steps', zh: '步' })}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-ink-900 group-hover:text-brand-700 mt-2 line-clamp-2">{g.title}</h3>
                  <p className="text-xs text-ink-500 mt-1.5 line-clamp-3 leading-relaxed">{g.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 7. FAQ */}
        <section aria-labelledby="home-faq" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <h2 id="home-faq" className="text-lg sm:text-xl font-bold text-ink-900 mb-4">
            {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently Asked Questions', zh: '常见问题解答' })}
          </h2>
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

        {/* 8. VNEconomics Ecosystem */}
        <section aria-labelledby="home-eco" className="bg-white rounded-2xl shadow-soft border border-slate-200 p-5 sm:p-6">
          <div className="flex items-end justify-between gap-3 mb-5 flex-wrap">
            <div>
              <h2 id="home-eco" className="text-lg sm:text-xl font-bold text-ink-900">
                {tx({ vi: 'Hệ sinh thái VNEconomics', en: 'VNEconomics Ecosystem', zh: 'VNEconomics 生态矩阵' })}
              </h2>
              <p className="text-xs sm:text-sm text-ink-500 mt-1">
                {tx({
                  vi: 'Các website cùng hệ thống do VNEconomics xây dựng và vận hành',
                  en: 'Connected platforms built and operated by VNEconomics',
                  zh: '由 VNEconomics 构建并运营的同系列平台',
                })}
              </p>
            </div>
            <a href={parentUrl} className="text-xs sm:text-sm text-brand-600 font-semibold hover:underline flex items-center gap-1">
              {tx({ vi: 'Về trang mẹ', en: 'Visit main portal', zh: '访问主站' })} <ExternalLink className="w-3.5 h-3.5" />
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

        {/* 9. Bottom CTA */}
        <section className="rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold">
              {tx({ vi: 'Chưa biết bắt đầu từ đâu?', en: 'Not sure where to start?', zh: '不知从何入手？' })}
            </h2>
            <p className="text-sm text-white/80 mt-1">
              {tx({
                vi: 'Mở sàn, chọn điều kiện máy và giấy phép, rồi đọc bài tóm tắt trước khi cài.',
                en: 'Open the Tool Mall, filter by your OS & license constraints, and read the brief before installing.',
                zh: '打开工具商城，按系统环境与开源协议筛选，安装前先阅读核心摘要。',
              })}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/tai-nguyen" className="px-5 py-2.5 rounded-lg bg-white text-brand-700 text-sm font-bold hover:bg-slate-100 transition-colors">
              {tx({ vi: 'Mở sàn công cụ', en: 'Open Tool Mall', zh: '打开工具商城' })}
            </Link>
            <Link to="/huong-dan" className="px-5 py-2.5 rounded-lg border border-white/40 text-white text-sm font-semibold hover:bg-white/10 transition-colors">
              {tx({ vi: 'Xem hướng dẫn', en: 'Browse Guides', zh: '查看实战指南' })}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
