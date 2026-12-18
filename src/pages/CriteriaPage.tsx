import React from 'react';
import { CheckCircle2, AlertTriangle, FileSearch } from 'lucide-react';
import { useSEO } from '../utils/useSEO';
import { useTranslation } from '../core/i18n';

export const CriteriaPage: React.FC = () => {
  const { tx } = useTranslation();

  useSEO({
    title: tx({
      vi: 'Tiêu Chí Tuyển Chọn & Biên Tập — VibeLab Việt',
      en: 'Selection & Editorial Criteria — VibeLab Viet',
      zh: '筛选与编辑标准 — VibeLab Viet',
    }),
    description: tx({
      vi: 'Tiêu chí tuyển chọn và biên tập công cụ số tại VibeLab Việt (tham khảo nguyên tắc E-E-A-T của Google): dẫn nguồn gốc tác giả, minh bạch điều kiện và giới hạn trước khi sử dụng.',
      en: 'Editorial selection and curation criteria at VibeLab Viet (guided by Google E-E-A-T principles): direct links to original authors, transparent runtime requirements and limits before use.',
      zh: 'VibeLab Viet 的数字工具筛选与编辑标准（参考 Google E-E-A-T 原则）：直连原作者官方代码库，透明列出使用前提与限制条件。',
    }),
    canonicalUrl: 'https://store.vneconomics.com/tieu-chi',
    keywords: tx({
      vi: ['tiêu chí VibeLab', 'nguyên tắc E-E-A-T', 'biên tập công cụ', 'VibeLab Việt', 'Vneconomics Store'],
      en: ['VibeLab criteria', 'E-E-A-T principles', 'editorial curation', 'VibeLab Viet', 'Vneconomics Store'],
      zh: ['VibeLab 标准', 'E-E-A-T 原则', '工具编辑规范', 'VibeLab Viet', 'Vneconomics Store'],
    }),
  });

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-12">
      {/* Header */}
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          {tx({
            vi: 'Minh bạch thông tin',
            en: 'Information Transparency',
            zh: '信息透明原则',
          })}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-900 mt-3">
          {tx({
            vi: 'Tiêu chí tuyển chọn & Biên tập',
            en: 'Selection & Editorial Criteria',
            zh: '筛选与编辑标准',
          })}
        </h1>
        <p className="text-sm text-ink-500 mt-2 leading-relaxed">
          {tx({
            vi: 'VibeLab Việt được xây dựng với mục tiêu giúp người đọc có đủ thông tin tin cậy trước khi quyết định tải về hoặc đưa một công cụ vào công việc.',
            en: 'VibeLab Viet is built to give readers reliable, verifiable context before downloading or adopting any tool into their workflow.',
            zh: 'VibeLab Viet 旨在帮助用户在决定下载或将某款工具引入工作流之前，掌握足够可靠且经过核验的信息。',
          })}
        </p>
      </div>

      <div className="space-y-8">
        {/* Core Principle 1 */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-brand-600 flex items-center justify-center shrink-0">
              <FileSearch className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-brand-600">
                {tx({ vi: 'Tiêu chí 1', en: 'Criterion 1', zh: '标准 1' })}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-ink-900">
                {tx({
                  vi: 'Dẫn về nguồn gốc cụ thể của tác giả',
                  en: 'Direct Attribution to Original Author Sources',
                  zh: '直连原作者官方代码库与文档',
                })}
              </h2>
            </div>
          </div>
          <p className="text-sm text-ink-600 leading-relaxed">
            {tx({
              vi: 'Mỗi tài nguyên trong thư viện bắt buộc phải có liên kết dẫn thẳng về repository GitHub, trang chủ chính thức hoặc tài liệu kỹ thuật của tác giả. Chúng tôi không lưu trữ lại các file cài đặt không rõ nguồn gốc và không che giấu danh tính nhà phát triển.',
              en: 'Every resource in the library must link directly to its official GitHub repository, homepage, or author documentation. We never re-host unverified installers or obscure developer attribution.',
              zh: '图书馆收录的每款工具都必须直接链接至原作者的 GitHub 仓库、官方网站或技术文档。我们不重新托管来源不明的安装包，也不隐藏开发者身份。',
            })}
          </p>
        </section>

        {/* Core Principle 2 */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-amber-600">
                {tx({ vi: 'Tiêu chí 2', en: 'Criterion 2', zh: '标准 2' })}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-ink-900">
                {tx({
                  vi: 'Nói rõ điều kiện, môi trường & giới hạn',
                  en: 'Explicit Runtime Requirements & Limitations',
                  zh: '明确列出运行条件、环境要求与限制',
                })}
              </h2>
            </div>
          </div>
          <p className="text-sm text-ink-600 leading-relaxed">
            {tx({
              vi: 'Chúng tôi phân biệt rõ ràng giữa hai trạng thái: Đã đọc tài liệu tác giả và Đã cài đặt chạy thử nghiệm. Nếu công cụ đòi hỏi phiên bản Python cụ thể, yêu cầu GPU hoặc phát sinh chi phí API bên thứ ba, các thông tin này luôn được đặt ở vị trí nổi bật nhất.',
              en: 'We clearly distinguish between documentation-reviewed entries and hands-on tested environments. If a tool requires a specific Python version, dedicated GPU/VRAM, or third-party API costs, those constraints are surfaced upfront.',
              zh: '我们明确区分“已阅读官方文档”与“已实机安装测试”两种状态。若工具需要特定版本的 Python、独立 GPU/显存或第三方 API 费用，这些限制条件都会在最显眼的位置标注。',
            })}
          </p>
        </section>

        {/* Core Principle 3 */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-emerald-600">
                {tx({ vi: 'Tiêu chí 3', en: 'Criterion 3', zh: '标准 3' })}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-ink-900">
                {tx({
                  vi: 'Không tạo bằng chứng giả hay số liệu ảo',
                  en: 'No Fabricated Evidence or Synthetic Metrics',
                  zh: '杜绝虚假评测与虚构指标数据',
                })}
              </h2>
            </div>
          </div>
          <p className="text-sm text-ink-600 leading-relaxed">
            {tx({
              vi: 'Số sao GitHub được ghi nhận là một tín hiệu khách quan tại thời điểm quan sát cụ thể (có gắn mác ngày tháng), hoàn toàn không phải lời khẳng định về chất lượng tuyệt đối của phần mềm. Thư viện không nhận tiền để đánh giá tốt hay ưu tiên hiển thị công cụ.',
              en: 'GitHub star counts are recorded strictly as an objective snapshot at a dated observation point—never as a guarantee of absolute software quality. VibeLab Viet accepts no paid placements or sponsored reviews.',
              zh: 'GitHub 星标数仅作为特定核验日期的客观参考信号（附带明确日期标注），绝不代表对软件质量的绝对背书。本平台不接受付费评测或商业推广置顶。',
            })}
          </p>
        </section>
      </div>
    </div>
  );
};
