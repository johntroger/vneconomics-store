import React from 'react';
import { Link } from 'react-router-dom';
import { RESOURCE_COUNT } from 'virtual:vne-stats';
import { TECH_COMPANY_COUNT } from '../data/tech-companies/summary';
import { Github, ShieldCheck, Heart, UserCheck } from 'lucide-react';
import { useTranslation, getBrandName, formatNumberLocalized } from '../core/i18n';

export const Footer: React.FC = () => {
  const { lang, t } = useTranslation();
  const brandName = getBrandName(lang);
  const totalFormatted = formatNumberLocalized(RESOURCE_COUNT, lang);
  const techCountFormatted = formatNumberLocalized(TECH_COMPANY_COUNT, lang);

  return (
    <footer className="bg-white border-t border-slate-200 mt-20">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center p-0.5 shadow-sm overflow-hidden">
                <img
                  src="/logo.png"
                  alt={`Vneconomics - ${brandName}`}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-lg font-bold tracking-tight text-ink-900">{brandName}</span>
            </Link>
            <div className="pt-0.5">
              <Link
                to="/founder"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
              >
                <UserCheck className="w-4 h-4" />
                <span>{t('footer.founderLine')}</span>
              </Link>
            </div>
            <p className="text-sm text-ink-500 max-w-md leading-relaxed">
              {t('footer.brandDesc')}
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a
                href="https://github.com/johntroger/vneconomics-store"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-700 hover:text-brand-600 transition-colors"
              >
                <Github className="w-4 h-4" />
                <span>{t('footer.openSourceGithub')}</span>
              </a>
              <span className="text-slate-300">•</span>
              <Link
                to="/tieu-chi"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-700 hover:text-brand-600 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{t('footer.selectionCriteria')}</span>
              </Link>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-400 mb-4">
              {t('footer.navHeading')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-ink-600 hover:text-brand-600 transition-colors">
                  {t('common.home')}
                </Link>
              </li>
              <li>
                <Link to="/tai-nguyen" className="text-ink-600 hover:text-brand-600 transition-colors">
                  {t('footer.allResourcesLink', { count: totalFormatted })}
                </Link>
              </li>
              <li>
                <Link to="/san-cong-ty" className="text-indigo-700 font-semibold hover:text-indigo-800 hover:underline transition-colors">
                  {t('footer.techHubLink', { count: techCountFormatted })}
                </Link>
              </li>
              <li>
                <Link to="/thi-truong-ai" className="text-emerald-700 font-semibold hover:text-emerald-800 hover:underline transition-colors">
                  {t('footer.aiMarketLink')}
                </Link>
              </li>
              <li>
                <Link to="/huong-dan" className="text-ink-600 hover:text-brand-600 transition-colors">
                  {t('common.guides')}
                </Link>
              </li>
              <li>
                <Link to="/tieu-chi" className="text-ink-600 hover:text-brand-600 transition-colors">
                  {t('footer.editorialCriteriaLink')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Core Values */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-400 mb-4">
              {t('footer.commitmentsHeading')}
            </h3>
            <ul className="space-y-2.5 text-xs text-ink-500 leading-normal">
              <li>{t('footer.commit1')}</li>
              <li>{t('footer.commit2')}</li>
              <li>{t('footer.commit3')}</li>
              <li>{t('footer.commit4')}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-400">
          <div className="space-y-1.5 text-center sm:text-left">
            <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
            <p>
              {t('footer.licensePrefix')}{' '}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noopener noreferrer license"
                className="font-semibold text-ink-600 hover:text-brand-600 underline underline-offset-2 transition-colors"
              >
                {t('footer.licenseName')}
              </a>{' '}
              {t('footer.licenseSuffix')}
            </p>
          </div>
          <p className="flex items-center gap-1 shrink-0">
            {t('footer.builtWith')}{' '}
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />{' '}
            {t('footer.builtTech')}
          </p>
        </div>
      </div>
    </footer>
  );
};
