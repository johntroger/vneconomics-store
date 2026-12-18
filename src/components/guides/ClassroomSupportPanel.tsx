import React, { useState } from 'react';
import { Flag, GraduationCap, Users } from 'lucide-react';
import { Guide } from '../../types';
import { GuideCopyButton } from './GuideCopyButton';
import { useTranslation } from '../../core/i18n';

interface ClassroomSupportPanelProps {
  support: NonNullable<Guide['classroomSupport']>;
  mssv: string;
}

export const ClassroomSupportPanel: React.FC<ClassroomSupportPanelProps> = ({
  support,
  mssv,
}) => {
  const { tx } = useTranslation();
  const [studentName, setStudentName] = useState('');
  const [seat, setSeat] = useState('');
  const [stepNum, setStepNum] = useState('⑥');
  const [errorMsg, setErrorMsg] = useState('');
  const [triedFix, setTriedFix] = useState('');
  const notYetLabel = tx({ vi: 'Chưa', en: 'Not yet', zh: '尚未跳过' });
  const [usedFallback, setUsedFallback] = useState(notYetLabel);

  const generatedReport = tx({
    vi: `Họ tên – MSSV – Vị trí ngồi: ${studentName || '[Họ tên]'} – ${mssv || '[MSSV]'} – ${seat || '[Bàn/Dãy]'}
Đang ở bước số: ${stepNum}
Thông báo lỗi (chữ tiếng Anh): ${errorMsg || '[Dán dòng lỗi màu đỏ]'}
Đã thử (dòng nào trong sổ tay, prompt cứu hộ nào): ${triedFix || '[Đã tra sổ tay 5 phút + hỏi bạn cặp]'}
Đã đi vòng chưa (Lối thoát dự phòng): ${usedFallback}
[Kèm ảnh chụp màn hình: Windows + Shift + S]`,
    en: `Full Name – Student ID – Seat: ${studentName || '[Full Name]'} – ${mssv || '[Student ID]'} – ${seat || '[Row/Desk]'}
Current Step: ${stepNum}
Error Message (exact English text): ${errorMsg || '[Paste red error message]'}
Tried So Far (handbook item / rescue prompt): ${triedFix || '[Checked handbook for 5 mins + asked peer]'}
Used Fallback Route: ${usedFallback}
[Attach screenshot: Windows + Shift + S]`,
    zh: `姓名 – 学号 – 座位: ${studentName || '[姓名]'} – ${mssv || '[学号]'} – ${seat || '[排/座]'}
当前步骤: ${stepNum}
报错信息（保留英文原文）: ${errorMsg || '[粘贴红色报错信息]'}
已尝试排查（手册条目 / 急救提示词）: ${triedFix || '[已查阅手册 5 分钟并询问同伴]'}
是否使用备用方案: ${usedFallback}
[请附带屏幕截图: Windows + Shift + S]`,
  });

  return (
    <section
      id="ho-tro-lop-hoc"
      className="bg-amber-50/50 border-2 border-amber-200 rounded-2xl p-5 sm:p-7 space-y-6 no-print"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-amber-200/80">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-amber-700" />
          <h2 className="text-lg font-extrabold text-ink-900">
            {tx({
              vi: 'Bộ công cụ Dành cho Sinh viên trên lớp',
              en: 'In-Class Student Support Toolkit',
              zh: '课堂学生实战支持工具箱',
            })}
          </h2>
        </div>
        <span className="text-xs font-semibold text-amber-800 bg-white px-2.5 py-1 rounded-full border border-amber-200">
          {tx({
            vi: 'Lớp > 70 bạn · Quy trình 3 tầng',
            en: '70+ Student Lab · 3-Tier Support',
            zh: '70+ 人大班实验 · 三级排障流程',
          })}
        </span>
      </div>

      {/* 3 Tiers & Table Signals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-amber-200/80 p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-700 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-brand-600" />
            <span>
              {tx({
                vi: '3 tầng tự gỡ trước khi gọi giảng viên',
                en: '3 Self-Help Tiers Before Calling Instructor',
                zh: '呼叫讲师前的三级自助排查流程',
              })}
            </span>
          </h3>
          <div className="space-y-2">
            {support.threeTiers.map((tier) => (
              <div key={tier.tier} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-xs">
                <div className="flex items-center justify-between font-bold text-ink-900">
                  <span>{tier.tier}</span>
                  <span className="text-brand-700">{tier.limit}</span>
                </div>
                <p className="text-ink-600 mt-0.5">{tier.action}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-amber-200/80 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-700 flex items-center gap-1.5">
            <Flag className="w-4 h-4 text-rose-600" />
            <span>
              {tx({
                vi: 'Tín hiệu trên bàn & 3 mốc đồng bộ lớp',
                en: 'Desk Signals & 3 Class Sync Milestones',
                zh: '桌面状态信号与 3 个课堂同步节点',
              })}
            </span>
          </h3>
          <ul className="space-y-1.5 text-xs text-ink-700">
            {support.tableSignals.map((sig) => (
              <li key={sig.signal}>
                <strong>{sig.signal}:</strong> {sig.meaning}
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t border-slate-100 space-y-1 text-xs text-ink-600">
            <p className="font-bold text-ink-800">
              {tx({ vi: 'Mốc đồng bộ cả lớp:', en: 'Class sync milestones:', zh: '全班同步节点:' })}
            </p>
            {support.syncMilestones.map((m) => (
              <p key={m}>• {m}</p>
            ))}
          </div>
        </div>
      </div>

      {/* 1-click Support Message Builder */}
      <div className="bg-white rounded-xl border border-amber-200 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-ink-900">
            {tx({
              vi: 'Trình tạo Mẫu Xin hỗ trợ 1 chạm (Sau 10 phút vẫn kẹt)',
              en: '1-Click Help Request Builder (If stuck > 10 mins)',
              zh: '一键求助模板生成器（卡住超过 10 分钟时使用）',
            })}
          </h3>
          <GuideCopyButton
            text={generatedReport}
            label={tx({ vi: 'Copy mẫu gửi nhóm lớp', en: 'Copy for class chat', zh: '复制发送到班级群' })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder={tx({ vi: 'Họ tên của bạn', en: 'Your full name', zh: '您的姓名' })}
            className="px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-brand-500"
          />
          <input
            type="text"
            value={seat}
            onChange={(e) => setSeat(e.target.value)}
            placeholder={tx({
              vi: 'Vị trí ngồi (vd: Dãy 2 bàn 3)',
              en: 'Seat location (e.g., Row 2 Desk 3)',
              zh: '座位位置（例：第 2 排 3 号）',
            })}
            className="px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-brand-500"
          />
          <select
            value={stepNum}
            onChange={(e) => setStepNum(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-brand-500"
          >
            {['①', '②', '③', '④', '⑤', '⑥', '⑦'].map((s) => (
              <option key={s} value={s}>
                {tx({ vi: `Đang ở bước ${s}`, en: `At step ${s}`, zh: `当前步骤 ${s}` })}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <input
            type="text"
            value={errorMsg}
            onChange={(e) => setErrorMsg(e.target.value)}
            placeholder={tx({
              vi: 'Dòng lỗi tiếng Anh (vd: Missing or insufficient permissions)',
              en: 'Exact error text (e.g., Missing or insufficient permissions)',
              zh: '英文报错信息（例：Missing or insufficient permissions）',
            })}
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-brand-500"
          />
          <select
            value={usedFallback}
            onChange={(e) => setUsedFallback(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-brand-500"
          >
            <option value={notYetLabel}>
              {tx({
                vi: 'Chưa đi vòng (Lối thoát dự phòng)',
                en: 'Have not used fallback route yet',
                zh: '尚未使用备用方案',
              })}
            </option>
            <option
              value={tx({
                vi: 'Đã đi vòng sang bước tiếp theo',
                en: 'Used fallback route and moved on',
                zh: '已使用备用方案并进入下一步',
              })}
            >
              {tx({
                vi: 'Đã đi vòng sang bước tiếp theo',
                en: 'Used fallback route and moved on',
                zh: '已使用备用方案并进入下一步',
              })}
            </option>
          </select>
        </div>

        <input
          type="text"
          value={triedFix}
          onChange={(e) => setTriedFix(e.target.value)}
          placeholder={tx({
            vi: 'Đã thử gì? (vd: Đã tra sổ tay bước 6 + hỏi bạn cặp)',
            en: 'What have you tried? (e.g., Checked Step 6 guide + asked classmate)',
            zh: '已尝试过什么？（例：已查第 6 步排障手册并询问同伴）',
          })}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-brand-500"
        />

        <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] whitespace-pre-wrap">
          {generatedReport}
        </pre>

        <div className="pt-2 border-t border-slate-100 text-xs text-ink-600">
          <strong className="text-ink-900">
            {tx({ vi: 'Nộp bài cuối buổi gồm:', en: 'End-of-class submission includes:', zh: '下课提交清单:' })}
          </strong>{' '}
          {support.submissionChecklist.join(' · ')}
        </div>
      </div>
    </section>
  );
};
