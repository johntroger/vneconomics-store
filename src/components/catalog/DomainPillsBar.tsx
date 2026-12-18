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
import { useTranslation, getLocalizedDomain } from '../../core/i18n';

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
  const { lang, tx } = useTranslation();

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-3 shadow-2xs space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-ink-600">
          {tx({
            vi: 'Lọc theo Lĩnh vực / Ngành nghề',
            en: 'Filter by Industry / Domain',
            zh: '按行业与工作领域筛选',
          })}
        </span>
        {selectedDomain && (
          <button
            type="button"
            onClick={() => onSelectDomain('')}
            className="text-[11px] font-semibold text-brand-600 hover:underline"
          >
            {tx({ vi: 'Xem tất cả lĩnh vực', en: 'All domains', zh: '查看全部领域' })}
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
          <span>{tx({ vi: 'Tất cả', en: 'All', zh: '全部' })}</span>
          <span
            className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
              selectedDomain === '' ? 'bg-white/20 text-white' : 'bg-slate-200/70 text-ink-600'
            }`}
          >
            {totalCount}
          </span>
        </button>

        {DOMAIN_OPTIONS.map((dom) => {
          const loc = getLocalizedDomain(dom, lang);
          const active = selectedDomain === dom.key;
          const count = domainCounts[dom.key] || 0;
          return (
            <button
              key={dom.key}
              type="button"
              title={loc.description}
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
              <span>{loc.shortLabel}</span>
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
