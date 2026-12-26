import { Guide, GuideTroubleItem } from '../types';
import { mocCafeAntigravityGuide } from './guides/moc-cafe-antigravity';
import { n8nWorkflowGuide } from './guides/n8n-workflow-automation';
import { documentMarkdownGuide } from './guides/document-markdown-automation';
import { ollamaOfflineGuide } from './guides/ollama-offline-ai';
import { officeBatch1Guides } from './guides/office-batch-1';
import { batch2Guides } from './guides/office-learning-batch-2';
import { batch3Guides } from './guides/learning-research-batch-3';
import { batch4Guides } from './guides/research-data-batch-4';
import { batch5Guides } from './guides/teaching-assessment-batch-5';
import { mocStudioGuides } from './guides/moc-studio-guides';
import { safetyFoundationGuide } from './guides/safety-foundation';
import { getLanguage, type SupportedLanguage } from '../core/i18n/i18nService';
import { getLocalizedGuides } from '../core/i18n/localeDataService';

export const guides: Guide[] = [
  mocCafeAntigravityGuide,
  n8nWorkflowGuide,
  documentMarkdownGuide,
  ollamaOfflineGuide,
  ...officeBatch1Guides,
  ...batch2Guides,
  ...batch3Guides,
  ...batch4Guides,
  ...batch5Guides,
  ...mocStudioGuides,
  safetyFoundationGuide,
];

export interface GuidePromptEntry {
  id: string;
  guideSlug: string;
  guideTitle: string;
  stepNumber: string;
  title: string;
  targetInput: 'agent-chat' | 'powershell' | 'browser-agent' | 'manual';
  template: string;
  formulaTags?: string[];
  projectPrefix?: string;
}

export interface GuideTroubleEntry extends GuideTroubleItem {
  guideSlug: string;
  guideTitle: string;
  stepNumber: string;
  stepTitle: string;
}

export function getAllGuidePrompts(lang: SupportedLanguage = getLanguage()): GuidePromptEntry[] {
  const localizedGuides = getLocalizedGuides(guides, lang);
  const checkLabel = lang === 'en' ? 'Self-check' : lang === 'zh' ? '自检' : 'Kiểm tra';
  const stepPrefix = lang === 'en' ? 'Step ' : lang === 'zh' ? '步骤 ' : 'Bước ';
  const rescueLabel = lang === 'en' ? 'Rescue' : lang === 'zh' ? '急救' : 'Cứu hộ';

  const entries: GuidePromptEntry[] = [];
  for (const guide of localizedGuides) {
    if (guide.selfCheckPrompt) {
      entries.push({
        id: `${guide.slug}-self-check`,
        guideSlug: guide.slug,
        guideTitle: guide.title,
        stepNumber: checkLabel,
        title: guide.selfCheckPrompt.badge,
        targetInput: 'agent-chat',
        template: guide.selfCheckPrompt.template,
        projectPrefix: guide.projectPrefix,
      });
    }
    for (const step of guide.stepDetails || []) {
      if (step.promptTemplate) {
        entries.push({
          id: `${guide.slug}-${step.stepNumber}`,
          guideSlug: guide.slug,
          guideTitle: guide.title,
          stepNumber: `${stepPrefix}${step.stepNumber}`,
          title: step.promptTitle || step.title,
          targetInput: step.targetInput,
          template: step.promptTemplate,
          formulaTags: step.formulaTags,
          projectPrefix: guide.projectPrefix,
        });
      }
    }
    for (const rescue of guide.rescuePrompts || []) {
      entries.push({
        id: `${guide.slug}-${rescue.id}`,
        guideSlug: guide.slug,
        guideTitle: guide.title,
        stepNumber: rescueLabel,
        title: rescue.title,
        targetInput: 'agent-chat',
        template: rescue.template,
        projectPrefix: guide.projectPrefix,
      });
    }
  }
  return entries;
}

export function getAllTroubleshootingItems(
  lang: SupportedLanguage = getLanguage()
): GuideTroubleEntry[] {
  const localizedGuides = getLocalizedGuides(guides, lang);
  const stepPrefix = lang === 'en' ? 'Step ' : lang === 'zh' ? '步骤 ' : 'Bước ';
  const pluginLabel =
    lang === 'en' ? 'Plugin / Add-on' : lang === 'zh' ? '插件 / 扩展' : 'Plugin / Mở rộng';

  const entries: GuideTroubleEntry[] = [];
  for (const guide of localizedGuides) {
    for (const step of guide.stepDetails || []) {
      for (const item of step.troubleshooting || []) {
        entries.push({
          ...item,
          guideSlug: guide.slug,
          guideTitle: guide.title,
          stepNumber: `${stepPrefix}${step.stepNumber}`,
          stepTitle: step.title,
        });
      }
    }
    for (const mod of guide.optionalModules || []) {
      for (const item of mod.troubleshooting || []) {
        entries.push({
          ...item,
          guideSlug: guide.slug,
          guideTitle: guide.title,
          stepNumber: pluginLabel,
          stepTitle: mod.title,
        });
      }
    }
  }
  return entries;
}

export interface GuideDownloadEntry {
  title: string;
  description: string;
  fileName: string;
  url: string;
  sizeLabel: string;
  format: 'PDF';
  pagesLabel: string;
  guideSlug: string;
  guideTitle: string;
}

export function getAllGuideDownloads(
  lang: SupportedLanguage = getLanguage()
): GuideDownloadEntry[] {
  const localizedGuides = getLocalizedGuides(guides, lang);
  const list: GuideDownloadEntry[] = [];
  for (const guide of localizedGuides) {
    for (const d of guide.downloads || []) {
      list.push({
        ...d,
        guideSlug: guide.slug,
        guideTitle: guide.title,
      });
    }
  }
  return list;
}

export function resolveGuideTemplate(
  template: string,
  options: { classroomMode: boolean; mssv: string; projectPrefix?: string }
): string {
  const prefix = options.projectPrefix || 'moc-shop';
  const cleanMssv = options.mssv.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  const projectName = options.classroomMode
    ? cleanMssv
      ? `${prefix}-${cleanMssv}`
      : `${prefix}-[MSSV]`
    : `${prefix}-demo`;

  return template
    .replace(/\[PROJECT_NAME\]/g, projectName)
    .replace(/\[PROJECT_DIR\]/g, projectName)
    .replace(/\[MSSV\]/g, options.classroomMode ? cleanMssv || '[MSSV]' : 'demo');
}
