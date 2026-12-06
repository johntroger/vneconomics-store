import React, { useState } from 'react';
import { Flag, GraduationCap, Users } from 'lucide-react';
import { Guide } from '../../types';
import { GuideCopyButton } from './GuideCopyButton';

interface ClassroomSupportPanelProps {
  support: NonNullable<Guide['classroomSupport']>;
  mssv: string;
}

export const ClassroomSupportPanel: React.FC<ClassroomSupportPanelProps> = ({
  support,
  mssv,
}) => {
  const [studentName, setStudentName] = useState('');
  const [seat, setSeat] = useState('');
  const [stepNum, setStepNum] = useState('⑥');
  const [errorMsg, setErrorMsg] = useState('');
  const [triedFix, setTriedFix] = useState('');
  const [usedFallback, setUsedFallback] = useState('Chưa');

  const generatedReport = `Họ tên – MSSV – Vị trí ngồi: ${studentName || '[Họ tên]'} – ${mssv || '[MSSV]'} – ${seat || '[Bàn/Dãy]'}
Đang ở bước số: ${stepNum}
Thông báo lỗi (chữ tiếng Anh): ${errorMsg || '[Dán dòng lỗi màu đỏ]'}
Đã thử (dòng nào trong sổ tay, prompt cứu hộ nào): ${triedFix || '[Đã tra sổ tay 5 phút + hỏi bạn cặp]'}
Đã đi vòng chưa (Lối thoát dự phòng): ${usedFallback}
[Kèm ảnh chụp màn hình: Windows + Shift + S]`;

  return (
    <section
      id="ho-tro-lop-hoc"
      className="bg-amber-50/50 border-2 border-amber-200 rounded-2xl p-5 sm:p-7 space-y-6 no-print"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-amber-200/80">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-amber-700" />
          <h2 className="text-lg font-extrabold text-ink-900">
            Bộ công cụ Dành cho Sinh viên trên lớp
          </h2>
        </div>
        <span className="text-xs font-semibold text-amber-800 bg-white px-2.5 py-1 rounded-full border border-amber-200">
          Lớp &gt; 70 bạn · Quy trình 3 tầng
        </span>
      </div>

      {/* 3 Tiers & Table Signals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-amber-200/80 p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-700 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-brand-600" />
            <span>3 tầng tự gỡ trước khi gọi giảng viên</span>
          </h3>
          <div className="space-y-2">
            {support.threeTiers.map((t) => (
              <div key={t.tier} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-xs">
                <div className="flex items-center justify-between font-bold text-ink-900">
                  <span>{t.tier}</span>
                  <span className="text-brand-700">{t.limit}</span>
                </div>
                <p className="text-ink-600 mt-0.5">{t.action}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-amber-200/80 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-700 flex items-center gap-1.5">
            <Flag className="w-4 h-4 text-rose-600" />
            <span>Tín hiệu trên bàn & 3 mốc đồng bộ lớp</span>
          </h3>
          <ul className="space-y-1.5 text-xs text-ink-700">
            {support.tableSignals.map((sig) => (
              <li key={sig.signal}>
                <strong>{sig.signal}:</strong> {sig.meaning}
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t border-slate-100 space-y-1 text-xs text-ink-600">
            <p className="font-bold text-ink-800">Mốc đồng bộ cả lớp:</p>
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
            Trình tạo Mẫu Xin hỗ trợ 1 chạm (Sau 10 phút vẫn kẹt)
          </h3>
          <GuideCopyButton text={generatedReport} label="Copy mẫu gửi nhóm lớp" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Họ tên của bạn"
            className="px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-brand-500"
          />
          <input
            type="text"
            value={seat}
            onChange={(e) => setSeat(e.target.value)}
            placeholder="Vị trí ngồi (vd: Dãy 2 bàn 3)"
            className="px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-brand-500"
          />
          <select
            value={stepNum}
            onChange={(e) => setStepNum(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-brand-500"
          >
            {['①', '②', '③', '④', '⑤', '⑥', '⑦'].map((s) => (
              <option key={s} value={s}>
                Đang ở bước {s}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <input
            type="text"
            value={errorMsg}
            onChange={(e) => setErrorMsg(e.target.value)}
            placeholder="Dòng lỗi tiếng Anh (vd: Missing or insufficient permissions)"
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-brand-500"
          />
          <select
            value={usedFallback}
            onChange={(e) => setUsedFallback(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-brand-500"
          >
            <option value="Chưa">Chưa đi vòng (Lối thoát dự phòng)</option>
            <option value="Đã đi vòng sang bước tiếp theo">Đã đi vòng sang bước tiếp theo</option>
          </select>
        </div>

        <input
          type="text"
          value={triedFix}
          onChange={(e) => setTriedFix(e.target.value)}
          placeholder="Đã thử gì? (vd: Đã tra sổ tay bước 6 + hỏi bạn cặp)"
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-brand-500"
        />

        <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] whitespace-pre-wrap">
          {generatedReport}
        </pre>

        <div className="pt-2 border-t border-slate-100 text-xs text-ink-600">
          <strong className="text-ink-900">Nộp bài cuối buổi gồm:</strong>{' '}
          {support.submissionChecklist.join(' · ')}
        </div>
      </div>
    </section>
  );
};
