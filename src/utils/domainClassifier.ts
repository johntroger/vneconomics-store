import { Resource } from '../types';

export type DomainKey =
  | 'tai-chinh-ke-toan-ngan-hang'
  | 'marketing-ban-hang'
  | 'thiet-ke-sang-tao'
  | 'media-video-am-thanh'
  | 'giao-duc-nghien-cuu'
  | 'quan-tri-nhan-su-phap-ly'
  | 'du-lieu-phan-tich'
  | 'y-te-suc-khoe'
  | 'lap-trinh-ai-it'
  | 'logistics-chuoi-cung-ung-xnk';

export interface DomainInfo {
  key: DomainKey;
  slug: DomainKey;
  name: string;
  shortLabel: string;
  description: string;
  iconName:
    | 'Landmark'
    | 'Megaphone'
    | 'Palette'
    | 'Film'
    | 'GraduationCap'
    | 'Briefcase'
    | 'BarChart3'
    | 'HeartPulse'
    | 'Code2'
    | 'Truck';
}

export const DOMAIN_OPTIONS: DomainInfo[] = [
  {
    key: 'tai-chinh-ke-toan-ngan-hang',
    slug: 'tai-chinh-ke-toan-ngan-hang',
    name: 'Tài chính, Kế toán & Ngân hàng',
    shortLabel: 'Tài chính & Kế toán',
    description:
      'Phần mềm kế toán kép, xuất hóa đơn, phân tích đầu tư định lượng (Quant), Core Banking, chuyển mạch thanh toán và bóc tách báo cáo tài chính PDF.',
    iconName: 'Landmark',
  },
  {
    key: 'marketing-ban-hang',
    slug: 'marketing-ban-hang',
    name: 'Marketing, SEO & Thương mại',
    shortLabel: 'Marketing & SEO',
    description:
      'Công cụ Marketing Automation, quản lý quan hệ khách hàng (CRM), A/B Testing, Email Newsletter, rút gọn link UTM, phân tích web và thương mại điện tử.',
    iconName: 'Megaphone',
  },
  {
    key: 'thiet-ke-sang-tao',
    slug: 'thiet-ke-sang-tao',
    name: 'Thiết kế & Sáng tạo Trực quan',
    shortLabel: 'Thiết kế & Đồ họa',
    description:
      'Ứng dụng thiết kế UI/UX, đồ họa vector, chỉnh sửa ảnh, dựng hình 3D/CAD, vẽ sơ đồ, bảng trắng và quản lý font chữ.',
    iconName: 'Palette',
  },
  {
    key: 'media-video-am-thanh',
    slug: 'media-video-am-thanh',
    name: 'Media, Video & Âm thanh',
    shortLabel: 'Media & Video',
    description:
      'Công cụ dựng phim, quay màn hình, nhận diện giọng nói tạo phụ đề tự động (ASR), chuyển văn bản thành giọng nói (TTS) và xử lý âm thanh.',
    iconName: 'Film',
  },
  {
    key: 'giao-duc-nghien-cuu',
    slug: 'giao-duc-nghien-cuu',
    name: 'Giáo dục & Nghiên cứu Học thuật',
    shortLabel: 'Giáo dục & Nghiên cứu',
    description:
      'Phần mềm quản lý tài liệu trích dẫn (Zotero), soạn thảo học thuật (LaTeX/Typst), phân tích kinh tế lượng, ghi chú tri thức và hỗ trợ giảng dạy.',
    iconName: 'GraduationCap',
  },
  {
    key: 'quan-tri-nhan-su-phap-ly',
    slug: 'quan-tri-nhan-su-phap-ly',
    name: 'Quản trị, Nhân sự & Pháp lý',
    shortLabel: 'Quản trị & Pháp lý',
    description:
      'Hệ thống quản trị nhân sự (HRM), chấm công, ký tên điện tử (E-Sign), số hóa công văn/hợp đồng (OCR) và quản lý dự án doanh nghiệp.',
    iconName: 'Briefcase',
  },
  {
    key: 'du-lieu-phan-tich',
    slug: 'du-lieu-phan-tich',
    name: 'Phân tích Dữ liệu & BI',
    shortLabel: 'Dữ liệu & BI',
    description:
      'Nền tảng Business Intelligence (BI), trực quan hóa dashboard, cơ sở dữ liệu phân tích hiệu năng cao, ETL và xử lý bảng tính lớn.',
    iconName: 'BarChart3',
  },
  {
    key: 'y-te-suc-khoe',
    slug: 'y-te-suc-khoe',
    name: 'Y tế, Sinh học & Sức khỏe',
    shortLabel: 'Y tế & Sinh học',
    description:
      'Hệ thống bệnh án điện tử (EMR/EHR), máy chủ PACS & trình xem ảnh y khoa DICOM, AI chẩn đoán hình ảnh, chuẩn HL7 FHIR và tin sinh học.',
    iconName: 'HeartPulse',
  },
  {
    key: 'lap-trinh-ai-it',
    slug: 'lap-trinh-ai-it',
    name: 'Lập trình, AI & Hạ tầng IT',
    shortLabel: 'Lập trình & IT',
    description:
      'Coding Agents, trợ lý lập trình, DevOps, Docker/Kubernetes, an ninh mạng, RAG/LLM cục bộ và công cụ kỹ thuật phần mềm.',
    iconName: 'Code2',
  },
  {
    key: 'logistics-chuoi-cung-ung-xnk',
    slug: 'logistics-chuoi-cung-ung-xnk',
    name: 'Logistics, Chuỗi cung ứng & Xuất nhập khẩu',
    shortLabel: 'Logistics & XNK',
    description:
      'Hệ thống quản lý kho vận (WMS), điều phối vận tải (TMS), giám sát đội xe GPS, tối ưu lộ trình giao hàng (VRP), xếp hàng container và chứng từ điện tử EDI/xuất nhập khẩu.',
    iconName: 'Truck',
  },
];

function extractAudienceSection(html: string): string {
  if (!html) return '';
  const match = html.match(
    /<h[23][^>]*>(?:[^<]*(?:Ai là người|Đối tượng sử dụng|Phù hợp với ai)[^<]*)<\/h[23]>([\s\S]*?)(?=<h[23]|$)/i
  );
  return match ? match[1].replace(/<[^>]+>/g, ' ') : '';
}

export interface DomainClassification {
  domains: DomainKey[];
  coreDomains: DomainKey[];
}

const CORE_FINANCE_SLUGS = new Set([
  'akaunting',
  'invoice-ninja',
  'frappe-books',
  'bigcapital',
  'apache-fineract',
  'openbb',
  'quantlib',
  'backtrader',
  'vectorbt',
  'hyperswitch',
  'beancount',
  'gnucash',
  'firefly-iii',
  'actual-budget',
  'freqtrade',
  'qlib',
  'erpnext',
  'btcpayserver',
  'tabula',
  'ghostfolio',
  'maybe-finance',
  'portfolio-performance',
  'paisa',
  'rotki',
  'fava',
  'hledger',
  'ledger-cli',
  'invoiceplane',
  'opensourcepos',
  'lago',
  'killbill',
  'tigerbeetle',
  'formance-ledger',
  'blnk',
  'moov-ach',
  'frappe-lending',
  'mifos-x-web',
  'quantconnect-lean',
  'nautilus-trader',
  'vnpy',
  'jesse',
  'finrl',
  'quantstats',
  'pyportfolioopt',
  'riskfolio-lib',
  'gs-quant',
  'arch-econometrics',
  'split-pro',
  'spliit',
]);

const MARKETING_NON_CORE_CATEGORIES = new Set([
  'Coding agent và cách làm dự án',
  'Skills và phương pháp làm việc',
  'Dữ liệu và giao diện ứng dụng',
]);

const CORE_MARKETING_SLUGS = new Set([
  'mautic',
  'mixpost',
  'growthbook',
  'medusa',
  'bagisto',
  'formbricks',
  'keila',
  'dub',
  'twenty',
  'listmonk',
  'postiz',
  'posthog',
  'plausible',
  'umami',
  'matomo',
  'ghost',
  'saleor',
  'woocommerce',
  'chatwoot',
  'typebot',
  'chaskiq',
  'vendure',
  'prestashop',
  'sylius',
  'evershop',
  'nopcommerce',
  'spree',
  'suitecrm',
  'krayin-crm',
  'corteza',
  'dittofeed',
  'parcelvoy',
  'novu',
  'plunk',
  'postal',
  'grapesjs',
  'email-builder-js',
  'mjml',
  'heyform',
  'opnform',
  'fider',
  'clearflask',
  'serpbear',
  'python-seo-analyzer',
  'ackee',
  'wagtail',
]);

const CORE_MEDICAL_SLUGS = new Set([
  'openmrs-core',
  'orthanc',
  'ohif-viewers',
  '3d-slicer',
  'monai',
  'medplum',
  'hapi-fhir',
  'biopython',
  'scanpy',
  'librehealth-ehr',
  'openemr',
  'bahmni-core',
  'hospitalrun-frontend',
  'dhis2-core',
  'openimis',
  'senaite-lims',
  'openelis-global',
  'dcm4chee-arc',
  'cornerstone3d',
  'weasis',
  'horos',
  'invesalius3',
  'pydicom',
  'dcm2niix',
  'qupath',
  'cellprofiler',
  'fhir-server',
  'synthea',
  'ohdsi-atlas',
  'lifelines',
  'mne-python',
  'neurokit',
  'rdkit',
  'deepchem',
  'openmm',
  'galaxy-bio',
  'nextflow',
  'gatk',
  'nightscout-cgm',
  'goldencheetah',
]);

const CORE_ADMIN_LEGAL_SLUGS = new Set([
  'orangehrm',
  'opensign',
  'kimai',
  'leantime',
  'frappe-hrms',
  'docuseal',
  'paperless-ngx',
  'stirling-pdf',
  'ocrmypdf',
  'onlyoffice',
  'nextcloud',
  'plane',
  'erpnext',
  'odoo',
  'horilla-hr',
  'icehrm',
  'docassemble',
  'open-terms-archive',
  'courtlistener',
  'ciso-assistant',
  'teedy',
  'alfresco-community',
  'snipe-it',
  'glpi',
  'inventree',
  'zammad',
  'freescout',
  'peppermint',
  'openproject',
  'taiga',
  'huly',
  'cal-diy',
  'easyappointments',
  'rallly',
  'solidtime',
  'traggo',
  'mattermost',
  'rocketchat',
  'passbolt',
  'privacyidea',
  'pretix',
  'alfio',
]);

const CORE_EDUCATION_SLUGS = new Set([
  'zotero',
  'anki',
  'quarto-cli',
  'ojs',
  'canvas-lms',
  'tutor-openedx',
  'chamilo-lms',
  'frappe-lms',
  'oppia',
  'safe-exam-browser',
  'jasp',
  'jamovi',
  'psychopy',
  'opensesame',
  'praat',
  'orange-data-mining',
  'gephi',
  'openrefine',
  'geoda',
  'dataverse',
  'inveniordm',
  'osf',
  'limesurvey',
  'kobotoolbox',
  'marp-cli',
  'sioyek',
  'freeplane',
  'sagemath',
  'wxmaxima',
]);

const CORE_LOGISTICS_SLUGS = new Set([
  'osrm',
  'inventree',
  'odoo',
  'erpnext',
  'dolibarr',
  'openboxes',
  'modernwms',
  'openwms',
  'part-db',
  'sentry-wms',
  'frepple',
  'or-tools',
  'fleetbase',
  'traccar',
  'openremote',
  'karrio',
  'vroom',
  'graphhopper',
  'jsprit',
  'valhalla',
  'pyvrp',
  '3d-bin-container-packing',
  'apache-camel',
  'tradetrust',
  'open-attestation',
  'bots-edi',
  'smooks',
  'pelias',
  'loadpartner-tms',
  'neozhu-tms',
  'routingpy',
  'bwip-js',
  'zxing',
  'open-supply-hub',
  'openstreetmap-website',
]);

export function classifyResourceDomains(item: Resource): DomainClassification {
  // Ở trình duyệt, chỉ mục không có `content`: dùng kết quả đã phân loại lúc build
  if (item.domains && item.coreDomains && !item.content) {
    return { domains: item.domains as DomainKey[], coreDomains: item.coreDomains as DomainKey[] };
  }
  const slug = (item.slug || '').toLowerCase();
  const title = item.title || '';
  const excerpt = item.excerpt || '';
  const category = item.category || '';
  const audience = extractAudienceSection(item.content || '');
  const briefAndAud = `${title} ${excerpt} ${audience}`;

  const domains = new Set<DomainKey>();
  const coreDomains = new Set<DomainKey>();

  const isAdblocker = /(adguard|pihole|ublock|chặn quảng cáo)/i.test(title);
  const isBlockchainContract = /(smart contract|solidity|ethereum|openzeppelin|web3)/i.test(
    title + ' ' + excerpt
  );

  // 1. Tài chính, Kế toán & Ngân hàng
  if (CORE_FINANCE_SLUGS.has(slug) || category === 'Tài chính, kế toán và đầu tư') {
    domains.add('tai-chinh-ke-toan-ngan-hang');
    coreDomains.add('tai-chinh-ke-toan-ngan-hang');
  } else if (
    /(kế toán|kiểm toán|tài chính|ngân hàng|chứng khoán|đầu tư|kinh tế lượng|econometric|hóa đơn|invoice|sao kê|ngân sách|fintech|quant\b|thanh toán)/i.test(
      briefAndAud
    )
  ) {
    domains.add('tai-chinh-ke-toan-ngan-hang');
    if (/(kế toán|kiểm toán|ngân hàng|chứng khoán|kinh tế lượng|hóa đơn)/i.test(title + ' ' + excerpt)) {
      coreDomains.add('tai-chinh-ke-toan-ngan-hang');
    }
  }

  // 2. Marketing, SEO & Thương mại
  if (CORE_MARKETING_SLUGS.has(slug) || category === 'Marketing, CRM và chăm sóc khách hàng') {
    domains.add('marketing-ban-hang');
    coreDomains.add('marketing-ban-hang');
  } else if (
    !isAdblocker &&
    // Chỉ xét tiêu đề + tóm tắt: phần "Đối tượng sử dụng" của rất nhiều công cụ chung chung
    // (Pandoc, FFmpeg...) có nhắc "chuyên viên marketing", làm trang Marketing lẫn công cụ không liên quan.
    // Bỏ "chuyển đổi" (chuyển đổi file) và "khách hàng" đứng riêng vì quá rộng.
    /(\bmarketing\b|\bmarketer\b|\bseo\b|\bcrm\b|copywriter|social media|mạng xã hội|email marketing|newsletter|bản tin|thương mại điện tử|e-?commerce|landing page|trang đích|chăm sóc khách hàng|quan hệ khách hàng|hỗ trợ khách hàng|bán hàng|affiliate|\butm\b|web analytics|phân tích (lưu lượng|web)|khảo sát)/i.test(
      `${title} ${excerpt}`
    )
  ) {
    domains.add('marketing-ban-hang');
    // Framework/công cụ lập trình chỉ nhắc "chuẩn SEO" thì vẫn thuộc lĩnh vực, nhưng không đứng đầu trang Marketing.
    const isDevTooling = MARKETING_NON_CORE_CATEGORIES.has(category);
    if (!isDevTooling && /(\bmarketing\b|\bseo\b|\bcrm\b|thương mại điện tử|e-commerce|newsletter)/i.test(title + ' ' + excerpt)) {
      coreDomains.add('marketing-ban-hang');
    }
  }

  // 3. Thiết kế & Sáng tạo Trực quan
  const isDbSchemaOnly = /(drawdb|erd|cơ sở dữ liệu)/i.test(title) && !/figma|ui\/ux|đồ họa/i.test(title);
  if (
    category === 'Thiết kế và hình ảnh' ||
    (!isDbSchemaOnly &&
      /(thiết kế đồ họa|ui\/ux|figma|vector|svg|3d|cad|blender|pixel art|font|typography|ảnh|minh họa|whiteboard|excalidraw|penpot|krita|gimp|inkscape)/i.test(
        title + ' ' + excerpt
      ))
  ) {
    domains.add('thiet-ke-sang-tao');
    if (category === 'Thiết kế và hình ảnh') {
      coreDomains.add('thiet-ke-sang-tao');
    }
  }

  // 4. Media, Video & Âm thanh
  if (
    category === 'Âm thanh và video' ||
    /(video|âm thanh|audio|podcast|dựng phim|\bdaw\b|lồng tiếng|\btts\b|\basr\b|whisper|phụ đề|subtitle|quay màn hình|ffmpeg|streamer)/i.test(
      title + ' ' + excerpt
    )
  ) {
    domains.add('media-video-am-thanh');
    if (category === 'Âm thanh và video') {
      coreDomains.add('media-video-am-thanh');
    }
  }

  // 5. Giáo dục & Nghiên cứu Học thuật
  if (CORE_EDUCATION_SLUGS.has(slug) || category === 'Giáo dục và nghiên cứu khoa học') {
    domains.add('giao-duc-nghien-cuu');
    coreDomains.add('giao-duc-nghien-cuu');
  } else if (
    /(zotero|latex|typst|quarto|anki|moodle|học thuật|nghiên cứu sinh|giảng viên|sinh viên|giáo viên|luận văn|luận án|bài báo khoa học|kinh tế lượng|trích dẫn|bibtex|tài liệu scan|ocr)/i.test(
      briefAndAud
    )
  ) {
    domains.add('giao-duc-nghien-cuu');
    if (/(zotero|latex|typst|học thuật|luận văn|kinh tế lượng|giáo trình|anki)/i.test(title + ' ' + excerpt)) {
      coreDomains.add('giao-duc-nghien-cuu');
    }
  }

  // 6. Quản trị, Nhân sự & Pháp lý
  if (CORE_ADMIN_LEGAL_SLUGS.has(slug)) {
    domains.add('quan-tri-nhan-su-phap-ly');
    coreDomains.add('quan-tri-nhan-su-phap-ly');
  } else if (
    !isBlockchainContract &&
    (category === 'Tài liệu và công việc văn phòng' ||
      /(nhân sự|\bhr\b|chấm công|tuyển dụng|luật sư|pháp lý|hợp đồng|ký tên điện tử|chữ ký số|e-sign|công văn|văn phòng|quản lý dự án|okr)/i.test(
        briefAndAud
      ))
  ) {
    domains.add('quan-tri-nhan-su-phap-ly');
    if (/(nhân sự|pháp lý|hợp đồng|ký tên điện tử|công văn|chấm công)/i.test(title + ' ' + excerpt)) {
      coreDomains.add('quan-tri-nhan-su-phap-ly');
    }
  }

  // 7. Phân tích Dữ liệu & BI
  if (
    category === 'Phân tích dữ liệu và BI' ||
    (category === 'Dữ liệu và giao diện ứng dụng' &&
      !CORE_FINANCE_SLUGS.has(slug) &&
      !CORE_MEDICAL_SLUGS.has(slug) &&
      !CORE_LOGISTICS_SLUGS.has(slug)) ||
    /(business intelligence|\bbi\b|dashboard|trực quan hóa dữ liệu|phân tích dữ liệu|sql|duckdb|clickhouse|superset|metabase|pandas|polars|jupyter|etl|biểu đồ)/i.test(
      title + ' ' + excerpt
    )
  ) {
    domains.add('du-lieu-phan-tich');
    if (category === 'Phân tích dữ liệu và BI' || /(\bbi\b|dashboard|phân tích dữ liệu|trực quan hóa|duckdb|superset|metabase)/i.test(title + ' ' + excerpt)) {
      coreDomains.add('du-lieu-phan-tich');
    }
  }

  // 8. Y tế, Sinh học & Sức khỏe
  if (CORE_MEDICAL_SLUGS.has(slug)) {
    domains.add('y-te-suc-khoe');
    coreDomains.add('y-te-suc-khoe');
  } else if (
    /(bác sĩ|bệnh viện|lâm sàng|y tế|y sinh|dược|bệnh nhân|dicom|hl7|fhir|tin sinh học|bioinformatics|genomics)/i.test(
      title + ' ' + excerpt
    )
  ) {
    domains.add('y-te-suc-khoe');
    coreDomains.add('y-te-suc-khoe');
  }

  // 9. Lập trình, AI & Hạ tầng IT
  if (
    category === 'Coding agent và cách làm dự án' ||
    category === 'AI trên máy và không gian trò chuyện' ||
    category === 'Skills và phương pháp làm việc' ||
    /(lập trình|developer|coding|devops|kubernetes|docker|sdk|api\b|an ninh mạng|bảo mật|git\b|llm|agent)/i.test(
      title + ' ' + excerpt
    )
  ) {
    domains.add('lap-trinh-ai-it');
    if (category === 'Coding agent và cách làm dự án' || category === 'AI trên máy và không gian trò chuyện') {
      coreDomains.add('lap-trinh-ai-it');
    }
  }

  // 10. Logistics, Chuỗi cung ứng & Xuất nhập khẩu
  if (CORE_LOGISTICS_SLUGS.has(slug)) {
    domains.add('logistics-chuoi-cung-ung-xnk');
    coreDomains.add('logistics-chuoi-cung-ung-xnk');
  } else if (
    /(logistics|chuỗi cung ứng|supply chain|kho vận|xuất nhập khẩu|vận tải|giao nhận|\bwms\b|\btms\b|vận đơn|hải quan|container|định tuyến xe|\bvrp\b|\bedi\b|mã vạch)/i.test(
      briefAndAud
    )
  ) {
    domains.add('logistics-chuoi-cung-ung-xnk');
    if (/(logistics|chuỗi cung ứng|kho vận|xuất nhập khẩu|\bwms\b|\btms\b|vận tải)/i.test(title + ' ' + excerpt)) {
      coreDomains.add('logistics-chuoi-cung-ung-xnk');
    }
  }

  // Fallback if none matched
  if (domains.size === 0) {
    domains.add('quan-tri-nhan-su-phap-ly');
  }

  return {
    domains: Array.from(domains),
    coreDomains: Array.from(coreDomains),
  };
}
