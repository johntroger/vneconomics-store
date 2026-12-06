import React from 'react';
import {
  Landmark,
  Megaphone,
  Palette,
  Film,
  GraduationCap,
  Briefcase,
  BarChart3,
  HeartPulse,
  Code2,
  Truck,
  Layers,
} from 'lucide-react';
import { DOMAIN_OPTIONS, DomainInfo, DomainKey } from '../../utils/domainClassifier';

interface DomainPillsBarProps {
  selectedDomain: DomainKey | '';
  domainCounts: Record<DomainKey, number>;
  totalCount: number;
  onSelectDomain: (domain: DomainKey | '') => void;
}

function renderDomainIcon(iconName: DomainInfo['iconName'], active: boolean) {
  const cls = `w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-brand-600'}`;
  switch (iconName) {
    case 'Landmark':
      return <Landmark className={cls} />;
    case 'Megaphone':
      return <Megaphone className={cls} />;
    case 'Palette':
      return <Palette className={cls} />;
    case 'Film':
      return <Film className={cls} />;
    case 'GraduationCap':
      return <GraduationCap className={cls} />;
    case 'Briefcase':
      return <Briefcase className={cls} />;
    case 'BarChart3':
      return <BarChart3 className={cls} />;
    case 'HeartPulse':
      return <HeartPulse className={cls} />;
    case 'Code2':
      return <Code2 className={cls} />;
    case 'Truck':
      return <Truck className={cls} />;
  }
}

export const DomainPillsBar: React.FC<DomainPillsBarProps> = ({
  selectedDomain,
  domainCounts,
  totalCount,
  onSelectDomain,
}) => {
  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-3 shadow-2xs space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-ink-600">
          Lọc theo Lĩnh vực / Ngành nghề
        </span>
        {selectedDomain && (
          <button
            type="button"
            onClick={() => onSelectDomain('')}
            className="text-[11px] font-semibold text-brand-600 hover:underline"
          >
            Xem tất cả lĩnh vực
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => onSelectDomain('')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap shrink-0 ${
            selectedDomain === ''
              ? 'bg-ink-900 text-white border-ink-900 shadow-xs'
              : 'bg-slate-50 text-ink-700 border-slate-200 hover:border-brand-300 hover:bg-brand-50'
          }`}
        >
          <Layers className={`w-3.5 h-3.5 ${selectedDomain === '' ? 'text-white' : 'text-ink-500'}`} />
          <span>Tất cả</span>
          <span
            className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
              selectedDomain === '' ? 'bg-white/20 text-white' : 'bg-slate-200/70 text-ink-600'
            }`}
          >
            {totalCount}
          </span>
        </button>

        {DOMAIN_OPTIONS.map((dom) => {
          const active = selectedDomain === dom.key;
          const count = domainCounts[dom.key] || 0;
          return (
            <button
              key={dom.key}
              type="button"
              title={dom.description}
              onClick={() => onSelectDomain(active ? '' : dom.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                  : count === 0
                  ? 'bg-slate-50 text-ink-400 border-slate-200 opacity-50'
                  : 'bg-slate-50 text-ink-700 border-slate-200 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700'
              }`}
            >
              {renderDomainIcon(dom.iconName, active)}
              <span>{dom.shortLabel}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-200/70 text-ink-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
