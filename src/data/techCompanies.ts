import { TechCompany } from '../types';
import type { SupportedLanguage } from '../core/i18n/i18nService';
import { techCompanyCategories } from './tech-companies/categories';
import { corporationsAndInfraCompanies } from './tech-companies/corporationsAndInfra';
import { softwareOutsourcingCompanies } from './tech-companies/softwareOutsourcing';
import { enterpriseSaasAndFintechCompanies } from './tech-companies/enterpriseSaasAndFintech';
import { aiSecurityAndDeepTechCompanies } from './tech-companies/aiSecurityAndDeepTech';
import { consumerGameEdtechAndGlobalRdCompanies } from './tech-companies/consumerGameEdtechAndGlobalRd';

export { techCompanyCategories };

export const techCompanies: TechCompany[] = [
  ...corporationsAndInfraCompanies,
  ...softwareOutsourcingCompanies,
  ...enterpriseSaasAndFintechCompanies,
  ...aiSecurityAndDeepTechCompanies,
  ...consumerGameEdtechAndGlobalRdCompanies,
];

export function getTechCompanyBySlug(slug: string): TechCompany | undefined {
  return techCompanies.find((c) => c.slug === slug);
}

export function getTechCompanyDisplayName(
  company: Pick<TechCompany, 'name' | 'nameEn' | 'nameZh'>,
  lang: SupportedLanguage
): string {
  if (lang === 'zh') return company.nameZh || company.nameEn || company.name;
  if (lang === 'en') return company.nameEn || company.name;
  return company.name;
}
