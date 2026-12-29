import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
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
import { guideLinks, guideTools, requireData } from '../utils/lazyData';
import { useSEO } from '../utils/useSEO';
import { getProductCover } from '../utils/imageGenerator';
import { InlineLinkedText } from '../components/InlineLinkedText';
import { GuideCopyButton } from '../components/guides/GuideCopyButton';
import { GuideSlideViewer } from '../components/guides/GuideSlideViewer';
import { PromptStepCard } from '../components/guides/PromptStepCard';
import { ClassroomSupportPanel } from '../components/guides/ClassroomSupportPanel';
import { GuideDownloadsSection } from '../components/guides/GuideDownloadsSection';
import {
  useTranslation,
  localizeGuide,
  formatDateLocalized,
} from '../core/i18n';

export const GuideDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, tx, dataRev } = useTranslation();

  const baseGuide = useMemo(() => {
    return guides.find((g) => g.slug === slug || g.id === slug);
  }, [slug]);

  const guide = useMemo(() => {
    return baseGuide ? localizeGuide(baseGuide, lang) : undefined;
  }, [baseGuide, lang, dataRev]);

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

  const gLinks = useMemo(() => {
    if (!guide) return undefined;
    return requireData(guideLinks, lang)[guide.slug];
  }, [guide, lang]);

  const relatedTools = useMemo(() => {
    const slugs = gLinks?.relatedToolSlugs?.length
      ? gLinks.relatedToolSlugs
      : guide?.relatedResourceSlugs || [];
    if (!slugs.length) return [];
    const toolsMap = requireData(guideTools, lang);
    return slugs.map((s) => toolsMap[s]).filter(Boolean);
  }, [guide, gLinks, lang]);

  const coverUrl = guide
    ? getProductCover({
        title: guide.title,
        category: 'Skills và phương pháp làm việc',
        need: tx({
          vi: 'Hướng dẫn thực hành',
          en: 'Practice Guide',
          zh: '实战指南',
        }),
        stars: 5,
        slug: guide.slug,
      })
    : '';

  const currencyCode = lang === 'en' ? 'USD' : lang === 'zh' ? 'CNY' : 'VND';

  useSEO({
    title: guide
      ? tx({
          vi: `${guide.title} — Hướng Dẫn Thực Hành | VibeLab Việt`,
          en: `${guide.title} — Practice Guide | VibeLab Viet`,
          zh: `${guide.title} — 实战指南 | VibeLab Viet`,
        })
      : tx({ vi: 'Bài viết hướng dẫn', en: 'Practice Guide', zh: '实战指南' }),
    description:
      guide?.excerpt ||
      tx({
        vi: 'Hướng dẫn thực hành chi tiết từng bước, biên tập theo tiêu chí VibeLab.',
        en: 'Detailed step-by-step hands-on guide curated to VibeLab standards.',
        zh: '遵循 VibeLab 标准编写的详细分步实战操作指南。',
      }),
    canonicalUrl: guide
      ? `https://store.vneconomics.com/huong-dan/${guide.slug}`
      : 'https://store.vneconomics.com/huong-dan',
    ogImage: coverUrl,
    ogType: 'article',
    publishedTime: guide?.updatedAt || '2026-11-17',
    keywords: guide
      ? [
          guide.title,
          ...(guide.tools || []),
          tx({ vi: 'hướng dẫn thực hành', en: 'practice guide', zh: '实战指南' }),
          tx({ vi: 'VibeLab Việt', en: 'VibeLab Viet', zh: 'VibeLab Viet' }),
        ]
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
              currency: currencyCode,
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
                name: tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' }),
                item: 'https://store.vneconomics.com/',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: tx({ vi: 'Hướng dẫn', en: 'Guides', zh: '实战指南' }),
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
        <h1 className="text-2xl font-bold text-ink-900">
          {tx({
            vi: 'Không tìm thấy bài hướng dẫn',
            en: 'Practice guide not found',
            zh: '未找到该实战指南',
          })}
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          {tx({
            vi: 'Bài hướng dẫn bạn đang tìm kiếm không tồn tại hoặc đã được chuyển vị trí.',
            en: 'The guide you are looking for does not exist or has moved.',
            zh: '您查找的实战指南不存在或已被移动。',
          })}
        </p>
        <Link
          to="/huong-dan"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{tx({ vi: 'Về danh sách hướng dẫn', en: 'Back to all guides', zh: '返回指南列表' })}</span>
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
  const usedInlineHrefs = new Set<string>([`/huong-dan/${guide.slug}`]);

  const tocEntries = [
    ...(guide.goldenRules?.length
      ? [{ id: 'quy-tac-an-toan', label: tx({ vi: '3 Quy tắc An toàn', en: '3 Safety Rules', zh: '3 条安全守则' }) }]
      : []),
    ...(guide.homeChecklist?.length
      ? [{ id: 'chuan-bi-truoc', label: tx({ vi: 'Chuẩn bị trước khi làm', en: 'Pre-lab Checklist', zh: '课前准备清单' }) }]
      : []),
    ...stepsToRender.map((st, idx) => ({
      id: `step-${idx + 1}`,
      label: `${tx({ vi: 'Bước', en: 'Step', zh: '步骤' })} ${st.stepNumber}: ${st.title}`,
    })),
    ...(guide.rescuePrompts?.length
      ? [{ id: 'cuu-ho-khan-cap', label: tx({ vi: 'Prompt cứu hộ khẩn cấp', en: 'Emergency Rescue Prompts', zh: '紧急急救提示词' }) }]
      : []),
    ...(guide.optionalModules?.length
      ? [{ id: 'mo-rong-plugin', label: tx({ vi: 'Plugin & /browser (Tùy chọn)', en: 'Plugins & /browser (Optional)', zh: '插件与 /browser（可选）' }) }]
      : []),
    ...(guide.productionBridge
      ? [{ id: 'ban-hang-that', label: tx({ vi: 'Muốn bán hàng thật?', en: 'Going to production?', zh: '上线真实商业环境？' }) }]
      : []),
    ...(guide.glossary?.length
      ? [{ id: 'thuat-ngu', label: tx({ vi: 'Thuật ngữ dễ hiểu', en: 'Plain-English Glossary', zh: '通俗术语表' }) }]
      : []),
    ...(guide.supportsClassroomMode && classroomMode && guide.classroomSupport
      ? [{ id: 'ho-tro-lop-hoc', label: tx({ vi: 'Hỗ trợ sinh viên trên lớp', en: 'In-class student support', zh: '课堂学生支持' }) }]
      : []),
    ...(guide.downloads?.length
      ? [{ id: 'tai-lieu-tai-ve', label: tx({ vi: 'Tải tài liệu PDF', en: 'Download PDF Handbooks', zh: '下载 PDF 手册' }) }]
      : []),
  ];

  return (
    <div className="bg-surface-100 min-h-screen pb-16 text-ink-900">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-7 space-y-6">
        <nav className="flex items-center gap-1.5 text-xs text-ink-500 no-print">
          <Link to="/" className="text-brand-600 hover:underline">
            {tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' })}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-ink-400" />
          <Link to="/huong-dan" className="text-brand-600 hover:underline">
            {tx({ vi: 'Hướng dẫn', en: 'Guides', zh: '实战指南' })}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-ink-400" />
          <span className="text-ink-800 font-semibold truncate max-w-md">{guide.title}</span>
        </nav>

        <header className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-soft space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-md font-bold bg-brand-50 text-brand-700 border border-brand-200">
                {guide.level || tx({ vi: 'Cẩm nang thực hành', en: 'Practice Handbook', zh: '实战操作手册' })}
              </span>
              {guide.version && (
                <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-slate-100 text-ink-800">
                  {tx({ vi: `Bản ${guide.version}`, en: `Ver ${guide.version}`, zh: `版本 ${guide.version}` })}
                </span>
              )}
              <span className="flex items-center gap-1 text-ink-500">
                <Clock className="w-3.5 h-3.5" />
                {guide.readTime}
              </span>
              <span className="flex items-center gap-1 text-ink-500">
                <Calendar className="w-3.5 h-3.5" />
                {tx({ vi: 'Đối chiếu:', en: 'Verified:', zh: '核验日期:' })}{' '}
                {formatDateLocalized(guide.updatedAt || '2026-11-17', lang)}
              </span>
            </div>

            {guide.author && (
              <Link
                to={guide.author.profileUrl}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-700 hover:text-brand-600 transition-colors"
              >
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>
                  {tx({ vi: 'Biên soạn:', en: 'Author:', zh: '编撰:' })} {guide.author.name}
                </span>
              </Link>
            )}
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-ink-900 leading-tight">
              {guide.title}
            </h1>
            <p className="text-sm sm:text-base text-ink-600 leading-relaxed max-w-4xl">
              <InlineLinkedText
                text={guide.excerpt}
                links={gLinks?.inlineLinks}
                usedHrefs={usedInlineHrefs}
                maxInBlock={2}
              />
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-ink-700 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-support-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-ink-900">
                {tx({ vi: 'Điều kiện chuẩn bị:', en: 'Prerequisites:', zh: '准备条件:' })}
              </strong>{' '}
              <InlineLinkedText
                text={guide.prerequisites}
                links={gLinks?.inlineLinks}
                usedHrefs={usedInlineHrefs}
                maxInBlock={1}
              />
            </div>
          </div>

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
                        ? tx({
                            vi: 'Chế độ: Dành cho sinh viên trên lớp (Bật)',
                            en: 'Mode: In-Class Student (On)',
                            zh: '模式：课堂学生模式（已开启）',
                          })
                        : tx({
                            vi: 'Chế độ: Tự học gọn nhẹ (Bật chế độ Lớp học)',
                            en: 'Mode: Compact Self-Study (Enable Classroom)',
                            zh: '模式：精简自学（点击开启课堂模式）',
                          })}
                    </span>
                  </button>

                  {classroomMode && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={mssv}
                        onChange={(e) => handleMssvChange(e.target.value)}
                        placeholder={tx({
                          vi: 'Nhập MSSV để điền sẵn (vd: 2211001234)',
                          en: 'Enter Student ID (e.g., 2211001234)',
                          zh: '输入学号以自动填充（例：2211001234）',
                        })}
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
                  <span>
                    {showSlides
                      ? tx({ vi: 'Ẩn Slide tóm tắt', en: 'Hide Slides', zh: '隐藏摘要幻灯片' })
                      : tx({
                          vi: `Xem Slide tóm tắt (${guide.slides.length})`,
                          en: `View Summary Slides (${guide.slides.length})`,
                          zh: `查看摘要幻灯片 (${guide.slides.length})`,
                        })}
                  </span>
                </button>
              )}

              {guide.downloads && guide.downloads.length > 0 && (
                <a
                  href="#tai-lieu-tai-ve"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {tx({
                      vi: `Tải bộ PDF (${guide.downloads.length})`,
                      en: `Download PDFs (${guide.downloads.length})`,
                      zh: `下载 PDF 手册 (${guide.downloads.length})`,
                    })}
                  </span>
                </a>
              )}

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>
                  {tx({ vi: 'In / Lưu PDF Offline', en: 'Print / Save PDF', zh: '打印 / 保存离线 PDF' })}
                </span>
              </button>
            </div>
          </div>

          <div className="pt-2 space-y-1.5 no-print">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink-700">
                {tx({
                  vi: `Tiến độ thực hành của bạn: ${doneSteps.length}/${totalSteps} bước`,
                  en: `Your progress: ${doneSteps.length}/${totalSteps} steps`,
                  zh: `您的实操进度: ${doneSteps.length}/${totalSteps} 步`,
                })}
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

        {showSlides && guide.slides && (
          <GuideSlideViewer
            slides={guide.slides}
            guideTitle={guide.title}
            onClose={() => setShowSlides(false)}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 lg:sticky lg:top-24 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-soft space-y-4 no-print">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-brand-600" />
              <span>{tx({ vi: 'Mục lục bài học', en: 'Table of Contents', zh: '课程目录' })}</span>
            </h2>
            <nav aria-label={tx({ vi: 'Mục lục bài hướng dẫn', en: 'Guide Table of Contents', zh: '指南目录' })}>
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
                  {tx({ vi: 'Công cụ trên sàn VibeLab', en: 'Related Tools in Mall', zh: '商城关联工具' })}
                </p>
                <div className="space-y-1.5">
                  {relatedTools.map((tool) => (
                    <Link
                      key={tool.id}
                      to={`/san-pham/${tool.slug}`}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-brand-50 text-xs font-medium text-ink-800 hover:text-brand-700 transition-colors"
                    >
                      <span className="truncate">{tool.title.split(/[:：]/)[0]}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 ml-1" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>

          <article className="lg:col-span-9 space-y-6">
            {guide.goldenRules && guide.goldenRules.length > 0 && (
              <section
                id="quy-tac-an-toan"
                className="bg-white border border-rose-200 rounded-2xl p-5 sm:p-6 shadow-soft space-y-4"
              >
                <div className="flex items-center gap-2 text-rose-700">
                  <ShieldAlert className="w-5 h-5" />
                  <h2 className="text-base sm:text-lg font-extrabold">
                    {tx({
                      vi: '3 Quy tắc An toàn trước khi bắt đầu',
                      en: '3 Safety Rules Before You Start',
                      zh: '开始前的 3 条安全守则',
                    })}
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

            {guide.homeChecklist && guide.homeChecklist.length > 0 && (
              <section
                id="chuan-bi-truoc"
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-soft space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ListChecks className="w-5 h-5 text-brand-600" />
                    <h2 className="text-base sm:text-lg font-extrabold text-ink-900">
                      {tx({
                        vi: 'Checklist chuẩn bị trước khi thực hành',
                        en: 'Pre-Lab Preparation Checklist',
                        zh: '实操前准备检查清单',
                      })}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-ink-500">
                    {checkedHomeItems.length}/{guide.homeChecklist.length}{' '}
                    {tx({ vi: 'mục', en: 'items', zh: '项' })}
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
                        label={tx({
                          vi: 'Copy lệnh tự kiểm tra',
                          en: 'Copy self-check prompt',
                          zh: '复制自检指令',
                        })}
                        className="no-print"
                      />
                    </div>
                    <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap">
                      {guide.selfCheckPrompt.template}
                    </pre>
                    <p className="text-[11px] text-emerald-300">
                      <strong>{tx({ vi: 'Đạt khi:', en: 'Pass signal:', zh: '通过标志:' })}</strong>{' '}
                      {guide.selfCheckPrompt.doneSignal}
                    </p>
                  </div>
                )}
              </section>
            )}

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
                      inlineLinks={gLinks?.inlineLinks}
                      usedInlineHrefs={usedInlineHrefs}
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
                      <p className="mt-1 text-sm text-ink-600 leading-relaxed">
                        <InlineLinkedText
                          text={st.description}
                          links={gLinks?.inlineLinks}
                          usedHrefs={usedInlineHrefs}
                          maxInBlock={1}
                        />
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {guide.supportsClassroomMode && classroomMode && guide.classroomSupport && (
              <ClassroomSupportPanel support={guide.classroomSupport} mssv={mssv} />
            )}

            {guide.rescuePrompts && guide.rescuePrompts.length > 0 && (
              <section
                id="cuu-ho-khan-cap"
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-soft space-y-4"
              >
                <div className="flex items-center gap-2">
                  <LifeBuoy className="w-5 h-5 text-amber-600" />
                  <h2 className="text-lg font-extrabold text-ink-900">
                    {tx({
                      vi: 'Prompt cứu hộ khẩn cấp & Vòng cập nhật',
                      en: 'Emergency Rescue & Update Prompts',
                      zh: '紧急急救与增量更新提示词',
                    })}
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

            {guide.glossary && guide.glossary.length > 0 && (
              <section
                id="thuat-ngu"
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-soft space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brand-600" />
                  <h2 className="text-lg font-extrabold text-ink-900">
                    {tx({ vi: 'Thuật ngữ dễ hiểu', en: 'Plain-Language Glossary', zh: '通俗术语解释' })}
                  </h2>
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 text-ink-700 border-b border-slate-200">
                      <tr>
                        <th className="p-3 font-bold">{tx({ vi: 'Thuật ngữ', en: 'Term', zh: '术语' })}</th>
                        <th className="p-3 font-bold">{tx({ vi: 'Nghĩa đơn giản', en: 'Plain Meaning', zh: '通俗解释' })}</th>
                        <th className="p-3 font-bold">{tx({ vi: 'Gặp ở', en: 'Used in', zh: '出现于' })}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {guide.glossary.map((g) => (
                        <tr key={g.term}>
                          <td className="p-3 font-mono font-bold text-brand-700">{g.term}</td>
                          <td className="p-3 text-ink-700">
                            <InlineLinkedText
                              text={g.meaning}
                              links={gLinks?.inlineLinks}
                              usedHrefs={usedInlineHrefs}
                              maxInBlock={1}
                            />
                          </td>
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
                  {tx({
                    vi: 'Dọn dẹp an toàn sau buổi thực hành',
                    en: 'Safe Cleanup After Your Practice Session',
                    zh: '实操结束后的安全清理清单',
                  })}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {guide.cleanupChecklist.map((c) => (
                    <div key={c.timing} className="space-y-1.5 text-xs text-ink-700">
                      <p className="font-bold text-ink-900">{c.timing}</p>
                      <ul className="space-y-1 list-disc pl-4">
                        {c.tasks.map((task, i) => (
                          <li key={i}>{task}</li>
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

            {gLinks &&
              (gLinks.relatedGuides.length > 0 ||
                gLinks.categories.length > 0 ||
                gLinks.domains.length > 0 ||
                gLinks.relatedCompanies.length > 0 ||
                gLinks.aiMarketLink) && (
                <section
                  id="lo-trinh-lien-quan"
                  className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-soft space-y-5 no-print"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Compass className="w-5 h-5 text-brand-600" />
                      <h2 className="text-base sm:text-lg font-extrabold text-ink-900">
                        {tx({
                          vi: 'Lộ trình Thực hành Tiếp theo & Hệ sinh thái Liên quan',
                          en: 'Next Practice Guides & Related Ecosystem',
                          zh: '进阶实战路线与关联工具企业生态',
                        })}
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {gLinks.categories.map((cat) => (
                        <Link
                          key={cat.slug}
                          to={cat.href}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-brand-50 text-ink-700 hover:text-brand-700 text-[11px] font-bold transition-colors"
                        >
                          {cat.name}
                        </Link>
                      ))}
                      {gLinks.domains.map((dom) => (
                        <Link
                          key={dom.slug}
                          to={dom.href}
                          className="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-[11px] font-bold transition-colors"
                        >
                          {dom.name}
                        </Link>
                      ))}
                    </div>
                  </div>

                  {gLinks.relatedGuides.length > 0 && (
                    <div className="space-y-2.5">
                      <p className="text-xs font-bold text-ink-700">
                        {tx({
                          vi: 'Các bài hướng dẫn tiếp theo trên cùng lộ trình',
                          en: 'Recommended Next & Peer Practice Guides',
                          zh: '同路线进阶与平行实战教程',
                        })}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {gLinks.relatedGuides.map((rg) => (
                          <Link
                            key={rg.slug}
                            to={`/huong-dan/${rg.slug}`}
                            className="p-3.5 rounded-xl bg-slate-50 hover:bg-brand-50/50 border border-slate-200 hover:border-brand-400 transition-colors space-y-1"
                          >
                            <p className="text-xs sm:text-sm font-bold text-ink-900 line-clamp-1">
                              {rg.title}
                            </p>
                            <p className="text-[11px] text-ink-500 line-clamp-2">{rg.excerpt}</p>
                            <p className="text-[10px] font-semibold text-brand-700 pt-0.5">
                              {rg.readTime}
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {(gLinks.aiMarketLink || gLinks.relatedCompanies.length > 0) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                      {gLinks.aiMarketLink && (
                        <div className="p-3.5 rounded-xl bg-gradient-to-br from-slate-900 to-brand-900 text-white space-y-2">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                            <Cpu className="w-4 h-4" />
                            <span>
                              {tx({
                                vi: 'Thị trường & Bảng so sánh Model AI',
                                en: 'AI Model Market & Spec Comparison',
                                zh: 'AI 模型市场与实时参数对比',
                              })}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-200 leading-relaxed">
                            {tx({
                              vi: 'Đối chiếu thông số context, điểm lập trình và giá token realtime của hơn 480 model AI trước khi cấu hình workflow.',
                              en: 'Compare context windows, coding scores, and live token pricing across 480+ AI models before configuring your workflow.',
                              zh: '在配置工作流前实时对比 480+ 款 AI 模型的上下文窗口、编程评分与 Token 价格。',
                            })}
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            <Link
                              to="/thi-truong-ai"
                              className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold transition-colors"
                            >
                              {tx({ vi: 'Xem bảng Model AI →', en: 'Browse AI Models →', zh: '浏览模型市场 →' })}
                            </Link>
                            <Link
                              to="/thi-truong-ai/so-sanh"
                              className="px-2.5 py-1 rounded-lg bg-brand-500 hover:bg-brand-400 text-[11px] font-bold transition-colors"
                            >
                              {tx({ vi: 'So sánh 4 Model →', en: 'Compare 4 Models →', zh: '对比 4 款模型 →' })}
                            </Link>
                          </div>
                        </div>
                      )}

                      {gLinks.relatedCompanies.length > 0 && (
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-ink-800 flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                              <span>
                                {tx({
                                  vi: 'Doanh nghiệp CNTT cùng lĩnh vực ứng dụng',
                                  en: 'Vietnam Tech Companies in This Domain',
                                  zh: '同应用领域越南科技企业',
                                })}
                              </span>
                            </span>
                            <Link
                              to="/san-cong-ty"
                              className="text-[11px] font-bold text-brand-600 hover:underline shrink-0"
                            >
                              {tx({ vi: 'Sàn công ty →', en: 'Tech Hub →', zh: '企业目录 →' })}
                            </Link>
                          </div>
                          <div className="space-y-1.5">
                            {gLinks.relatedCompanies.map((comp) => (
                              <Link
                                key={comp.slug}
                                to={`/san-cong-ty/${comp.slug}`}
                                className="block p-2 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 transition-colors"
                              >
                                <p className="text-xs font-bold text-ink-900 line-clamp-1">
                                  {comp.name}
                                </p>
                                <p className="text-[11px] text-ink-500 line-clamp-1">
                                  {comp.tagline}
                                </p>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              )}

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">
                  {tx({
                    vi: 'Ghi chú kiểm chứng thực nghiệm',
                    en: 'Hands-on Verification Note',
                    zh: '实操验证说明',
                  })}
                </p>
                <p className="leading-relaxed">
                  {guide.validationNote ||
                    tx({
                      vi: 'Bài viết đã được thực nghiệm và xác nhận khả năng khôi phục nguyên trạng trước khi phát hành.',
                      en: 'This guide has been tested end-to-end with verified rollback steps prior to publication.',
                      zh: '本指南发布前已完整实测，并验证具备安全回滚能力。',
                    })}
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
