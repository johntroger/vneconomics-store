import React, { useMemo } from 'react';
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
import { useTranslation } from '../core/i18n';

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

export const FounderPage: React.FC = () => {
  const { lang, tx } = useTranslation();

  const employments = useMemo(
    () => [
      {
        org: tx({
          vi: 'Trường Đại học Nguyễn Tất Thành (NTTU)',
          en: 'Nguyen Tat Thanh University (NTTU)',
          zh: '阮必成大学 (Nguyen Tat Thanh University, NTTU)',
        }),
        dept: tx({
          vi: 'Bộ môn Kinh tế số, Khoa Quản trị Kinh doanh',
          en: 'Department of Digital Economy, Faculty of Business Administration',
          zh: '工商管理学院数字经济系',
        }),
        role: tx({
          vi: 'Phó Trưởng bộ môn Kinh tế số & Giảng viên cơ hữu Digital Marketing',
          en: 'Vice Head of Digital Economy Department & Full-time Digital Marketing Lecturer',
          zh: '数字经济系副主任 & 数字营销全职讲师',
        }),
        current: true,
      },
      {
        org: 'VNEconomics',
        dept: tx({
          vi: 'Nền tảng Nghiên cứu & Giáo dục Mở (vneconomics.com)',
          en: 'Open Research & Education Platform (vneconomics.com)',
          zh: '开放研究与教育平台 (vneconomics.com)',
        }),
        role: tx({
          vi: 'Nhà sáng lập & Biên tập (Founder & Editor)',
          en: 'Founder & Chief Editor',
          zh: '创始人兼主编 (Founder & Editor)',
        }),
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
    ],
    [lang]
  );

  const educations = useMemo(
    () => [
      {
        degree: tx({
          vi: 'Thạc sĩ Quản trị Kinh doanh (MBA)',
          en: 'Master of Business Administration (MBA)',
          zh: '工商管理硕士 (MBA)',
        }),
        school: tx({
          vi: 'Trường Đại học Kinh tế TP. Hồ Chí Minh (UEH)',
          en: 'University of Economics Ho Chi Minh City (UEH)',
          zh: '胡志明市经济大学 (UEH)',
        }),
        detail: tx({
          vi: 'School of Business Administration — Quản trị Kinh doanh & Quản lý',
          en: 'School of Business Administration — Business Administration & Management',
          zh: '商学院 — 工商管理与企业管理',
        }),
      },
      {
        degree: tx({
          vi: 'Cử nhân Quản trị Kinh doanh',
          en: 'Bachelor of Business Administration',
          zh: '工商管理学士',
        }),
        school: tx({
          vi: 'Trường Đại học Kinh tế TP. Hồ Chí Minh (UEH)',
          en: 'University of Economics Ho Chi Minh City (UEH)',
          zh: '胡志明市经济大学 (UEH)',
        }),
        detail: tx({
          vi: 'School of Business Administration — Quản trị Kinh doanh & Quản lý',
          en: 'School of Business Administration — Business Administration & Management',
          zh: '商学院 — 工商管理与企业管理',
        }),
      },
      {
        degree: tx({
          vi: 'Chứng chỉ Nghiệp vụ Sư phạm Giảng viên Đại học',
          en: 'Certificate in Higher Education Pedagogy',
          zh: '高校教师教学法专业证书',
        }),
        school: tx({
          vi: 'Trường Đại học Sư phạm TP. Hồ Chí Minh',
          en: 'Ho Chi Minh City University of Education (HCMUE)',
          zh: '胡志明市师范大学 (HCMUE)',
        }),
        detail: 'Institute for Educational Research / Continuing Education',
      },
      {
        degree: tx({
          vi: 'Chứng chỉ Thiết kế Website (HTML/CSS)',
          en: 'Web Design Certificate (HTML/CSS)',
          zh: '网站设计证书 (HTML/CSS)',
        }),
        school: tx({
          vi: 'Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM',
          en: 'University of Science, VNU-HCM',
          zh: '胡志明市国家大学自然科学大学 (VNU-HCM)',
        }),
        detail: tx({
          vi: 'Trung tâm Tin học (Center for Information Technology)',
          en: 'Center for Information Technology',
          zh: '信息技术中心 (Center for Information Technology)',
        }),
      },
    ],
    [lang]
  );

  const works = useMemo(
    () => [
      {
        year: '2026',
        type: tx({ vi: 'Sách chuyên khảo', en: 'Monograph', zh: '学术专著' }),
        title: tx({
          vi: 'Thập kỷ Tài sản số Việt Nam: Pháp lý, Quản trị, Giáo dục, Marketing',
          en: 'Vietnam Digital Assets Decade: Legal, Governance, Education & Marketing',
          zh: '越南数字资产十年：法律、治理、教育与营销',
        }),
        venue: 'VNEconomics Publishing',
        url: 'https://vneconomics.com/product/thap-ky-tai-san-so-viet-nam-phap-ly-quan-tri-giao-duc-marketing/',
        doi: undefined,
      },
      {
        year: '2023',
        type: tx({ vi: 'Chương sách', en: 'Book Chapter', zh: '书籍章节' }),
        title: 'Chapter 9: Digital Marketing',
        venue: tx({
          vi: 'Principles of Marketing (Giáo trình Nguyên lý Marketing)',
          en: 'Principles of Marketing (University Textbook)',
          zh: 'Principles of Marketing（市场营销原理教材）',
        }),
        url: undefined,
        doi: undefined,
      },
      {
        year: '2022',
        type: tx({ vi: 'Bài báo khoa học', en: 'Journal Article', zh: '学术期刊论文' }),
        title: tx({
          vi: 'Ứng dụng mạng xã hội trong việc định hướng dư luận sinh viên tại các trường đại học ở Việt Nam',
          en: 'Applying Social Media to Shape Student Public Opinion at Universities in Vietnam',
          zh: '社交媒体在引导越南高校学生舆论中的应用研究',
        }),
        venue: tx({
          vi: 'Tạp chí Khoa học và Công nghệ - Trường Đại học Nguyễn Tất Thành',
          en: 'Journal of Science and Technology - Nguyen Tat Thanh University',
          zh: '阮必成大学科学技术期刊',
        }),
        url: 'https://jst.ntt.edu.vn/index.php/jst/article/view/80',
        doi: '10.55401/75z0j675',
      },
    ],
    [lang]
  );

  const profileLinks = useMemo(
    () => [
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
        label: tx({
          vi: 'Bộ môn Kinh tế số (NTTU)',
          en: 'Digital Economy Dept. (NTTU)',
          zh: '数字经济系 (NTTU)',
        }),
        href: 'https://fba.ntt.edu.vn/kinh-te-so/',
        badge: 'NTTU',
      },
    ],
    [lang]
  );

  useSEO({
    title: tx({
      vi: 'Admin & Founder: ThS. Trần Thanh Tùng',
      en: 'Admin & Founder: Tran Thanh Tung, MBA',
      zh: '管理员与创始人: 陈清松 (Tran Thanh Tung, MBA)',
    }),
    description: tx({
      vi: 'Giới thiệu ThS. Trần Thanh Tùng (Tran Thanh Tung, MBA) — Phó Trưởng bộ môn Kinh tế số tại Đại học Nguyễn Tất Thành, Nhà sáng lập VNEconomics và VibeLab Việt.',
      en: 'Profile of Tran Thanh Tung, MBA — Vice Head of Digital Economy Department at Nguyen Tat Thanh University, Founder of VNEconomics and VibeLab Viet.',
      zh: '陈清松 (Tran Thanh Tung, MBA) 简介 — 阮必成大学数字经济系副主任，VNEconomics 与 VibeLab Viet 创始人。',
    }),
    keywords: tx({
      vi: ['Trần Thanh Tùng', 'Tran Thanh Tung', 'VNEconomics Founder', 'VibeLab Việt', 'Kinh tế số NTTU', 'ORCID 0009-0003-9206-916X'],
      en: ['Tran Thanh Tung', 'VNEconomics Founder', 'VibeLab Viet', 'Digital Economy NTTU', 'ORCID 0009-0003-9206-916X'],
      zh: ['陈清松', 'Tran Thanh Tung', 'VNEconomics 创始人', 'VibeLab Viet', '数字经济 NTTU', 'ORCID 0009-0003-9206-916X'],
    }),
    canonicalUrl: 'https://store.vneconomics.com/founder',
    ogImage: 'https://store.vneconomics.com/images/tran-thanh-tung.jpg',
    jsonLdSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: tx({ vi: 'Trần Thanh Tùng', en: 'Tran Thanh Tung', zh: '陈清松 (Tran Thanh Tung)' }),
        alternateName: ['Tran Thanh Tung', 'Tung Thanh Tran', 'Tung Tran'],
        honorificSuffix: 'MBA',
        jobTitle: tx({
          vi: 'Phó Trưởng bộ môn Kinh tế số & Founder VNEconomics',
          en: 'Vice Head of Digital Economy Department & Founder of VNEconomics',
          zh: '数字经济系副主任兼 VNEconomics 创始人',
        }),
        affiliation: [
          {
            '@type': 'Organization',
            name: tx({
              vi: 'Trường Đại học Nguyễn Tất Thành (Nguyen Tat Thanh University)',
              en: 'Nguyen Tat Thanh University (NTTU)',
              zh: '阮必成大学 (Nguyen Tat Thanh University)',
            }),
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
          name: tx({
            vi: 'Trường Đại học Kinh tế TP. Hồ Chí Minh (UEH)',
            en: 'University of Economics Ho Chi Minh City (UEH)',
            zh: '胡志明市经济大学 (UEH)',
          }),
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
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-500 hover:text-brand-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {tx({
                vi: 'Quay lại trang chủ VibeLab Việt',
                en: 'Back to VibeLab Viet Home',
                zh: '返回 VibeLab Viet 首页',
              })}
            </span>
          </Link>
        </div>

        {/* Hero Profile Card */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-card">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-40 sm:w-48 shrink-0 mx-auto md:mx-0">
              <div className="aspect-square rounded-2xl overflow-hidden border border-slate-200 shadow-soft bg-slate-100">
                <img
                  src="/images/tran-thanh-tung.jpg"
                  alt={tx({
                    vi: 'ThS. Trần Thanh Tùng — Admin & Founder VNEconomics / VibeLab Việt',
                    en: 'Tran Thanh Tung, MBA — Admin & Founder of VNEconomics / VibeLab Viet',
                    zh: '陈清松 (Tran Thanh Tung, MBA) — VNEconomics / VibeLab Viet 创始人',
                  })}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="mt-3 flex items-center justify-center md:justify-start gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>ORCID Verified Profile</span>
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
                  <Sparkles className="w-3.5 h-3.5" />
                  Admin &amp; Founder
                </span>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-ink-900 mt-3 tracking-tight">
                  {tx({
                    vi: 'ThS. Trần Thanh Tùng',
                    en: 'Tran Thanh Tung, MBA',
                    zh: '陈清松 (Tran Thanh Tung, MBA)',
                  })}
                </h1>
                <p className="text-sm sm:text-base font-medium text-ink-600 mt-1">
                  {tx({
                    vi: 'Tran Thanh Tung, MBA — Phó Trưởng bộ môn Kinh tế số (NTTU) & Nhà sáng lập VNEconomics',
                    en: 'Vice Head of Digital Economy Department (NTTU) & Founder of VNEconomics',
                    zh: '阮必成大学 (NTTU) 数字经济系副主任 & VNEconomics 创始人',
                  })}
                </p>
              </div>

              <div className="text-sm text-ink-600 leading-relaxed space-y-3">
                <p>
                  {tx({
                    vi: 'ThS. Trần Thanh Tùng hiện là Phó Trưởng bộ môn Kinh tế số và Giảng viên cơ hữu tại Khoa Quản trị Kinh doanh, Trường Đại học Nguyễn Tất Thành (NTTU), TP. Hồ Chí Minh. Ông tốt nghiệp Thạc sĩ Quản trị Kinh doanh (MBA) và Cử nhân Quản trị Kinh doanh tại Trường Đại học Kinh tế TP. Hồ Chí Minh (UEH).',
                    en: 'Tran Thanh Tung, MBA serves as Vice Head of the Digital Economy Department and Full-time Lecturer at the Faculty of Business Administration, Nguyen Tat Thanh University (NTTU) in Ho Chi Minh City. He holds both an MBA and a Bachelor of Business Administration from the University of Economics Ho Chi Minh City (UEH).',
                    zh: '陈清松 (Tran Thanh Tung, MBA) 现任胡志明市阮必成大学 (NTTU) 工商管理学院数字经济系副主任及全职讲师。他先后在胡志明市经济大学 (UEH) 获得工商管理硕士 (MBA) 与工商管理学士学位。',
                  })}
                </p>
                <p>
                  {tx({
                    vi: 'Trước khi gắn bó với công tác giảng dạy và nghiên cứu học thuật, ông tích lũy hơn một thập kỷ kinh nghiệm thực chiến trong lĩnh vực Digital Marketing, chiến lược tiếp thị và CRM/phân tích dữ liệu tại các doanh nghiệp đa quốc gia và công nghệ hàng đầu như KPMG Vietnam, Chailease International Leasing, VeXeRe và Prime Group.',
                    en: 'Prior to academia, he accumulated over a decade of industry experience in Digital Marketing, marketing strategy, and CRM/data analytics across multinational and technology enterprises including KPMG Vietnam, Chailease International Leasing, VeXeRe, and Prime Group.',
                    zh: '投身高校教学与科研之前，他曾在 KPMG Vietnam、Chailease International Leasing、VeXeRe 和 Prime Group 等跨国企业与科技公司积累了十余年数字营销、营销战略与 CRM/数据分析实战经验。',
                  })}
                </p>
                <p>
                  {tx({
                    vi: 'Tại NTTU, ông phụ trách xây dựng chương trình đào tạo ngành Kinh tế số và tham gia công tác đảm bảo chất lượng, kiểm định giáo dục đại học (theo Thông tư 04 & 17 của Bộ GD&ĐT và chuẩn UPM). Đồng thời, ông sáng lập VNEconomics (vneconomics.com) và thư viện VibeLab Việt nhằm chia sẻ tri thức kinh tế số và công cụ AI/tự động hóa minh bạch cho cộng đồng.',
                    en: 'At NTTU, he leads curriculum development for the Digital Economy program and contributes to higher-education quality assurance and accreditation (MOET Circulars 04 & 17 and UPM standards). He also founded VNEconomics (vneconomics.com) and VibeLab Viet to share transparent digital economy research and open-source AI/automation tools with the community.',
                    zh: '在 NTTU 期间，他主导数字经济专业培养方案建设，并参与高等教育质量保障与评估认证工作（依据越南教育培训部第 04/17 号通告及 UPM 标准）。同时，他创办了 VNEconomics (vneconomics.com) 与 VibeLab Viet，向社区分享透明的数字经济知识与开源 AI/自动化工具。',
                  })}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-2.5">
                <a
                  href="mailto:tran.tung@ntt.edu.vn"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 px-3.5 py-2 rounded-xl transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>tran.tung@ntt.edu.vn</span>
                </a>
                {profileLinks.map((item) => (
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
              {tx({
                vi: 'Lĩnh vực giảng dạy & nghiên cứu',
                en: 'Teaching & Research Interests',
                zh: '教学与研究领域',
              })}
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
          <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-brand-600 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-ink-900">
                {tx({
                  vi: 'Quá trình công tác',
                  en: 'Career & Affiliations',
                  zh: '工作与学术履历',
                })}
              </h2>
            </div>
            <ul className="space-y-4">
              {employments.map((emp) => (
                <li
                  key={`${emp.org}-${emp.role}`}
                  className="border-l-2 border-brand-200 pl-4 py-0.5"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-ink-900">{emp.role}</h3>
                    {emp.current && (
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        {tx({ vi: 'Hiện tại', en: 'Current', zh: '现任' })}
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

          <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-support-600 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-ink-900">
                {tx({
                  vi: 'Học vấn & Chứng chỉ',
                  en: 'Education & Certifications',
                  zh: '学历背景与专业认证',
                })}
              </h2>
            </div>
            <ul className="space-y-4">
              {educations.map((edu) => (
                <li
                  key={`${edu.degree}-${edu.school}`}
                  className="border-l-2 border-support-500/40 pl-4 py-0.5"
                >
                  <h3 className="text-sm font-bold text-ink-900">{edu.degree}</h3>
                  <p className="text-xs font-semibold text-support-700 mt-0.5">{edu.school}</p>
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
                {tx({
                  vi: 'Công trình & Xuất bản tiêu biểu',
                  en: 'Selected Publications & Works',
                  zh: '代表性论著与出版物',
                })}
              </h2>
            </div>
            <a
              href="https://orcid.org/0009-0003-9206-916X"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              <span>
                {tx({
                  vi: 'Xem hồ sơ gốc trên ORCID',
                  en: 'View Official ORCID Profile',
                  zh: '查看 ORCID 官方档案',
                })}
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="divide-y divide-slate-100">
            {works.map((work) => (
              <div key={work.title} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2 text-[11px] font-semibold mb-1">
                  <span className="bg-slate-100 text-ink-700 px-2 py-0.5 rounded-md font-mono">
                    {work.year}
                  </span>
                  <span className="text-brand-600">{work.type}</span>
                  {work.doi && <span className="text-ink-400 font-mono">DOI: {work.doi}</span>}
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
