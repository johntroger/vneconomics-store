import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  ExternalLink,
  GraduationCap,
  Globe,
  Mail,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import { useSEO } from '../utils/useSEO';

const KEYWORDS = [
  'Digital Marketing',
  'Digital Economy',
  'E-Commerce',
  'Consumer Behavior',
  'Social Media Marketing',
  'Search Engine Optimization (SEO)',
  'Blockchain & Digital Assets',
  'AI & Marketing Automation',
  'Higher Education Accreditation',
];

const EMPLOYMENTS = [
  {
    org: 'Trường Đại học Nguyễn Tất Thành (NTTU)',
    dept: 'Bộ môn Kinh tế số, Khoa Quản trị Kinh doanh',
    role: 'Phó Trưởng bộ môn Kinh tế số & Giảng viên cơ hữu Digital Marketing',
    current: true,
  },
  {
    org: 'VNEconomics',
    dept: 'Nền tảng Nghiên cứu & Giáo dục Mở (vneconomics.com)',
    role: 'Nhà sáng lập & Biên tập (Founder & Editor)',
    current: true,
  },
  {
    org: 'KPMG Vietnam',
    dept: 'Marketing & Communications',
    role: 'Senior Digital Marketing Specialist',
    current: false,
  },
  {
    org: 'VeXeRe Joint Stock Company',
    dept: 'Marketing Department (SaaS & Platform)',
    role: 'Digital Marketing & Association Specialist',
    current: false,
  },
  {
    org: 'Chailease International Leasing Co., Ltd.',
    dept: 'Marketing & Planning Department',
    role: 'Senior Digital Planning Officer',
    current: false,
  },
  {
    org: 'Prime Group',
    dept: 'Marketing Department',
    role: 'Marketing Executive',
    current: false,
  },
];

const EDUCATIONS = [
  {
    degree: 'Thạc sĩ Quản trị Kinh doanh (MBA)',
    school: 'Trường Đại học Kinh tế TP. Hồ Chí Minh (UEH)',
    detail: 'School of Business Administration — Quản trị Kinh doanh & Quản lý',
  },
  {
    degree: 'Cử nhân Quản trị Kinh doanh',
    school: 'Trường Đại học Kinh tế TP. Hồ Chí Minh (UEH)',
    detail: 'School of Business Administration — Quản trị Kinh doanh & Quản lý',
  },
  {
    degree: 'Chứng chỉ Nghiệp vụ Sư phạm Giảng viên Đại học',
    school: 'Trường Đại học Sư phạm TP. Hồ Chí Minh',
    detail: 'Institute for Educational Research / Continuing Education',
  },
  {
    degree: 'Chứng chỉ Thiết kế Website (HTML/CSS)',
    school: 'Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM',
    detail: 'Trung tâm Tin học (Center for Information Technology)',
  },
];

const WORKS = [
  {
    year: '2026',
    type: 'Sách chuyên khảo',
    title: 'Thập kỷ Tài sản số Việt Nam: Pháp lý, Quản trị, Giáo dục, Marketing',
    venue: 'VNEconomics Publishing',
    url: 'https://vneconomics.com/product/thap-ky-tai-san-so-viet-nam-phap-ly-quan-tri-giao-duc-marketing/',
    doi: undefined,
  },
  {
    year: '2023',
    type: 'Chương sách',
    title: 'Chapter 9: Digital Marketing',
    venue: 'Principles of Marketing (Giáo trình Nguyên lý Marketing)',
    url: undefined,
    doi: undefined,
  },
  {
    year: '2022',
    type: 'Bài báo khoa học',
    title: 'Ứng dụng mạng xã hội trong việc định hướng dư luận sinh viên tại các trường đại học ở Việt Nam',
    venue: 'Tạp chí Khoa học và Công nghệ - Trường Đại học Nguyễn Tất Thành',
    url: 'https://jst.ntt.edu.vn/index.php/jst/article/view/80',
    doi: '10.55401/75z0j675',
  },
];

const PROFILE_LINKS = [
  {
    label: 'ORCID iD: 0009-0003-9206-916X',
    href: 'https://orcid.org/0009-0003-9206-916X',
    badge: 'ORCID',
  },
  {
    label: 'Google Scholar',
    href: 'https://scholar.google.com/citations?user=e-69HSYAAAAJ&hl=en',
    badge: 'Scholar',
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/tranthanhtung37/',
    badge: 'LinkedIn',
  },
  {
    label: 'VNEconomics.com',
    href: 'https://vneconomics.com',
    badge: 'Platform',
  },
  {
    label: 'Bộ môn Kinh tế số (NTTU)',
    href: 'https://fba.ntt.edu.vn/kinh-te-so/',
    badge: 'NTTU',
  },
];

export const FounderPage: React.FC = () => {
  useSEO({
    title: 'Admin & Founder: ThS. Trần Thanh Tùng',
    description:
      'Giới thiệu ThS. Trần Thanh Tùng (Tran Thanh Tung, MBA) — Phó Trưởng bộ môn Kinh tế số tại Đại học Nguyễn Tất Thành, Nhà sáng lập VNEconomics và VibeLab Việt.',
    keywords: [
      'Trần Thanh Tùng',
      'Tran Thanh Tung',
      'VNEconomics Founder',
      'VibeLab Việt',
      'Kinh tế số NTTU',
      'ORCID 0009-0003-9206-916X',
    ],
    canonicalUrl: 'https://store.vneconomics.com/founder',
    ogImage: 'https://store.vneconomics.com/images/tran-thanh-tung.jpg',
    jsonLdSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'Trần Thanh Tùng',
        alternateName: ['Tran Thanh Tung', 'Tung Thanh Tran', 'Tung Tran'],
        honorificSuffix: 'MBA',
        jobTitle: 'Phó Trưởng bộ môn Kinh tế số & Founder VNEconomics',
        affiliation: [
          {
            '@type': 'Organization',
            name: 'Trường Đại học Nguyễn Tất Thành (Nguyen Tat Thanh University)',
            url: 'https://fba.ntt.edu.vn/kinh-te-so/',
          },
          {
            '@type': 'Organization',
            name: 'VNEconomics',
            url: 'https://vneconomics.com',
          },
        ],
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'Trường Đại học Kinh tế TP. Hồ Chí Minh (UEH)',
        },
        email: 'mailto:tran.tung@ntt.edu.vn',
        image: 'https://store.vneconomics.com/images/tran-thanh-tung.jpg',
        url: 'https://store.vneconomics.com/founder',
        sameAs: [
          'https://orcid.org/0009-0003-9206-916X',
          'https://scholar.google.com/citations?user=e-69HSYAAAAJ&hl=en',
          'https://www.linkedin.com/in/tranthanhtung37/',
          'https://vneconomics.com',
          'https://fba.ntt.edu.vn/kinh-te-so/',
        ],
        knowsAbout: KEYWORDS,
      },
    ],
  });

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-10 lg:py-14">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Breadcrumb / Back */}
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-500 hover:text-brand-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại trang chủ VibeLab Việt</span>
          </Link>
        </div>

        {/* Hero Profile Card */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-card">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Portrait */}
            <div className="w-40 sm:w-48 shrink-0 mx-auto md:mx-0">
              <div className="aspect-square rounded-2xl overflow-hidden border border-slate-200 shadow-soft bg-slate-100">
                <img
                  src="/images/tran-thanh-tung.jpg"
                  alt="ThS. Trần Thanh Tùng — Admin & Founder VNEconomics / VibeLab Việt"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="mt-3 flex items-center justify-center md:justify-start gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>ORCID Verified Profile</span>
              </div>
            </div>

            {/* Identity & Bio */}
            <div className="flex-1 space-y-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
                  <Sparkles className="w-3.5 h-3.5" />
                  Admin &amp; Founder
                </span>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-ink-900 mt-3 tracking-tight">
                  ThS. Trần Thanh Tùng
                </h1>
                <p className="text-sm sm:text-base font-medium text-ink-600 mt-1">
                  Tran Thanh Tung, MBA — Phó Trưởng bộ môn Kinh tế số (NTTU) &amp; Nhà sáng lập VNEconomics
                </p>
              </div>

              <div className="text-sm text-ink-600 leading-relaxed space-y-3">
                <p>
                  <strong>ThS. Trần Thanh Tùng</strong> hiện là <strong>Phó Trưởng bộ môn Kinh tế số</strong> và Giảng viên cơ hữu tại Khoa Quản trị Kinh doanh, <strong>Trường Đại học Nguyễn Tất Thành (NTTU)</strong>, TP. Hồ Chí Minh. Ông tốt nghiệp Thạc sĩ Quản trị Kinh doanh (MBA) và Cử nhân Quản trị Kinh doanh tại Trường Đại học Kinh tế TP. Hồ Chí Minh (UEH).
                </p>
                <p>
                  Trước khi gắn bó với công tác giảng dạy và nghiên cứu học thuật, ông tích lũy hơn một thập kỷ kinh nghiệm thực chiến trong lĩnh vực Digital Marketing, chiến lược tiếp thị và CRM/phân tích dữ liệu tại các doanh nghiệp đa quốc gia và công nghệ hàng đầu như <strong>KPMG Vietnam</strong>, <strong>Chailease International Leasing</strong>, <strong>VeXeRe</strong> và <strong>Prime Group</strong>.
                </p>
                <p>
                  Tại NTTU, ông phụ trách xây dựng chương trình đào tạo ngành Kinh tế số và tham gia công tác đảm bảo chất lượng, kiểm định giáo dục đại học (theo Thông tư 04 &amp; 17 của Bộ GD&amp;ĐT và chuẩn UPM). Đồng thời, ông sáng lập <strong>VNEconomics</strong> (vneconomics.com) và thư viện <strong>VibeLab Việt</strong> nhằm chia sẻ tri thức kinh tế số và công cụ AI/tự động hóa minh bạch cho cộng đồng.
                </p>
              </div>

              {/* Contact & Academic Links */}
              <div className="pt-2 flex flex-wrap gap-2.5">
                <a
                  href="mailto:tran.tung@ntt.edu.vn"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 px-3.5 py-2 rounded-xl transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>tran.tung@ntt.edu.vn</span>
                </a>
                {PROFILE_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-700 bg-slate-50 hover:bg-brand-50 hover:text-brand-700 border border-slate-200 hover:border-brand-200 px-3 py-2 rounded-xl transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-ink-400" />
                    <span>{item.label}</span>
                    <ExternalLink className="w-3 h-3 text-ink-400" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Research & Teaching Interests */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-ink-900">
              Lĩnh vực giảng dạy &amp; nghiên cứu
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {KEYWORDS.map((kw) => (
              <span
                key={kw}
                className="text-xs font-medium text-ink-700 bg-slate-100 border border-slate-200/80 px-3 py-1.5 rounded-full"
              >
                {kw}
              </span>
            ))}
          </div>
        </section>

        {/* Two-column grid: Employment & Education */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Employment */}
          <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-brand-600 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-ink-900">
                Quá trình công tác
              </h2>
            </div>
            <ul className="space-y-4">
              {EMPLOYMENTS.map((emp) => (
                <li
                  key={`${emp.org}-${emp.role}`}
                  className="border-l-2 border-brand-200 pl-4 py-0.5"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-ink-900">{emp.role}</h3>
                    {emp.current && (
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        Hiện tại
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-brand-700 mt-0.5 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{emp.org}</span>
                  </p>
                  <p className="text-xs text-ink-500 mt-0.5">{emp.dept}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* Education & Qualifications */}
          <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-support-600 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-ink-900">
                Học vấn &amp; Chứng chỉ
              </h2>
            </div>
            <ul className="space-y-4">
              {EDUCATIONS.map((edu) => (
                <li
                  key={`${edu.degree}-${edu.school}`}
                  className="border-l-2 border-support-500/40 pl-4 py-0.5"
                >
                  <h3 className="text-sm font-bold text-ink-900">{edu.degree}</h3>
                  <p className="text-xs font-semibold text-support-700 mt-0.5">
                    {edu.school}
                  </p>
                  <p className="text-xs text-ink-500 mt-0.5">{edu.detail}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Publications & Works */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between gap-4 flex-wrap mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-ink-900">
                Công trình &amp; Xuất bản tiêu biểu
              </h2>
            </div>
            <a
              href="https://orcid.org/0009-0003-9206-916X"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              <span>Xem hồ sơ gốc trên ORCID</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="divide-y divide-slate-100">
            {WORKS.map((work) => (
              <div key={work.title} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2 text-[11px] font-semibold mb-1">
                  <span className="bg-slate-100 text-ink-700 px-2 py-0.5 rounded-md font-mono">
                    {work.year}
                  </span>
                  <span className="text-brand-600">{work.type}</span>
                  {work.doi && (
                    <span className="text-ink-400 font-mono">DOI: {work.doi}</span>
                  )}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-ink-900 leading-snug">
                  {work.url ? (
                    <a
                      href={work.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-brand-600 transition-colors inline-flex items-baseline gap-1.5"
                    >
                      <span>{work.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 inline translate-y-0.5 text-ink-400" />
                    </a>
                  ) : (
                    work.title
                  )}
                </h3>
                <p className="text-xs text-ink-500 mt-1">{work.venue}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
