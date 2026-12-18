import React from 'react';
import { Sparkles } from 'lucide-react';
import { QUICK_PRESETS, QuickPreset, CatalogFilterState } from '../../hooks/useResourceCatalog';
import { useTranslation, getPresetLabel, getPresetDesc } from '../../core/i18n';

interface QuickPresetsBarProps {
  state: CatalogFilterState;
  onApplyPreset: (preset: QuickPreset) => void;
}

export const QuickPresetsBar: React.FC<QuickPresetsBarProps> = ({ state, onApplyPreset }) => {
  const { lang, tx } = useTranslation();

  const isPresetActive = (preset: QuickPreset): boolean => {
    const a = preset.apply;
    if (a.category && state.category !== a.category) return false;
    if (a.platforms && a.platforms.length > 0) {
      if (!a.platforms.every((p) => state.platforms.includes(p))) return false;
    }
    if (a.subTags && a.subTags.length > 0) {
      if (!a.subTags.every((t) => state.subTags.includes(t))) return false;
    }
    if (a.minStars && state.minStars < a.minStars) return false;
    return Boolean(
      (a.category && state.category === a.category) ||
        (a.platforms && a.platforms.length > 0 && a.platforms.every((p) => state.platforms.includes(p))) ||
        (a.subTags && a.subTags.length > 0 && a.subTags.every((t) => state.subTags.includes(t)))
    );
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 shadow-2xs flex items-center gap-2 overflow-x-auto no-scrollbar">
      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-ink-500 shrink-0 pr-1">
        <Sparkles className="w-3.5 h-3.5 text-brand-600" />
        <span>{tx({ vi: 'Gợi ý nhanh:', en: 'Quick picks:', zh: '快捷筛选:' })}</span>
      </span>
      <div className="flex items-center gap-1.5 shrink-0">
        {QUICK_PRESETS.map((preset) => {
          const active = isPresetActive(preset);
          return (
            <button
              key={preset.id}
              type="button"
              title={getPresetDesc(preset.id, preset.description, lang)}
              onClick={() => onApplyPreset(preset)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap border ${
                active
                  ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                  : 'bg-slate-50 text-ink-700 border-slate-200 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700'
              }`}
            >
              {getPresetLabel(preset.id, preset.label, lang)}
            </button>
          );
        })}
      </div>
    </div>
  );
};
