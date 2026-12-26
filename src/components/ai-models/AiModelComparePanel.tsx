import React, { useMemo, useState } from 'react';
import {
  X,
  Trophy,
  ExternalLink,
  Check,
  Minus,
  Trash2,
  Calculator,
  Sparkles,
  Scale,
} from 'lucide-react';
import type { AiModel, AiModelBenchmarks } from '../../types/aiModels';
import { useTranslation } from '../../core/i18n';

interface AiModelComparePanelProps {
  models: AiModel[];
  allModels: AiModel[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onAddPreset: (ids: string[]) => void;
}

export function formatContext(tokens: number): string {
  if (!tokens) return '—';
  if (tokens >= 1_000_000) {
    const val = tokens / 1_000_000;
    return `${val >= 10 || Number.isInteger(val) ? Math.round(val) : val.toFixed(1)}M`;
  }
  if (tokens >= 1_000) {
    const val = tokens / 1_000;
    return `${Number.isInteger(val) ? val : val.toFixed(0)}K`;
  }
  return String(tokens);
}

export function formatPrice(price: number | null): string {
  if (price === null || !Number.isFinite(price)) return '—';
  if (price === 0) return '$0';
  if (price < 0.01) return `$${price.toFixed(4)}`;
  if (price < 1) return `$${price.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}`;
  return `$${price.toFixed(2).replace(/\.00$/, '')}`;
}

export function formatReleaseDate(unixSec: number): string {
  if (!unixSec) return '—';
  try {
    const d = new Date(unixSec * 1000);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  } catch {
    return '—';
  }
}

const BENCHMARK_KEYS: Array<{
  key: keyof AiModelBenchmarks;
  label: { vi: string; en: string; zh: string };
}> = [
  { key: 'intelligence', label: { vi: 'Trí tuệ tổng quát', en: 'Intelligence Index', zh: '综合智能指数' } },
  { key: 'coding', label: { vi: 'Lập trình (Coding)', en: 'Coding Index', zh: '编程能力指数' } },
  { key: 'agentic', label: { vi: 'Tác tử (Agentic)', en: 'Agentic Index', zh: '智能体能力指数' } },
  { key: 'codingAgent', label: { vi: 'Coding Agent', en: 'Coding Agent Index', zh: '编程智能体指数' } },
  { key: 'engineering', label: { vi: 'Kỹ thuật (Engineering)', en: 'Engineering Index', zh: '工程能力指数' } },
  { key: 'economics', label: { vi: 'Kinh tế học', en: 'Economics Index', zh: '经济学指数' } },
  { key: 'finance', label: { vi: 'Tài chính & Kế toán', en: 'Finance & Accounting', zh: '金融与会计指数' } },
  { key: 'multilingual', label: { vi: 'Đa ngôn ngữ', en: 'Multilingual Index', zh: '多语言能力指数' } },
];

const COST_PRESETS = [
  { inM: 1, outM: 0.5, label: '1M / 0.5M' },
  { inM: 10, outM: 2, label: '10M / 2M' },
  { inM: 50, outM: 10, label: '50M / 10M' },
];

function getMaxWinner(values: Array<number | null>): number | null {
  const valid = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0);
  if (valid.length < 2) return null;
  const max = Math.max(...valid);
  const allSame = valid.every((v) => v === max);
  return allSame ? null : max;
}

function getMinWinner(values: Array<number | null>): number | null {
  const valid = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0);
  if (valid.length < 2) return null;
  const min = Math.min(...valid);
  const allSame = valid.every((v) => v === min);
  return allSame ? null : min;
}

export const AiModelComparePanel: React.FC<AiModelComparePanelProps> = ({
  models,
  allModels,
  onRemove,
  onClear,
  onAddPreset,
}) => {
  const { tx } = useTranslation();
  const [monthlyInputM, setMonthlyInputM] = useState(10);
  const [monthlyOutputM, setMonthlyOutputM] = useState(2);

  const flagshipIds = useMemo(() => {
    const pickBest = (slugs: string[]) => {
      const candidates = allModels.filter((m) => slugs.includes(m.providerSlug));
      candidates.sort(
        (a, b) =>
          (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1) ||
          b.created - a.created
      );
      return candidates[0]?.id;
    };
    return [
      pickBest(['openai']),
      pickBest(['anthropic']),
      pickBest(['google']),
      pickBest(['deepseek']),
    ].filter((id): id is string => Boolean(id));
  }, [allModels]);

  const openWeightIds = useMemo(() => {
    return allModels
      .filter((m) => m.isOpenWeight)
      .sort(
        (a, b) =>
          (b.benchmarks?.intelligence ?? -1) - (a.benchmarks?.intelligence ?? -1) ||
          b.created - a.created
      )
      .slice(0, 4)
      .map((m) => m.id);
  }, [allModels]);

  if (models.length === 0) {
    return (
      <section
        id="compare-panel"
        className="bg-white border border-dashed border-slate-300 rounded-2xl p-6 sm:p-8 text-center"
      >
        <div className="w-12 h-12 mx-auto rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 mb-3">
          <Scale className="w-6 h-6" />
        </div>
        <h2 className="text-base sm:text-lg font-bold text-ink-900">
          {tx({
            vi: 'Bảng so sánh thông số trực tiếp (tối đa 4 model)',
            en: 'Side-by-Side Spec Comparison (up to 4 models)',
            zh: '模型参数横向对比表（最多 4 个模型）',
          })}
        </h2>
        <p className="text-xs sm:text-sm text-ink-500 max-w-xl mx-auto mt-1.5">
          {tx({
            vi: 'Chọn ô kiểm ở bảng bên dưới để đưa model vào ma trận so sánh giá token, cửa sổ ngữ cảnh, năng lực và điểm benchmark.',
            en: 'Check models in the table below to compare token pricing, context windows, capabilities, and benchmark scores side by side.',
            zh: '在下方列表中勾选模型，即可横向对比 Token 定价、上下文窗口、功能特性与基准评分。',
          })}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          {flagshipIds.length >= 2 && (
            <button
              type="button"
              onClick={() => onAddPreset(flagshipIds)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {tx({
                  vi: 'So sánh nhanh Top 4 Flagship',
                  en: 'Compare Top 4 Flagships',
                  zh: '一键对比 Top 4 旗舰',
                })}
              </span>
            </button>
          )}
          {openWeightIds.length >= 2 && (
            <button
              type="button"
              onClick={() => onAddPreset(openWeightIds)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-ink-800 text-xs font-semibold transition-colors"
            >
              <span>
                {tx({
                  vi: 'So sánh Top 4 Open-Weight',
                  en: 'Compare Top 4 Open-Weight',
                  zh: '一键对比 Top 4 开源权重',
                })}
              </span>
            </button>
          )}
        </div>
      </section>
    );
  }

  const bestContext = getMaxWinner(models.map((m) => m.contextLength));
  const bestMaxOut = getMaxWinner(models.map((m) => m.maxOutputTokens));
  const bestInputPrice = getMinWinner(models.map((m) => m.inputPricePer1M));
  const bestOutputPrice = getMinWinner(models.map((m) => m.outputPricePer1M));
  const bestCachePrice = getMinWinner(models.map((m) => m.cacheReadPricePer1M));
  const bestBlendedPrice = getMinWinner(models.map((m) => m.blendedPricePer1M));

  const monthlyCosts = models.map((m) => {
    if (m.inputPricePer1M === null || m.outputPricePer1M === null) return null;
    return Number((monthlyInputM * m.inputPricePer1M + monthlyOutputM * m.outputPricePer1M).toFixed(2));
  });
  const bestMonthlyCost = getMinWinner(monthlyCosts);

  const visibleBenchmarks = BENCHMARK_KEYS.filter(({ key }) =>
    models.some((m) => m.benchmarks && m.benchmarks[key] !== null)
  );

  return (
    <section
      id="compare-panel"
      className="bg-white border border-brand-200/90 rounded-2xl shadow-card overflow-hidden"
    >
      <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-brand-50 via-white to-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-brand-600" />
            <h2 className="text-base sm:text-lg font-extrabold text-ink-900">
              {tx({
                vi: `So sánh chi tiết ${models.length} model`,
                en: `Side-by-Side Comparison (${models.length} models)`,
                zh: `模型横向对比 (${models.length} 个模型)`,
              })}
            </h2>
          </div>
          <p className="text-[11px] sm:text-xs text-ink-500 mt-0.5 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {tx({
                vi: 'Ô màu xanh lá đánh dấu thông số tốt nhất trong nhóm đang so sánh.',
                en: 'Green highlights indicate the best value among the selected models.',
                zh: '绿色高亮表示当前对比组中的最优指标。',
              })}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-ink-600 text-xs font-semibold transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{tx({ vi: 'Xóa tất cả', en: 'Clear all', zh: '清空对比' })}</span>
        </button>
      </div>

      {/* Cost Estimator Controls */}
      <div className="px-4 sm:px-6 py-3 bg-slate-50/70 border-b border-slate-200/80 flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-ink-800">
          <Calculator className="w-3.5 h-3.5 text-brand-600" />
          <span>
            {tx({
              vi: 'Ước tính chi phí/tháng:',
              en: 'Monthly Cost Estimator:',
              zh: '月度成本估算:',
            })}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-ink-600">
            <span>Input (M):</span>
            <input
              type="number"
              min={0}
              step={1}
              value={monthlyInputM}
              onChange={(e) => setMonthlyInputM(Math.max(0, Number(e.target.value) || 0))}
              className="w-16 px-2 py-1 rounded-md border border-slate-300 bg-white text-ink-900 font-mono text-xs focus:outline-none focus:border-brand-500"
            />
          </label>
          <label className="inline-flex items-center gap-1.5 text-ink-600">
            <span>Output (M):</span>
            <input
              type="number"
              min={0}
              step={0.5}
              value={monthlyOutputM}
              onChange={(e) => setMonthlyOutputM(Math.max(0, Number(e.target.value) || 0))}
              className="w-16 px-2 py-1 rounded-md border border-slate-300 bg-white text-ink-900 font-mono text-xs focus:outline-none focus:border-brand-500"
            />
          </label>
          <div className="flex items-center gap-1">
            {COST_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setMonthlyInputM(p.inM);
                  setMonthlyOutputM(p.outM);
                }}
                className={`px-2 py-1 rounded-md text-[11px] font-mono border transition-colors ${
                  monthlyInputM === p.inM && monthlyOutputM === p.outM
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-ink-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-white align-top">
              <th className="text-left p-4 w-48 font-bold text-ink-500 uppercase tracking-wider text-[10px] bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Thông số', en: 'Specification', zh: '参数指标' })}
              </th>
              {models.map((m) => (
                <th key={m.id} className="text-left p-4 min-w-[200px] border-r border-slate-100 last:border-r-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-50 text-brand-700 border border-brand-100 mb-1.5">
                        {m.providerName}
                      </span>
                      <div className="text-sm font-extrabold text-ink-900 leading-snug break-words">
                        {m.name}
                      </div>
                      <div className="font-mono text-[10px] text-ink-400 font-normal mt-0.5 break-all">
                        {m.id}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(m.id)}
                      className="p-1 rounded-lg text-ink-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                      title={tx({ vi: 'Bỏ khỏi so sánh', en: 'Remove from comparison', zh: '移出对比' })}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {m.isFree && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700">
                        FREE
                      </span>
                    )}
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                        m.isOpenWeight
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-slate-100 text-ink-600'
                      }`}
                    >
                      {m.isOpenWeight
                        ? tx({ vi: 'Open-Weight', en: 'Open-Weight', zh: '开源权重' })
                        : tx({ vi: 'Độc quyền', en: 'Proprietary', zh: '闭源商业' })}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {/* Release Date */}
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Ngày phát hành', en: 'Release Date', zh: '发布日期' })}
              </td>
              {models.map((m) => (
                <td key={m.id} className="p-3.5 font-mono text-ink-700 border-r border-slate-100 last:border-r-0">
                  {formatReleaseDate(m.created)}
                </td>
              ))}
            </tr>

            {/* Context Window */}
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Cửa sổ ngữ cảnh', en: 'Context Window', zh: '上下文窗口' })}
              </td>
              {models.map((m) => {
                const isBest = bestContext !== null && m.contextLength === bestContext;
                return (
                  <td
                    key={m.id}
                    className={`p-3.5 font-mono font-bold border-r border-slate-100 last:border-r-0 ${
                      isBest ? 'bg-emerald-50/70 text-emerald-700' : 'text-ink-900'
                    }`}
                  >
                    {formatContext(m.contextLength)}
                    {isBest && <Trophy className="w-3 h-3 inline ml-1.5 text-emerald-600" />}
                  </td>
                );
              })}
            </tr>

            {/* Max Output */}
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Output tối đa', en: 'Max Output Tokens', zh: '最大输出 Token' })}
              </td>
              {models.map((m) => {
                const isBest = bestMaxOut !== null && m.maxOutputTokens === bestMaxOut;
                return (
                  <td
                    key={m.id}
                    className={`p-3.5 font-mono border-r border-slate-100 last:border-r-0 ${
                      isBest ? 'bg-emerald-50/70 text-emerald-700 font-bold' : 'text-ink-700'
                    }`}
                  >
                    {m.maxOutputTokens ? formatContext(m.maxOutputTokens) : '—'}
                    {isBest && <Trophy className="w-3 h-3 inline ml-1.5 text-emerald-600" />}
                  </td>
                );
              })}
            </tr>

            {/* Input Price */}
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Giá Input / 1M', en: 'Input Price / 1M', zh: '输入价格 / 1M' })}
              </td>
              {models.map((m) => {
                const isBest = bestInputPrice !== null && m.inputPricePer1M === bestInputPrice;
                return (
                  <td
                    key={m.id}
                    className={`p-3.5 font-mono font-bold border-r border-slate-100 last:border-r-0 ${
                      isBest ? 'bg-emerald-50/70 text-emerald-700' : 'text-ink-900'
                    }`}
                  >
                    {formatPrice(m.inputPricePer1M)}
                    {isBest && <Trophy className="w-3 h-3 inline ml-1.5 text-emerald-600" />}
                  </td>
                );
              })}
            </tr>

            {/* Output Price */}
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Giá Output / 1M', en: 'Output Price / 1M', zh: '输出价格 / 1M' })}
              </td>
              {models.map((m) => {
                const isBest = bestOutputPrice !== null && m.outputPricePer1M === bestOutputPrice;
                return (
                  <td
                    key={m.id}
                    className={`p-3.5 font-mono font-bold border-r border-slate-100 last:border-r-0 ${
                      isBest ? 'bg-emerald-50/70 text-emerald-700' : 'text-ink-900'
                    }`}
                  >
                    {formatPrice(m.outputPricePer1M)}
                    {isBest && <Trophy className="w-3 h-3 inline ml-1.5 text-emerald-600" />}
                  </td>
                );
              })}
            </tr>

            {/* Cache Read */}
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Giá Cache Read / 1M', en: 'Cache Read / 1M', zh: '缓存读取 / 1M' })}
              </td>
              {models.map((m) => {
                const isBest = bestCachePrice !== null && m.cacheReadPricePer1M === bestCachePrice;
                return (
                  <td
                    key={m.id}
                    className={`p-3.5 font-mono border-r border-slate-100 last:border-r-0 ${
                      isBest ? 'bg-emerald-50/70 text-emerald-700 font-bold' : 'text-ink-600'
                    }`}
                  >
                    {formatPrice(m.cacheReadPricePer1M)}
                    {isBest && <Trophy className="w-3 h-3 inline ml-1.5 text-emerald-600" />}
                  </td>
                );
              })}
            </tr>

            {/* Blended Price */}
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Giá Blended (3:1)', en: 'Blended Price (3:1)', zh: '混合均价 (3:1)' })}
              </td>
              {models.map((m) => {
                const isBest = bestBlendedPrice !== null && m.blendedPricePer1M === bestBlendedPrice;
                return (
                  <td
                    key={m.id}
                    className={`p-3.5 font-mono border-r border-slate-100 last:border-r-0 ${
                      isBest ? 'bg-emerald-50/70 text-emerald-700 font-bold' : 'text-ink-700'
                    }`}
                  >
                    {formatPrice(m.blendedPricePer1M)}
                    {isBest && <Trophy className="w-3 h-3 inline ml-1.5 text-emerald-600" />}
                  </td>
                );
              })}
            </tr>

            {/* Monthly Estimate */}
            <tr className="bg-brand-50/30">
              <td className="p-3.5 font-bold text-brand-900 bg-brand-50/60 sticky left-0 z-10 border-r border-slate-100">
                {tx({
                  vi: `Chi phí ước tính (${monthlyInputM}M/${monthlyOutputM}M)`,
                  en: `Est. Monthly (${monthlyInputM}M/${monthlyOutputM}M)`,
                  zh: `预估月费 (${monthlyInputM}M/${monthlyOutputM}M)`,
                })}
              </td>
              {models.map((m, i) => {
                const cost = monthlyCosts[i];
                const isBest = bestMonthlyCost !== null && cost === bestMonthlyCost;
                return (
                  <td
                    key={m.id}
                    className={`p-3.5 font-mono font-extrabold text-sm border-r border-slate-100 last:border-r-0 ${
                      isBest ? 'bg-emerald-50 text-emerald-700' : 'text-brand-800'
                    }`}
                  >
                    {cost === null ? '—' : cost === 0 ? '$0' : `$${cost.toLocaleString('en-US', { minimumFractionDigits: cost < 10 ? 2 : 0, maximumFractionDigits: 2 })}`}
                    {isBest && <Trophy className="w-3.5 h-3.5 inline ml-1.5 text-emerald-600" />}
                  </td>
                );
              })}
            </tr>

            {/* Benchmarks Section */}
            {visibleBenchmarks.length > 0 && (
              <>
                <tr className="bg-slate-100/70">
                  <td
                    colSpan={models.length + 1}
                    className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-ink-500"
                  >
                    {tx({
                      vi: 'Điểm đánh giá Artificial Analysis',
                      en: 'Artificial Analysis Benchmarks',
                      zh: 'Artificial Analysis 基准评分',
                    })}
                  </td>
                </tr>
                {visibleBenchmarks.map(({ key, label }) => {
                  const vals = models.map((m) => m.benchmarks?.[key] ?? null);
                  const best = getMaxWinner(vals);
                  const maxScale = Math.max(100, ...vals.filter((v): v is number => v !== null));
                  return (
                    <tr key={key}>
                      <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                        {tx(label)}
                      </td>
                      {models.map((m, idx) => {
                        const score = vals[idx];
                        const isBest = best !== null && score === best;
                        return (
                          <td
                            key={m.id}
                            className={`p-3.5 border-r border-slate-100 last:border-r-0 ${
                              isBest ? 'bg-emerald-50/60' : ''
                            }`}
                          >
                            {score === null ? (
                              <span className="text-ink-400">—</span>
                            ) : (
                              <div className="space-y-1">
                                <div className="flex items-center justify-between font-mono font-bold">
                                  <span className={isBest ? 'text-emerald-700' : 'text-ink-900'}>
                                    {score}
                                  </span>
                                  {isBest && <Trophy className="w-3 h-3 text-emerald-600" />}
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${isBest ? 'bg-emerald-500' : 'bg-brand-500'}`}
                                    style={{ width: `${Math.min(100, (score / maxScale) * 100)}%` }}
                                  />
                                </div>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </>
            )}

            {/* Capabilities */}
            <tr className="bg-slate-100/70">
              <td
                colSpan={models.length + 1}
                className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-ink-500"
              >
                {tx({ vi: 'Năng lực & Đa phương thức', en: 'Capabilities & Modalities', zh: '功能特性与多模态' })}
              </td>
            </tr>
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Suy luận (Reasoning)', en: 'Reasoning', zh: '深度推理' })}
              </td>
              {models.map((m) => (
                <td key={m.id} className="p-3.5 border-r border-slate-100 last:border-r-0">
                  {m.supportsReasoning ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <Check className="w-4 h-4" />
                      {tx({ vi: 'Có', en: 'Yes', zh: '支持' })}
                    </span>
                  ) : (
                    <Minus className="w-4 h-4 text-slate-300" />
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Gọi công cụ (Tools)', en: 'Tool Calling', zh: '工具调用' })}
              </td>
              {models.map((m) => (
                <td key={m.id} className="p-3.5 border-r border-slate-100 last:border-r-0">
                  {m.supportsTools ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <Check className="w-4 h-4" />
                      {tx({ vi: 'Có', en: 'Yes', zh: '支持' })}
                    </span>
                  ) : (
                    <Minus className="w-4 h-4 text-slate-300" />
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Structured Output', en: 'Structured Outputs', zh: '结构化输出' })}
              </td>
              {models.map((m) => (
                <td key={m.id} className="p-3.5 border-r border-slate-100 last:border-r-0">
                  {m.supportsStructuredOutputs ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <Check className="w-4 h-4" />
                      {tx({ vi: 'Có', en: 'Yes', zh: '支持' })}
                    </span>
                  ) : (
                    <Minus className="w-4 h-4 text-slate-300" />
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Đầu vào (Input)', en: 'Input Modalities', zh: '输入模态' })}
              </td>
              {models.map((m) => (
                <td key={m.id} className="p-3.5 border-r border-slate-100 last:border-r-0">
                  <div className="flex flex-wrap gap-1">
                    {m.inputModalities.map((mod) => (
                      <span
                        key={mod}
                        className="px-2 py-0.5 rounded-full bg-slate-100 text-ink-700 font-medium capitalize text-[10px]"
                      >
                        {mod}
                      </span>
                    ))}
                  </div>
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Đầu ra (Output)', en: 'Output Modalities', zh: '输出模态' })}
              </td>
              {models.map((m) => (
                <td key={m.id} className="p-3.5 border-r border-slate-100 last:border-r-0">
                  <div className="flex flex-wrap gap-1">
                    {m.outputModalities.map((mod) => (
                      <span
                        key={mod}
                        className="px-2 py-0.5 rounded-full bg-slate-100 text-ink-700 font-medium capitalize text-[10px]"
                      >
                        {mod}
                      </span>
                    ))}
                  </div>
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Mốc kiến thức', en: 'Knowledge Cutoff', zh: '知识截止时间' })}
              </td>
              {models.map((m) => (
                <td key={m.id} className="p-3.5 font-mono text-ink-600 border-r border-slate-100 last:border-r-0">
                  {m.knowledgeCutoff || '—'}
                </td>
              ))}
            </tr>

            {/* External Links */}
            <tr>
              <td className="p-3.5 font-semibold text-ink-700 bg-slate-50/50 sticky left-0 z-10 border-r border-slate-100">
                {tx({ vi: 'Liên kết gốc', en: 'Source Links', zh: '官方链接' })}
              </td>
              {models.map((m) => (
                <td key={m.id} className="p-3.5 border-r border-slate-100 last:border-r-0">
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`https://openrouter.ai/${m.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 font-semibold hover:underline"
                    >
                      <span>OpenRouter</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {m.huggingFaceId && (
                      <a
                        href={`https://huggingface.co/${m.huggingFaceId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-800 font-semibold hover:underline"
                      >
                        <span>HuggingFace</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};
