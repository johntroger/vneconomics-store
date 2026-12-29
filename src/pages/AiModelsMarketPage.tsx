import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Eye,
  FileText,
  Mic,
  RefreshCw,
  Scale,
  Search,
  Sparkles,
  Video,
  Wrench,
  X,
  Brain,
  Check,
  Unlock,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import snapshotJson from '../data/aiModelsSnapshot.json';
import { fetchLiveAiModels } from '../services/aiModelsService';
import type { AiModel, AiModelsSnapshot } from '../types/aiModels';
import {
  formatContext,
  formatPrice,
  formatReleaseDate,
} from '../components/ai-models/AiModelComparePanel';
import { KEEP_SCROLL_STATE } from '../components/ScrollManager';
import { AiMarketCrossLinks } from '../components/InternalHubCrossLinks';
import { useSEO } from '../utils/useSEO';
import { SITE_ORIGIN, useTranslation } from '../core/i18n';

const SNAPSHOT = snapshotJson as AiModelsSnapshot;
const PAGE_SIZE = 25;
const MAX_COMPARE = 4;

type PresetKey =
  | 'all'
  | 'intelligence'
  | 'coding'
  | 'reasoning'
  | 'open'
  | 'free'
  | 'long_context'
  | 'multimodal';

type SortKey =
  | 'newest'
  | 'intelligence'
  | 'coding'
  | 'price_asc'
  | 'price_desc'
  | 'context_desc'
  | 'name';

function formatTimestamp(iso: string, lang: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const locale = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return iso;
  }
}

export const AiModelsMarketPage: React.FC = () => {
  const { lang, tx } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [models, setModels] = useState<AiModel[]>(SNAPSHOT.models);
  const [fetchedAt, setFetchedAt] = useState<string>(SNAPSHOT.fetchedAt);
  const [dataSource, setDataSource] = useState<'snapshot' | 'live' | 'fallback'>('snapshot');
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [showAllProviders, setShowAllProviders] = useState(false);

  const q = searchParams.get('q') || '';
  const provider = searchParams.get('provider') || '';
  const modality = searchParams.get('mod') || '';
  const preset = (searchParams.get('preset') as PresetKey) || 'all';
  const sort = (searchParams.get('sort') as SortKey) || 'newest';
  const reasoningOnly = searchParams.get('reasoning') === '1';
  const toolsOnly = searchParams.get('tools') === '1';
  const openOnly = searchParams.get('open') === '1';
  const freeOnly = searchParams.get('free') === '1';
  const compareParam = searchParams.get('compare') || '';

  const selectedIds = useMemo(
    () =>
      compareParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, MAX_COMPARE),
    [compareParam]
  );

  const [searchInput, setSearchInput] = useState(q);
  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  const updateParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(patch)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    setSearchParams(next, { replace: true, state: KEEP_SCROLL_STATE });
  };

  // Debounce search query into URL
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput.trim() !== q) {
        updateParams({ q: searchInput.trim() || null });
        setPage(1);
      }
    }, 180);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // Fetch live data on mount (gracefully keeps snapshot when offline/blocked)
  const syncLive = async (bypassCache = false) => {
    setRefreshing(true);
    try {
      const live = await fetchLiveAiModels({ bypassCache });
      if (live.models.length > 0) {
        setModels(live.models);
        setFetchedAt(live.fetchedAt);
        setDataSource('live');
      }
    } catch {
      setDataSource('fallback');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    fetchLiveAiModels()
      .then((live) => {
        if (!mounted || live.models.length === 0) return;
        setModels(live.models);
        setFetchedAt(live.fetchedAt);
        setDataSource('live');
      })
      .catch(() => {
        if (mounted) setDataSource('fallback');
      });
    return () => {
      mounted = false;
    };
  }, []);

  // SEO metadata
  useSEO({
    title: tx({
      vi: 'Thị Trường Model AI & Bảng So Sánh Thông Số Realtime',
      en: 'AI Model Market & Realtime Spec Comparison Table',
      zh: 'AI 模型市场与实时参数对比表',
    }),
    description: tx({
      vi: `Cập nhật ${models.length}+ model AI mới nhất từ OpenAI, Anthropic, Google, DeepSeek, Meta, Qwen. So sánh giá token, context window, benchmark và chi phí realtime.`,
      en: `Track ${models.length}+ AI models from OpenAI, Anthropic, Google, DeepSeek, Meta, and Qwen. Compare token pricing, context windows, benchmarks, and monthly cost in real time.`,
      zh: `实时追踪来自 OpenAI、Anthropic、Google、DeepSeek、Meta 与 Qwen 的 ${models.length}+ 款 AI 模型，横向对比 Token 定价、上下文窗口、基准评分与月度成本。`,
    }),
    canonicalUrl: `${SITE_ORIGIN}${lang === 'vi' ? '' : `/${lang}`}/thi-truong-ai`,
    jsonLdSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'Dataset',
        name: tx({
          vi: 'Thị Trường Model AI & Bảng So Sánh Thông Số',
          en: 'AI Model Market & Comparison Dataset',
          zh: 'AI 模型市场与参数对比数据集',
        }),
        description: tx({
          vi: 'Danh mục thông số kỹ thuật, giá API và điểm benchmark các mô hình AI cập nhật từ OpenRouter Public API.',
          en: 'Technical specs, API pricing, and benchmark scores for AI models synced from the OpenRouter Public API.',
          zh: '从 OpenRouter 公共 API 同步的 AI 模型技术参数、API 定价与基准评分数据集。',
        }),
        url: `${SITE_ORIGIN}/thi-truong-ai`,
        dateModified: fetchedAt,
        creator: {
          '@type': 'Organization',
          name: 'VibeLab Việt - Vneconomics Store',
          url: SITE_ORIGIN,
        },
      },
    ],
  });

  // Market KPIs
  const stats = useMemo(() => {
    const providerCounts = new Map<string, { name: string; count: number }>();
    let openWeightCount = 0;
    let freeCount = 0;
    let maxContext = 0;
    let newIn30d = 0;
    const paidBlended: number[] = [];
    const nowSec = Math.floor(new Date(fetchedAt).getTime() / 1000) || Math.floor(Date.now() / 1000);
    const thirtyDaysAgo = nowSec - 30 * 86400;

    for (const m of models) {
      const existing = providerCounts.get(m.providerSlug);
      if (existing) existing.count += 1;
      else providerCounts.set(m.providerSlug, { name: m.providerName, count: 1 });
      if (m.isOpenWeight) openWeightCount += 1;
      if (m.isFree) freeCount += 1;
      if (m.contextLength > maxContext) maxContext = m.contextLength;
      if (m.created >= thirtyDaysAgo) newIn30d += 1;
      if (m.blendedPricePer1M !== null && m.blendedPricePer1M > 0) {
        paidBlended.push(m.blendedPricePer1M);
      }
    }

    paidBlended.sort((a, b) => a - b);
    const medianBlended =
      paidBlended.length > 0 ? paidBlended[Math.floor(paidBlended.length / 2)] : null;
    const lowestPaid = paidBlended.length > 0 ? paidBlended[0] : null;

    const providers = [...providerCounts.entries()]
      .map(([slug, v]) => ({ slug, name: v.name, count: v.count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    return {
      total: models.length,
      providerCount: providers.length,
      providers,
      openWeightCount,
      freeCount,
      maxContext,
      medianBlended,
      lowestPaid,
      newIn30d,
      cutoff30d: thirtyDaysAgo,
    };
  }, [models, fetchedAt]);

  // Quick comparison presets
  const quickPresets = useMemo(() => {
    const pick = (slugs: string[]) =>
      models
        .filter((m) => slugs.includes(m.providerSlug))
        .sort(
          (a, b) =>
            (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1) ||
            b.created - a.created
        )[0]?.id;

    const flagship = [
      pick(['openai']),
      pick(['anthropic']),
      pick(['google']),
      pick(['deepseek']),
    ].filter((x): x is string => Boolean(x));

    const openWeight = models
      .filter((m) => m.isOpenWeight)
      .sort(
        (a, b) =>
          (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1) ||
          b.created - a.created
      )
      .slice(0, 4)
      .map((m) => m.id);

    const bestCoding = models
      .filter((m) => m.benchmarks?.coding !== null && m.benchmarks?.coding !== undefined)
      .sort((a, b) => (b.benchmarks?.coding ?? -1) - (a.benchmarks?.coding ?? -1))
      .slice(0, 4)
      .map((m) => m.id);

    return { flagship, openWeight, bestCoding };
  }, [models]);

  // Filter & sort
  const filteredModels = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = models.filter((m) => {
      if (needle) {
        const hay = `${m.name} ${m.id} ${m.providerName} ${m.description}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (provider && m.providerSlug !== provider) return false;
      if (modality && !m.inputModalities.includes(modality)) return false;
      if (reasoningOnly && !m.supportsReasoning) return false;
      if (toolsOnly && !m.supportsTools) return false;
      if (openOnly && !m.isOpenWeight) return false;
      if (freeOnly && !m.isFree) return false;

      if (preset === 'intelligence' && (m.benchmarks?.intelligence ?? null) === null) return false;
      if (preset === 'coding' && (m.benchmarks?.coding ?? null) === null) return false;
      if (preset === 'reasoning' && !m.supportsReasoning) return false;
      if (preset === 'open' && !m.isOpenWeight) return false;
      if (preset === 'free' && !m.isFree) return false;
      if (preset === 'long_context' && m.contextLength < 500_000) return false;
      if (preset === 'multimodal' && !m.inputModalities.some((x) => x !== 'text')) return false;

      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sort) {
        case 'intelligence':
          return (
            (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1) ||
            b.created - a.created
          );
        case 'coding':
          return (
            (b.benchmarks?.coding ?? -1) - (a.benchmarks?.coding ?? -1) ||
            b.created - a.created
          );
        case 'price_asc': {
          const pa = a.blendedPricePer1M ?? Number.POSITIVE_INFINITY;
          const pb = b.blendedPricePer1M ?? Number.POSITIVE_INFINITY;
          return pa - pb || b.contextLength - a.contextLength;
        }
        case 'price_desc': {
          const pa = a.blendedPricePer1M ?? -1;
          const pb = b.blendedPricePer1M ?? -1;
          return pb - pa || b.contextLength - a.contextLength;
        }
        case 'context_desc':
          return b.contextLength - a.contextLength || b.created - a.created;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'newest':
        default:
          return b.created - a.created || a.name.localeCompare(b.name);
      }
    });
    return sorted;
  }, [models, q, provider, modality, reasoningOnly, toolsOnly, openOnly, freeOnly, preset, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredModels.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedModels = useMemo(
    () => filteredModels.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredModels, safePage]
  );

  const selectedModels = useMemo(() => {
    const map = new Map(models.map((m) => [m.id, m]));
    return selectedIds.map((id) => map.get(id)).filter((m): m is AiModel => Boolean(m));
  }, [models, selectedIds]);

  const toggleCompare = (id: string) => {
    let next: string[];
    if (selectedIds.includes(id)) {
      next = selectedIds.filter((x) => x !== id);
    } else if (selectedIds.length >= MAX_COMPARE) {
      next = [...selectedIds.slice(1), id];
    } else {
      next = [...selectedIds, id];
    }
    updateParams({ compare: next.length > 0 ? next.join(',') : null });
  };

  const applyPresetCompare = (ids: string[]) => {
    const clean = ids.slice(0, MAX_COMPARE).join(',');
    navigate(`/thi-truong-ai/so-sanh?models=${encodeURIComponent(clean)}`);
  };

  const comparePageUrl =
    selectedIds.length > 0
      ? `/thi-truong-ai/so-sanh?models=${encodeURIComponent(selectedIds.join(','))}`
      : '/thi-truong-ai/so-sanh';

  const applyMarketPreset = (key: PresetKey) => {
    let nextSort = sort;
    if (key === 'intelligence') nextSort = 'intelligence';
    else if (key === 'coding') nextSort = 'coding';
    else if (key === 'all' && (sort === 'intelligence' || sort === 'coding')) nextSort = 'newest';
    updateParams({
      preset: key === 'all' ? null : key,
      sort: nextSort === 'newest' ? null : nextSort,
    });
    setPage(1);
  };

  const resetFilters = () => {
    setSearchInput('');
    const next = new URLSearchParams();
    if (selectedIds.length > 0) next.set('compare', selectedIds.join(','));
    setSearchParams(next, { replace: true, state: KEEP_SCROLL_STATE });
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    q || provider || modality || preset !== 'all' || reasoningOnly || toolsOnly || openOnly || freeOnly
  );

  const activeFilterCount =
    (provider ? 1 : 0) +
    (modality ? 1 : 0) +
    (preset !== 'all' ? 1 : 0) +
    (reasoningOnly ? 1 : 0) +
    (toolsOnly ? 1 : 0) +
    (openOnly ? 1 : 0) +
    (freeOnly ? 1 : 0);

  const facetCounts = useMemo(() => {
    const presetCounts: Record<PresetKey, number> = {
      all: models.length,
      intelligence: 0,
      coding: 0,
      reasoning: 0,
      open: 0,
      free: 0,
      long_context: 0,
      multimodal: 0,
    };
    let toolsCount = 0;
    const modCounts: Record<string, number> = { image: 0, audio: 0, video: 0, file: 0 };

    for (const m of models) {
      if (m.benchmarks?.intelligence !== null && m.benchmarks?.intelligence !== undefined) presetCounts.intelligence += 1;
      if (m.benchmarks?.coding !== null && m.benchmarks?.coding !== undefined) presetCounts.coding += 1;
      if (m.supportsReasoning) presetCounts.reasoning += 1;
      if (m.isOpenWeight) presetCounts.open += 1;
      if (m.isFree) presetCounts.free += 1;
      if (m.contextLength >= 500_000) presetCounts.long_context += 1;
      if (m.inputModalities.some((x) => x !== 'text')) presetCounts.multimodal += 1;
      if (m.supportsTools) toolsCount += 1;
      for (const mod of ['image', 'audio', 'video', 'file']) {
        if (m.inputModalities.includes(mod)) modCounts[mod] += 1;
      }
    }
    return { presetCounts, toolsCount, modCounts };
  }, [models]);

  const presetTabs: Array<{ key: PresetKey; label: { vi: string; en: string; zh: string } }> = [
    { key: 'all', label: { vi: 'Tất cả', en: 'All', zh: '全部' } },
    { key: 'intelligence', label: { vi: 'Trí tuệ cao', en: 'Top Intelligence', zh: '高智商榜单' } },
    { key: 'coding', label: { vi: 'Chuyên lập trình', en: 'Top Coding', zh: '编程榜单' } },
    { key: 'reasoning', label: { vi: 'Suy luận (Reasoning)', en: 'Reasoning', zh: '深度推理' } },
    { key: 'open', label: { vi: 'Open-Weight', en: 'Open-Weight', zh: '开源权重' } },
    { key: 'free', label: { vi: 'Miễn phí ($0)', en: 'Free ($0)', zh: '免费 ($0)' } },
    { key: 'long_context', label: { vi: 'Context ≥ 500K', en: 'Context ≥ 500K', zh: '长上下文 ≥ 500K' } },
    { key: 'multimodal', label: { vi: 'Đa phương thức', en: 'Multimodal', zh: '多模态' } },
  ];

  const modalityOptions: Array<{ key: string; label: { vi: string; en: string; zh: string } }> = [
    { key: '', label: { vi: 'Mọi đầu vào', en: 'All modalities', zh: '全部模态' } },
    { key: 'image', label: { vi: 'Hình ảnh (Vision)', en: 'Image (Vision)', zh: '图像 (视觉)' } },
    { key: 'audio', label: { vi: 'Âm thanh (Audio)', en: 'Audio', zh: '音频' } },
    { key: 'video', label: { vi: 'Video', en: 'Video', zh: '视频' } },
    { key: 'file', label: { vi: 'Tài liệu (File)', en: 'File / PDF', zh: '文档' } },
  ];

  const visibleProviders = showAllProviders
    ? stats.providers
    : stats.providers.filter((p, idx) => idx < 10 || p.slug === provider);

  const renderSidebarContent = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-brand-600" />
          <h2 className="text-sm font-extrabold text-ink-900">
            {tx({ vi: 'Bộ lọc thị trường', en: 'Market Filters', zh: '市场筛选' })}
          </h2>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-bold">
              {activeFilterCount}
            </span>
          )}
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{tx({ vi: 'Xóa lọc', en: 'Reset', zh: '重置' })}</span>
          </button>
        )}
      </div>

      {/* Market Presets */}
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mb-2">
          {tx({ vi: 'Nhóm thị trường', en: 'Market Segments', zh: '市场分组' })}
        </div>
        <div className="space-y-1">
          {presetTabs.map((tab) => {
            const active = preset === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => applyMarketPreset(tab.key)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-brand-600 text-white'
                    : 'text-ink-700 hover:bg-slate-100'
                }`}
              >
                <span className="truncate">{tx(tab.label)}</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-ink-500'
                  }`}
                >
                  {facetCounts.presetCounts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Capabilities & License */}
      <div className="pt-3 border-t border-slate-200">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mb-2">
          {tx({ vi: 'Tính năng & Bản quyền', en: 'Capabilities & License', zh: '能力与授权' })}
        </div>
        <div className="space-y-1 text-xs">
          {[
            {
              key: 'reasoning',
              active: reasoningOnly,
              count: facetCounts.presetCounts.reasoning,
              icon: <Brain className="w-3.5 h-3.5 text-purple-600 shrink-0" />,
              label: tx({ vi: 'Suy luận (Reasoning)', en: 'Reasoning', zh: '深度推理' }),
              onClick: () => {
                updateParams({ reasoning: reasoningOnly ? null : '1' });
                setPage(1);
              },
            },
            {
              key: 'tools',
              active: toolsOnly,
              count: facetCounts.toolsCount,
              icon: <Wrench className="w-3.5 h-3.5 text-blue-600 shrink-0" />,
              label: 'Tool Calling',
              onClick: () => {
                updateParams({ tools: toolsOnly ? null : '1' });
                setPage(1);
              },
            },
            {
              key: 'open',
              active: openOnly,
              count: facetCounts.presetCounts.open,
              icon: <Unlock className="w-3.5 h-3.5 text-sky-600 shrink-0" />,
              label: 'Open-Weight',
              onClick: () => {
                updateParams({ open: openOnly ? null : '1' });
                setPage(1);
              },
            },
            {
              key: 'free',
              active: freeOnly,
              count: facetCounts.presetCounts.free,
              icon: <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />,
              label: tx({ vi: 'Miễn phí ($0)', en: 'Free ($0)', zh: '免费 ($0)' }),
              onClick: () => {
                updateParams({ free: freeOnly ? null : '1' });
                setPage(1);
              },
            },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg transition-colors ${
                item.active ? 'bg-brand-50 text-brand-800 font-semibold' : 'text-ink-700 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                    item.active ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white'
                  }`}
                >
                  {item.active && <Check className="w-2.5 h-2.5" />}
                </span>
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              <span className="font-mono text-[10px] text-ink-400 shrink-0">{item.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Input Modalities */}
      <div className="pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-400">
            {tx({ vi: 'Đầu vào đa phương thức', en: 'Input Modalities', zh: '输入模态' })}
          </span>
          {modality && (
            <button
              type="button"
              onClick={() => {
                updateParams({ mod: null });
                setPage(1);
              }}
              className="text-[10px] font-semibold text-brand-600 hover:underline"
            >
              {tx({ vi: 'Xóa', en: 'Clear', zh: '清除' })}
            </button>
          )}
        </div>
        <div className="space-y-1 text-xs">
          {modalityOptions.map((opt) => {
            const active = modality === opt.key;
            const count = opt.key ? facetCounts.modCounts[opt.key] || 0 : models.length;
            return (
              <button
                key={opt.key || 'all-mod'}
                type="button"
                onClick={() => {
                  updateParams({ mod: opt.key || null });
                  setPage(1);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg transition-colors ${
                  active ? 'bg-brand-50 text-brand-800 font-semibold' : 'text-ink-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                      active ? 'border-brand-600 bg-brand-600' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                  <span className="truncate">{tx(opt.label)}</span>
                </span>
                <span className="font-mono text-[10px] text-ink-400 shrink-0">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Providers */}
      <div className="pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-400">
            {tx({
              vi: `Nhà phát triển (${stats.providerCount})`,
              en: `Providers (${stats.providerCount})`,
              zh: `提供商 (${stats.providerCount})`,
            })}
          </span>
          {provider && (
            <button
              type="button"
              onClick={() => {
                updateParams({ provider: null });
                setPage(1);
              }}
              className="text-[10px] font-semibold text-brand-600 hover:underline"
            >
              {tx({ vi: 'Xóa', en: 'Clear', zh: '清除' })}
            </button>
          )}
        </div>
        <div className="space-y-1 text-xs">
          {visibleProviders.map((p) => {
            const active = provider === p.slug;
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => {
                  updateParams({ provider: active ? null : p.slug });
                  setPage(1);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg transition-colors ${
                  active ? 'bg-brand-50 text-brand-800 font-bold' : 'text-ink-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                      active ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {active && <Check className="w-2.5 h-2.5" />}
                  </span>
                  <span className="truncate">{p.name}</span>
                </span>
                <span className="font-mono text-[10px] text-ink-400 shrink-0">{p.count}</span>
              </button>
            );
          })}
          {stats.providers.length > 10 && (
            <button
              type="button"
              onClick={() => setShowAllProviders((v) => !v)}
              className="w-full flex items-center gap-1 px-2 py-1.5 text-[11px] font-semibold text-brand-600 hover:underline"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showAllProviders ? 'rotate-180' : ''}`}
              />
              <span>
                {showAllProviders
                  ? tx({ vi: 'Thu gọn', en: 'Show less', zh: '收起' })
                  : tx({
                      vi: `Xem đủ ${stats.providers.length} nhà phát triển`,
                      en: `Show all ${stats.providers.length} providers`,
                      zh: `查看全部 ${stats.providers.length} 家提供商`,
                    })}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const renderModalityIcons = (mods: string[]) => (
    <div className="flex items-center gap-1 flex-wrap">
      {mods.includes('text') && (
        <span title="Text" className="p-1 rounded bg-slate-100 text-ink-600">
          <FileText className="w-3 h-3" />
        </span>
      )}
      {mods.includes('image') && (
        <span title="Image / Vision" className="p-1 rounded bg-sky-50 text-sky-700">
          <Eye className="w-3 h-3" />
        </span>
      )}
      {mods.includes('audio') && (
        <span title="Audio" className="p-1 rounded bg-violet-50 text-violet-700">
          <Mic className="w-3 h-3" />
        </span>
      )}
      {mods.includes('video') && (
        <span title="Video" className="p-1 rounded bg-rose-50 text-rose-700">
          <Video className="w-3 h-3" />
        </span>
      )}
    </div>
  );

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 space-y-6 pb-24">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-ink-500">
        <Link to="/" className="hover:text-brand-600 transition-colors">
          {tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' })}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        <span className="font-semibold text-ink-900">
          {tx({ vi: 'Thị trường Model AI', en: 'AI Model Market', zh: 'AI 模型市场' })}
        </span>
      </nav>

      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-ink-900 via-brand-900 to-brand-700 text-white p-6 sm:p-8 shadow-card">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold mb-3">
              <Cpu className="w-3.5 h-3.5 text-emerald-300" />
              <span>
                {tx({
                  vi: 'Dữ liệu OpenRouter Public API • Cập nhật Realtime',
                  en: 'OpenRouter Public API • Realtime Sync',
                  zh: 'OpenRouter 公共 API • 实时同步',
                })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
              {tx({
                vi: 'Thị Trường Model AI & So Sánh Thông Số',
                en: 'AI Model Market & Spec Comparison',
                zh: 'AI 模型市场与参数对比',
              })}
            </h1>
            <p className="text-sm sm:text-base text-blue-100/90 mt-2.5 leading-relaxed">
              {tx({
                vi: 'Theo dõi toàn cảnh các mô hình AI mới nhất từ OpenAI, Anthropic, Google, DeepSeek, Meta, Qwen... So sánh trực tiếp giá token, cửa sổ ngữ cảnh, năng lực đa phương thức và ước tính chi phí hàng tháng.',
                en: 'Track the latest AI models from OpenAI, Anthropic, Google, DeepSeek, Meta, Qwen, and more. Compare token pricing, context windows, multimodal capabilities, and estimated monthly costs side by side.',
                zh: '实时追踪 OpenAI、Anthropic、Google、DeepSeek、Meta、Qwen 等最新 AI 模型，横向对比 Token 定价、上下文窗口、多模态能力与月度调用成本。',
              })}
            </p>

            {/* Quick Comparison Actions */}
            <div className="flex flex-wrap items-center gap-2 mt-5">
              {quickPresets.flagship.length >= 2 && (
                <button
                  type="button"
                  onClick={() => applyPresetCompare(quickPresets.flagship)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-brand-800 hover:bg-blue-50 text-xs font-bold transition-colors shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                  <span>
                    {tx({
                      vi: 'So sánh Top 4 Flagship',
                      en: 'Compare Top 4 Flagships',
                      zh: '对比 Top 4 旗舰',
                    })}
                  </span>
                </button>
              )}
              {quickPresets.bestCoding.length >= 2 && (
                <button
                  type="button"
                  onClick={() => applyPresetCompare(quickPresets.bestCoding)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold transition-colors"
                >
                  <span>
                    {tx({
                      vi: 'Top 4 Coding',
                      en: 'Top 4 Coding',
                      zh: 'Top 4 编程',
                    })}
                  </span>
                </button>
              )}
              {quickPresets.openWeight.length >= 2 && (
                <button
                  type="button"
                  onClick={() => applyPresetCompare(quickPresets.openWeight)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold transition-colors"
                >
                  <span>
                    {tx({
                      vi: 'Top 4 Open-Weight',
                      en: 'Top 4 Open-Weight',
                      zh: 'Top 4 开源权重',
                    })}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Live Sync Status Card */}
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 min-w-[240px] shrink-0 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    dataSource === 'live'
                      ? 'bg-emerald-400 animate-pulse'
                      : 'bg-amber-300'
                  }`}
                />
                <span>
                  {dataSource === 'live'
                    ? tx({ vi: 'Trực tiếp (Live)', en: 'Live Synced', zh: '实时同步' })
                    : tx({ vi: 'Bản chụp Snapshot', en: 'Snapshot Data', zh: '本地快照数据' })}
                </span>
              </div>
              <Activity className="w-4 h-4 text-blue-200" />
            </div>
            <div className="text-[11px] text-blue-100/90 space-y-1">
              <div>
                {tx({ vi: 'Cập nhật lúc:', en: 'Last updated:', zh: '更新时间:' })}{' '}
                <span className="font-mono font-semibold text-white">
                  {formatTimestamp(fetchedAt, lang)}
                </span>
              </div>
              {dataSource === 'fallback' && (
                <div className="text-amber-200 text-[10px]">
                  {tx({
                    vi: 'Không kết nối được API trực tiếp; đang dùng bản snapshot gần nhất.',
                    en: 'Live API unavailable; showing the latest bundled snapshot.',
                    zh: '暂时无法连接实时 API，当前展示最新内置快照。',
                  })}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => syncLive(true)}
              disabled={refreshing}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white text-ink-900 hover:bg-blue-50 disabled:opacity-60 text-xs font-bold transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>
                {refreshing
                  ? tx({ vi: 'Đang đồng bộ...', en: 'Refreshing...', zh: '正在刷新...' })
                  : tx({ vi: 'Làm mới dữ liệu', en: 'Refresh live data', zh: '刷新实时数据' })}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Market KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-soft">
          <div className="text-[11px] font-semibold text-ink-500">
            {tx({ vi: 'Tổng số Model', en: 'Total Models', zh: '模型总数' })}
          </div>
          <div className="text-2xl font-black text-ink-900 mt-1 font-mono">{stats.total}</div>
          <div className="text-[11px] text-ink-500 mt-1">
            {tx({
              vi: `Từ ${stats.providerCount} nhà phát triển`,
              en: `Across ${stats.providerCount} providers`,
              zh: `覆盖 ${stats.providerCount} 家提供商`,
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-soft">
          <div className="text-[11px] font-semibold text-ink-500">
            {tx({ vi: 'Open-Weight & Miễn phí', en: 'Open-Weight & Free', zh: '开源权重与免费' })}
          </div>
          <div className="text-2xl font-black text-ink-900 mt-1 font-mono">
            {stats.openWeightCount}
            <span className="text-sm font-bold text-emerald-600 ml-2">
              ({stats.freeCount} Free)
            </span>
          </div>
          <div className="text-[11px] text-ink-500 mt-1">
            {tx({
              vi: 'Có trọng số mở hoặc $0 API',
              en: 'Open weights or $0 API tier',
              zh: '支持开源权重或 $0 API',
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-soft">
          <div className="text-[11px] font-semibold text-ink-500">
            {tx({ vi: 'Context lớn nhất / Giá trung vị', en: 'Max Context / Median Price', zh: '最大上下文 / 中位均价' })}
          </div>
          <div className="text-2xl font-black text-ink-900 mt-1 font-mono">
            {formatContext(stats.maxContext)}
          </div>
          <div className="text-[11px] text-ink-500 mt-1">
            {tx({ vi: 'Blended trung vị:', en: 'Median blended:', zh: '混合中位价:' })}{' '}
            <span className="font-mono font-bold text-ink-800">
              {formatPrice(stats.medianBlended)}/1M
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-soft">
          <div className="text-[11px] font-semibold text-ink-500">
            {tx({ vi: 'Model mới (30 ngày qua)', en: 'New Releases (30d)', zh: '近 30 天发布' })}
          </div>
          <div className="text-2xl font-black text-brand-700 mt-1 font-mono">{stats.newIn30d}</div>
          <div className="text-[11px] text-ink-500 mt-1">
            {tx({ vi: 'Thấp nhất (trả phí):', en: 'Lowest paid:', zh: '最低付费:' })}{' '}
            <span className="font-mono font-bold text-emerald-700">
              {formatPrice(stats.lowestPaid)}/1M
            </span>
          </div>
        </div>
      </section>

      {/* Sub-navigation Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-brand-700 shadow-2xs">
            <Cpu className="w-3.5 h-3.5" />
            <span>
              {tx({ vi: 'Bảng giá & Danh sách Model', en: 'Model Directory', zh: '模型列表与报价' })}
            </span>
          </span>
          <Link
            to={comparePageUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-ink-600 hover:text-brand-700 transition-colors"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>
              {tx({ vi: 'So sánh trực tiếp', en: 'Side-by-Side Compare', zh: '横向对比工具' })}
            </span>
            {selectedModels.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-brand-600 text-white text-[10px]">
                {selectedModels.length}
              </span>
            )}
          </Link>
        </div>

        <Link
          to={comparePageUrl}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-700 text-xs font-bold transition-colors"
        >
          <Scale className="w-3.5 h-3.5" />
          <span>
            {tx({
              vi: 'Mở trang so sánh chuyên biệt →',
              en: 'Open dedicated comparison page →',
              zh: '打开专属模型对比页 →',
            })}
          </span>
        </Link>
      </div>

      {/* Main Two-Column Layout: Left Filter Sidebar + Right Market Table */}
      <div className="grid grid-cols-1 lg:grid-cols-[272px_minmax(0,1fr)] gap-6 items-start">
        {/* Desktop Left Filter Sidebar */}
        <aside className="hidden lg:block sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto bg-white border border-slate-200 rounded-2xl p-4 shadow-soft">
          {renderSidebarContent()}
        </aside>

        {/* Right Main Content */}
        <div className="min-w-0 space-y-4">
          {/* Search, Sort & Mobile Filter Bar */}
          <section className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-soft space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {/* Search */}
              <div className="flex-1 min-w-0 relative">
                <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={tx({
                    vi: 'Tìm model theo tên, ID, hãng (vd: gpt, claude, gemini, deepseek)...',
                    en: 'Search by model name, ID, or provider (e.g. gpt, claude, gemini)...',
                    zh: '按名称、ID 或厂商搜索（如 gpt、claude、gemini）...',
                  })}
                  className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-brand-500"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput('')}
                    className="p-1 text-ink-400 hover:text-ink-600 absolute right-2 top-1/2 -translate-y-1/2"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Mobile Filter Button */}
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-ink-800"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-brand-600" />
                  <span>{tx({ vi: 'Bộ lọc', en: 'Filters', zh: '筛选' })}</span>
                  {activeFilterCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-brand-600 text-white text-[10px]">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                {/* Sort */}
                <select
                  value={sort}
                  onChange={(e) => {
                    updateParams({ sort: e.target.value === 'newest' ? null : e.target.value });
                    setPage(1);
                  }}
                  aria-label={tx({ vi: 'Sắp xếp', en: 'Sort by', zh: '排序方式' })}
                  className="flex-1 sm:flex-none px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-ink-800 focus:outline-none focus:border-brand-500"
                >
                  <option value="newest">{tx({ vi: 'Mới nhất', en: 'Newest', zh: '最新发布' })}</option>
                  <option value="intelligence">{tx({ vi: 'Điểm Trí tuệ', en: 'Intelligence', zh: '综合智能评分' })}</option>
                  <option value="coding">{tx({ vi: 'Điểm Coding', en: 'Coding Score', zh: '编程评分' })}</option>
                  <option value="price_asc">{tx({ vi: 'Giá rẻ nhất', en: 'Lowest Price', zh: '价格从低到高' })}</option>
                  <option value="price_desc">{tx({ vi: 'Giá cao nhất', en: 'Highest Price', zh: '价格从高到低' })}</option>
                  <option value="context_desc">{tx({ vi: 'Context lớn nhất', en: 'Largest Context', zh: '上下文最大' })}</option>
                  <option value="name">{tx({ vi: 'Tên A–Z', en: 'Name A–Z', zh: '名称 A–Z' })}</option>
                </select>
              </div>
            </div>

            {/* Active Filter Chips & Result Count */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {preset !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 font-semibold border border-brand-200">
                    <span>{tx(presetTabs.find((t) => t.key === preset)?.label || presetTabs[0].label)}</span>
                    <button type="button" onClick={() => applyMarketPreset('all')}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {provider && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200">
                    <span>{stats.providers.find((p) => p.slug === provider)?.name || provider}</span>
                    <button type="button" onClick={() => updateParams({ provider: null })}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {modality && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-semibold border border-sky-200 capitalize">
                    <span>{modality}</span>
                    <button type="button" onClick={() => updateParams({ mod: null })}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {reasoningOnly && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-semibold border border-purple-200">
                    <span>Reasoning</span>
                    <button type="button" onClick={() => updateParams({ reasoning: null })}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {toolsOnly && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                    <span>Tool Calling</span>
                    <button type="button" onClick={() => updateParams({ tools: null })}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {openOnly && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-semibold border border-sky-200">
                    <span>Open-Weight</span>
                    <button type="button" onClick={() => updateParams({ open: null })}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {freeOnly && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                    <span>Free ($0)</span>
                    <button type="button" onClick={() => updateParams({ free: null })}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-rose-600 hover:bg-rose-50 font-semibold"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{tx({ vi: 'Xóa lọc', en: 'Reset', zh: '重置' })}</span>
                  </button>
                )}
              </div>
              <div className="text-ink-500 ml-auto">
                {tx({
                  vi: `Hiển thị ${pagedModels.length} / ${filteredModels.length} model`,
                  en: `Showing ${pagedModels.length} of ${filteredModels.length} models`,
                  zh: `当前显示 ${pagedModels.length} / ${filteredModels.length} 个模型`,
                })}
              </div>
            </div>
          </section>

      {/* Desktop Table */}
      <section className="hidden lg:block bg-white border border-slate-200 rounded-2xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-ink-500 uppercase tracking-wider text-[10px] font-bold">
                <th className="p-3 w-10 text-center">
                  <Scale className="w-3.5 h-3.5 mx-auto" />
                </th>
                <th className="p-3 text-left min-w-[260px]">
                  {tx({ vi: 'Model & Nhà phát triển', en: 'Model & Provider', zh: '模型与提供商' })}
                </th>
                <th className="p-3 text-right whitespace-nowrap">
                  {tx({ vi: 'Context / Max Out', en: 'Context / Max Out', zh: '上下文 / 最大输出' })}
                </th>
                <th className="p-3 text-right whitespace-nowrap">
                  {tx({ vi: 'Giá In / Out ($/1M)', en: 'In / Out ($/1M)', zh: '输入 / 输出 ($/1M)' })}
                </th>
                <th className="p-3 text-left whitespace-nowrap">
                  {tx({ vi: 'Đa phương thức', en: 'Modalities', zh: '输入模态' })}
                </th>
                <th className="p-3 text-center whitespace-nowrap">
                  {tx({ vi: 'Benchmark (AA)', en: 'Benchmarks (AA)', zh: '基准评分 (AA)' })}
                </th>
                <th className="p-3 text-right whitespace-nowrap">
                  {tx({ vi: 'Ngày ra mắt', en: 'Released', zh: '发布日期' })}
                </th>
                <th className="p-3 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedModels.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-sm text-ink-500">
                    {tx({
                      vi: 'Không tìm thấy model nào phù hợp với bộ lọc hiện tại.',
                      en: 'No models match your current filters.',
                      zh: '没有符合当前筛选条件的模型。',
                    })}
                  </td>
                </tr>
              ) : (
                pagedModels.map((m) => {
                  const selected = selectedIds.includes(m.id);
                  const expanded = expandedId === m.id;
                  const isNew = m.created >= stats.cutoff30d;
                  return (
                    <React.Fragment key={m.id}>
                      <tr
                        className={`transition-colors cursor-pointer ${
                          selected
                            ? 'bg-brand-50/50 hover:bg-brand-50'
                            : 'hover:bg-slate-50/80'
                        }`}
                        onClick={() => setExpandedId(expanded ? null : m.id)}
                      >
                        <td
                          className="p-3 text-center"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCompare(m.id);
                          }}
                        >
                          <button
                            type="button"
                            aria-label={tx({
                              vi: `Chọn so sánh ${m.name}`,
                              en: `Compare ${m.name}`,
                              zh: `对比 ${m.name}`,
                            })}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center mx-auto transition-colors ${
                              selected
                                ? 'bg-brand-600 border-brand-600 text-white'
                                : 'bg-white border-slate-300 hover:border-brand-500'
                            }`}
                          >
                            {selected && <Check className="w-3.5 h-3.5" />}
                          </button>
                        </td>

                        <td className="p-3">
                          <div className="flex items-start gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center flex-wrap gap-1.5">
                                <span className="font-bold text-ink-900 text-[13px]">{m.name}</span>
                                {isNew && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-100 text-amber-800">
                                    NEW
                                  </span>
                                )}
                                {m.isFree && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-100 text-emerald-700">
                                    FREE
                                  </span>
                                )}
                                {m.isOpenWeight && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-100 text-sky-700">
                                    OPEN
                                  </span>
                                )}
                                {m.supportsReasoning && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-100 text-purple-700">
                                    REASON
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-ink-500 mt-0.5 flex items-center gap-1.5">
                                <span className="font-semibold text-ink-700">{m.providerName}</span>
                                <span className="text-slate-300">•</span>
                                <span className="font-mono text-[10px] truncate max-w-[260px]">
                                  {m.id}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="p-3 text-right font-mono whitespace-nowrap">
                          <div className="font-bold text-ink-900">{formatContext(m.contextLength)}</div>
                          <div className="text-[10px] text-ink-400">
                            out: {m.maxOutputTokens ? formatContext(m.maxOutputTokens) : '—'}
                          </div>
                        </td>

                        <td className="p-3 text-right font-mono whitespace-nowrap">
                          <div className={`font-bold ${m.isFree ? 'text-emerald-700' : 'text-ink-900'}`}>
                            {formatPrice(m.inputPricePer1M)} / {formatPrice(m.outputPricePer1M)}
                          </div>
                          {m.cacheReadPricePer1M !== null && (
                            <div className="text-[10px] text-ink-400">
                              cache: {formatPrice(m.cacheReadPricePer1M)}
                            </div>
                          )}
                        </td>

                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            {renderModalityIcons(m.inputModalities)}
                            {m.supportsTools && (
                              <span
                                title="Tool Calling"
                                className="p-1 rounded bg-blue-50 text-blue-700"
                              >
                                <Wrench className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="p-3 text-center whitespace-nowrap">
                          {m.benchmarks &&
                          (m.benchmarks.intelligence !== null || m.benchmarks.coding !== null) ? (
                            <div className="inline-flex items-center gap-1.5 font-mono">
                              {m.benchmarks.intelligence !== null && (
                                <span
                                  title="Intelligence Index"
                                  className="px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 font-bold text-[11px]"
                                >
                                  IQ {m.benchmarks.intelligence}
                                </span>
                              )}
                              {m.benchmarks.coding !== null && (
                                <span
                                  title="Coding Index"
                                  className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[11px]"
                                >
                                  Code {m.benchmarks.coding}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>

                        <td className="p-3 text-right font-mono text-ink-500 whitespace-nowrap">
                          {formatReleaseDate(m.created)}
                        </td>

                        <td className="p-3 text-center text-ink-400">
                          <ChevronDown
                            className={`w-4 h-4 mx-auto transition-transform ${
                              expanded ? 'rotate-180 text-brand-600' : ''
                            }`}
                          />
                        </td>
                      </tr>

                      {expanded && (
                        <tr className="bg-slate-50/70">
                          <td colSpan={8} className="p-4 sm:p-5 border-t border-slate-100">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                              <div className="lg:col-span-2 space-y-2">
                                <div className="font-bold text-ink-900">
                                  {tx({ vi: 'Mô tả model', en: 'Model Overview', zh: '模型简介' })}
                                </div>
                                <p className="text-ink-600 leading-relaxed">
                                  {m.description ||
                                    tx({
                                      vi: 'Chưa có mô tả chi tiết từ API.',
                                      en: 'No description provided by API.',
                                      zh: 'API 暂未提供详细说明。',
                                    })}
                                </p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => toggleCompare(m.id)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                                      selected
                                        ? 'bg-brand-600 text-white hover:bg-brand-700'
                                        : 'bg-white border border-brand-300 text-brand-700 hover:bg-brand-50'
                                    }`}
                                  >
                                    <Scale className="w-3.5 h-3.5" />
                                    <span>
                                      {selected
                                        ? tx({
                                            vi: 'Đang trong bảng so sánh',
                                            en: 'In comparison table',
                                            zh: '已在对比表中',
                                          })
                                        : tx({
                                            vi: 'Thêm vào so sánh',
                                            en: 'Add to comparison',
                                            zh: '加入对比',
                                          })}
                                    </span>
                                  </button>
                                  <a
                                    href={`https://openrouter.ai/${m.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-ink-700 font-semibold"
                                  >
                                    <span>OpenRouter</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                  {m.huggingFaceId && (
                                    <a
                                      href={`https://huggingface.co/${m.huggingFaceId}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-amber-200 hover:bg-amber-50 text-amber-800 font-semibold"
                                    >
                                      <span>HuggingFace</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                              </div>

                              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5 font-mono text-[11px]">
                                <div className="flex justify-between">
                                  <span className="text-ink-500 font-sans">Blended (3:1):</span>
                                  <span className="font-bold text-ink-900">
                                    {formatPrice(m.blendedPricePer1M)} / 1M
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-ink-500 font-sans">Cache Read:</span>
                                  <span className="font-bold text-ink-900">
                                    {formatPrice(m.cacheReadPricePer1M)} / 1M
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-ink-500 font-sans">Structured Output:</span>
                                  <span className="font-semibold text-ink-800">
                                    {m.supportsStructuredOutputs ? 'Yes' : 'No'}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-ink-500 font-sans">Knowledge Cutoff:</span>
                                  <span className="font-semibold text-ink-800">
                                    {m.knowledgeCutoff || '—'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mobile Cards */}
      <section className="lg:hidden space-y-3">
        {pagedModels.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-ink-500">
            {tx({
              vi: 'Không tìm thấy model nào phù hợp với bộ lọc hiện tại.',
              en: 'No models match your current filters.',
              zh: '没有符合当前筛选条件的模型。',
            })}
          </div>
        ) : (
          pagedModels.map((m) => {
            const selected = selectedIds.includes(m.id);
            const isNew = m.created >= stats.cutoff30d;
            return (
              <article
                key={m.id}
                className={`bg-white border rounded-2xl p-4 shadow-soft space-y-3 ${
                  selected ? 'border-brand-500 ring-1 ring-brand-200' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-1 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">
                        {m.providerName}
                      </span>
                      {isNew && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-100 text-amber-800">
                          NEW
                        </span>
                      )}
                      {m.isFree && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-100 text-emerald-700">
                          FREE
                        </span>
                      )}
                      {m.isOpenWeight && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-100 text-sky-700">
                          OPEN
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-extrabold text-ink-900 break-words">{m.name}</h3>
                    <div className="font-mono text-[10px] text-ink-400 break-all">{m.id}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCompare(m.id)}
                    className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 transition-colors ${
                      selected
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-white text-ink-700 border-slate-300'
                    }`}
                  >
                    <Scale className="w-3 h-3" />
                    <span>{selected ? tx({ vi: 'Đã chọn', en: 'Added', zh: '已选' }) : tx({ vi: 'So sánh', en: 'Compare', zh: '对比' })}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] bg-slate-50 rounded-xl p-2.5 font-mono">
                  <div>
                    <div className="text-[10px] font-sans text-ink-400">Context</div>
                    <div className="font-bold text-ink-900">{formatContext(m.contextLength)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-sans text-ink-400">Input / 1M</div>
                    <div className={`font-bold ${m.isFree ? 'text-emerald-700' : 'text-ink-900'}`}>
                      {formatPrice(m.inputPricePer1M)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-sans text-ink-400">Output / 1M</div>
                    <div className={`font-bold ${m.isFree ? 'text-emerald-700' : 'text-ink-900'}`}>
                      {formatPrice(m.outputPricePer1M)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    {renderModalityIcons(m.inputModalities)}
                    {m.benchmarks?.intelligence !== null && m.benchmarks?.intelligence !== undefined && (
                      <span className="font-mono font-bold text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded">
                        IQ {m.benchmarks.intelligence}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-ink-400">{formatReleaseDate(m.created)}</span>
                    <a
                      href={`https://openrouter.ai/${m.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-600 font-semibold inline-flex items-center gap-0.5"
                    >
                      <span>Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label={tx({ vi: 'Phân trang model', en: 'Models pagination', zh: '模型分页' })}
          className="flex items-center justify-center gap-2 pt-2"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 360, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-ink-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{tx({ vi: 'Trước', en: 'Prev', zh: '上一页' })}</span>
          </button>
          <span className="px-3 py-2 text-xs font-mono font-bold text-ink-700">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 360, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-ink-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <span>{tx({ vi: 'Sau', en: 'Next', zh: '下一页' })}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>
      )}

      {/* Disclaimer & Attribution */}
      <footer className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-[11px] sm:text-xs text-ink-500 leading-relaxed">
        {tx({
          vi: 'Nguồn dữ liệu: OpenRouter Public API (giá API tham khảo tính theo USD / 1 triệu token). Điểm benchmark (nếu có) được lấy từ trường Artificial Analysis trong dữ liệu API. Giá và giới hạn thực tế có thể thay đổi theo nhà cung cấp trực tiếp.',
          en: 'Data source: OpenRouter Public API (reference API pricing in USD per 1M tokens). Benchmark scores (where available) come from the Artificial Analysis fields provided by the API. Actual pricing and limits may vary by direct provider.',
          zh: '数据来源：OpenRouter 公共 API（参考 API 定价单位为美元 / 百万 Token）。基准评分（如有）取自 API 内置的 Artificial Analysis 字段。实际价格与限额可能因直连服务商而有所不同。',
        })}
      </footer>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-ink-950/50 backdrop-blur-xs flex"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-4 shadow-2xl flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 rounded-lg text-ink-500 hover:bg-slate-100"
                  aria-label={tx({ vi: 'Đóng bộ lọc', en: 'Close filters', zh: '关闭筛选' })}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderSidebarContent()}
            </div>
            <div className="sticky bottom-0 pt-3 mt-4 bg-white border-t border-slate-200">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
              >
                {tx({
                  vi: `Xem ${filteredModels.length} model`,
                  en: `View ${filteredModels.length} models`,
                  zh: `查看 ${filteredModels.length} 个模型`,
                })}
              </button>
            </div>
          </div>
        </div>
      )}

      <AiMarketCrossLinks />

      {/* Sticky Bottom Compare Bar */}
      {selectedModels.length > 0 && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-4xl bg-ink-900 text-white rounded-2xl shadow-2xl border border-white/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-xs font-bold text-emerald-300 shrink-0">
              {selectedModels.length}/{MAX_COMPARE}
            </span>
            {selectedModels.map((m) => (
              <span
                key={m.id}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 text-[11px] font-semibold max-w-[160px]"
              >
                <span className="truncate">{m.name}</span>
                <button
                  type="button"
                  onClick={() => toggleCompare(m.id)}
                  className="hover:text-rose-300 shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => updateParams({ compare: null })}
              className="text-xs text-slate-300 hover:text-white font-medium"
            >
              {tx({ vi: 'Xóa', en: 'Clear', zh: '清空' })}
            </button>
            <Link
              to={comparePageUrl}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition-colors"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{tx({ vi: 'Mở trang so sánh →', en: 'Open Compare Page →', zh: '打开对比页面 →' })}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
