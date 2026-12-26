import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Cpu,
  Filter,
  Layers,
  RotateCcw,
  Sparkles,
  Wrench,
  Gauge,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n';

export type GuideTrackKey =
  | 'all'
  | 'automation'
  | 'office-research'
  | 'project'
  | 'starter'
  | 'safety';
export type GuideRunModeKey = 'offline' | 'cloud-free' | 'hybrid';
export type GuideDifficultyKey = 'beginner' | 'intermediate' | 'advanced';
export type GuideDurationKey = 'all' | 'short' | 'medium' | 'long';
export type GuideFeatureKey = 'slides' | 'pdf' | 'classroom' | 'troubleshoot';

export interface GuideFilterState {
  track: GuideTrackKey;
  runModes: GuideRunModeKey[];
  difficulties: GuideDifficultyKey[];
  duration: GuideDurationKey;
  features: GuideFeatureKey[];
  tools: string[];
}

export interface GuideFacetCounts {
  totalAll: number;
  track: Record<GuideTrackKey, number>;
  runModes: Record<GuideRunModeKey, number>;
  difficulties: Record<GuideDifficultyKey, number>;
  duration: Record<GuideDurationKey, number>;
  features: Record<GuideFeatureKey, number>;
  tools: Record<string, number>;
}

interface GuideFilterSidebarProps {
  state: GuideFilterState;
  facetCounts: GuideFacetCounts;
  activeFilterCount: number;
  allTools: string[];
  onUpdateState: (patch: Partial<GuideFilterState>) => void;
  onToggleArray: <K extends 'runModes' | 'difficulties' | 'features' | 'tools'>(
    key: K,
    value: GuideFilterState[K][number]
  ) => void;
  onClearAll: () => void;
}

interface AccordionSectionProps {
  title: string;
  icon: React.ReactNode;
  defaultOpen?: boolean;
  badgeCount?: number;
  children: React.ReactNode;
}

const AccordionSection: React.FC<AccordionSectionProps> = ({
  title,
  icon,
  defaultOpen = true,
  badgeCount = 0,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="pt-3.5 border-t border-slate-200/90 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between py-1 text-left group cursor-pointer"
      >
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-900 group-hover:text-brand-600 transition-colors">
          {icon}
          <span>{title}</span>
          {badgeCount > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-brand-100 text-brand-700 text-[10px] font-extrabold tabular-nums">
              {badgeCount}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-ink-400 transition-transform duration-150 ${
            open ? 'rotate-0' : '-rotate-90'
          }`}
        />
      </button>
      {open && <div className="mt-2.5">{children}</div>}
    </div>
  );
};

const TOOL_PREVIEW_COUNT = 8;

export const GuideFilterSidebar: React.FC<GuideFilterSidebarProps> = ({
  state,
  facetCounts,
  activeFilterCount,
  allTools,
  onUpdateState,
  onToggleArray,
  onClearAll,
}) => {
  const { tx } = useTranslation();
  const [showAllTools, setShowAllTools] = useState(false);

  const trackOptions: { key: GuideTrackKey; label: string }[] = [
    { key: 'all', label: tx({ vi: 'Tất cả bài hướng dẫn', en: 'All guides', zh: '全部指南' }) },
    { key: 'automation', label: tx({ vi: 'Tự động hóa quy trình', en: 'Workflow automation', zh: '流程自动化' }) },
    { key: 'office-research', label: tx({ vi: 'Văn phòng & Nghiên cứu', en: 'Office & Research', zh: '办公与研究' }) },
    { key: 'project', label: tx({ vi: 'Dự án Full-Flow', en: 'Full-Flow Project', zh: '完整项目实战' }) },
    { key: 'starter', label: tx({ vi: 'Nhập môn 30 phút', en: '30-min Starter', zh: '30 分钟入门' }) },
    { key: 'safety', label: tx({ vi: 'An toàn nền tảng', en: 'Safety Foundations', zh: '安全基础' }) },
  ];

  const runModeOptions: { key: GuideRunModeKey; label: string; desc: string }[] = [
    {
      key: 'offline',
      label: tx({ vi: 'Offline 100%', en: '100% Offline', zh: '100% 离线' }),
      desc: tx({ vi: 'Chạy ngay trên máy, bảo mật dữ liệu', en: 'Runs locally on device', zh: '本地运行，隐私安全' }),
    },
    {
      key: 'cloud-free',
      label: tx({ vi: 'Miễn phí Cloud', en: 'Free Cloud', zh: '免费云端' }),
      desc: tx({ vi: 'Dùng gói miễn phí trên mạng', en: 'Uses free cloud tiers', zh: '使用免费云服务' }),
    },
    {
      key: 'hybrid',
      label: tx({ vi: 'Kết hợp (Local + Cloud)', en: 'Hybrid (Local + Cloud)', zh: '混合模式' }),
      desc: tx({ vi: 'Cài local, kết nối dịch vụ ngoài', en: 'Local setup with cloud APIs', zh: '本地配置连接云服务' }),
    },
  ];

  const difficultyOptions: { key: GuideDifficultyKey; label: string }[] = [
    { key: 'beginner', label: tx({ vi: 'Mới bắt đầu', en: 'Beginner', zh: '入门' }) },
    { key: 'intermediate', label: tx({ vi: 'Trung bình', en: 'Intermediate', zh: '进阶' }) },
  ];

  const durationOptions: { key: GuideDurationKey; label: string }[] = [
    { key: 'all', label: tx({ vi: 'Mọi thời lượng', en: 'Any duration', zh: '不限时长' }) },
    { key: 'short', label: tx({ vi: 'Nhanh (≤ 20 phút)', en: 'Quick (≤ 20 min)', zh: '快速 (≤ 20 分钟)' }) },
    { key: 'medium', label: tx({ vi: 'Tiêu chuẩn (21–35 phút)', en: 'Standard (21–35 min)', zh: '标准 (21–35 分钟)' }) },
    { key: 'long', label: tx({ vi: 'Chuyên sâu (> 35 phút)', en: 'Deep dive (> 35 min)', zh: '深度 (> 35 分钟)' }) },
  ];

  const featureOptions: { key: GuideFeatureKey; label: string }[] = [
    { key: 'slides', label: tx({ vi: 'Có Slide tóm tắt', en: 'Has summary slides', zh: '含要点幻灯片' }) },
    { key: 'pdf', label: tx({ vi: 'Có tải PDF Offline', en: 'Has PDF downloads', zh: '含离线 PDF 下载' }) },
    { key: 'classroom', label: tx({ vi: 'Có chế độ Lớp học', en: 'Has classroom mode', zh: '含课堂模式' }) },
    { key: 'troubleshoot', label: tx({ vi: 'Có bảng tự gỡ rối', en: 'Has troubleshooting table', zh: '含排障对照表' }) },
  ];

  const visibleTools = showAllTools ? allTools : allTools.slice(0, TOOL_PREVIEW_COUNT);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/90">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-brand-600" />
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-ink-900">
            {tx({ vi: 'Bộ lọc hướng dẫn', en: 'Filter guides', zh: '筛选指南' })}
          </h2>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-bold tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700 hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{tx({ vi: 'Đặt lại', en: 'Reset', zh: '重置' })}</span>
          </button>
        )}
      </div>

      {/* 1. Chủ đề thực hành */}
      <AccordionSection
        title={tx({ vi: 'Chủ đề thực hành', en: 'Practice Track', zh: '实战主题' })}
        icon={<Layers className="w-3.5 h-3.5 text-brand-600" />}
        badgeCount={state.track !== 'all' ? 1 : 0}
      >
        <div className="space-y-1">
          {trackOptions.map((opt) => {
            const active = state.track === opt.key;
            const count = opt.key === 'all' ? facetCounts.totalAll : facetCounts.track[opt.key] || 0;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onUpdateState({ track: opt.key })}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-brand-50 text-brand-700 font-bold'
                    : 'text-ink-700 hover:bg-slate-50 font-medium'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                <span
                  className={`text-[11px] tabular-nums ml-2 ${
                    active ? 'text-brand-700 font-bold' : 'text-ink-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* 2. Môi trường chạy */}
      <AccordionSection
        title={tx({ vi: 'Môi trường chạy', en: 'Run Mode', zh: '运行环境' })}
        icon={<Cpu className="w-3.5 h-3.5 text-support-600" />}
        badgeCount={state.runModes.length}
      >
        <div className="space-y-1.5">
          {runModeOptions.map((opt) => {
            const checked = state.runModes.includes(opt.key);
            const count = facetCounts.runModes[opt.key] || 0;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onToggleArray('runModes', opt.key)}
                className={`w-full flex items-start justify-between gap-2 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                  checked
                    ? 'bg-support-50/70 border-support-100 text-ink-900'
                    : 'bg-white border-transparent hover:bg-slate-50 text-ink-700'
                }`}
              >
                <div className="flex items-start gap-2 min-w-0">
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                      checked
                        ? 'bg-brand-600 border-brand-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0">
                    <p className={`text-xs ${checked ? 'font-bold text-brand-800' : 'font-medium'}`}>
                      {opt.label}
                    </p>
                    <p className="text-[11px] text-ink-400 leading-tight">{opt.desc}</p>
                  </div>
                </div>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* 3. Mức độ */}
      <AccordionSection
        title={tx({ vi: 'Mức độ', en: 'Difficulty', zh: '难度级别' })}
        icon={<Gauge className="w-3.5 h-3.5 text-amber-600" />}
        badgeCount={state.difficulties.length}
      >
        <div className="space-y-1">
          {difficultyOptions.map((opt) => {
            const checked = state.difficulties.includes(opt.key);
            const count = facetCounts.difficulties[opt.key] || 0;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onToggleArray('difficulties', opt.key)}
                className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 text-xs transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 text-ink-700">
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center ${
                      checked
                        ? 'bg-brand-600 border-brand-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <span className={checked ? 'font-bold text-brand-700' : 'font-medium'}>
                    {opt.label}
                  </span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* 4. Thời lượng */}
      <AccordionSection
        title={tx({ vi: 'Thời lượng thực hành', en: 'Duration', zh: '实战时长' })}
        icon={<Clock className="w-3.5 h-3.5 text-brand-600" />}
        badgeCount={state.duration !== 'all' ? 1 : 0}
      >
        <div className="space-y-1">
          {durationOptions.map((opt) => {
            const active = state.duration === opt.key;
            const count =
              opt.key === 'all' ? facetCounts.totalAll : facetCounts.duration[opt.key] || 0;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onUpdateState({ duration: opt.key })}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-brand-50 text-brand-700 font-bold'
                    : 'text-ink-700 hover:bg-slate-50 font-medium'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? 'text-brand-700 font-bold' : 'text-ink-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* 5. Tiện ích đi kèm */}
      <AccordionSection
        title={tx({ vi: 'Tiện ích đi kèm', en: 'Included Extras', zh: '配套工具' })}
        icon={<Sparkles className="w-3.5 h-3.5 text-emerald-600" />}
        badgeCount={state.features.length}
      >
        <div className="space-y-1">
          {featureOptions.map((opt) => {
            const checked = state.features.includes(opt.key);
            const count = facetCounts.features[opt.key] || 0;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onToggleArray('features', opt.key)}
                className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 text-xs transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 text-ink-700">
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center ${
                      checked
                        ? 'bg-brand-600 border-brand-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <span className={checked ? 'font-bold text-brand-700' : 'font-medium'}>
                    {opt.label}
                  </span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* 6. Công cụ sử dụng */}
      <AccordionSection
        title={tx({ vi: 'Công cụ sử dụng', en: 'Tools Used', zh: '涉及工具' })}
        icon={<Wrench className="w-3.5 h-3.5 text-slate-600" />}
        defaultOpen={false}
        badgeCount={state.tools.length}
      >
        <div className="space-y-1">
          {visibleTools.map((tool) => {
            const checked = state.tools.includes(tool);
            const count = facetCounts.tools[tool] || 0;
            return (
              <button
                key={tool}
                type="button"
                onClick={() => onToggleArray('tools', tool)}
                className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 text-xs transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 text-ink-700 min-w-0">
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-brand-600 border-brand-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <span className={`truncate ${checked ? 'font-bold text-brand-700' : 'font-medium'}`}>
                    {tool}
                  </span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums ml-2 shrink-0">{count}</span>
              </button>
            );
          })}
          {allTools.length > TOOL_PREVIEW_COUNT && (
            <button
              type="button"
              onClick={() => setShowAllTools((s) => !s)}
              className="mt-1.5 px-2 text-[11px] font-semibold text-brand-600 hover:underline cursor-pointer"
            >
              {showAllTools
                ? tx({ vi: 'Thu gọn', en: 'Show less', zh: '收起' })
                : tx({
                    vi: `Xem thêm (${allTools.length - TOOL_PREVIEW_COUNT})`,
                    en: `Show more (${allTools.length - TOOL_PREVIEW_COUNT})`,
                    zh: `查看更多 (${allTools.length - TOOL_PREVIEW_COUNT})`,
                  })}
            </button>
          )}
        </div>
      </AccordionSection>
    </div>
  );
};
