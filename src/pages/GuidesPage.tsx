import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  FileCode2,
  GraduationCap,
  LifeBuoy,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import {
  getAllGuideDownloads,
  getAllGuidePrompts,
  getAllTroubleshootingItems,
  guides,
  resolveGuideTemplate,
} from '../data/guides';
import { GuideCopyButton } from '../components/guides/GuideCopyButton';
import { GuideDownloadsSection } from '../components/guides/GuideDownloadsSection';
import { KEEP_SCROLL_STATE } from '../components/ScrollManager';
import { useSEO } from '../utils/useSEO';
import { useTranslation, getLocalizedGuides } from '../core/i18n';

type HubTab = 'labs' | 'prompts' | 'troubleshoot';
type TrackFilter = 'all' | 'project' | 'starter' | 'safety';

function readProgressCount(slug: string): number {
  try {
    const raw = localStorage.getItem(`vibelab_guide_progress_${slug}`);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export const GuidesPage: React.FC = () => {
  const { lang, tx, dataRev } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as HubTab) || 'labs';
  const trackFilter = (searchParams.get('track') as TrackFilter) || 'all';
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const [classroomMode, setClassroomMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vibelab_classroom_mode') === '1';
    } catch {
      return false;
    }
  });
  const [mssv, setMssv] = useState<string>(() => {
    try {
      return localStorage.getItem('vibelab_student_mssv') || '';
    } catch {
      return '';
    }
  });

  useSEO({
    title: tx({
      vi: 'Phòng Thực Hành Số & Hướng Dẫn Từng Bước — VibeLab Việt',
      en: 'Digital Practice Hub & Step-by-Step Guides — VibeLab Viet',
      zh: '数字实战实验室与分步指南 — VibeLab Viet',
    }),
    description: tx({
      vi: 'Kho bài thực hành công cụ số an toàn, Thư viện Phiếu Prompt (Antigravity, Claude Code, Codex) và Sổ tay Tự gỡ rối biên tập theo tiêu chí VibeLab.',
      en: 'Safe hands-on digital labs, Prompt Sheet Library (Antigravity, Claude Code, Codex), and 5-minute Self-Troubleshooting Handbook curated to VibeLab standards.',
      zh: '安全高效的数字工具实战实验室、提示词卡片库 (Antigravity, Claude Code, Codex) 与 5 分钟自助排障手册。',
    }),
    canonicalUrl: 'https://store.vneconomics.com/huong-dan',
    keywords: tx({
      vi: ['hướng dẫn thực hành', 'Antigravity 2.0', 'Claude Code', 'VibeLab Việt', 'phiếu prompt', 'tự gỡ rối'],
      en: ['practice guides', 'Antigravity 2.0', 'Claude Code', 'VibeLab Viet', 'prompt library', 'troubleshooting'],
      zh: ['实战指南', 'Antigravity 2.0', 'Claude Code', 'VibeLab Viet', '提示词库', '故障排查'],
    }),
  });

  const localizedGuides = useMemo(() => getLocalizedGuides(guides, lang), [lang, dataRev]);

  const updateTab = (tab: HubTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true, state: KEEP_SCROLL_STATE });
  };

  const updateTrack = (track: TrackFilter) => {
    const next = new URLSearchParams(searchParams);
    if (track === 'all') next.delete('track');
    else next.set('track', track);
    setSearchParams(next, { replace: true, state: KEEP_SCROLL_STATE });
  };

  const handleToggleClassroom = () => {
    const next = !classroomMode;
    setClassroomMode(next);
    try {
      localStorage.setItem('vibelab_classroom_mode', next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  };

  const handleMssvChange = (val: string) => {
    setMssv(val);
    try {
      localStorage.setItem('vibelab_student_mssv', val);
    } catch {
      // ignore storage errors
    }
  };

  const normalizedQuery = query.trim().toLowerCase();

  const filteredGuides = useMemo(() => {
    return localizedGuides.filter((g) => {
      if (trackFilter !== 'all' && g.track !== trackFilter) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        g.title,
        g.excerpt,
        g.prerequisites,
        ...(g.tools || []),
        ...g.steps.map((s) => `${s.title} ${s.description}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [localizedGuides, trackFilter, normalizedQuery]);

  const allPrompts = useMemo(() => getAllGuidePrompts(lang), [lang, dataRev]);
  const filteredPrompts = useMemo(() => {
    if (!normalizedQuery) return allPrompts;
    return allPrompts.filter((p) =>
      `${p.title} ${p.stepNumber} ${p.guideTitle} ${p.template}`
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [allPrompts, normalizedQuery]);

  const allTroubles = useMemo(() => getAllTroubleshootingItems(lang), [lang, dataRev]);
  const allDownloads = useMemo(() => getAllGuideDownloads(lang), [lang, dataRev]);
  const filteredTroubles = useMemo(() => {
    if (!normalizedQuery) return allTroubles;
    return allTroubles.filter((t) =>
      `${t.symptom} ${t.cause} ${t.fix} ${t.stepNumber} ${t.guideTitle}`
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [allTroubles, normalizedQuery]);

  const flagshipGuide = localizedGuides.find((g) => g.isFlagship) || localizedGuides[0];

  return (
    <div className="bg-surface-100 min-h-screen pb-16 text-ink-900">
      {/* Top Hero & Learning Orientation */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-8 lg:py-10">
          <nav className="flex items-center gap-1.5 text-xs text-ink-500 mb-5">
            <Link to="/" className="text-brand-600 hover:underline">
              {tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' })}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-ink-400" />
            <span className="text-ink-800 font-semibold">
              {tx({ vi: 'Phòng thực hành & Hướng dẫn', en: 'Practice Hub & Guides', zh: '实战实验室与指南' })}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#16243a] via-[#1c3254] to-[#111e33] text-white p-6 sm:p-8 flex flex-col justify-between border border-slate-800 shadow-soft">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {tx({
                      vi: 'Khẩu hiệu thực hành: Bạn ra lệnh – Agent làm – Bạn duyệt',
                      en: 'Practice Motto: You Direct – Agent Builds – You Verify',
                      zh: '实战准则：你下达指令 – Agent 执行构建 – 你验收确认',
                    })}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight tracking-tight">
                  {tx({
                    vi: 'Phòng Thực Hành Số An Toàn',
                    en: 'Safe Digital Practice Lab',
                    zh: '安全数字实战实验室',
                  })}
                </h1>
                <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed max-w-2xl">
                  {tx({
                    vi: 'Thực hành từng bước từ máy trống tới sản phẩm chạy thật. Mọi bài học đều có phiếu prompt nguyên văn, tiêu chí kiểm chứng bằng mắt, lối thoát dự phòng và bảng tự gỡ rối trong 5 phút.',
                    en: 'Go step by step from a clean machine to a live deployed app. Every lab includes verbatim prompt sheets, visual verification signals, fallback routes, and a 5-minute troubleshooting handbook.',
                    zh: '从零基础电脑一步步构建并上线真实可用项目。每节实验课均配备可直接复制的提示词卡片、可视化验收标准、备用绕行方案以及 5 分钟自助排错手册。',
                  })}
                </p>
              </div>

              <div className="pt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={`/huong-dan/${flagshipGuide.slug}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-ink-900 text-xs font-bold hover:bg-slate-100 transition-colors"
                >
                  <span>
                    {tx({
                      vi: 'Mở bài Flagship v2.3: Cửa hàng Online',
                      en: 'Open Flagship v2.3: Online Store Lab',
                      zh: '打开旗舰实战 v2.3：在线商店项目',
                    })}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => updateTab('troubleshoot')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LifeBuoy className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {tx({
                      vi: 'Đang gặp lỗi? Tra Bác sĩ Gỡ rối',
                      en: 'Hit an error? Open Error Doctor',
                      zh: '遇到报错？打开排错医生',
                    })}
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3 flex-1">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-md">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    {tx({
                      vi: '3 Quy tắc An toàn Bắt buộc',
                      en: '3 Mandatory Safety Rules',
                      zh: '3 条强制安全守则',
                    })}
                  </span>
                  <Link to="/tieu-chi" className="text-xs font-semibold text-brand-600 hover:underline">
                    {tx({ vi: 'Tiêu chí VibeLab', en: 'VibeLab Criteria', zh: 'VibeLab 标准' })}
                  </Link>
                </div>
                <ul className="space-y-2 text-xs text-ink-700 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      {tx({
                        vi: 'Không nhập thẻ, không nâng cấp gói: Chỉ dùng gói miễn phí (GitHub Free, Firebase Spark, Vercel Hobby).',
                        en: 'No credit cards, no paid upgrades: Stick strictly to free tiers (GitHub Free, Firebase Spark, Vercel Hobby).',
                        zh: '绝不绑定银行卡或升级付费套餐：仅使用免费额度（GitHub Free、Firebase Spark、Vercel Hobby）。',
                      })}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      {tx({
                        vi: 'Không dán mật khẩu, OTP, token vào chat: Luôn đăng nhập trực tiếp trên trình duyệt chính chủ.',
                        en: 'Never paste passwords, OTPs, or tokens into chat: Always sign in via official browser pages.',
                        zh: '切勿将密码、OTP 或 Token 粘贴进对话框：始终在官方浏览器页面直接登录。',
                      })}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      {tx({
                        vi: 'Cô lập đúng 1 thư mục bài tập: Chỉ dùng dữ liệu giả lập; giữ bản mốc trước khi sửa.',
                        en: 'Isolate a single lab folder: Use mock fixture data only and keep a checkpoint before edits.',
                        zh: '严格隔离单个实验目录：仅使用模拟测试数据，修改前先保留还原点。',
                      })}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    updateTab('labs');
                    updateTrack('starter');
                  }}
                  className="p-3 rounded-xl bg-white border border-slate-200 hover:border-brand-400 text-left transition-colors cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-brand-600 mb-1" />
                  <p className="text-xs font-bold text-ink-900">
                    {tx({ vi: 'Mới tinh', en: 'Starter', zh: '零基础入门' })}
                  </p>
                  <p className="text-[11px] text-ink-500">
                    {tx({ vi: '2 file offline', en: '2 offline files', zh: '2 个离线文件' })}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateTab('labs');
                    updateTrack('project');
                  }}
                  className="p-3 rounded-xl bg-white border border-slate-200 hover:border-brand-400 text-left transition-colors cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-support-600 mb-1" />
                  <p className="text-xs font-bold text-ink-900">
                    {tx({ vi: 'Dự án thật', en: 'Full Project', zh: '完整项目' })}
                  </p>
                  <p className="text-[11px] text-ink-500">
                    {tx({ vi: '7 bước Vercel', en: '7 steps Vercel', zh: '7 步部署 Vercel' })}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => updateTab('prompts')}
                  className="p-3 rounded-xl bg-white border border-slate-200 hover:border-brand-400 text-left transition-colors cursor-pointer"
                >
                  <FileCode2 className="w-4 h-4 text-amber-600 mb-1" />
                  <p className="text-xs font-bold text-ink-900">
                    {tx({ vi: 'Phiếu Prompt', en: 'Prompt Sheets', zh: '提示词卡片' })}
                  </p>
                  <p className="text-[11px] text-ink-500">
                    {tx({ vi: 'Copy 1 chạm', en: '1-click copy', zh: '一键复制' })}
                  </p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace Tabs & Search */}
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 space-y-6">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-soft space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'labs'}
                onClick={() => updateTab('labs')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'labs'
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'bg-slate-100 text-ink-700 hover:bg-slate-200/80'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>
                  {tx({
                    vi: `Lộ trình & Bài thực hành (${localizedGuides.length})`,
                    en: `Labs & Practice Guides (${localizedGuides.length})`,
                    zh: `实战路线与实验课 (${localizedGuides.length})`,
                  })}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'prompts'}
                onClick={() => updateTab('prompts')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'prompts'
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'bg-slate-100 text-ink-700 hover:bg-slate-200/80'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>
                  {tx({
                    vi: `Thư viện Phiếu Prompt (${allPrompts.length})`,
                    en: `Prompt Library (${allPrompts.length})`,
                    zh: `提示词卡片库 (${allPrompts.length})`,
                  })}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'troubleshoot'}
                onClick={() => updateTab('troubleshoot')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'troubleshoot'
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'bg-slate-100 text-ink-700 hover:bg-slate-200/80'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>
                  {tx({
                    vi: `Bác sĩ Gỡ rối (${allTroubles.length})`,
                    en: `Error Doctor (${allTroubles.length})`,
                    zh: `排错医生 (${allTroubles.length})`,
                  })}
                </span>
              </button>
            </div>

            <div className="relative w-full lg:w-96">
              <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  activeTab === 'troubleshoot'
                    ? tx({
                        vi: 'Dán chữ lỗi tiếng Anh (vd: not recognized, 404, permissions)...',
                        en: 'Paste error text (e.g., not recognized, 404, permissions)...',
                        zh: '粘贴英文报错关键词（例：not recognized、404、permissions）...',
                      })
                    : activeTab === 'prompts'
                    ? tx({
                        vi: 'Tìm nhanh prompt (vd: Firebase, Vercel, GitHub, revert)...',
                        en: 'Search prompts (e.g., Firebase, Vercel, GitHub, revert)...',
                        zh: '搜索提示词（例：Firebase、Vercel、GitHub、revert）...',
                      })
                    : tx({
                        vi: 'Tìm bài thực hành hoặc công cụ (vd: Antigravity, Codex)...',
                        en: 'Search practice guides or tools (e.g., Antigravity, Codex)...',
                        zh: '搜索实战指南或工具（例：Antigravity、Codex）...',
                      })
                }
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-brand-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-400 hover:text-ink-700"
                  aria-label={tx({ vi: 'Xóa từ khóa', en: 'Clear query', zh: '清除搜索词' })}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {activeTab === 'labs' && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-semibold text-ink-500 mr-1">
                {tx({ vi: 'Lọc theo mục tiêu:', en: 'Filter by track:', zh: '按学习目标筛选:' })}
              </span>
              {(
                [
                  ['all', tx({ vi: 'Tất cả bài học', en: 'All guides', zh: '全部指南' })],
                  ['project', tx({ vi: 'Dự án Full-Flow (Prompt → Vercel)', en: 'Full-Flow Project (Prompt → Vercel)', zh: '全流程项目 (Prompt → Vercel)' })],
                  ['starter', tx({ vi: 'Nhập môn 30 phút (Mộc Studio)', en: '30-Min Starter (Moc Studio)', zh: '30 分钟入门 (Moc Studio)' })],
                  ['safety', tx({ vi: 'An toàn nền tảng', en: 'Safety Foundation', zh: '安全基础规范' })],
                ] as [TrackFilter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateTrack(key)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    trackFilter === key
                      ? 'bg-brand-50 text-brand-700 border-brand-300 font-semibold'
                      : 'bg-white text-ink-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'prompts' && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleClassroom}
                  className={`px-3 py-1.5 rounded-lg border font-semibold transition-colors cursor-pointer ${
                    classroomMode
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : 'bg-slate-50 border-slate-200 text-ink-700 hover:bg-slate-100'
                  }`}
                >
                  {classroomMode
                    ? tx({
                        vi: 'Đang bật: Chế độ Sinh viên trên lớp',
                        en: 'Enabled: In-Class Student Mode',
                        zh: '当前开启：课堂学生模式',
                      })
                    : tx({
                        vi: 'Đang bật: Chế độ Tự học (Gọn nhẹ)',
                        en: 'Enabled: Self-Study Mode (Compact)',
                        zh: '当前开启：自主学习模式（精简）',
                      })}
                </button>
                {classroomMode && (
                  <input
                    type="text"
                    value={mssv}
                    onChange={(e) => handleMssvChange(e.target.value)}
                    placeholder={tx({
                      vi: 'Nhập MSSV để điền sẵn (vd: 2211001234)',
                      en: 'Enter Student ID to prefill (e.g., 2211001234)',
                      zh: '输入学号以自动填充（例：2211001234）',
                    })}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50/40 text-xs text-ink-900 w-64 focus:outline-none focus:border-brand-500"
                  />
                )}
              </div>
              <span className="text-ink-500">
                {tx({
                  vi: 'Mẹo: Luôn copy nguyên văn từ phiếu, chỉ gửi bước tiếp theo khi bước trước đã báo xong.',
                  en: 'Tip: Copy prompts verbatim and only advance after the previous step passes its done signal.',
                  zh: '提示：请完整复制原文提示词，待上一步确认完成后再发送下一步指令。',
                })}
              </span>
            </div>
          )}
        </div>

        {/* TAB 1: LABS LIST */}
        {activeTab === 'labs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredGuides.length === 0 ? (
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm font-semibold text-ink-700">
                  {tx({
                    vi: `Không tìm thấy bài thực hành phù hợp với "${query}".`,
                    en: `No practice guides found matching "${query}".`,
                    zh: `未找到匹配 "${query}" 的实战指南。`,
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    updateTrack('all');
                  }}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold cursor-pointer"
                >
                  {tx({ vi: 'Xem lại toàn bộ bài thực hành', en: 'Show all guides', zh: '查看全部实战指南' })}
                </button>
              </div>
            ) : (
              filteredGuides.map((guide) => {
                const totalSteps = guide.stepDetails?.length || guide.steps.length;
                const doneCount = readProgressCount(guide.slug);
                const progressPct = totalSteps > 0 ? Math.round((doneCount / totalSteps) * 100) : 0;

                return (
                  <article
                    key={guide.id}
                    className={`bg-white rounded-2xl border p-6 sm:p-7 flex flex-col justify-between transition-all shadow-card hover:shadow-card-hover ${
                      guide.isFlagship
                        ? 'lg:col-span-2 border-brand-300/90 ring-1 ring-brand-100'
                        : 'border-slate-200/90'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {guide.isFlagship && (
                            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-brand-600 text-white">
                              {tx({ vi: 'FLAGSHIP · MỚI NHẤT', en: 'FLAGSHIP · LATEST', zh: '旗舰教程 · 最新' })}
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                            {guide.level || tx({ vi: 'Hướng dẫn', en: 'Guide', zh: '指南' })}
                          </span>
                          {guide.version && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-slate-100 text-ink-700">
                              {guide.version}
                            </span>
                          )}
                          {guide.supportsClassroomMode && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                              {tx({
                                vi: 'Có chế độ Lớp học & Slide',
                                en: 'Includes Classroom Mode & Slides',
                                zh: '含课堂模式与幻灯片',
                              })}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-ink-500">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{guide.readTime}</span>
                        </div>
                      </div>

                      <div>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-ink-900 leading-snug">
                          <Link
                            to={`/huong-dan/${guide.slug}`}
                            className="hover:text-brand-600 transition-colors"
                          >
                            {guide.title}
                          </Link>
                        </h2>
                        <p className="mt-2 text-sm text-ink-600 leading-relaxed">{guide.excerpt}</p>
                      </div>

                      {guide.tools && guide.tools.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {guide.tools.map((tool) => (
                            <span
                              key={tool}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-ink-700 text-[11px] font-medium"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-ink-600 flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-support-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-ink-900">
                            {tx({ vi: 'Chuẩn bị:', en: 'Prerequisites:', zh: '准备条件:' })}
                          </strong>{' '}
                          {guide.prerequisites}
                        </div>
                      </div>

                      <div
                        className={`grid grid-cols-1 gap-2.5 pt-2 ${
                          guide.isFlagship ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
                        }`}
                      >
                        {guide.steps.slice(0, guide.isFlagship ? 4 : 3).map((st, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-surface-100 border border-slate-200/70"
                          >
                            <p className="text-xs font-bold text-brand-700 line-clamp-1">{st.title}</p>
                            <p className="mt-1 text-[11px] text-ink-500 line-clamp-2 leading-relaxed">
                              {st.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3 text-xs text-ink-500">
                        <span className="inline-flex items-center gap-1 font-medium text-ink-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          {tx({
                            vi: `${totalSteps} bước thực hành`,
                            en: `${totalSteps} hands-on steps`,
                            zh: `${totalSteps} 个实战步骤`,
                          })}
                        </span>
                        {doneCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                            {tx({
                              vi: `Đã xong ${doneCount}/${totalSteps} (${progressPct}%)`,
                              en: `Completed ${doneCount}/${totalSteps} (${progressPct}%)`,
                              zh: `已完成 ${doneCount}/${totalSteps} (${progressPct}%)`,
                            })}
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/huong-dan/${guide.slug}`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
                      >
                        <span>
                          {tx({
                            vi: 'Vào phòng thực hành',
                            en: 'Enter Practice Lab',
                            zh: '进入实战实验室',
                          })}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: PROMPT LIBRARY */}
        {activeTab === 'prompts' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredPrompts.map((entry) => {
              const resolvedText = resolveGuideTemplate(entry.template, {
                classroomMode,
                mssv,
                projectPrefix: entry.projectPrefix,
              });
              const targetLabel =
                entry.targetInput === 'powershell'
                  ? tx({ vi: 'Dán vào PowerShell', en: 'Paste into PowerShell', zh: '粘贴到 PowerShell' })
                  : entry.targetInput === 'browser-agent'
                  ? tx({ vi: 'Dùng /browser', en: 'Use /browser', zh: '使用 /browser' })
                  : tx({ vi: 'Dán vào ô chat Agent', en: 'Paste into Agent Chat', zh: '粘贴到 Agent 对话框' });

              return (
                <div
                  key={entry.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-soft"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 text-[11px] font-bold border border-brand-200">
                          {entry.stepNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            entry.targetInput === 'powershell'
                              ? 'bg-slate-800 text-white'
                              : 'bg-support-50 text-support-700 border border-support-100'
                          }`}
                        >
                          {targetLabel}
                        </span>
                      </div>
                      <GuideCopyButton text={resolvedText} />
                    </div>

                    <h3 className="text-sm font-bold text-ink-900">{entry.title}</h3>
                    <p className="text-[11px] text-ink-500">
                      {tx({ vi: 'Thuộc bài:', en: 'From guide:', zh: '所属指南:' })}{' '}
                      <Link
                        to={`/huong-dan/${entry.guideSlug}`}
                        className="text-brand-600 hover:underline font-medium"
                      >
                        {entry.guideTitle}
                      </Link>
                    </p>

                    <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 font-mono text-[11px] leading-relaxed whitespace-pre-wrap max-h-56 overflow-y-auto">
                      {resolvedText}
                    </pre>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: TROUBLESHOOTING DOCTOR */}
        {activeTab === 'troubleshoot' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>{tx({ vi: 'Cách tìm nhanh:', en: 'Quick search tip:', zh: '快速查找技巧:' })}</strong>{' '}
                {tx({
                  vi: 'Nhìn dòng chữ tiếng Anh màu đỏ trong Terminal hoặc hộp chat của Agent, gõ vài chữ đặc trưng vào ô tìm kiếm phía trên (ví dụ:',
                  en: 'Look at the red error line in Terminal or Agent chat, and type key terms above (e.g.,',
                  zh: '查看终端或 Agent 对话框中的红色英文报错行，在上方搜索框输入关键词（例如：',
                })}{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-200">
                  not recognized
                </code>
                ,{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-200">
                  permissions
                </code>
                ,{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-200">
                  404
                </code>
                ).
              </span>
              <span className="font-semibold">
                {tx({
                  vi: `Tìm thấy ${filteredTroubles.length} trường hợp`,
                  en: `Found ${filteredTroubles.length} cases`,
                  zh: `共找到 ${filteredTroubles.length} 个排查案例`,
                })}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTroubles.map((item, idx) => {
                const resolvedFixPrompt = item.fixPrompt
                  ? resolveGuideTemplate(item.fixPrompt, {
                      classroomMode,
                      mssv,
                      projectPrefix: 'moc-shop',
                    })
                  : '';

                return (
                  <div
                    key={`${item.guideSlug}-${idx}`}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-soft"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
                        {item.stepNumber}
                      </span>
                      <Link
                        to={`/huong-dan/${item.guideSlug}`}
                        className="text-[11px] text-brand-600 hover:underline font-semibold truncate max-w-[220px]"
                      >
                        {tx({ vi: 'Mở bài thực hành →', en: 'Open guide →', zh: '打开实战指南 →' })}
                      </Link>
                    </div>

                    <div>
                      <p className="text-xs font-mono font-bold text-rose-700 bg-rose-50/60 px-2.5 py-1.5 rounded-lg border border-rose-100">
                        {item.symptom}
                      </p>
                    </div>

                    <div className="text-xs text-ink-600 space-y-1.5 leading-relaxed">
                      <p>
                        <strong className="text-ink-900">
                          {tx({ vi: 'Nguyên nhân:', en: 'Cause:', zh: '原因:' })}
                        </strong>{' '}
                        {item.cause}
                      </p>
                      <p>
                        <strong className="text-ink-900">
                          {tx({ vi: 'Cách gỡ:', en: 'Fix:', zh: '解决方法:' })}
                        </strong>{' '}
                        {item.fix}
                      </p>
                    </div>

                    {resolvedFixPrompt && (
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl">
                        <code className="text-[11px] font-mono text-ink-800 line-clamp-2">
                          “{resolvedFixPrompt}”
                        </code>
                        <GuideCopyButton
                          text={resolvedFixPrompt}
                          label={tx({ vi: 'Copy câu gỡ', en: 'Copy fix prompt', zh: '复制修复指令' })}
                          className="shrink-0"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <GuideDownloadsSection items={allDownloads} showSourceGuideLink={true} />
      </div>
    </div>
  );
};
