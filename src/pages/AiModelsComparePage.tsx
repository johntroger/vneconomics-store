import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Check,
  ChevronRight,
  Cpu,
  Link2,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Sparkles,
  Trophy,
  X,
  ArrowLeftRight,
} from 'lucide-react';
import snapshotJson from '../data/aiModelsSnapshot.json';
import { fetchLiveAiModels } from '../services/aiModelsService';
import type { AiModel, AiModelsSnapshot } from '../types/aiModels';
import {
  AiModelComparePanel,
  formatContext,
  formatPrice,
} from '../components/ai-models/AiModelComparePanel';
import { KEEP_SCROLL_STATE } from '../components/ScrollManager';
import { AiMarketCrossLinks } from '../components/InternalHubCrossLinks';
import { useSEO } from '../utils/useSEO';
import { SITE_ORIGIN, useTranslation } from '../core/i18n';

const SNAPSHOT = snapshotJson as AiModelsSnapshot;
const MAX_SLOTS = 4;

interface ModelSlotPickerProps {
  slotIndex: number;
  model: AiModel | null;
  allModels: AiModel[];
  takenIds: string[];
  onSelect: (modelId: string) => void;
  onRemove: () => void;
}

const ModelSlotPicker: React.FC<ModelSlotPickerProps> = ({
  slotIndex,
  model,
  allModels,
  takenIds,
  onSelect,
  onRemove,
}) => {
  const { tx } = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const candidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allModels.filter((m) => {
      if (model && m.id === model.id) return true;
      if (takenIds.includes(m.id)) return false;
      if (!q) return true;
      return `${m.name} ${m.id} ${m.providerName}`.toLowerCase().includes(q);
    });
    if (!q) {
      // Prioritize top intelligence & newest models when no query
      return [...list]
        .sort(
          (a, b) =>
            (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1) ||
            b.created - a.created
        )
        .slice(0, 30);
    }
    return list.slice(0, 30);
  }, [allModels, model, takenIds, query]);

  return (
    <div ref={containerRef} className="relative">
      {model ? (
        <div className="bg-white border border-brand-200 rounded-2xl p-3.5 shadow-soft h-full flex flex-col justify-between gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-[10px] font-black inline-flex items-center justify-center shrink-0">
                  {slotIndex + 1}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 truncate">
                  {model.providerName}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-ink-900 line-clamp-1">
                {model.name}
              </div>
              <div className="font-mono text-[10px] text-ink-400 truncate mt-0.5">{model.id}</div>
            </div>
            <button
              type="button"
              onClick={onRemove}
              className="p-1 rounded-lg text-ink-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
              title={tx({ vi: 'Xóa khỏi ô này', en: 'Remove model', zh: '移除该模型' })}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono bg-slate-50 rounded-lg px-2.5 py-1.5 text-ink-700">
            <span>{formatContext(model.contextLength)}</span>
            <span className={model.isFree ? 'text-emerald-700 font-bold' : 'font-semibold'}>
              {formatPrice(model.inputPricePer1M)} / {formatPrice(model.outputPricePer1M)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen((v) => !v);
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl border border-slate-200 hover:border-brand-300 hover:bg-brand-50/60 text-[11px] font-bold text-ink-700 hover:text-brand-700 transition-colors"
          >
            <ArrowLeftRight className="w-3 h-3" />
            <span>{tx({ vi: 'Đổi model khác', en: 'Change model', zh: '更换模型' })}</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setQuery('');
            setOpen(true);
          }}
          className="w-full h-full min-h-[132px] bg-slate-50/70 hover:bg-brand-50/40 border-2 border-dashed border-slate-300 hover:border-brand-400 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-ink-500 hover:text-brand-700 transition-colors"
        >
          <span className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-2xs">
            <Plus className="w-4 h-4" />
          </span>
          <span className="text-xs font-bold">
            {tx({
              vi: `Thêm model #${slotIndex + 1}`,
              en: `Add model #${slotIndex + 1}`,
              zh: `添加模型 #${slotIndex + 1}`,
            })}
          </span>
          <span className="text-[10px] text-ink-400">
            {tx({
              vi: 'Bấm để tìm nhanh trong 480+ model',
              en: 'Click to search 480+ models',
              zh: '点击快速搜索 480+ 款模型',
            })}
          </span>
        </button>
      )}

      {open && (
        <div className="absolute left-0 right-0 sm:min-w-[290px] top-full mt-1.5 z-40 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
          <div className="p-2.5 border-b border-slate-100 flex items-center gap-2">
            <Search className="w-4 h-4 text-ink-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx({
                vi: 'Gõ tên model (vd: gpt, claude, gemini, deepseek)...',
                en: 'Type model name (e.g. gpt, claude, gemini)...',
                zh: '输入模型名称（如 gpt、claude、gemini）...',
              })}
              className="w-full text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none"
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="p-0.5 text-ink-400 hover:text-ink-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
            {candidates.length === 0 ? (
              <div className="p-4 text-center text-xs text-ink-500">
                {tx({
                  vi: 'Không tìm thấy model phù hợp.',
                  en: 'No matching models found.',
                  zh: '未找到匹配的模型。',
                })}
              </div>
            ) : (
              candidates.map((item) => {
                const isCurrent = model?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.id);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-brand-50/70 transition-colors flex items-center justify-between gap-2 ${
                      isCurrent ? 'bg-brand-50' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-ink-900 truncate">{item.name}</div>
                      <div className="text-[10px] text-ink-500 flex items-center gap-1.5">
                        <span className="font-semibold text-ink-700">{item.providerName}</span>
                        <span>•</span>
                        <span className="font-mono">{formatContext(item.contextLength)}</span>
                        <span>•</span>
                        <span className="font-mono">
                          {formatPrice(item.inputPricePer1M)}/{formatPrice(item.outputPricePer1M)}
                        </span>
                      </div>
                    </div>
                    {isCurrent && <Check className="w-3.5 h-3.5 text-brand-600 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const AiModelsComparePage: React.FC = () => {
  const { lang, tx } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [models, setModels] = useState<AiModel[]>(SNAPSHOT.models);
  const [fetchedAt, setFetchedAt] = useState<string>(SNAPSHOT.fetchedAt);
  const [dataSource, setDataSource] = useState<'snapshot' | 'live' | 'fallback'>('snapshot');
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  const modelsMap = useMemo(() => new Map(models.map((m) => [m.id, m])), [models]);

  const matchups = useMemo(() => {
    const pickTop = (slugs: string[]) =>
      models
        .filter((m) => slugs.includes(m.providerSlug))
        .sort(
          (a, b) =>
            (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1) ||
            b.created - a.created
        )[0]?.id;

    const flagship = [
      pickTop(['openai']),
      pickTop(['anthropic']),
      pickTop(['google']),
      pickTop(['deepseek']),
    ].filter((x): x is string => Boolean(x));

    const coding = models
      .filter((m) => m.benchmarks?.coding !== null && m.benchmarks?.coding !== undefined)
      .sort((a, b) => (b.benchmarks?.coding ?? -1) - (a.benchmarks?.coding ?? -1))
      .slice(0, 4)
      .map((m) => m.id);

    const openWeight = models
      .filter((m) => m.isOpenWeight)
      .sort(
        (a, b) =>
          (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1) ||
          b.created - a.created
      )
      .slice(0, 4)
      .map((m) => m.id);

    const budgetReasoning = models
      .filter(
        (m) =>
          m.supportsReasoning &&
          m.blendedPricePer1M !== null &&
          m.blendedPricePer1M > 0
      )
      .sort(
        (a, b) =>
          (a.blendedPricePer1M ?? 999) - (b.blendedPricePer1M ?? 999) ||
          (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1)
      )
      .slice(0, 4)
      .map((m) => m.id);

    const longContext = models
      .filter((m) => m.contextLength >= 1_000_000)
      .sort(
        (a, b) =>
          b.contextLength - a.contextLength ||
          (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1)
      )
      .slice(0, 4)
      .map((m) => m.id);

    return { flagship, coding, openWeight, budgetReasoning, longContext };
  }, [models]);

  const hasExplicitParam = searchParams.has('models') || searchParams.has('compare');
  const rawParam = searchParams.get('models') ?? searchParams.get('compare') ?? '';

  const selectedIds = useMemo(() => {
    if (!hasExplicitParam) {
      return matchups.flagship;
    }
    return rawParam
      .split(',')
      .map((s) => s.trim())
      .filter((id) => Boolean(id) && modelsMap.has(id))
      .slice(0, MAX_SLOTS);
  }, [hasExplicitParam, rawParam, modelsMap, matchups.flagship]);

  const selectedModels = useMemo(
    () => selectedIds.map((id) => modelsMap.get(id)).filter((m): m is AiModel => Boolean(m)),
    [selectedIds, modelsMap]
  );

  const setSelectedIds = (ids: string[]) => {
    const unique = [...new Set(ids)].slice(0, MAX_SLOTS);
    const next = new URLSearchParams(searchParams);
    next.delete('compare');
    next.set('models', unique.join(','));
    setSearchParams(next, { replace: true, state: KEEP_SCROLL_STATE });
  };

  const handleSelectSlot = (slotIdx: number, newId: string) => {
    const next = [...selectedIds];
    if (slotIdx < next.length) {
      next[slotIdx] = newId;
    } else {
      next.push(newId);
    }
    setSelectedIds(next);
  };

  const handleRemoveSlot = (id: string) => {
    setSelectedIds(selectedIds.filter((x) => x !== id));
  };

  // Live fetch on mount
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

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  // Quick winner summary
  const winners = useMemo(() => {
    if (selectedModels.length < 2) return null;
    const paidOrFree = selectedModels.filter((m) => m.blendedPricePer1M !== null);
    const cheapest = [...paidOrFree].sort(
      (a, b) => (a.blendedPricePer1M ?? 999) - (b.blendedPricePer1M ?? 999)
    )[0];
    const widestContext = [...selectedModels].sort((a, b) => b.contextLength - a.contextLength)[0];
    const smartest = [...selectedModels]
      .filter((m) => m.benchmarks?.intelligence !== null && m.benchmarks?.intelligence !== undefined)
      .sort((a, b) => (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1))[0];
    const bestCoder = [...selectedModels]
      .filter((m) => m.benchmarks?.coding !== null && m.benchmarks?.coding !== undefined)
      .sort((a, b) => (b.benchmarks?.coding ?? -1) - (a.benchmarks?.coding ?? -1))[0];
    return { cheapest, widestContext, smartest, bestCoder };
  }, [selectedModels]);

  useSEO({
    title: tx({
      vi: 'So Sánh Model AI Trực Tiếp — Giá Token, Context & Benchmark',
      en: 'Compare AI Models Side by Side — Pricing, Context & Benchmarks',
      zh: 'AI 模型横向对比 — 定价、上下文与基准评分',
    }),
    description: tx({
      vi: 'Công cụ so sánh trực tiếp tối đa 4 mô hình AI cùng lúc: chọn nhanh GPT, Claude, Gemini, DeepSeek, Qwen, ước tính chi phí tháng và đối chiếu benchmark realtime.',
      en: 'Compare up to 4 AI models side by side: pick GPT, Claude, Gemini, DeepSeek, or Qwen, estimate monthly API costs, and review real-time benchmark scores.',
      zh: '支持最多 4 款 AI 模型同屏对比：快速选择 GPT、Claude、Gemini、DeepSeek、Qwen，估算月度 API 成本并对比实时基准评分。',
    }),
    canonicalUrl: `${SITE_ORIGIN}${lang === 'vi' ? '' : `/${lang}`}/thi-truong-ai/so-sanh`,
    jsonLdSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: tx({
          vi: 'Công cụ So Sánh Model AI Realtime',
          en: 'Realtime AI Model Comparison Tool',
          zh: '实时 AI 模型对比工具',
        }),
        url: `${SITE_ORIGIN}/thi-truong-ai/so-sanh`,
        applicationCategory: 'DeveloperApplication',
        dateModified: fetchedAt,
      },
    ],
  });

  const marketUrl =
    selectedIds.length > 0
      ? `/thi-truong-ai?compare=${encodeURIComponent(selectedIds.join(','))}`
      : '/thi-truong-ai';

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 space-y-6 pb-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-ink-500 flex-wrap">
        <Link to="/" className="hover:text-brand-600 transition-colors">
          {tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' })}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        <Link to="/thi-truong-ai" className="hover:text-brand-600 transition-colors">
          {tx({ vi: 'Thị trường Model AI', en: 'AI Model Market', zh: 'AI 模型市场' })}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        <span className="font-semibold text-ink-900">
          {tx({ vi: 'So sánh Model AI', en: 'Compare AI Models', zh: '模型对比' })}
        </span>
      </nav>

      {/* Sub-navigation Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold">
          <Link
            to={marketUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-ink-600 hover:text-ink-900 transition-colors"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>
              {tx({ vi: 'Bảng giá & Danh sách Model', en: 'Model Directory', zh: '模型列表与报价' })}
            </span>
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-brand-700 shadow-2xs">
            <Scale className="w-3.5 h-3.5" />
            <span>
              {tx({ vi: 'So sánh trực tiếp', en: 'Side-by-Side Compare', zh: '横向对比工具' })}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-ink-600">
            <span
              className={`w-2 h-2 rounded-full ${
                dataSource === 'live' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span>
              {dataSource === 'live'
                ? tx({ vi: 'Realtime', en: 'Live', zh: '实时' })
                : tx({ vi: 'Snapshot', en: 'Snapshot', zh: '快照' })}
            </span>
          </div>
          <button
            type="button"
            onClick={() => syncLive(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-ink-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">
              {tx({ vi: 'Làm mới', en: 'Refresh', zh: '刷新' })}
            </span>
          </button>
          <button
            type="button"
            onClick={copyShareLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
            <span>
              {copied
                ? tx({ vi: 'Đã sao chép!', en: 'Copied!', zh: '已复制!' })
                : tx({ vi: 'Chia sẻ so sánh', en: 'Share link', zh: '分享对比' })}
            </span>
          </button>
        </div>
      </div>

      {/* Header + 1-Click Matchups */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-soft space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-ink-900 tracking-tight">
              {tx({
                vi: 'So Sánh Thông Số Model AI Trực Tiếp',
                en: 'Compare AI Models Side by Side',
                zh: 'AI 模型参数横向对比',
              })}
            </h1>
            <p className="text-xs sm:text-sm text-ink-500 mt-1">
              {tx({
                vi: 'Chọn tối đa 4 model ngay tại các ô bên dưới hoặc bấm vào các cặp so sánh mẫu để xem giá token, context, benchmark và chi phí hàng tháng.',
                en: 'Pick up to 4 models directly in the slots below or load a preset matchup to compare pricing, context windows, benchmarks, and monthly costs.',
                zh: '直接在下方槽位选择最多 4 款模型，或点击推荐组合一键对比 Token 价格、上下文窗口、基准评分与月度成本。',
              })}
            </p>
          </div>
          <Link
            to="/thi-truong-ai"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700 shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {tx({ vi: 'Về danh sách 480+ model', en: 'Back to 480+ models', zh: '返回 480+ 模型列表' })}
            </span>
          </Link>
        </div>

        {/* Preset Matchups */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-400 mr-1">
            {tx({ vi: 'So sánh nhanh:', en: 'Quick matchups:', zh: '快速对比:' })}
          </span>
          {[
            {
              ids: matchups.flagship,
              label: { vi: 'Top 4 Flagship', en: 'Top 4 Flagships', zh: 'Top 4 旗舰' },
            },
            {
              ids: matchups.coding,
              label: { vi: 'Top 4 Coding', en: 'Top 4 Coding', zh: 'Top 4 编程' },
            },
            {
              ids: matchups.openWeight,
              label: { vi: 'Top 4 Open-Weight', en: 'Top 4 Open-Weight', zh: 'Top 4 开源权重' },
            },
            {
              ids: matchups.budgetReasoning,
              label: { vi: 'Reasoning giá rẻ', en: 'Budget Reasoning', zh: '高性价比推理' },
            },
            {
              ids: matchups.longContext,
              label: { vi: 'Siêu Context ≥ 1M', en: '1M+ Context', zh: '百万上下文 ≥ 1M' },
            },
          ]
            .filter((item) => item.ids.length >= 2)
            .map((item) => (
              <button
                key={item.label.en}
                type="button"
                onClick={() => setSelectedIds(item.ids)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-ink-700 text-xs font-semibold transition-colors"
              >
                <Sparkles className="w-3 h-3 text-brand-600" />
                <span>{tx(item.label)}</span>
              </button>
            ))}
        </div>

        {/* 4 Interactive Model Slots */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {[0, 1, 2, 3].map((slotIdx) => (
            <ModelSlotPicker
              key={slotIdx}
              slotIndex={slotIdx}
              model={selectedModels[slotIdx] || null}
              allModels={models}
              takenIds={selectedIds}
              onSelect={(id) => handleSelectSlot(slotIdx, id)}
              onRemove={() => {
                const target = selectedModels[slotIdx];
                if (target) handleRemoveSlot(target.id);
              }}
            />
          ))}
        </div>
      </section>

      {/* Quick Winner Verdict Cards */}
      {winners && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {winners.cheapest && (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
                <Trophy className="w-3.5 h-3.5 text-emerald-600" />
                <span>{tx({ vi: 'Tiết kiệm nhất', en: 'Most Affordable', zh: '最具性价比' })}</span>
              </div>
              <div className="text-sm font-extrabold text-ink-900 mt-1 truncate">
                {winners.cheapest.name}
              </div>
              <div className="text-[11px] font-mono text-emerald-700 font-bold mt-0.5">
                Blended {formatPrice(winners.cheapest.blendedPricePer1M)} / 1M
              </div>
            </div>
          )}

          {winners.widestContext && (
            <div className="bg-sky-50/70 border border-sky-200 rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-sky-800">
                <Trophy className="w-3.5 h-3.5 text-sky-600" />
                <span>{tx({ vi: 'Context lớn nhất', en: 'Largest Context', zh: '最大上下文' })}</span>
              </div>
              <div className="text-sm font-extrabold text-ink-900 mt-1 truncate">
                {winners.widestContext.name}
              </div>
              <div className="text-[11px] font-mono text-sky-700 font-bold mt-0.5">
                {formatContext(winners.widestContext.contextLength)} tokens
              </div>
            </div>
          )}

          {winners.smartest && (
            <div className="bg-brand-50/70 border border-brand-200 rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-brand-800">
                <Trophy className="w-3.5 h-3.5 text-brand-600" />
                <span>{tx({ vi: 'Trí tuệ cao nhất', en: 'Top Intelligence', zh: '综合智能最高' })}</span>
              </div>
              <div className="text-sm font-extrabold text-ink-900 mt-1 truncate">
                {winners.smartest.name}
              </div>
              <div className="text-[11px] font-mono text-brand-700 font-bold mt-0.5">
                IQ {winners.smartest.benchmarks?.intelligence}
              </div>
            </div>
          )}

          {winners.bestCoder && (
            <div className="bg-purple-50/70 border border-purple-200 rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-purple-800">
                <Trophy className="w-3.5 h-3.5 text-purple-600" />
                <span>{tx({ vi: 'Lập trình tốt nhất', en: 'Top Coding', zh: '编程能力最高' })}</span>
              </div>
              <div className="text-sm font-extrabold text-ink-900 mt-1 truncate">
                {winners.bestCoder.name}
              </div>
              <div className="text-[11px] font-mono text-purple-700 font-bold mt-0.5">
                Coding {winners.bestCoder.benchmarks?.coding}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Full Comparison Matrix */}
      <AiModelComparePanel
        models={selectedModels}
        allModels={models}
        onRemove={handleRemoveSlot}
        onClear={() => setSelectedIds([])}
        onAddPreset={setSelectedIds}
      />

      <AiMarketCrossLinks />

      {/* Footer note */}
      <footer className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-[11px] sm:text-xs text-ink-500 flex items-center justify-between flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-brand-600" />
          {tx({
            vi: 'Dữ liệu giá & thông số đồng bộ trực tiếp từ OpenRouter Public API (đơn vị USD / 1 triệu token).',
            en: 'Pricing and specs synced live from the OpenRouter Public API (USD per 1M tokens).',
            zh: '定价与参数实时同步自 OpenRouter 公共 API（单位：美元 / 百万 Token）。',
          })}
        </span>
        <Link to="/thi-truong-ai" className="font-bold text-brand-600 hover:underline">
          {tx({ vi: 'Khám phá toàn bộ thị trường →', en: 'Browse full market →', zh: '浏览完整模型市场 →' })}
        </Link>
      </footer>
    </div>
  );
};
