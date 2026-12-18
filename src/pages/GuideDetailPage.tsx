import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  GraduationCap,
  LifeBuoy,
  ListChecks,
  Presentation,
  Printer,
  Puzzle,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { guides, resolveGuideTemplate } from '../data/guides';
import { resources } from '../data/resources';
import { useSEO } from '../utils/useSEO';
import { getProductCover } from '../utils/imageGenerator';
import { GuideCopyButton } from '../components/guides/GuideCopyButton';
import { GuideSlideViewer } from '../components/guides/GuideSlideViewer';
import { PromptStepCard } from '../components/guides/PromptStepCard';
import { ClassroomSupportPanel } from '../components/guides/ClassroomSupportPanel';
import { GuideDownloadsSection } from '../components/guides/GuideDownloadsSection';

export const GuideDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const guide = useMemo(() => {
    return guides.find((g) => g.slug === slug || g.id === slug);
  }, [slug]);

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
  const [showSlides, setShowSlides] = useState(false);
  const [doneSteps, setDoneSteps] = useState<string[]>([]);
  const [checkedHomeItems, setCheckedHomeItems] = useState<number[]>([]);

  useEffect(() => {
    if (!guide) return;
    try {
      const savedSteps = localStorage.getItem(`vibelab_guide_progress_${guide.slug}`);
      setDoneSteps(savedSteps ? JSON.parse(savedSteps) : []);
      const savedHome = localStorage.getItem(`vibelab_guide_home_${guide.slug}`);
      setCheckedHomeItems(savedHome ? JSON.parse(savedHome) : []);
    } catch {
      setDoneSteps([]);
      setCheckedHomeItems([]);
    }
    setShowSlides(false);
  }, [guide]);

  const relatedTools = useMemo(() => {
    if (!guide?.relatedResourceSlugs?.length) return [];
    return guide.relatedResourceSlugs
      .map((s) => resources.find((r) => r.slug === s))
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
  }, [guide]);

  const coverUrl = guide
    ? getProductCover({
        title: guide.title,
        category: 'Skills và phương pháp làm việc',
        need: 'Hướng dẫn thực hành',
        stars: 5,
        slug: guide.slug,
      })
    : '';

  // SEO, AEO & GEO Structured Data
  useSEO({
    title: guide ? `${guide.title} — Hướng Dẫn Thực Hành | VibeLab Việt` : 'Bài viết hướng dẫn',
    description: guide?.excerpt || 'Hướng dẫn thực hành chi tiết từng bước, biên tập theo tiêu chí VibeLab.',
    canonicalUrl: guide
      ? `https://store.vneconomics.com/huong-dan/${guide.slug}`
      : 'https://store.vneconomics.com/huong-dan',
    ogImage: coverUrl,
    ogType: 'article',
    publishedTime: guide?.updatedAt || '2026-11-17',
    keywords: guide
      ? [guide.title, ...(guide.tools || []), 'hướng dẫn thực hành', 'VibeLab Việt']
      : [],
    jsonLdSchemas: guide
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'HowTo',
            name: guide.title,
            description: guide.excerpt,
            image: coverUrl,
            estimatedCost: {
              '@type': 'MonetaryAmount',
              currency: 'VND',
              value: '0',
            },
            step: (guide.stepDetails?.length ? guide.stepDetails : guide.steps).map((s, idx) => ({
              '@type': 'HowToStep',
              position: idx + 1,
              name: s.title,
              text: 'description' in s ? s.description : s.inputSummary,
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Trang chủ',
                item: 'https://store.vneconomics.com/',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Hướng dẫn',
                item: 'https://store.vneconomics.com/huong-dan',
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: guide.title,
                item: `https://store.vneconomics.com/huong-dan/${guide.slug}`,
              },
            ],
          },
        ]
      : [],
  });

  if (!guide) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-ink-900">Không tìm thấy bài hướng dẫn</h1>
        <p className="mt-2 text-sm text-ink-500">
          Bài hướng dẫn bạn đang tìm kiếm không tồn tại hoặc đã được chuyển vị trí.
        </p>
        <Link
          to="/huong-dan"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về danh sách hướng dẫn</span>
        </Link>
      </div>
    );
  }

  const toggleClassroomMode = () => {
    const next = !classroomMode;
    setClassroomMode(next);
    try {
      localStorage.setItem('vibelab_classroom_mode', next ? '1' : '0');
    } catch {
      // ignore
    }
  };

  const handleMssvChange = (val: string) => {
    setMssv(val);
    try {
      localStorage.setItem('vibelab_student_mssv', val);
    } catch {
      // ignore
    }
  };

  const toggleStepDone = (key: string) => {
    const next = doneSteps.includes(key)
      ? doneSteps.filter((k) => k !== key)
      : [...doneSteps, key];
    setDoneSteps(next);
    try {
      localStorage.setItem(`vibelab_guide_progress_${guide.slug}`, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const toggleHomeItem = (idx: number) => {
    const next = checkedHomeItems.includes(idx)
      ? checkedHomeItems.filter((i) => i !== idx)
      : [...checkedHomeItems, idx];
    setCheckedHomeItems(next);
    try {
      localStorage.setItem(`vibelab_guide_home_${guide.slug}`, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const stepsToRender = guide.stepDetails || [];
  const totalSteps = stepsToRender.length || guide.steps.length;
  const progressPct = totalSteps > 0 ? Math.round((doneSteps.length / totalSteps) * 100) : 0;

  const tocEntries = [
    ...(guide.goldenRules?.length ? [{ id: 'quy-tac-an-toan', label: '3 Quy tắc An toàn' }] : []),
    ...(guide.homeChecklist?.length ? [{ id: 'chuan-bi-truoc', label: 'Chuẩn bị trước khi làm' }] : []),
    ...stepsToRender.map((st, idx) => ({
      id: `step-${idx + 1}`,
      label: `Bước ${st.stepNumber}: ${st.title}`,
    })),
    ...(guide.rescuePrompts?.length ? [{ id: 'cuu-ho-khan-cap', label: 'Prompt cứu hộ khẩn cấp' }] : []),
    ...(guide.optionalModules?.length ? [{ id: 'mo-rong-plugin', label: 'Plugin & /browser (Tùy chọn)' }] : []),
    ...(guide.productionBridge ? [{ id: 'ban-hang-that', label: 'Muốn bán hàng thật?' }] : []),
    ...(guide.glossary?.length ? [{ id: 'thuat-ngu', label: 'Thuật ngữ dễ hiểu' }] : []),
    ...(guide.supportsClassroomMode && classroomMode && guide.classroomSupport
      ? [{ id: 'ho-tro-lop-hoc', label: 'Hỗ trợ sinh viên trên lớp' }]
      : []),
    ...(guide.downloads?.length ? [{ id: 'tai-lieu-tai-ve', label: 'Tải tài liệu PDF' }] : []),
  ];

  return (
    <div className="bg-surface-100 min-h-screen pb-16 text-ink-900">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-7 space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-ink-500 no-print">
          <Link to="/" className="text-brand-600 hover:underline">
            Trang chủ
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-ink-400" />
          <Link to="/huong-dan" className="text-brand-600 hover:underline">
            Hướng dẫn
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-ink-400" />
          <span className="text-ink-800 font-semibold truncate max-w-md">{guide.title}</span>
        </nav>

        {/* Header Card */}
        <header className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-soft space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-md font-bold bg-brand-50 text-brand-700 border border-brand-200">
                {guide.level || 'Cẩm nang thực hành'}
              </span>
              {guide.version && (
                <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-slate-100 text-ink-800">
                  Bản {guide.version}
                </span>
              )}
              <span className="flex items-center gap-1 text-ink-500">
                <Clock className="w-3.5 h-3.5" />
                {guide.readTime}
              </span>
              <span className="flex items-center gap-1 text-ink-500">
                <Calendar className="w-3.5 h-3.5" />
                Đối chiếu: {guide.updatedAt || '2026-11-17'}
              </span>
            </div>

            {guide.author && (
              <Link
                to={guide.author.profileUrl}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-700 hover:text-brand-600 transition-colors"
              >
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>Biên soạn: {guide.author.name}</span>
              </Link>
            )}
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-ink-900 leading-tight">
              {guide.title}
            </h1>
            <p className="text-sm sm:text-base text-ink-600 leading-relaxed max-w-4xl">
              {guide.excerpt}
            </p>
          </div>

          {/* Prerequisites */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-ink-700 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-support-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-ink-900">Điều kiện chuẩn bị:</strong> {guide.prerequisites}
            </div>
          </div>

          {/* Action Toolbar: Self-study vs Classroom Mode, MSSV, Slide Viewer, Print PDF */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex flex-wrap items-center gap-2.5">
              {guide.supportsClassroomMode && (
                <>
                  <button
                    type="button"
                    onClick={toggleClassroomMode}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      classroomMode
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : 'bg-slate-100 text-ink-700 border-slate-200 hover:bg-slate-200/80'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>
                      {classroomMode
                        ? 'Chế độ: Dành cho sinh viên trên lớp (Bật)'
                        : 'Chế độ: Tự học gọn nhẹ (Bật chế độ Lớp học)'}
                    </span>
                  </button>

                  {classroomMode && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={mssv}
                        onChange={(e) => handleMssvChange(e.target.value)}
                        placeholder="Nhập MSSV để điền sẵn (vd: 2211001234)"
                        className="px-3 py-2 rounded-xl border border-amber-300 bg-amber-50/50 text-xs text-ink-900 w-60 focus:outline-none focus:border-brand-500"
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {guide.slides && guide.slides.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSlides((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    showSlides
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-ink-800 border-slate-300 hover:border-brand-500'
                  }`}
                >
                  <Presentation className="w-4 h-4" />
                  <span>{showSlides ? 'Ẩn Slide tóm tắt' : `Xem Slide tóm tắt (${guide.slides.length})`}</span>
                </button>
              )}

              {guide.downloads && guide.downloads.length > 0 && (
                <a
                  href="#tai-lieu-tai-ve"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải bộ PDF ({guide.downloads.length})</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>In / Lưu PDF Offline</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="pt-2 space-y-1.5 no-print">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink-700">
                Tiến độ thực hành của bạn: {doneSteps.length}/{totalSteps} bước
              </span>
              <span className="font-mono font-bold text-brand-700">{progressPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </header>

        {/* Optional Slide Deck Viewer */}
        {showSlides && guide.slides && (
          <GuideSlideViewer
            slides={guide.slides}
            guideTitle={guide.title}
            onClose={() => setShowSlides(false)}
          />
        )}

        {/* Main 2-Column Layout: Sticky TOC + Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sticky TOC Sidebar */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-soft space-y-4 no-print">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-brand-600" />
              <span>Mục lục bài học</span>
            </h2>
            <nav aria-label="Mục lục bài hướng dẫn">
              <ol className="space-y-1.5 text-xs">
                {tocEntries.map((entry) => (
                  <li key={entry.id}>
                    <a
                      href={`#${entry.id}`}
                      className="block px-2.5 py-1.5 rounded-lg text-ink-700 hover:bg-brand-50 hover:text-brand-700 transition-colors leading-snug"
                    >
                      {entry.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            {relatedTools.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  Công cụ trên sàn VibeLab
                </p>
                <div className="space-y-1.5">
                  {relatedTools.map((tool) => (
                    <Link
                      key={tool.id}
                      to={`/san-pham/${tool.slug}`}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-brand-50 text-xs font-medium text-ink-800 hover:text-brand-700 transition-colors"
                    >
                      <span className="truncate">{tool.title.split(':')[0]}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 ml-1" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Main Article Workstation */}
          <article className="lg:col-span-9 space-y-6">
            {/* 3 Golden Rules */}
            {guide.goldenRules && guide.goldenRules.length > 0 && (
              <section
                id="quy-tac-an-toan"
                className="bg-white border border-rose-200 rounded-2xl p-5 sm:p-6 shadow-soft space-y-4"
              >
                <div className="flex items-center gap-2 text-rose-700">
                  <ShieldAlert className="w-5 h-5" />
                  <h2 className="text-base sm:text-lg font-extrabold">
                    3 Quy tắc An toàn trước khi bắt đầu
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {guide.goldenRules.map((rule, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-100 space-y-1"
                    >
                      <p className="text-xs font-bold text-rose-900">{rule.title}</p>
                      <p className="text-xs text-ink-700 leading-relaxed">{rule.detail}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Home Checklist & 6-item Self Check Prompt */}
            {guide.homeChecklist && guide.homeChecklist.length > 0 && (
              <section
                id="chuan-bi-truoc"
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-soft space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ListChecks className="w-5 h-5 text-brand-600" />
                    <h2 className="text-base sm:text-lg font-extrabold text-ink-900">
                      Checklist chuẩn bị trước khi thực hành
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-ink-500">
                    {checkedHomeItems.length}/{guide.homeChecklist.length} mục
                  </span>
                </div>

                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {guide.homeChecklist.map((item, idx) => {
                    const checked = checkedHomeItems.includes(idx);
                    return (
                      <li key={idx}>
                        <label className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200/70 hover:bg-slate-50 cursor-pointer text-xs text-ink-700">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleHomeItem(idx)}
                            className="mt-0.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                          />
                          <span className={checked ? 'line-through text-ink-400' : ''}>{item}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>

                {guide.selfCheckPrompt && (
                  <div className="p-4 rounded-xl bg-slate-950 text-slate-100 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-amber-300">
                        {guide.selfCheckPrompt.badge}
                      </span>
                      <GuideCopyButton
                        text={guide.selfCheckPrompt.template}
                        label="Copy lệnh tự kiểm tra"
                        className="no-print"
                      />
                    </div>
                    <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap">
                      {guide.selfCheckPrompt.template}
                    </pre>
                    <p className="text-[11px] text-emerald-300">
                      <strong>Đạt khi:</strong> {guide.selfCheckPrompt.doneSignal}
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* Step-by-Step Interactive Cards */}
            {stepsToRender.length > 0 ? (
              <div className="space-y-5">
                {stepsToRender.map((step, idx) => {
                  const stepKey = `step-${idx + 1}`;
                  return (
                    <PromptStepCard
                      key={stepKey}
                      step={step}
                      stepIndex={idx}
                      isDone={doneSteps.includes(stepKey)}
                      onToggleDone={() => toggleStepDone(stepKey)}
                      classroomMode={classroomMode}
                      mssv={mssv}
                      projectPrefix={guide.projectPrefix}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                {guide.steps.map((st, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-5 rounded-2xl border border-slate-200/80 flex items-start gap-4"
                  >
                    <span className="w-8 h-8 rounded-xl bg-brand-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-ink-900">{st.title}</h3>
                      <p className="mt-1 text-sm text-ink-600 leading-relaxed">{st.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Classroom Mode Panel (Only shown when toggled ON) */}
            {guide.supportsClassroomMode && classroomMode && guide.classroomSupport && (
              <ClassroomSupportPanel support={guide.classroomSupport} mssv={mssv} />
            )}

            {/* Rescue Prompts */}
            {guide.rescuePrompts && guide.rescuePrompts.length > 0 && (
              <section
                id="cuu-ho-khan-cap"
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-soft space-y-4"
              >
                <div className="flex items-center gap-2">
                  <LifeBuoy className="w-5 h-5 text-amber-600" />
                  <h2 className="text-lg font-extrabold text-ink-900">
                    Prompt cứu hộ khẩn cấp & Vòng cập nhật
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {guide.rescuePrompts.map((rp) => {
                    const resolved = resolveGuideTemplate(rp.template, {
                      classroomMode,
                      mssv,
                      projectPrefix: guide.projectPrefix,
                    });
                    return (
                      <div
                        key={rp.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-xs font-bold text-ink-900">{rp.title}</h3>
                            <GuideCopyButton text={resolved} className="no-print shrink-0" />
                          </div>
                          <p className="text-[11px] text-ink-500">{rp.when}</p>
                        </div>
                        <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                          {resolved}
                        </pre>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Optional Modules (Plugins & /browser) */}
            {guide.optionalModules && guide.optionalModules.length > 0 && (
              <section id="mo-rong-plugin" className="space-y-4">
                {guide.optionalModules.map((mod) => (
                  <div
                    key={mod.id}
                    className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-soft space-y-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Puzzle className="w-5 h-5 text-brand-600" />
                        <h2 className="text-lg font-extrabold text-ink-900">{mod.title}</h2>
                      </div>
                      <p className="text-xs sm:text-sm text-ink-600">{mod.subtitle}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {mod.cards.map((card, i) => (
                        <div
                          key={i}
                          className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-ink-900">{card.title}</h3>
                            {card.badge && (
                              <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200 text-[11px] font-semibold">
                                {card.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-ink-600 leading-relaxed">{card.description}</p>
                          {card.prompts?.map((pr, pIdx) => {
                            const text = resolveGuideTemplate(pr.text, {
                              classroomMode,
                              mssv,
                              projectPrefix: guide.projectPrefix,
                            });
                            return (
                              <div
                                key={pIdx}
                                className="p-3 rounded-lg bg-slate-900 text-slate-100 space-y-2"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-semibold text-amber-300">
                                    {pr.label}
                                  </span>
                                  <GuideCopyButton text={text} className="no-print" />
                                </div>
                                <pre className="font-mono text-[11px] whitespace-pre-wrap leading-relaxed">
                                  {text}
                                </pre>
                              </div>
                            );
                          })}
                          {card.caution && (
                            <p className="text-[11px] text-rose-700 font-medium">
                              ⚠ {card.caution}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Production Bridge (Vietnamese Legal & Security) */}
            {guide.productionBridge && (
              <section
                id="ban-hang-that"
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-soft space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Scale className="w-5 h-5 text-brand-600" />
                  <h2 className="text-lg font-extrabold text-ink-900">
                    {guide.productionBridge.title}
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {guide.productionBridge.items.map((item) => (
                    <div
                      key={item.label}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1"
                    >
                      <p className="text-xs font-bold text-ink-900">{item.label}</p>
                      <p className="text-xs text-ink-600 leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-ink-500 italic">{guide.productionBridge.note}</p>
              </section>
            )}

            {/* Glossary & Cleanup */}
            {guide.glossary && guide.glossary.length > 0 && (
              <section
                id="thuat-ngu"
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-soft space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brand-600" />
                  <h2 className="text-lg font-extrabold text-ink-900">Thuật ngữ dễ hiểu</h2>
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 text-ink-700 border-b border-slate-200">
                      <tr>
                        <th className="p-3 font-bold">Thuật ngữ</th>
                        <th className="p-3 font-bold">Nghĩa đơn giản</th>
                        <th className="p-3 font-bold">Gặp ở</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {guide.glossary.map((g) => (
                        <tr key={g.term}>
                          <td className="p-3 font-mono font-bold text-brand-700">{g.term}</td>
                          <td className="p-3 text-ink-700">{g.meaning}</td>
                          <td className="p-3 text-ink-500 whitespace-nowrap">{g.step}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {guide.cleanupChecklist && guide.cleanupChecklist.length > 0 && (
              <section className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                <h2 className="text-sm font-extrabold text-ink-900">
                  Dọn dẹp an toàn sau buổi thực hành
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {guide.cleanupChecklist.map((c) => (
                    <div key={c.timing} className="space-y-1.5 text-xs text-ink-700">
                      <p className="font-bold text-ink-900">{c.timing}</p>
                      <ul className="space-y-1 list-disc pl-4">
                        {c.tasks.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {guide.downloads && guide.downloads.length > 0 && (
              <GuideDownloadsSection items={guide.downloads} />
            )}

            {/* Editorial Verification Note */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Ghi chú kiểm chứng thực nghiệm</p>
                <p className="leading-relaxed">
                  {guide.validationNote ||
                    'Bài viết đã được thực nghiệm và xác nhận khả năng khôi phục nguyên trạng trước khi phát hành.'}
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
