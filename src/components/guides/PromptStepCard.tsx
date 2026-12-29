import React, { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Eye,
  LifeBuoy,
  MousePointerClick,
  Terminal,
  Wrench,
} from 'lucide-react';
import { GuideStepDetail } from '../../types';
import type { InlineLinkMatch } from '../../types/pageData';
import { resolveGuideTemplate } from '../../data/guides';
import { GuideCopyButton } from './GuideCopyButton';
import { InlineLinkedText } from '../InlineLinkedText';
import { useTranslation } from '../../core/i18n';

interface PromptStepCardProps {
  step: GuideStepDetail;
  stepIndex: number;
  isDone: boolean;
  onToggleDone: () => void;
  classroomMode: boolean;
  mssv: string;
  projectPrefix?: string;
  inlineLinks?: InlineLinkMatch[];
  usedInlineHrefs?: Set<string>;
}

export const PromptStepCard: React.FC<PromptStepCardProps> = ({
  step,
  stepIndex,
  isDone,
  onToggleDone,
  classroomMode,
  mssv,
  projectPrefix,
  inlineLinks,
  usedInlineHrefs,
}) => {
  const { tx } = useTranslation();
  const [troubleOpen, setTroubleOpen] = useState(false);

  const resolvedPrompt = step.promptTemplate
    ? resolveGuideTemplate(step.promptTemplate, { classroomMode, mssv, projectPrefix })
    : '';

  const targetMeta =
    step.targetInput === 'powershell'
      ? {
          label: tx({
            vi: 'Dán vào PowerShell (Không dán vào AI)',
            en: 'Paste into PowerShell (Not AI chat)',
            zh: '粘贴到 PowerShell（请勿粘贴进 AI 对话框）',
          }),
          badgeClass: 'bg-slate-900 text-white',
        }
      : step.targetInput === 'manual'
      ? {
          label: tx({
            vi: 'Thao tác trực tiếp trên máy / trình duyệt',
            en: 'Perform manually on PC / browser',
            zh: '直接在电脑或浏览器中手动操作',
          }),
          badgeClass: 'bg-amber-100 text-amber-900 border border-amber-300',
        }
      : {
          label: tx({
            vi: 'Dán vào ô chat Agent (Antigravity / AI)',
            en: 'Paste into Agent Chat (Antigravity / AI)',
            zh: '粘贴到 Agent 对话框 (Antigravity / AI)',
          }),
          badgeClass: 'bg-support-50 text-support-700 border border-support-100',
        };

  return (
    <section
      id={`step-${stepIndex + 1}`}
      className={`bg-white rounded-2xl border p-5 sm:p-7 transition-all shadow-soft space-y-5 ${
        isDone ? 'border-emerald-300 bg-emerald-50/10' : 'border-slate-200/90'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-brand-600 text-white text-xs font-bold">
              {tx({
                vi: `Bước ${step.stepNumber}`,
                en: `Step ${step.stepNumber}`,
                zh: `步骤 ${step.stepNumber}`,
              })}
            </span>
            <span className="text-xs font-semibold text-ink-500">{step.phase}</span>
            <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${targetMeta.badgeClass}`}>
              {targetMeta.label}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-ink-900">{step.title}</h3>
        </div>

        <button
          type="button"
          onClick={onToggleDone}
          className={`no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
            isDone
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-slate-50 text-ink-700 border-slate-200 hover:border-emerald-400'
          }`}
        >
          {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
          <span>
            {isDone
              ? tx({ vi: 'Đã xong bước này', en: 'Step completed', zh: '已完成此步' })
              : tx({ vi: 'Đánh dấu đã xong', en: 'Mark as done', zh: '标记为已完成' })}
          </span>
        </button>
      </div>

      {/* Prompt / Command Block */}
      {resolvedPrompt && (
        <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-950 text-slate-100">
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-semibold text-slate-200">
                {step.promptTitle || tx({ vi: 'Nội dung sao chép', en: 'Prompt to copy', zh: '可复制内容' })}
              </span>
              {step.formulaTags && (
                <div className="hidden sm:flex items-center gap-1 ml-1">
                  {step.formulaTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-medium text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <GuideCopyButton
              text={resolvedPrompt}
              label={tx({ vi: 'Copy nguyên văn', en: 'Copy exact text', zh: '一键复制原文' })}
              className="no-print"
            />
          </div>
          <pre className="p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap overflow-x-auto">
            {resolvedPrompt}
          </pre>
        </div>
      )}

      {/* 4 Signals Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-brand-50/60 border border-brand-200/80 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-brand-800">
            <Terminal className="w-3.5 h-3.5" />
            <span>{tx({ vi: '1. Gõ / Chuẩn bị', en: '1. Input / Prep', zh: '1. 输入 / 准备' })}</span>
          </div>
          <p className="text-xs text-ink-700 leading-relaxed">
            <InlineLinkedText
              text={step.inputSummary}
              links={inlineLinks}
              usedHrefs={usedInlineHrefs}
              maxInBlock={1}
            />
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-support-50/70 border border-support-100 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-support-700">
            <Bot className="w-3.5 h-3.5" />
            <span>{tx({ vi: '2. Agent sẽ làm', en: '2. Agent Actions', zh: '2. Agent 执行' })}</span>
          </div>
          <p className="text-xs text-ink-700 leading-relaxed">
            <InlineLinkedText
              text={step.agentActions}
              links={inlineLinks}
              usedHrefs={usedInlineHrefs}
              maxInBlock={1}
            />
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-800">
            <MousePointerClick className="w-3.5 h-3.5" />
            <span>{tx({ vi: '3. Bạn thao tác', en: '3. Your Actions', zh: '3. 人工确认' })}</span>
          </div>
          <p className="text-xs text-ink-700 leading-relaxed">{step.humanActions}</p>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
            <Eye className="w-3.5 h-3.5" />
            <span>{tx({ vi: '4. Xong khi thấy', en: '4. Done Signal', zh: '4. 完成标志' })}</span>
          </div>
          <p className="text-xs text-ink-700 leading-relaxed">{step.doneSignal}</p>
        </div>
      </div>

      {/* Commands Seen */}
      {step.commandsSeen && step.commandsSeen.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-500">
          <span className="font-semibold text-ink-700">
            {tx({ vi: 'Lệnh sẽ thấy:', en: 'Commands seen:', zh: '将会看到的命令:' })}
          </span>
          {step.commandsSeen.map((cmd) => (
            <code
              key={cmd}
              className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-ink-800"
            >
              {resolveGuideTemplate(cmd, { classroomMode, mssv, projectPrefix })}
            </code>
          ))}
        </div>
      )}

      {/* Safety Alert */}
      {step.safetyAlert && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>{tx({ vi: 'Lưu ý an toàn:', en: 'Safety Note:', zh: '安全提示:' })}</strong> {step.safetyAlert}
          </p>
        </div>
      )}

      {/* Troubleshooting & Fallback Drawer */}
      {(step.troubleshooting?.length || step.fallbackRoute) && (
        <div className="border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setTroubleOpen((o) => !o)}
            className="no-print inline-flex items-center gap-2 text-xs font-bold text-ink-700 hover:text-brand-700 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5 text-amber-600" />
            <span>
              {tx({
                vi: `Kẹt ở bước ${step.stepNumber}? Xem ${step.troubleshooting?.length || 0} lỗi hay gặp & Lối thoát dự phòng`,
                en: `Stuck at step ${step.stepNumber}? View ${step.troubleshooting?.length || 0} common fixes & Fallback route`,
                zh: `卡在步骤 ${step.stepNumber}？查看 ${step.troubleshooting?.length || 0} 个常见排错与备用方案`,
              })}
            </span>
            {troubleOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <div className={`${troubleOpen ? 'block' : 'hidden print:block'} mt-4 space-y-4`}>
            {step.troubleshooting && step.troubleshooting.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-ink-700 border-b border-slate-200">
                    <tr>
                      <th className="p-3 font-bold">
                        {tx({
                          vi: 'Bạn thấy (Giữ chữ tiếng Anh gốc)',
                          en: 'Symptom (Exact Error)',
                          zh: '报错现象（保留英文原文）',
                        })}
                      </th>
                      <th className="p-3 font-bold">{tx({ vi: 'Nguyên nhân', en: 'Cause', zh: '原因' })}</th>
                      <th className="p-3 font-bold">{tx({ vi: 'Cách gỡ', en: 'Fix', zh: '解决方法' })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {step.troubleshooting.map((err, i) => {
                      const resolvedFix = err.fixPrompt
                        ? resolveGuideTemplate(err.fixPrompt, { classroomMode, mssv, projectPrefix })
                        : '';
                      return (
                        <tr key={i} className="align-top">
                          <td className="p-3 font-mono text-rose-700 font-semibold">{err.symptom}</td>
                          <td className="p-3 text-ink-600">{err.cause}</td>
                          <td className="p-3 text-ink-800 space-y-2">
                            <p>{err.fix}</p>
                            {resolvedFix && (
                              <div className="flex items-center justify-between gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                                <code className="font-mono text-[11px] text-ink-900">“{resolvedFix}”</code>
                                <GuideCopyButton
                                  text={resolvedFix}
                                  label={tx({ vi: 'Copy', en: 'Copy', zh: '复制' })}
                                  className="no-print shrink-0"
                                />
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {step.fallbackRoute && (
              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <LifeBuoy className="w-4 h-4 text-amber-700" />
                  <span>
                    {tx({
                      vi: 'Lối thoát dự phòng (Đi vòng để không bị bỏ lại)',
                      en: 'Fallback Route (Keep moving without getting blocked)',
                      zh: '备用方案（绕过障碍继续推进）',
                    })}
                  </span>
                </div>
                <p className="text-ink-800 leading-relaxed">
                  <strong>{tx({ vi: 'Cách đi vòng:', en: 'Workaround:', zh: '替代做法:' })}</strong>{' '}
                  {resolveGuideTemplate(step.fallbackRoute.action, { classroomMode, mssv, projectPrefix })}
                </p>
                <p className="text-ink-600">
                  <strong>{tx({ vi: 'Đánh đổi:', en: 'Tradeoff:', zh: '权衡说明:' })}</strong>{' '}
                  {step.fallbackRoute.tradeoff}
                </p>
                {step.fallbackRoute.prompt && (
                  <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-amber-200">
                    <code className="font-mono text-[11px] text-ink-900">
                      {resolveGuideTemplate(step.fallbackRoute.prompt, { classroomMode, mssv, projectPrefix })}
                    </code>
                    <GuideCopyButton
                      text={resolveGuideTemplate(step.fallbackRoute.prompt, { classroomMode, mssv, projectPrefix })}
                      label={tx({ vi: 'Copy', en: 'Copy', zh: '复制' })}
                      className="no-print shrink-0"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
