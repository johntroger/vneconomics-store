import { TechCompany } from '../types';
import type { SupportedLanguage } from '../core/i18n/i18nService';
import { techCompanyCategories } from './tech-companies/categories';
import { corporationsAndInfraCompanies } from './tech-companies/corporationsAndInfra';
import { softwareOutsourcingCompanies } from './tech-companies/softwareOutsourcing';
import { enterpriseSaasAndFintechCompanies } from './tech-companies/enterpriseSaasAndFintech';
import { aiSecurityAndDeepTechCompanies } from './tech-companies/aiSecurityAndDeepTech';
import { consumerGameEdtechAndGlobalRdCompanies } from './tech-companies/consumerGameEdtechAndGlobalRd';
import { batch2OutsourcingNorthCompanies } from './tech-companies/batch2OutsourcingNorth';
import { batch2OutsourcingSouthCentralCompanies } from './tech-companies/batch2OutsourcingSouthCentral';
import { batch2EnterpriseSaasErpCompanies } from './tech-companies/batch2EnterpriseSaasErp';
import { batch2CloudTelecomSystemIntCompanies } from './tech-companies/batch2CloudTelecomSystemInt';
import { batch2FintechInsurtechCompanies } from './tech-companies/batch2FintechInsurtech';
import { batch2AiDataCybersecurityCompanies } from './tech-companies/batch2AiDataCybersecurity';
import { batch2ConsumerEdtechHealthPropCompanies } from './tech-companies/batch2ConsumerEdtechHealthProp';
import { batch2GameWeb3HardwareRdCompanies } from './tech-companies/batch2GameWeb3HardwareRd';

export { techCompanyCategories };

export const techCompanies: TechCompany[] = [
  ...corporationsAndInfraCompanies,
  ...softwareOutsourcingCompanies,
  ...enterpriseSaasAndFintechCompanies,
  ...aiSecurityAndDeepTechCompanies,
  ...consumerGameEdtechAndGlobalRdCompanies,
  ...batch2OutsourcingNorthCompanies,
  ...batch2OutsourcingSouthCentralCompanies,
  ...batch2EnterpriseSaasErpCompanies,
  ...batch2CloudTelecomSystemIntCompanies,
  ...batch2FintechInsurtechCompanies,
  ...batch2AiDataCybersecurityCompanies,
  ...batch2ConsumerEdtechHealthPropCompanies,
  ...batch2GameWeb3HardwareRdCompanies,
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
