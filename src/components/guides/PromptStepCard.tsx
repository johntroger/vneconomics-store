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
import { resolveGuideTemplate } from '../../data/guides';
import { GuideCopyButton } from './GuideCopyButton';

interface PromptStepCardProps {
  step: GuideStepDetail;
  stepIndex: number;
  isDone: boolean;
  onToggleDone: () => void;
  classroomMode: boolean;
  mssv: string;
  projectPrefix?: string;
}

export const PromptStepCard: React.FC<PromptStepCardProps> = ({
  step,
  stepIndex,
  isDone,
  onToggleDone,
  classroomMode,
  mssv,
  projectPrefix,
}) => {
  const [troubleOpen, setTroubleOpen] = useState(false);

  const resolvedPrompt = step.promptTemplate
    ? resolveGuideTemplate(step.promptTemplate, { classroomMode, mssv, projectPrefix })
    : '';

  const targetMeta =
    step.targetInput === 'powershell'
      ? {
          label: 'Dán vào PowerShell (Không dán vào AI)',
          badgeClass: 'bg-slate-900 text-white',
        }
      : step.targetInput === 'manual'
      ? {
          label: 'Thao tác trực tiếp trên máy / trình duyệt',
          badgeClass: 'bg-amber-100 text-amber-900 border border-amber-300',
        }
      : {
          label: 'Dán vào ô chat Agent (Antigravity / AI)',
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
              Bước {step.stepNumber}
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
          <span>{isDone ? 'Đã xong bước này' : 'Đánh dấu đã xong'}</span>
        </button>
      </div>

      {/* Prompt / Command Block */}
      {resolvedPrompt && (
        <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-950 text-slate-100">
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-semibold text-slate-200">
                {step.promptTitle || 'Nội dung sao chép'}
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
              label="Copy nguyên văn"
              className="no-print"
            />
          </div>
          <pre className="p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap overflow-x-auto">
            {resolvedPrompt}
          </pre>
        </div>
      )}

      {/* 4 Signals Grid (Gõ · Agent · Bạn · Thấy) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-brand-50/60 border border-brand-200/80 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-brand-800">
            <Terminal className="w-3.5 h-3.5" />
            <span>1. Gõ / Chuẩn bị</span>
          </div>
          <p className="text-xs text-ink-700 leading-relaxed">{step.inputSummary}</p>
        </div>

        <div className="p-3.5 rounded-xl bg-support-50/70 border border-support-100 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-support-700">
            <Bot className="w-3.5 h-3.5" />
            <span>2. Agent sẽ làm</span>
          </div>
          <p className="text-xs text-ink-700 leading-relaxed">{step.agentActions}</p>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-800">
            <MousePointerClick className="w-3.5 h-3.5" />
            <span>3. Bạn thao tác</span>
          </div>
          <p className="text-xs text-ink-700 leading-relaxed">{step.humanActions}</p>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
            <Eye className="w-3.5 h-3.5" />
            <span>4. Xong khi thấy</span>
          </div>
          <p className="text-xs text-ink-700 leading-relaxed">{step.doneSignal}</p>
        </div>
      </div>

      {/* Commands Seen */}
      {step.commandsSeen && step.commandsSeen.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-500">
          <span className="font-semibold text-ink-700">Lệnh sẽ thấy:</span>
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
            <strong>Lưu ý an toàn:</strong> {step.safetyAlert}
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
              Kẹt ở bước {step.stepNumber}? Xem {step.troubleshooting?.length || 0} lỗi hay gặp &
              Lối thoát dự phòng
            </span>
            {troubleOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <div className={`${troubleOpen ? 'block' : 'hidden print:block'} mt-4 space-y-4`}>
            {step.troubleshooting && step.troubleshooting.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-ink-700 border-b border-slate-200">
                    <tr>
                      <th className="p-3 font-bold">Bạn thấy (Giữ chữ tiếng Anh gốc)</th>
                      <th className="p-3 font-bold">Nguyên nhân</th>
                      <th className="p-3 font-bold">Cách gỡ</th>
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
                                <code className="font-mono text-[11px] text-ink-900">
                                  “{resolvedFix}”
                                </code>
                                <GuideCopyButton text={resolvedFix} label="Copy" className="no-print shrink-0" />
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
                  <span>Lối thoát dự phòng (Đi vòng để không bị bỏ lại)</span>
                </div>
                <p className="text-ink-800 leading-relaxed">
                  <strong>Cách đi vòng:</strong> {resolveGuideTemplate(step.fallbackRoute.action, { classroomMode, mssv, projectPrefix })}
                </p>
                <p className="text-ink-600">
                  <strong>Đánh đổi:</strong> {step.fallbackRoute.tradeoff}
                </p>
                {step.fallbackRoute.prompt && (
                  <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-amber-200">
                    <code className="font-mono text-[11px] text-ink-900">
                      {resolveGuideTemplate(step.fallbackRoute.prompt, { classroomMode, mssv, projectPrefix })}
                    </code>
                    <GuideCopyButton
                      text={resolveGuideTemplate(step.fallbackRoute.prompt, { classroomMode, mssv, projectPrefix })}
                      label="Copy"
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
