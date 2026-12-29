// Module ảo do scripts/lib/vite-page-data.mjs tạo ra lúc build / chạy dev.
declare module 'virtual:vne-stats' {
  export const RESOURCE_COUNT: number;
  export const GUIDE_COUNT: number;
  export const PAGE_DATA_VERSION: string;
}

declare module 'virtual:vne-home/*' {
  const data: import('./pageData').HomeData;
  export default data;
}

declare module 'virtual:vne-guide-tools/*' {
  const data: Record<string, import('./index').Resource>;
  export default data;
}

declare module 'virtual:vne-companies/*' {
  const data: import('./pageData').TechCompanySummary[];
  export default data;
}

declare module 'virtual:vne-company-search' {
  const data: import('./pageData').TechCompanySearchEntry[];
  export default data;
}

declare module 'virtual:vne-guide-links/*' {
  const data: Record<string, import('./pageData').GuideLinkData>;
  export default data;
}

declare module 'virtual:vne-hub-links/*' {
  const data: import('./pageData').HubCrossLinksMap;
  export default data;
}
