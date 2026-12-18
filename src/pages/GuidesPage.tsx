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
import { useSEO } from '../utils/useSEO';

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
    title: 'Phòng Thực Hành Số & Hướng Dẫn Từng Bước — VibeLab Việt',
    description:
      'Kho bài thực hành công cụ số an toàn, Thư viện Phiếu Prompt (Antigravity, Claude Code, Codex) và Sổ tay Tự gỡ rối biên tập theo tiêu chí VibeLab.',
    canonicalUrl: 'https://store.vneconomics.com/huong-dan',
    keywords: [
      'hướng dẫn thực hành',
      'Antigravity 2.0',
      'Claude Code',
      'VibeLab Việt',
      'phiếu prompt',
      'tự gỡ rối',
    ],
  });

  const updateTab = (tab: HubTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  const updateTrack = (track: TrackFilter) => {
    const next = new URLSearchParams(searchParams);
    if (track === 'all') next.delete('track');
    else next.set('track', track);
    setSearchParams(next, { replace: true });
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
    return guides.filter((g) => {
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
  }, [trackFilter, normalizedQuery]);

  const allPrompts = useMemo(() => getAllGuidePrompts(), []);
  const filteredPrompts = useMemo(() => {
    if (!normalizedQuery) return allPrompts;
    return allPrompts.filter((p) =>
      `${p.title} ${p.stepNumber} ${p.guideTitle} ${p.template}`
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [allPrompts, normalizedQuery]);

  const allTroubles = useMemo(() => getAllTroubleshootingItems(), []);
  const allDownloads = useMemo(() => getAllGuideDownloads(), []);
  const filteredTroubles = useMemo(() => {
    if (!normalizedQuery) return allTroubles;
    return allTroubles.filter((t) =>
      `${t.symptom} ${t.cause} ${t.fix} ${t.stepNumber} ${t.guideTitle}`
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [allTroubles, normalizedQuery]);

  const flagshipGuide = guides.find((g) => g.isFlagship) || guides[0];

  return (
    <div className="bg-surface-100 min-h-screen pb-16 text-ink-900">
      {/* Top Hero & Learning Orientation */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-8 lg:py-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs text-ink-500 mb-5">
            <Link to="/" className="text-brand-600 hover:underline">
              Trang chủ
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-ink-400" />
            <span className="text-ink-800 font-semibold">Phòng thực hành & Hướng dẫn</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Main Hero */}
            <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#16243a] via-[#1c3254] to-[#111e33] text-white p-6 sm:p-8 flex flex-col justify-between border border-slate-800 shadow-soft">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Khẩu hiệu thực hành: Bạn ra lệnh – Agent làm – Bạn duyệt</span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight tracking-tight">
                  Phòng Thực Hành Số An Toàn
                </h1>
                <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed max-w-2xl">
                  Thực hành từng bước từ máy trống tới sản phẩm chạy thật. Mọi bài học đều có phiếu
                  prompt nguyên văn, tiêu chí kiểm chứng bằng mắt, lối thoát dự phòng và bảng tự gỡ
                  rối trong 5 phút.
                </p>
              </div>

              <div className="pt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={`/huong-dan/${flagshipGuide.slug}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-ink-900 text-xs font-bold hover:bg-slate-100 transition-colors"
                >
                  <span>Mở bài Flagship v2.3: Cửa hàng Online</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => updateTab('troubleshoot')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LifeBuoy className="w-3.5 h-3.5 text-amber-300" />
                  <span>Đang gặp lỗi? Tra Bác sĩ Gỡ rối</span>
                </button>
              </div>
            </div>

            {/* Right: 3 Golden Safety Rules + Quick Tracks */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3 flex-1">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-md">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    3 Quy tắc An toàn Bắt buộc
                  </span>
                  <Link to="/tieu-chi" className="text-xs font-semibold text-brand-600 hover:underline">
                    Tiêu chí VibeLab
                  </Link>
                </div>
                <ul className="space-y-2 text-xs text-ink-700 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Không nhập thẻ, không nâng cấp gói:</strong> Chỉ dùng gói miễn phí (GitHub Free, Firebase Spark, Vercel Hobby).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Không dán mật khẩu, OTP, token vào chat:</strong> Luôn đăng nhập trực tiếp trên trình duyệt chính chủ.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Cô lập đúng 1 thư mục bài tập:</strong> Chỉ dùng dữ liệu giả lập; giữ bản mốc trước khi sửa.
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
                  <p className="text-xs font-bold text-ink-900">Mới tinh</p>
                  <p className="text-[11px] text-ink-500">2 file offline</p>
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
                  <p className="text-xs font-bold text-ink-900">Dự án thật</p>
                  <p className="text-[11px] text-ink-500">7 bước Vercel</p>
                </button>
                <button
                  type="button"
                  onClick={() => updateTab('prompts')}
                  className="p-3 rounded-xl bg-white border border-slate-200 hover:border-brand-400 text-left transition-colors cursor-pointer"
                >
                  <FileCode2 className="w-4 h-4 text-amber-600 mb-1" />
                  <p className="text-xs font-bold text-ink-900">Phiếu Prompt</p>
                  <p className="text-[11px] text-ink-500">Copy 1 chạm</p>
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
            {/* 3 Mode Tabs */}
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
                <span>Lộ trình & Bài thực hành ({guides.length})</span>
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
                <span>Thư viện Phiếu Prompt ({allPrompts.length})</span>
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
                <span>Bác sĩ Gỡ rối ({allTroubles.length})</span>
              </button>
            </div>

            {/* Search Box */}
            <div className="relative w-full lg:w-96">
              <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  activeTab === 'troubleshoot'
                    ? 'Dán chữ lỗi tiếng Anh (vd: not recognized, 404, permissions)...'
                    : activeTab === 'prompts'
                    ? 'Tìm nhanh prompt (vd: Firebase, Vercel, GitHub, revert)...'
                    : 'Tìm bài thực hành hoặc công cụ (vd: Antigravity, Codex)...'
                }
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-brand-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-400 hover:text-ink-700"
                  aria-label="Xóa từ khóa"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Sub-bar depending on active tab */}
          {activeTab === 'labs' && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-semibold text-ink-500 mr-1">Lọc theo mục tiêu:</span>
              {(
                [
                  ['all', 'Tất cả bài học'],
                  ['project', 'Dự án Full-Flow (Prompt → Vercel)'],
                  ['starter', 'Nhập môn 30 phút (Mộc Studio)'],
                  ['safety', 'An toàn nền tảng'],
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
                  {classroomMode ? 'Đang bật: Chế độ Sinh viên trên lớp' : 'Đang bật: Chế độ Tự học (Gọn nhẹ)'}
                </button>
                {classroomMode && (
                  <input
                    type="text"
                    value={mssv}
                    onChange={(e) => handleMssvChange(e.target.value)}
                    placeholder="Nhập MSSV để điền sẵn (vd: 2211001234)"
                    className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50/40 text-xs text-ink-900 w-64 focus:outline-none focus:border-brand-500"
                  />
                )}
              </div>
              <span className="text-ink-500">
                Mẹo: Luôn copy nguyên văn từ phiếu, chỉ gửi bước tiếp theo khi bước trước đã báo xong.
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
                  Không tìm thấy bài thực hành phù hợp với "{query}".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    updateTrack('all');
                  }}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Xem lại toàn bộ bài thực hành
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
                      {/* Top Meta Badges */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {guide.isFlagship && (
                            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-brand-600 text-white">
                              FLAGSHIP · MỚI NHẤT
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                            {guide.level || 'Hướng dẫn'}
                          </span>
                          {guide.version && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-slate-100 text-ink-700">
                              {guide.version}
                            </span>
                          )}
                          {guide.supportsClassroomMode && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                              Có chế độ Lớp học & Slide
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-ink-500">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{guide.readTime}</span>
                        </div>
                      </div>

                      {/* Title & Excerpt */}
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

                      {/* Tools Badges */}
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

                      {/* Prerequisites */}
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-ink-600 flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-support-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-ink-900">Chuẩn bị:</strong> {guide.prerequisites}
                        </div>
                      </div>

                      {/* Steps Preview */}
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

                    {/* Footer Action + Progress */}
                    <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3 text-xs text-ink-500">
                        <span className="inline-flex items-center gap-1 font-medium text-ink-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          {totalSteps} bước thực hành
                        </span>
                        {doneCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                            Đã xong {doneCount}/{totalSteps} ({progressPct}%)
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/huong-dan/${guide.slug}`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
                      >
                        <span>Vào phòng thực hành</span>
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
                  ? 'Dán vào PowerShell'
                  : entry.targetInput === 'browser-agent'
                  ? 'Dùng /browser'
                  : 'Dán vào ô chat Agent';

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
                      Thuộc bài:{' '}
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
                <strong>Cách tìm nhanh:</strong> Nhìn dòng chữ tiếng Anh màu đỏ trong Terminal hoặc
                hộp chat của Agent, gõ vài chữ đặc trưng vào ô tìm kiếm phía trên (ví dụ:{' '}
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
                Tìm thấy {filteredTroubles.length} trường hợp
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
                        Mở bài thực hành →
                      </Link>
                    </div>

                    <div>
                      <p className="text-xs font-mono font-bold text-rose-700 bg-rose-50/60 px-2.5 py-1.5 rounded-lg border border-rose-100">
                        {item.symptom}
                      </p>
                    </div>

                    <div className="text-xs text-ink-600 space-y-1.5 leading-relaxed">
                      <p>
                        <strong className="text-ink-900">Nguyên nhân:</strong> {item.cause}
                      </p>
                      <p>
                        <strong className="text-ink-900">Cách gỡ:</strong> {item.fix}
                      </p>
                    </div>

                    {resolvedFixPrompt && (
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl">
                        <code className="text-[11px] font-mono text-ink-800 line-clamp-2">
                          “{resolvedFixPrompt}”
                        </code>
                        <GuideCopyButton text={resolvedFixPrompt} label="Copy câu gỡ" className="shrink-0" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <GuideDownloadsSection
          items={allDownloads}
          showSourceGuideLink={true}
        />
      </div>
    </div>
  );
};
