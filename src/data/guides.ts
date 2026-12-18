import { Guide, GuideTroubleItem } from '../types';
import { mocCafeAntigravityGuide } from './guides/moc-cafe-antigravity';
import { mocStudioGuides } from './guides/moc-studio-guides';
import { safetyFoundationGuide } from './guides/safety-foundation';

export const guides: Guide[] = [
  mocCafeAntigravityGuide,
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

export function getAllGuidePrompts(): GuidePromptEntry[] {
  const entries: GuidePromptEntry[] = [];
  for (const guide of guides) {
    if (guide.selfCheckPrompt) {
      entries.push({
        id: `${guide.slug}-self-check`,
        guideSlug: guide.slug,
        guideTitle: guide.title,
        stepNumber: 'Kiểm tra',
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
          stepNumber: `Bước ${step.stepNumber}`,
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
        stepNumber: 'Cứu hộ',
        title: rescue.title,
        targetInput: 'agent-chat',
        template: rescue.template,
        projectPrefix: guide.projectPrefix,
      });
    }
  }
  return entries;
}

export function getAllTroubleshootingItems(): GuideTroubleEntry[] {
  const entries: GuideTroubleEntry[] = [];
  for (const guide of guides) {
    for (const step of guide.stepDetails || []) {
      for (const item of step.troubleshooting || []) {
        entries.push({
          ...item,
          guideSlug: guide.slug,
          guideTitle: guide.title,
          stepNumber: `Bước ${step.stepNumber}`,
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
          stepNumber: 'Plugin / Mở rộng',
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

export function getAllGuideDownloads(): GuideDownloadEntry[] {
  const list: GuideDownloadEntry[] = [];
  for (const guide of guides) {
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
