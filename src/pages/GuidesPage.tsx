import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  FileText,
  LayoutGrid,
  LifeBuoy,
  List,
  Presentation,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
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
import { Guide } from '../types';
import { GuideCopyButton } from '../components/guides/GuideCopyButton';
import { GuideDownloadsSection } from '../components/guides/GuideDownloadsSection';
import {
  GuideDifficultyKey,
  GuideDurationKey,
  GuideFacetCounts,
  GuideFeatureKey,
  GuideFilterSidebar,
  GuideFilterState,
  GuideRunModeKey,
  GuideTrackKey,
} from '../components/guides/GuideFilterSidebar';
import { KEEP_SCROLL_STATE } from '../components/ScrollManager';
import { useSEO } from '../utils/useSEO';
import { useTranslation, getLocalizedGuides } from '../core/i18n';

type HubTab = 'labs' | 'prompts' | 'troubleshoot';
type SortKey = 'featured' | 'newest' | 'shortest' | 'most-steps';
type ViewMode = 'grid' | 'list';
const PAGE_SIZE = 12;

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

function parseList<T extends string>(raw: string | null): T[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean) as T[];
}

function getGuideDuration(g: Guide): number {
  return g.durationMinutes ?? 25;
}

function getGuideStepCount(g: Guide): number {
  return g.stepDetails?.length || g.steps.length;
}

function guideHasTroubleshoot(g: Guide): boolean {
  const stepCount = (g.stepDetails || []).reduce(
    (sum, s) => sum + (s.troubleshooting?.length || 0),
    0
  );
  const modCount = (g.optionalModules || []).reduce(
    (sum, m) => sum + (m.troubleshooting?.length || 0),
    0
  );
  return stepCount + modCount > 0;
}

function guideMatchesDuration(g: Guide, dur: GuideDurationKey): boolean {
  if (dur === 'all') return true;
  const mins = getGuideDuration(g);
  if (dur === 'short') return mins <= 20;
  if (dur === 'medium') return mins > 20 && mins <= 35;
  return mins > 35;
}

function guideMatchesFeature(g: Guide, feat: GuideFeatureKey): boolean {
  if (feat === 'slides') return Boolean(g.slides?.length);
  if (feat === 'pdf') return Boolean(g.downloads?.length);
  if (feat === 'classroom') return Boolean(g.supportsClassroomMode);
  return guideHasTroubleshoot(g);
}

export const GuidesPage: React.FC = () => {
  const { lang, tx, dataRev } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const activeTab = (searchParams.get('tab') as HubTab) || 'labs';
  const query = searchParams.get('q') || '';
  const sort = (searchParams.get('sort') as SortKey) || 'featured';
  const view = (searchParams.get('view') as ViewMode) || 'grid';

  const filterState: GuideFilterState = useMemo(
    () => ({
      track: ((searchParams.get('track') as GuideTrackKey) || 'all'),
      runModes: parseList<GuideRunModeKey>(searchParams.get('mode')),
      difficulties: parseList<GuideDifficultyKey>(searchParams.get('diff')),
      duration: ((searchParams.get('dur') as GuideDurationKey) || 'all'),
      features: parseList<GuideFeatureKey>(searchParams.get('feat')),
      tools: parseList<string>(searchParams.get('tool')),
    }),
    [searchParams]
  );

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
      vi: 'Sàn Hướng Dẫn Thực Hành & Tự Động Hóa AI — VibeLab Việt',
      en: 'AI Automation & Practice Guides Marketplace — VibeLab Viet',
      zh: 'AI 自动化与实战指南商城 — VibeLab Viet',
    }),
    description: tx({
      vi: 'Kho bài thực hành công cụ số và tự động hóa AI từng bước (n8n, MarkItDown, Ollama, Antigravity, Claude Code, Codex), kèm Thư viện Prompt và Sổ tay tự gỡ rối.',
      en: 'Curated marketplace of step-by-step AI automation and digital practice guides (n8n, MarkItDown, Ollama, Antigravity, Claude Code, Codex) with Prompt Library and Troubleshooting.',
      zh: '分步 AI 自动化与数字工具实战指南商城（n8n、MarkItDown、Ollama、Antigravity、Claude Code、Codex），配套提示词库与自助排障手册。',
    }),
    canonicalUrl: 'https://store.vneconomics.com/huong-dan',
    keywords: tx({
      vi: ['hướng dẫn thực hành', 'tự động hóa AI', 'n8n', 'Ollama', 'MarkItDown', 'Antigravity 2.0', 'VibeLab Việt'],
      en: ['practice guides', 'AI automation', 'n8n', 'Ollama', 'MarkItDown', 'Antigravity 2.0', 'VibeLab Viet'],
      zh: ['实战指南', 'AI 自动化', 'n8n', 'Ollama', 'MarkItDown', 'Antigravity 2.0', 'VibeLab Viet'],
    }),
  });

  const localizedGuides = useMemo(() => getLocalizedGuides(guides, lang), [lang, dataRev]);

  const setParamsPatch = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    const resetsPage = Object.keys(patch).some(
      (k) => ['q', 'track', 'mode', 'diff', 'dur', 'feat', 'tool', 'sort'].includes(k)
    );
    if (resetsPage && !('page' in patch)) {
      next.delete('page');
    }
    for (const [k, v] of Object.entries(patch)) {
      if (
        !v ||
        v === 'all' ||
        (k === 'sort' && v === 'featured') ||
        (k === 'view' && v === 'grid') ||
        (k === 'tab' && v === 'labs') ||
        (k === 'page' && v === '1')
      ) {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    setSearchParams(next, { replace: true, state: KEEP_SCROLL_STATE });
  };

  const updateFilterState = (patch: Partial<GuideFilterState>) => {
    const merged: GuideFilterState = { ...filterState, ...patch };
    setParamsPatch({
      track: merged.track === 'all' ? null : merged.track,
      mode: merged.runModes.length ? merged.runModes.join(',') : null,
      diff: merged.difficulties.length ? merged.difficulties.join(',') : null,
      dur: merged.duration === 'all' ? null : merged.duration,
      feat: merged.features.length ? merged.features.join(',') : null,
      tool: merged.tools.length ? merged.tools.join(',') : null,
    });
  };

  const toggleFilterArray = <K extends 'runModes' | 'difficulties' | 'features' | 'tools'>(
    key: K,
    value: GuideFilterState[K][number]
  ) => {
    const current = filterState[key] as string[];
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    updateFilterState({ [key]: next } as Partial<GuideFilterState>);
  };

  const clearAllFilters = () => {
    setParamsPatch({
      q: null,
      track: null,
      mode: null,
      diff: null,
      dur: null,
      feat: null,
      tool: null,
    });
  };

  const activeFilterCount =
    (filterState.track !== 'all' ? 1 : 0) +
    filterState.runModes.length +
    filterState.difficulties.length +
    (filterState.duration !== 'all' ? 1 : 0) +
    filterState.features.length +
    filterState.tools.length;

  const allTools = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const g of localizedGuides) {
      for (const tool of g.tools || []) {
        counts[tool] = (counts[tool] || 0) + 1;
      }
    }
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));
  }, [localizedGuides]);

  const facetCounts: GuideFacetCounts = useMemo(() => {
    const counts: GuideFacetCounts = {
      totalAll: localizedGuides.length,
      track: {
        all: localizedGuides.length,
        automation: 0,
        'office-research': 0,
        project: 0,
        starter: 0,
        safety: 0,
      },
      runModes: { offline: 0, 'cloud-free': 0, hybrid: 0 },
      difficulties: { beginner: 0, intermediate: 0, advanced: 0 },
      duration: { all: localizedGuides.length, short: 0, medium: 0, long: 0 },
      features: { slides: 0, pdf: 0, classroom: 0, troubleshoot: 0 },
      tools: {},
    };
    for (const g of localizedGuides) {
      if (g.track) counts.track[g.track] = (counts.track[g.track] || 0) + 1;
      if (g.runMode) counts.runModes[g.runMode] = (counts.runModes[g.runMode] || 0) + 1;
      const diff = g.difficulty || 'beginner';
      counts.difficulties[diff] = (counts.difficulties[diff] || 0) + 1;
      if (guideMatchesDuration(g, 'short')) counts.duration.short += 1;
      else if (guideMatchesDuration(g, 'medium')) counts.duration.medium += 1;
      else counts.duration.long += 1;
      if (guideMatchesFeature(g, 'slides')) counts.features.slides += 1;
      if (guideMatchesFeature(g, 'pdf')) counts.features.pdf += 1;
      if (guideMatchesFeature(g, 'classroom')) counts.features.classroom += 1;
      if (guideMatchesFeature(g, 'troubleshoot')) counts.features.troubleshoot += 1;
      for (const tool of g.tools || []) {
        counts.tools[tool] = (counts.tools[tool] || 0) + 1;
      }
    }
    return counts;
  }, [localizedGuides]);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingGuides = useMemo(() => {
    const list = localizedGuides.filter((g) => {
      if (filterState.track !== 'all' && g.track !== filterState.track) return false;
      if (
        filterState.runModes.length > 0 &&
        (!g.runMode || !filterState.runModes.includes(g.runMode))
      ) {
        return false;
      }
      const diff = g.difficulty || 'beginner';
      if (filterState.difficulties.length > 0 && !filterState.difficulties.includes(diff)) {
        return false;
      }
      if (!guideMatchesDuration(g, filterState.duration)) return false;
      for (const feat of filterState.features) {
        if (!guideMatchesFeature(g, feat)) return false;
      }
      if (filterState.tools.length > 0) {
        const guideTools = g.tools || [];
        if (!filterState.tools.some((t) => guideTools.includes(t))) return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        g.title,
        g.excerpt,
        g.prerequisites,
        g.outcomeTag || '',
        ...(g.tools || []),
        ...g.steps.map((s) => `${s.title} ${s.description}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    if (sort === 'newest') {
      return [...list].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    }
    if (sort === 'shortest') {
      return [...list].sort((a, b) => getGuideDuration(a) - getGuideDuration(b));
    }
    if (sort === 'most-steps') {
      return [...list].sort((a, b) => getGuideStepCount(b) - getGuideStepCount(a));
    }
    return list;
  }, [localizedGuides, filterState, normalizedQuery, sort]);

  const matchingGuideSlugs = useMemo(
    () => new Set(matchingGuides.map((g) => g.slug)),
    [matchingGuides]
  );

  const totalPages = Math.max(1, Math.ceil(matchingGuides.length / PAGE_SIZE));
  const rawPage = Number(searchParams.get('page') || '1');
  const currentPage = Number.isFinite(rawPage)
    ? Math.min(totalPages, Math.max(1, Math.floor(rawPage)))
    : 1;
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const paginatedGuides = useMemo(
    () => matchingGuides.slice(pageStart, pageStart + PAGE_SIZE),
    [matchingGuides, pageStart]
  );
  const goToPage = (pageNum: number) => {
    const clamped = Math.min(totalPages, Math.max(1, pageNum));
    setParamsPatch({ page: clamped === 1 ? null : String(clamped) });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // When sidebar filters (not query) are active, narrow Prompts & Troubleshooting tabs to matching guides too
  const allPrompts = useMemo(() => getAllGuidePrompts(lang), [lang, dataRev]);
  const filteredPrompts = useMemo(() => {
    return allPrompts.filter((p) => {
      if (activeFilterCount > 0 && !matchingGuideSlugs.has(p.guideSlug)) return false;
      if (!normalizedQuery) return true;
      return `${p.title} ${p.stepNumber} ${p.guideTitle} ${p.template}`
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [allPrompts, activeFilterCount, matchingGuideSlugs, normalizedQuery]);

  const allTroubles = useMemo(() => getAllTroubleshootingItems(lang), [lang, dataRev]);
  const filteredTroubles = useMemo(() => {
    return allTroubles.filter((t) => {
      if (activeFilterCount > 0 && !matchingGuideSlugs.has(t.guideSlug)) return false;
      if (!normalizedQuery) return true;
      return `${t.symptom} ${t.cause} ${t.fix} ${t.stepNumber} ${t.guideTitle}`
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [allTroubles, activeFilterCount, matchingGuideSlugs, normalizedQuery]);

  const allDownloads = useMemo(() => getAllGuideDownloads(lang), [lang, dataRev]);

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

  const sidebarNode = (
    <GuideFilterSidebar
      state={filterState}
      facetCounts={facetCounts}
      activeFilterCount={activeFilterCount}
      allTools={allTools}
      onUpdateState={updateFilterState}
      onToggleArray={toggleFilterArray}
      onClearAll={clearAllFilters}
    />
  );

  const runModeLabel = (mode?: Guide['runMode']) => {
    if (mode === 'offline') {
      return {
        label: tx({ vi: 'Offline 100%', en: '100% Offline', zh: '100% 离线' }),
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    }
    if (mode === 'cloud-free') {
      return {
        label: tx({ vi: 'Miễn phí Cloud', en: 'Free Cloud', zh: '免费云端' }),
        cls: 'bg-sky-50 text-sky-700 border-sky-200',
      };
    }
    if (mode === 'hybrid') {
      return {
        label: tx({ vi: 'Local + Cloud', en: 'Local + Cloud', zh: '本地+云端' }),
        cls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      };
    }
    return null;
  };

  const trackLabel = (track?: Guide['track']) => {
    if (track === 'automation') return tx({ vi: 'Tự động hóa AI', en: 'AI Automation', zh: 'AI 自动化' });
    if (track === 'office-research') return tx({ vi: 'Văn phòng & Nghiên cứu', en: 'Office & Research', zh: '办公与研究' });
    if (track === 'project') return tx({ vi: 'Dự án Full-Flow', en: 'Full-Flow Project', zh: '完整项目' });
    if (track === 'starter') return tx({ vi: 'Nhập môn', en: 'Starter', zh: '入门' });
    if (track === 'safety') return tx({ vi: 'An toàn nền tảng', en: 'Safety', zh: '安全基础' });
    return tx({ vi: 'Hướng dẫn', en: 'Guide', zh: '指南' });
  };

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (filterState.track !== 'all') {
    activeChips.push({
      label: trackLabel(filterState.track),
      onRemove: () => updateFilterState({ track: 'all' }),
    });
  }
  for (const mode of filterState.runModes) {
    activeChips.push({
      label: runModeLabel(mode)?.label || mode,
      onRemove: () => toggleFilterArray('runModes', mode),
    });
  }
  for (const diff of filterState.difficulties) {
    activeChips.push({
      label:
        diff === 'beginner'
          ? tx({ vi: 'Mới bắt đầu', en: 'Beginner', zh: '入门' })
          : diff === 'intermediate'
          ? tx({ vi: 'Trung bình', en: 'Intermediate', zh: '进阶' })
          : diff,
      onRemove: () => toggleFilterArray('difficulties', diff),
    });
  }
  if (filterState.duration !== 'all') {
    activeChips.push({
      label:
        filterState.duration === 'short'
          ? tx({ vi: '≤ 20 phút', en: '≤ 20 min', zh: '≤ 20 分钟' })
          : filterState.duration === 'medium'
          ? tx({ vi: '21–35 phút', en: '21–35 min', zh: '21–35 分钟' })
          : tx({ vi: '> 35 phút', en: '> 35 min', zh: '> 35 分钟' }),
      onRemove: () => updateFilterState({ duration: 'all' }),
    });
  }
  for (const feat of filterState.features) {
    activeChips.push({
      label:
        feat === 'slides'
          ? tx({ vi: 'Có Slide', en: 'Slides', zh: '幻灯片' })
          : feat === 'pdf'
          ? tx({ vi: 'Có PDF', en: 'PDF', zh: 'PDF' })
          : feat === 'classroom'
          ? tx({ vi: 'Lớp học', en: 'Classroom', zh: '课堂模式' })
          : tx({ vi: 'Bảng gỡ rối', en: 'Troubleshooting', zh: '排障表' }),
      onRemove: () => toggleFilterArray('features', feat),
    });
  }
  for (const tool of filterState.tools) {
    activeChips.push({
      label: tool,
      onRemove: () => toggleFilterArray('tools', tool),
    });
  }

  return (
    <div className="bg-surface-100 min-h-screen py-5 pb-20 text-ink-900">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 space-y-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-ink-500">
          <Link to="/" className="text-brand-600 hover:underline">
            {tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' })}
          </Link>
          <ChevronRight className="w-3 h-3 text-ink-400" />
          <span className="text-ink-900 font-semibold">
            {tx({ vi: 'Sàn Hướng Dẫn Thực Hành', en: 'Practice Guides Marketplace', zh: '实战指南商城' })}
          </span>
        </nav>

        {/* Compact Marketplace Header + Safety Strip */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-soft space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-brand-50 border border-brand-200 text-[11px] font-bold text-brand-700">
                <Sparkles className="w-3 h-3" />
                <span>
                  {tx({
                    vi: 'Bạn ra lệnh – Agent làm – Bạn duyệt',
                    en: 'You Direct – Agent Executes – You Verify',
                    zh: '你来指令 – 智能体执行 – 你来审核',
                  })}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-ink-900 tracking-tight">
                {tx({
                  vi: 'Sàn Hướng Dẫn Thực Hành & Tự Động Hóa AI',
                  en: 'AI Automation & Hands-on Practice Guides',
                  zh: 'AI 自动化与分步实战指南商城',
                })}
              </h1>
              <p className="text-xs sm:text-sm text-ink-600 max-w-3xl">
                {tx({
                  vi: 'Chọn bài thực hành theo chủ đề, môi trường chạy (Offline / Cloud miễn phí) và thời lượng. Mỗi bài có phiếu prompt copy 1 chạm, dấu hiệu kiểm chứng và bảng tự gỡ rối.',
                  en: 'Filter step-by-step labs by track, runtime (offline / free cloud), and duration. Every guide includes 1-click prompt sheets, verification signals, and troubleshooting tables.',
                  zh: '按主题、运行环境（离线/免费云端）和时长筛选实战指南。每篇包含一键复制提示词卡片、验收标准与排障对照表。',
                })}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setParamsPatch({ tab: 'troubleshoot' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold transition-colors cursor-pointer"
              >
                <LifeBuoy className="w-3.5 h-3.5 text-amber-700" />
                <span>{tx({ vi: 'Đang gặp lỗi? Tra ngay', en: 'Stuck? Troubleshoot', zh: '遇到报错？排查' })}</span>
              </button>
              <Link
                to="/tieu-chi"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-ink-700 text-xs font-semibold transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>{tx({ vi: 'Tiêu chí VibeLab', en: 'VibeLab Criteria', zh: 'VibeLab 标准' })}</span>
              </Link>
            </div>
          </div>

          {/* Quick Safety & Presets Bar */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-ink-500 mr-1">
                {tx({ vi: 'Lọc nhanh:', en: 'Quick presets:', zh: '快捷筛选:' })}
              </span>
              <button
                type="button"
                onClick={() => setParamsPatch({ tab: 'labs', track: 'automation', mode: null, dur: null, feat: null })}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-100 transition-colors cursor-pointer"
              >
                {tx({ vi: 'Tự động hóa AI', en: 'AI Automation', zh: 'AI 自动化' })}
              </button>
              <button
                type="button"
                onClick={() => setParamsPatch({ tab: 'labs', track: null, mode: 'offline', dur: null, feat: null })}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                {tx({ vi: 'Chạy Offline bảo mật', en: '100% Offline & Private', zh: '100% 离线隐私' })}
              </button>
              <button
                type="button"
                onClick={() => setParamsPatch({ tab: 'labs', track: null, mode: null, dur: 'short', feat: null })}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                {tx({ vi: 'Nhanh ≤ 20 phút', en: 'Quick ≤ 20 min', zh: '快速 ≤ 20 分钟' })}
              </button>
              <button
                type="button"
                onClick={() => setParamsPatch({ tab: 'labs', track: null, mode: null, dur: null, feat: 'pdf' })}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                {tx({ vi: 'Có tải PDF Offline', en: 'With PDF Downloads', zh: '含离线 PDF' })}
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] text-rose-700 bg-rose-50/70 border border-rose-200/80 px-3 py-1 rounded-lg">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>
                {tx({
                  vi: '3 nguyên tắc: Không nhập thẻ · Không dán mật khẩu/token · Cô lập 1 thư mục',
                  en: '3 rules: No credit card · Never paste tokens/passwords · Isolate 1 folder',
                  zh: '3 原则：不绑卡 · 不粘贴密码/令牌 · 隔离单个文件夹',
                })}
              </span>
            </div>
          </div>
        </div>

        {/* 2-COLUMN MARKETPLACE LAYOUT */}
        <div className="flex flex-col lg:flex-row items-start gap-4 sm:gap-6">
          {/* LEFT COLUMN: STICKY FILTER SIDEBAR (Desktop) */}
          <aside className="hidden lg:block w-64 xl:w-72 shrink-0 bg-white border border-slate-200/90 p-4 rounded-xl shadow-soft sticky top-24 max-h-[calc(100vh-112px)] overflow-y-auto">
            {sidebarNode}
          </aside>

          {/* Mobile Filter Toggle */}
          <div className="lg:hidden w-full flex items-center justify-between bg-white border border-slate-200/90 p-3 rounded-xl shadow-soft">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 text-white font-bold text-xs rounded-lg cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>
                {tx({ vi: 'BỘ LỌC HƯỚNG DẪN', en: 'FILTER GUIDES', zh: '筛选指南' })}
                {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>
            <span className="text-xs text-ink-600 font-semibold tabular-nums">
              {matchingGuides.length} {tx({ vi: 'bài học', en: 'guides', zh: '篇指南' })}
            </span>
          </div>

          {/* Mobile Slide-Over Drawer */}
          {mobileFilterOpen && (
            <div
              className="fixed inset-0 z-50 bg-black/60 flex justify-end lg:hidden"
              onClick={() => setMobileFilterOpen(false)}
            >
              <div
                className="w-full max-w-xs bg-white h-full p-5 overflow-y-auto shadow-2xl flex flex-col justify-between gap-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
                    <span className="font-bold text-sm text-brand-700">
                      {tx({ vi: 'BỘ LỌC HƯỚNG DẪN', en: 'FILTER GUIDES', zh: '筛选指南' })}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileFilterOpen(false)}
                      className="p-1 text-ink-500 hover:text-ink-900 cursor-pointer"
                      aria-label={tx({ vi: 'Đóng bộ lọc', en: 'Close filters', zh: '关闭筛选' })}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  {sidebarNode}
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold cursor-pointer"
                >
                  {tx({
                    vi: `Xem ${matchingGuides.length} bài phù hợp`,
                    en: `Show ${matchingGuides.length} matching guides`,
                    zh: `查看 ${matchingGuides.length} 篇指南`,
                  })}
                </button>
              </div>
            </div>
          )}

          {/* RIGHT COLUMN: TOOLBAR + RESULTS */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            {/* Marketplace Toolbar */}
            <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-soft space-y-3">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                {/* 3 Mode Tabs */}
                <div className="flex flex-wrap items-center gap-1.5" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'labs'}
                    onClick={() => setParamsPatch({ tab: 'labs' })}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'labs'
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'bg-slate-100 text-ink-700 hover:bg-slate-200/80'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>
                      {tx({ vi: 'Bài thực hành', en: 'Labs', zh: '实战指南' })} ({matchingGuides.length})
                    </span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'prompts'}
                    onClick={() => setParamsPatch({ tab: 'prompts' })}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'prompts'
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'bg-slate-100 text-ink-700 hover:bg-slate-200/80'
                    }`}
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>
                      {tx({ vi: 'Phiếu Prompt', en: 'Prompts', zh: '提示词库' })} ({filteredPrompts.length})
                    </span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'troubleshoot'}
                    onClick={() => setParamsPatch({ tab: 'troubleshoot' })}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'troubleshoot'
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'bg-slate-100 text-ink-700 hover:bg-slate-200/80'
                    }`}
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>
                      {tx({ vi: 'Bác sĩ Gỡ rối', en: 'Troubleshoot', zh: '排障手册' })} ({filteredTroubles.length})
                    </span>
                  </button>
                </div>

                {/* Search + Sort + View Mode */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 sm:flex-none sm:w-64">
                    <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setParamsPatch({ q: e.target.value || null })}
                      placeholder={
                        activeTab === 'troubleshoot'
                          ? tx({ vi: 'Dán lỗi (vd: 404, permissions)...', en: 'Paste error...', zh: '输入报错关键词...' })
                          : activeTab === 'prompts'
                          ? tx({ vi: 'Tìm prompt (n8n, Ollama)...', en: 'Search prompts...', zh: '搜索提示词...' })
                          : tx({ vi: 'Tìm bài hoặc công cụ...', en: 'Search guides...', zh: '搜索指南或工具...' })
                      }
                      className="w-full pl-8 pr-7 py-2 rounded-lg border border-slate-300 text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-brand-500"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setParamsPatch({ q: null })}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 cursor-pointer"
                        aria-label={tx({ vi: 'Xóa từ khóa', en: 'Clear search', zh: '清空搜索' })}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {activeTab === 'labs' && (
                    <>
                      <select
                        value={sort}
                        onChange={(e) => setParamsPatch({ sort: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs text-ink-800 font-medium focus:outline-none focus:border-brand-500 cursor-pointer"
                        aria-label={tx({ vi: 'Sắp xếp', en: 'Sort by', zh: '排序' })}
                      >
                        <option value="featured">{tx({ vi: 'Nổi bật', en: 'Featured', zh: '精选推荐' })}</option>
                        <option value="newest">{tx({ vi: 'Mới cập nhật', en: 'Newest', zh: '最新更新' })}</option>
                        <option value="shortest">{tx({ vi: 'Ngắn nhất', en: 'Shortest first', zh: '时长最短' })}</option>
                        <option value="most-steps">{tx({ vi: 'Nhiều bước nhất', en: 'Most steps', zh: '步骤最多' })}</option>
                      </select>

                      <div className="hidden sm:flex items-center rounded-lg border border-slate-300 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setParamsPatch({ view: 'grid' })}
                          className={`p-2 cursor-pointer transition-colors ${
                            view === 'grid' ? 'bg-brand-600 text-white' : 'bg-white text-ink-600 hover:bg-slate-50'
                          }`}
                          aria-label={tx({ vi: 'Xem dạng lưới', en: 'Grid view', zh: '网格视图' })}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setParamsPatch({ view: 'list' })}
                          className={`p-2 cursor-pointer transition-colors ${
                            view === 'list' ? 'bg-brand-600 text-white' : 'bg-white text-ink-600 hover:bg-slate-50'
                          }`}
                          aria-label={tx({ vi: 'Xem dạng danh sách', en: 'List view', zh: '列表视图' })}
                        >
                          <List className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Active Filter Chips */}
              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-ink-500 mr-1">
                    {tx({ vi: 'Đang lọc:', en: 'Active:', zh: '当前筛选:' })}
                  </span>
                  {activeChips.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={chip.onRemove}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-[11px] font-semibold hover:bg-brand-100 transition-colors cursor-pointer"
                    >
                      <span>{chip.label}</span>
                      <X className="w-3 h-3" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="ml-1 inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-rose-600 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{tx({ vi: 'Xóa tất cả', en: 'Clear all', zh: '清空全部' })}</span>
                  </button>
                </div>
              )}

              {/* Classroom toggle bar inside Prompts tab */}
              {activeTab === 'prompts' && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleClassroom}
                      className={`px-3 py-1 rounded-lg border font-semibold transition-colors cursor-pointer ${
                        classroomMode
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : 'bg-slate-50 border-slate-200 text-ink-700 hover:bg-slate-100'
                      }`}
                    >
                      {classroomMode
                        ? tx({ vi: 'Chế độ: Sinh viên trên lớp', en: 'Mode: Classroom', zh: '模式：课堂模式' })
                        : tx({ vi: 'Chế độ: Tự học (Gọn nhẹ)', en: 'Mode: Self-study', zh: '模式：自学模式' })}
                    </button>
                    {classroomMode && (
                      <input
                        type="text"
                        value={mssv}
                        onChange={(e) => handleMssvChange(e.target.value)}
                        placeholder={tx({ vi: 'Nhập MSSV để điền sẵn...', en: 'Student ID...', zh: '输入学号自动填充...' })}
                        className="px-2.5 py-1 rounded-lg border border-amber-300 bg-amber-50/40 text-xs text-ink-900 w-52 focus:outline-none focus:border-brand-500"
                      />
                    )}
                  </div>
                  <span className="text-[11px] text-ink-500">
                    {tx({
                      vi: 'Copy nguyên văn từng bước; chỉ gửi bước sau khi bước trước báo xong.',
                      en: 'Copy verbatim; wait until the previous step finishes.',
                      zh: '按步骤原样复制，待上一步完成后再继续。',
                    })}
                  </span>
                </div>
              )}
            </div>

            {/* TAB 1: GUIDES MARKETPLACE */}
            {activeTab === 'labs' && (
              matchingGuides.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3 shadow-soft">
                  <p className="text-sm font-semibold text-ink-800">
                    {tx({
                      vi: 'Không tìm thấy bài hướng dẫn khớp với bộ lọc hiện tại.',
                      en: 'No guides match your current filters.',
                      zh: '没有找到符合当前筛选条件的指南。',
                    })}
                  </p>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold cursor-pointer hover:bg-brand-700"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{tx({ vi: 'Đặt lại toàn bộ bộ lọc', en: 'Reset all filters', zh: '重置全部筛选' })}</span>
                  </button>
                </div>
              ) : (
                <div
                  className={
                    view === 'grid'
                      ? 'grid grid-cols-1 xl:grid-cols-2 gap-4'
                      : 'space-y-3'
                  }
                >
                  {paginatedGuides.map((guide) => {
                    const totalSteps = getGuideStepCount(guide);
                    const doneCount = readProgressCount(guide.slug);
                    const progressPct = totalSteps > 0 ? Math.round((doneCount / totalSteps) * 100) : 0;
                    const modeMeta = runModeLabel(guide.runMode);

                    if (view === 'list') {
                      return (
                        <article
                          key={guide.id}
                          className="bg-white rounded-xl border border-slate-200/90 hover:border-brand-300 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all shadow-soft"
                        >
                          <div className="space-y-2 min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              {guide.isFlagship && (
                                <span className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold">
                                  FLAGSHIP
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200 font-semibold">
                                {trackLabel(guide.track)}
                              </span>
                              {modeMeta && (
                                <span className={`px-2 py-0.5 rounded border font-semibold ${modeMeta.cls}`}>
                                  {modeMeta.label}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 text-ink-500">
                                <Clock className="w-3 h-3" />
                                {guide.readTime}
                              </span>
                            </div>
                            <h2 className="text-base font-extrabold text-ink-900">
                              <Link to={`/huong-dan/${guide.slug}`} className="hover:text-brand-600 transition-colors">
                                {guide.title}
                              </Link>
                            </h2>
                            <p className="text-xs text-ink-600 line-clamp-2">{guide.excerpt}</p>
                            {guide.outcomeTag && (
                              <p className="text-[11px] font-semibold text-support-700 flex items-center gap-1">
                                <Target className="w-3 h-3 shrink-0" />
                                <span>{guide.outcomeTag}</span>
                              </p>
                            )}
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                            <span className="text-[11px] text-ink-500 font-medium tabular-nums">
                              {totalSteps} {tx({ vi: 'bước', en: 'steps', zh: '步' })}
                              {doneCount > 0 ? ` · ${progressPct}%` : ''}
                            </span>
                            <Link
                              to={`/huong-dan/${guide.slug}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors whitespace-nowrap"
                            >
                              <span>{tx({ vi: 'Mở bài', en: 'Open lab', zh: '进入实战' })}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </article>
                      );
                    }

                    return (
                      <article
                        key={guide.id}
                        className={`bg-white rounded-2xl border p-5 flex flex-col justify-between transition-all shadow-card hover:shadow-card-hover ${
                          guide.isFlagship
                            ? 'xl:col-span-2 border-brand-300/90 ring-1 ring-brand-100'
                            : 'border-slate-200/90'
                        }`}
                      >
                        <div className="space-y-3.5">
                          {/* Top Meta Badges */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {guide.isFlagship && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-brand-600 text-white">
                                  FLAGSHIP
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                                {trackLabel(guide.track)}
                              </span>
                              {modeMeta && (
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${modeMeta.cls}`}
                                >
                                  <Cpu className="w-3 h-3" />
                                  {modeMeta.label}
                                </span>
                              )}
                              {guide.version && (
                                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-slate-100 text-ink-600">
                                  {guide.version}
                                </span>
                              )}
                            </div>
                            <span className="inline-flex items-center gap-1 text-[11px] text-ink-500">
                              <Clock className="w-3.5 h-3.5" />
                              {guide.durationMinutes
                                ? `${guide.durationMinutes} ${tx({ vi: 'phút', en: 'min', zh: '分钟' })}`
                                : guide.readTime}
                            </span>
                          </div>

                          {/* Title & Excerpt */}
                          <div>
                            <h2 className="text-lg font-extrabold text-ink-900 leading-snug">
                              <Link
                                to={`/huong-dan/${guide.slug}`}
                                className="hover:text-brand-600 transition-colors"
                              >
                                {guide.title}
                              </Link>
                            </h2>
                            <p className="mt-1.5 text-xs sm:text-sm text-ink-600 leading-relaxed line-clamp-3">
                              {guide.excerpt}
                            </p>
                          </div>

                          {/* Outcome Highlight */}
                          {guide.outcomeTag && (
                            <div className="p-2.5 rounded-lg bg-support-50/70 border border-support-100 text-xs text-support-700 flex items-start gap-2">
                              <Target className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>
                                <strong>{tx({ vi: 'Đầu ra:', en: 'Outcome:', zh: '产出成果:' })}</strong>{' '}
                                {guide.outcomeTag}
                              </span>
                            </div>
                          )}

                          {/* Tools & Extras Badges */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            {(guide.tools || []).slice(0, 4).map((tool) => (
                              <span
                                key={tool}
                                className="px-2 py-0.5 rounded bg-slate-100 text-ink-700 text-[11px] font-medium"
                              >
                                {tool}
                              </span>
                            ))}
                            {guide.slides && guide.slides.length > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                                <Presentation className="w-3 h-3" />
                                Slide
                              </span>
                            )}
                            {guide.downloads && guide.downloads.length > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-semibold">
                                <FileText className="w-3 h-3" />
                                PDF
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="mt-5 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 text-xs text-ink-500">
                            <span className="inline-flex items-center gap-1 font-semibold text-ink-700 tabular-nums">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              {totalSteps} {tx({ vi: 'bước', en: 'steps', zh: '步' })}
                            </span>
                            {doneCount > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200 tabular-nums">
                                {progressPct}%
                              </span>
                            )}
                          </div>

                          <Link
                            to={`/huong-dan/${guide.slug}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
                          >
                            <span>{tx({ vi: 'Vào phòng thực hành', en: 'Open Practice Lab', zh: '进入实战实验室' })}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )
            )}

            {activeTab === 'labs' && totalPages > 1 && (
              <nav
                aria-label={tx({ vi: 'Phân trang hướng dẫn', en: 'Guides pagination', zh: '指南分页' })}
                className="bg-white border border-slate-200/90 rounded-xl px-4 py-3 shadow-soft flex flex-wrap items-center justify-between gap-3"
              >
                <span className="text-xs text-ink-600 tabular-nums">
                  {tx({
                    vi: `Hiển thị ${pageStart + 1}–${Math.min(pageStart + PAGE_SIZE, matchingGuides.length)} / ${matchingGuides.length} bài`,
                    en: `Showing ${pageStart + 1}-${Math.min(pageStart + PAGE_SIZE, matchingGuides.length)} of ${matchingGuides.length} guides`,
                    zh: `显示第 ${pageStart + 1}-${Math.min(pageStart + PAGE_SIZE, matchingGuides.length)} / 共 ${matchingGuides.length} 篇`,
                  })}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => goToPage(currentPage - 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-ink-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>{tx({ vi: 'Trước', en: 'Prev', zh: '上一页' })}</span>
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => goToPage(p)}
                      aria-current={p === currentPage ? 'page' : undefined}
                      className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                        p === currentPage
                          ? 'bg-brand-600 text-white'
                          : 'bg-white border border-slate-200 text-ink-700 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => goToPage(currentPage + 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-ink-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <span>{tx({ vi: 'Sau', en: 'Next', zh: '下一页' })}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </nav>
            )}

            {/* TAB 2: PROMPT LIBRARY */}
            {activeTab === 'prompts' && (
              filteredPrompts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-ink-600">
                  {tx({
                    vi: 'Không có phiếu prompt nào khớp với bộ lọc hiện tại.',
                    en: 'No prompt cards match your current filters.',
                    zh: '没有找到符合筛选条件的提示词卡片。',
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {filteredPrompts.map((entry) => {
                    const resolvedText = resolveGuideTemplate(entry.template, {
                      classroomMode,
                      mssv,
                      projectPrefix: entry.projectPrefix,
                    });
                    const targetLabel =
                      entry.targetInput === 'powershell'
                        ? tx({ vi: 'Dán vào PowerShell', en: 'Paste in PowerShell', zh: '粘贴到 PowerShell' })
                        : entry.targetInput === 'browser-agent'
                        ? tx({ vi: 'Dùng /browser', en: 'Use /browser', zh: '使用 /browser' })
                        : tx({ vi: 'Dán vào ô chat Agent', en: 'Paste in Agent chat', zh: '粘贴到智能体对话框' });

                    return (
                      <div
                        key={entry.id}
                        className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-soft"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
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
                            {tx({ vi: 'Thuộc bài:', en: 'From:', zh: '所属指南:' })}{' '}
                            <Link
                              to={`/huong-dan/${entry.guideSlug}`}
                              className="text-brand-600 hover:underline font-medium"
                            >
                              {entry.guideTitle}
                            </Link>
                          </p>

                          <pre className="p-3 rounded-xl bg-slate-950 text-slate-100 font-mono text-[11px] leading-relaxed whitespace-pre-wrap max-h-52 overflow-y-auto">
                            {resolvedText}
                          </pre>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )}

            {/* TAB 3: TROUBLESHOOTING DOCTOR */}
            {activeTab === 'troubleshoot' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {tx({
                      vi: 'Dán cụm từ tiếng Anh màu đỏ (vd: not recognized, permissions, 404, 5678) vào ô tìm kiếm phía trên để tra nhanh.',
                      en: 'Paste the red English error phrase (e.g., not recognized, permissions, 404, 5678) above to look it up.',
                      zh: '将红色英文报错关键词（如 not recognized、permissions、404、5678）输入上方搜索框。',
                    })}
                  </span>
                  <span className="font-bold tabular-nums">
                    {filteredTroubles.length} {tx({ vi: 'trường hợp', en: 'cases', zh: '条记录' })}
                  </span>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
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
                        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2.5 shadow-soft"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
                            {item.stepNumber}
                          </span>
                          <Link
                            to={`/huong-dan/${item.guideSlug}`}
                            className="text-[11px] text-brand-600 hover:underline font-semibold truncate max-w-[220px]"
                          >
                            {item.guideTitle} →
                          </Link>
                        </div>

                        <p className="text-xs font-mono font-bold text-rose-700 bg-rose-50/60 px-2.5 py-1.5 rounded-lg border border-rose-100">
                          {item.symptom}
                        </p>

                        <div className="text-xs text-ink-600 space-y-1 leading-relaxed">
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
                              label={tx({ vi: 'Copy', en: 'Copy', zh: '复制' })}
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

            {/* Offline PDF Downloads Section */}
            <GuideDownloadsSection
              items={allDownloads}
              showSourceGuideLink={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
