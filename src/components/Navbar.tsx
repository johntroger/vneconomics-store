import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Bell,
  HelpCircle,
  Github,
  Menu,
  X,
  ShieldCheck,
  LogIn,
  LogOut,
  User as UserIcon,
  Star,
  ArrowRight,
  ExternalLink,
  Building2,
  Coffee,
  Cpu,
  GraduationCap,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RESOURCE_COUNT } from 'virtual:vne-stats';
import { resourceIndex, useLazyData } from '../utils/lazyData';
import { searchResources } from '../utils/search';
import {
  useTranslation,
  getBrandName,
  getParentSiteUrl,
  getCategoryLabel,
  formatNumberLocalized,
  type SupportedLanguage,
} from '../core/i18n';

interface NavbarProps {
  onOpenSearch?: () => void;
}

const KOFI_URL = 'https://ko-fi.com/N0X82CP8UB';
const LMS_URL = 'https://staging-store.vneconomics.com/lms';
const OPEN_DATA_URL = 'https://vnresearch-dictionary.vercel.app/data';

const LANG_BUTTONS: { code: SupportedLanguage; flag: string; label: string }[] = [
  { code: 'vi', flag: '🇻🇳', label: 'VI' },
  { code: 'en', flag: '🌐', label: 'EN' },
  { code: 'zh', flag: '🇨🇳', label: 'ZH' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signInWithGoogle, logout } = useAuth();
  const { lang, setLanguage, t, tx } = useTranslation();

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  const brandName = getBrandName(lang);
  const parentSiteUrl = getParentSiteUrl(lang);
  const totalFormatted = formatNumberLocalized(RESOURCE_COUNT, lang);

  // Chỉ mục tìm kiếm khá nặng nên chỉ tải khi người dùng bấm vào ô tìm kiếm
  const { data: searchIndex } = useLazyData(resourceIndex, lang, isSearchFocused);

  // Sync search input with URL query param if on /tai-nguyen
  useEffect(() => {
    if (location.pathname === '/tai-nguyen') {
      const q = searchParams.get('q') || '';
      setSearchQuery(q);
    }
  }, [location.pathname, searchParams]);

  // Click outside to close search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node) &&
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(e.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent, customQuery?: string) => {
    e.preventDefault();
    const q = (customQuery !== undefined ? customQuery : searchQuery).trim();
    setIsSearchFocused(false);
    if (q) {
      navigate(`/tai-nguyen?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/tai-nguyen');
    }
  };

  const handleSelectSuggestion = (slug: string) => {
    setIsSearchFocused(false);
    navigate(`/san-pham/${slug}`);
  };

  // Debounce search query so typing doesn't rescan the entire index on every keystroke
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(searchQuery), 120);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const searchResults = useMemo(() => {
    if (!isSearchFocused || !searchIndex || !debouncedQuery.trim()) return [];
    return searchResources(searchIndex, debouncedQuery, 5);
  }, [isSearchFocused, debouncedQuery, searchIndex]);

  const trendingTags = useMemo(
    () => [
      { label: 'MarkItDown', q: 'markitdown' },
      { label: tx({ vi: 'Chuyển PDF', en: 'PDF Converter', zh: 'PDF 转换' }), q: 'pdf' },
      { label: tx({ vi: 'Obsidian Ghi Chú', en: 'Obsidian Notes', zh: 'Obsidian 笔记' }), q: 'obsidian' },
      { label: tx({ vi: 'AI Offline Trên Máy', en: 'Local Offline AI', zh: '本地离线 AI' }), q: 'ai' },
      { label: 'Coding Agent', q: 'agent' },
      { label: tx({ vi: 'Làm Landing Page', en: 'Landing Page', zh: '落地页构建' }), q: 'landing page' },
      { label: tx({ vi: 'Mã Nguồn Mở', en: 'Open Source', zh: '开源软件' }), q: tx({ vi: 'mã nguồn mở', en: 'open source', zh: '开源' }) },
    ],
    [lang]
  );

  const renderLanguageSwitcher = (compact = false) => (
    <div
      role="group"
      aria-label={t('nav.switchLangAria')}
      className={`inline-flex items-center rounded-full border p-0.5 font-bold shrink-0 ${
        compact
          ? 'bg-slate-100 border-slate-200 text-[10px]'
          : 'bg-white border-slate-200 text-[11px] shadow-2xs'
      }`}
    >
      {LANG_BUTTONS.map((btn) => {
        const active = lang === btn.code;
        return (
          <button
            key={btn.code}
            type="button"
            onClick={() => setLanguage(btn.code)}
            className={`px-2 py-0.5 rounded-full transition-colors ${
              active
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-ink-600 hover:text-brand-700 hover:bg-slate-100'
            }`}
          >
            {btn.flag} {btn.code === 'zh' && lang === 'zh' ? '中文' : btn.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200/90 shadow-xs">
      {/* Top Utility Bar */}
      <div className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-medium hidden md:block text-ink-500">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="hover:text-ink-800 transition-colors cursor-pointer">
              {t('nav.creatorChannel')}
            </span>
            <span className="text-slate-300">|</span>
            <span className="hover:text-ink-800 transition-colors cursor-pointer">
              {t('common.storeName')}
            </span>
            <span className="text-slate-300">|</span>
            <div className="flex items-center gap-1.5">
              <span>{t('nav.sourceCode')}</span>
              <a
                href="https://github.com/johntroger/vneconomics-store"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-brand-600 transition-colors flex items-center gap-1 text-ink-700 font-semibold"
              >
                <Github className="w-3.5 h-3.5 inline" />
                <span>GitHub</span>
              </a>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/huong-dan" className="flex items-center gap-1 hover:text-brand-600 transition-colors">
              <Bell className="w-3.5 h-3.5 text-slate-400" />
              <span>{t('nav.practiceGuides')}</span>
            </Link>
            <Link to="/tieu-chi" className="flex items-center gap-1 hover:text-brand-600 transition-colors">
              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
              <span>{t('common.criteria')}</span>
            </Link>
            <a
              href={KOFI_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={t('nav.buyCoffeeTitle')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3b6fd4] hover:bg-[#2f5cb3] text-white font-bold text-[11px] shadow-2xs transition-colors shrink-0"
            >
              <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="whitespace-nowrap">{t('nav.buyCoffee')}</span>
            </a>
            {renderLanguageSwitcher(false)}
          </div>
        </div>
      </div>

      {/* Mobile Top Bar: coffee + language + search */}
      <div ref={mobileSearchRef} className="sm:hidden relative bg-brand-600 text-white">
        <div className="flex items-center gap-1.5 px-3 py-2">
          <a
            href={KOFI_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={t('nav.buyCoffeeTitle')}
            aria-label={t('nav.buyCoffee')}
            className="inline-flex items-center gap-1.5 h-8 pl-1 pr-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 font-bold text-[11px] shrink-0 transition-colors"
          >
            <span className="w-6 h-6 rounded-full bg-white text-brand-600 flex items-center justify-center">
              <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span className="whitespace-nowrap max-[359px]:hidden">{t('nav.buyCoffee')}</span>
          </a>

          <div
            role="group"
            aria-label={t('nav.switchLangAria')}
            className="inline-flex items-center h-8 rounded-full bg-white/15 border border-white/25 p-0.5 text-[11px] font-bold shrink-0"
          >
            {LANG_BUTTONS.map((btn) => {
              const active = lang === btn.code;
              return (
                <button
                  key={btn.code}
                  type="button"
                  onClick={() => setLanguage(btn.code)}
                  aria-pressed={active}
                  className={`h-full px-2 rounded-full transition-colors ${
                    active ? 'bg-white text-brand-700 shadow-xs' : 'text-white/90 hover:bg-white/15'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSearchSubmit} className="flex-1 min-w-0">
            <div className="flex items-center h-8 bg-white rounded-full overflow-hidden pl-3 pr-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchFocused(true);
                }}
                onFocus={() => setIsSearchFocused(true)}
                placeholder={t('common.search')}
                aria-label={t('nav.mobileSearchPlaceholder')}
                className="w-full min-w-0 text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none bg-transparent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-slate-400"
                  title={t('nav.clearSearch')}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="p-1.5 text-ink-700 hover:text-brand-600"
                aria-label={t('common.search')}
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

          {isSearchFocused && searchQuery.trim() && searchResults.length > 0 && (
            <div className="absolute left-3 right-3 top-full mt-1 text-ink-900 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 text-xs max-h-72 overflow-y-auto">
              {searchResults.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelectSuggestion(item.slug)}
                  className="px-3 py-2 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-ink-900">{item.title}</span>
                    <span className="text-[10px] text-amber-500 font-semibold">
                      {item.stars ? `${(item.stars / 1000).toFixed(0)}k★` : '5★'}
                    </span>
                  </div>
                  <p className="text-[11px] text-ink-500 truncate mt-0.5">{item.excerpt}</p>
                </div>
              ))}
              <div className="p-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={(e) => handleSearchSubmit(e)}
                  className="w-full py-1.5 bg-brand-50 text-brand-700 font-bold text-xs rounded text-center"
                >
                  {t('nav.viewCatalogResults')}
                </button>
              </div>
            </div>
          )}
      </div>

      {/* Main Search & Logo Bar */}
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 pb-2.5">
        <div className="flex items-center justify-between gap-2 sm:gap-8">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-slate-200/90 flex items-center justify-center p-1 shadow-2xs group-hover:scale-105 group-hover:border-brand-300 transition-all overflow-hidden">
              <img
                src="/logo.png"
                alt={`Vneconomics - ${brandName}`}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-lg sm:text-2xl font-black tracking-tight text-ink-900 group-hover:text-brand-700 transition-colors">
                  {brandName}
                </span>
                <span className="bg-brand-600 text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded tracking-wide">
                  MALL
                </span>
              </div>
              <p className="text-[10px] text-ink-500 font-medium tracking-wide mt-1 hidden sm:block">
                {t('nav.editorialTagline')}
              </p>
            </div>
          </Link>

          {/* Desktop Search Box with Instant Autocomplete Dropdown */}
          <div ref={searchContainerRef} className="flex-1 min-w-0 max-w-2xl hidden sm:block relative">
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="flex items-center bg-white border-2 border-brand-600 rounded-xl overflow-hidden shadow-2xs focus-within:border-brand-700 transition-colors">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchFocused(true);
                  }}
                  onFocus={() => setIsSearchFocused(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setIsSearchFocused(false);
                  }}
                  placeholder={t('nav.searchPlaceholder')}
                  className="w-full px-4 py-2.5 text-xs sm:text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setIsSearchFocused(true);
                    }}
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full mr-1 transition-colors"
                    title={t('nav.clearSearch')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                {onOpenSearch && !searchQuery && (
                  <button
                    type="button"
                    onClick={onOpenSearch}
                    title={tx({
                      vi: 'Tìm nhanh công cụ, hướng dẫn & công ty (Ctrl+K)',
                      en: 'Quick search tools, guides & companies (Ctrl+K)',
                      zh: '快速搜索工具、教程与企业 (Ctrl+K)',
                    })}
                    className="hidden lg:inline-flex items-center gap-1 px-2 py-1 mr-2 rounded-md border border-slate-200 bg-slate-50 text-[10px] font-mono font-semibold text-ink-500 hover:bg-slate-100 hover:text-ink-800 transition-colors shrink-0"
                  >
                    Ctrl K
                  </button>
                )}

                <button
                  type="submit"
                  className="bg-brand-600 hover:bg-brand-700 text-white px-5 sm:px-6 py-2.5 font-semibold text-xs sm:text-sm flex items-center justify-center transition-colors shrink-0"
                >
                  <Search className="w-4 h-4 mr-1.5" />
                  <span>{t('common.search')}</span>
                </button>
              </div>
            </form>

            {/* Live Autocomplete Suggestions Dropdown */}
            {isSearchFocused && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl shadow-2xl border border-slate-200/90 py-2.5 z-50 text-xs animate-in fade-in max-h-96 overflow-y-auto">
                {searchQuery.trim() ? (
                  searchResults.length > 0 ? (
                    <div>
                      <div className="px-3.5 pb-1.5 pt-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 flex items-center justify-between">
                        <span>{t('nav.suggestionsHeader', { count: searchResults.length })}</span>
                        <span className="text-[10px] lowercase font-normal text-slate-400">
                          {t('nav.clickToView')}
                        </span>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {searchResults.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => handleSelectSuggestion(item.slug)}
                            className="px-3.5 py-2.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between gap-3 transition-colors group"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-ink-900 group-hover:text-brand-600 transition-colors truncate">
                                  {item.title}
                                </span>
                                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                                  {getCategoryLabel(item.category, lang)}
                                </span>
                              </div>
                              <p className="text-[11px] text-ink-500 truncate mt-0.5">
                                {item.excerpt}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 text-amber-500 font-semibold text-[11px]">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              <span>{item.stars ? `${(item.stars / 1000).toFixed(0)}k★` : '5.0★'}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-brand-600 transition-colors ml-1" />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 px-3 border-t border-slate-100 mt-1">
                        <button
                          type="button"
                          onClick={(e) => handleSearchSubmit(e)}
                          className="w-full py-2 px-3 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Search className="w-3.5 h-3.5" />
                          <span>{t('nav.viewAllResults', { query: searchQuery })}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 text-center">
                      <p className="text-ink-600 font-medium">
                        {t('nav.noMatchTitle', { query: searchQuery })}
                      </p>
                      <p className="text-[11px] text-ink-400 mt-1">{t('nav.noMatchHint')}</p>
                      <button
                        type="button"
                        onClick={(e) => handleSearchSubmit(e)}
                        className="mt-2.5 px-4 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold"
                      >
                        {t('nav.searchEntireCatalog', { count: totalFormatted })}
                      </button>
                    </div>
                  )
                ) : (
                  <div className="px-3.5 py-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      {t('nav.popularSuggestions')}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {trendingTags.map((tag) => (
                        <button
                          key={tag.q}
                          type="button"
                          onClick={(e) => {
                            setSearchQuery(tag.q);
                            handleSearchSubmit(e, tag.q);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-ink-700 text-xs font-medium transition-colors"
                        >
                          {tag.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Trending Suggestions Ribbon */}
            <div className="flex items-center gap-3 mt-1.5 text-[11px] text-ink-500 overflow-hidden whitespace-nowrap">
              <span className="text-ink-400 font-medium shrink-0">{t('nav.popularLabel')}</span>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {trendingTags.map((tag) => (
                  <Link
                    key={tag.q}
                    to={`/tai-nguyen?q=${encodeURIComponent(tag.q)}`}
                    className="hover:text-brand-600 transition-colors"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Actions: Language (mobile) + Parent Site + Auth + Inventory Pill + Mobile Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <div className="hidden sm:block md:hidden">{renderLanguageSwitcher(true)}</div>

            <a
              href={parentSiteUrl}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-700 font-semibold text-xs shadow-2xs transition-colors shrink-0"
              title={t('nav.backToParentTitle')}
            >
              <span>{t('nav.backToParent')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Avatar'}
                      className="w-7 h-7 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 font-bold flex items-center justify-center text-xs">
                      {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
                    </div>
                  )}
                  <span className="hidden lg:inline text-xs font-semibold text-ink-800 max-w-[120px] truncate">
                    {user.displayName || user.email}
                  </span>
                </button>

                {userDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 text-xs animate-in fade-in"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="font-bold text-ink-900 truncate">
                        {user.displayName || t('nav.googleAccount')}
                      </p>
                      <p className="text-[11px] text-ink-500 truncate mt-0.5">{user.email}</p>
                    </div>
                    <button
                      onClick={logout}
                      className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50 font-semibold flex items-center gap-2 transition-colors mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t('nav.signOut')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 sm:px-3.5 sm:py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-ink-800 font-semibold text-xs shadow-2xs transition-colors"
                title={t('nav.signInGoogle')}
              >
                <LogIn className="w-3.5 h-3.5 text-brand-600" />
                <span className="hidden sm:inline">{t('nav.signIn')}</span>
              </button>
            )}

            <Link
              to="/tai-nguyen"
              className="relative hidden sm:block p-2 sm:p-2.5 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200/80 bg-white"
              title={t('nav.catalogTooltip')}
            >
              <ShoppingCart className="w-5 h-5 text-ink-700" />
              <span className="absolute -top-1.5 -right-1.5 bg-brand-600 text-white text-[10px] font-black min-w-5 h-5 px-1 rounded-full flex items-center justify-center border-2 border-white shadow-2xs">
                {RESOURCE_COUNT}
              </span>
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 text-ink-700 border border-slate-200"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5 text-ink-700" />}
            </button>
          </div>
        </div>

      </div>

      {/* Category Navigation Ribbon */}
      <div className="bg-slate-50/70 border-t border-slate-200/80 text-xs hidden md:block">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-2 flex items-center justify-between overflow-x-auto whitespace-nowrap text-ink-600">
          <div className="flex items-center gap-6">
            <Link to="/" className="font-bold text-ink-900 hover:text-brand-600 transition-colors">
              {t('nav.homeUpper')}
            </Link>
            <Link to="/tai-nguyen" className="font-bold text-brand-600 hover:underline">
              {t('nav.catalogUpper')}
            </Link>
            <Link
              to="/san-cong-ty"
              className="font-bold text-indigo-700 hover:text-indigo-800 hover:underline flex items-center gap-1"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{t('nav.techHubUpper')}</span>
            </Link>
            <Link
              to="/thi-truong-ai"
              className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>{t('nav.aiMarketUpper')}</span>
            </Link>
            <a
              href={LMS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-amber-700 hover:text-amber-800 hover:underline flex items-center gap-1"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{t('nav.openCoursesUpper')}</span>
            </a>
            <a
              href={OPEN_DATA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-sky-700 hover:text-sky-800 hover:underline flex items-center gap-1"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{t('nav.openDataUpper')}</span>
            </a>
            <Link to="/danh-muc/chuyen-doi-tai-lieu" className="hover:text-brand-600 transition-colors">
              {t('nav.catDocConversion')}
            </Link>
            <Link to="/danh-muc/ghi-chu-tri-thuc" className="hover:text-brand-600 transition-colors">
              {t('nav.catNotes')}
            </Link>
            <Link to="/danh-muc/ai-tren-may" className="hover:text-brand-600 transition-colors">
              {t('nav.catLocalAi')}
            </Link>
            <Link to="/danh-muc/coding-agent" className="hover:text-brand-600 transition-colors">
              {t('nav.catCodingAgent')}
            </Link>
            <Link to="/huong-dan" className="hover:text-brand-600 transition-colors">
              {t('common.guides')}
            </Link>
            <Link
              to="/tieu-chi"
              className="hover:text-brand-600 transition-colors flex items-center gap-1 text-ink-700 font-medium"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t('common.criteria')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-3 text-sm">
          {!user ? (
            <button
              onClick={() => {
                signInWithGoogle();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-50 border border-brand-200 text-brand-700 font-bold rounded-xl"
            >
              <LogIn className="w-4 h-4" />
              <span>{t('nav.signInGoogle')}</span>
            </button>
          ) : (
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-brand-600" />
                <span className="font-bold text-ink-900 text-xs truncate max-w-[200px]">
                  {user.displayName || user.email}
                </span>
              </div>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="text-xs text-rose-600 font-bold"
              >
                {t('nav.signOut')}
              </button>
            </div>
          )}

          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-ink-900 font-medium hover:text-brand-600"
          >
            {t('common.home')}
          </Link>
          <a
            href={parentSiteUrl}
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between py-2 px-3 rounded-lg bg-brand-50 text-brand-700 font-semibold border border-brand-200/80"
          >
            <span>{t('nav.backToParentLong')}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
          <a
            href={KOFI_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#3b6fd4] text-white font-bold"
          >
            <Coffee className="w-4 h-4" aria-hidden="true" />
            <span>{t('nav.buyCoffee')}</span>
          </a>
          <Link
            to="/tai-nguyen"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-brand-600 font-bold"
          >
            {t('nav.catalogUpper')}
          </Link>
          <Link
            to="/san-cong-ty"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-1.5 py-2 text-indigo-700 font-bold"
          >
            <Building2 className="w-4 h-4" />
            <span>{t('nav.techHubUpper')}</span>
          </Link>
          <Link
            to="/thi-truong-ai"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-1.5 py-2 text-emerald-700 font-bold"
          >
            <Cpu className="w-4 h-4" />
            <span>{t('nav.aiMarketUpper')}</span>
          </Link>
          <a
            href={LMS_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-1.5 py-2 text-amber-700 font-bold"
          >
            <GraduationCap className="w-4 h-4" />
            <span>{t('nav.openCoursesUpper')}</span>
          </a>
          <a
            href={OPEN_DATA_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-1.5 py-2 text-sky-700 font-bold"
          >
            <Database className="w-4 h-4" />
            <span>{t('nav.openDataUpper')}</span>
          </a>
          <Link
            to="/danh-muc/chuyen-doi-tai-lieu"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-ink-600 hover:text-ink-900"
          >
            {t('nav.catDocConversion')}
          </Link>
          <Link
            to="/danh-muc/ghi-chu-tri-thuc"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-ink-600 hover:text-ink-900"
          >
            {t('nav.catNotes')}
          </Link>
          <Link
            to="/danh-muc/ai-tren-may"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-ink-600 hover:text-ink-900"
          >
            {t('nav.catLocalAi')}
          </Link>
          <Link
            to="/danh-muc/coding-agent"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-ink-600 hover:text-ink-900"
          >
            {t('nav.catCodingAgent')}
          </Link>
          <Link
            to="/huong-dan"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-ink-600 hover:text-ink-900"
          >
            {t('common.guides')}
          </Link>
          <Link
            to="/tieu-chi"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-ink-600 hover:text-ink-900"
          >
            {t('common.criteria')}
          </Link>
        </div>
      )}
    </header>
  );
};
