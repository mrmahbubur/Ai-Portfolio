import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Sparkles,
  Play,
  Sun,
  Moon,
  Globe,
  Check,
  ChevronDown,
  UserPlus,
  UserCheck,
  Search,
  Download,
  Calendar,
  Menu,
  X,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES, getLanguageByCode } from '../utils/languages';
import { Container } from './Container';
import { type AuthSessionUser } from '../lib/firebase';

interface HeaderHUDProps {
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenEmbed?: () => void;
  onStartTour: () => void;
  onOpenChat: () => void;
  onOpenSearch?: () => void;
  personaName: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  activeLanguage?: string;
  onSelectLanguage?: (langCode: string) => void;
  currentUser?: AuthSessionUser | null;
  currentRoutePath?: string;
  onOpenAuthModal?: (tab?: 'signin' | 'signup') => void;
}

const DESKTOP_NAV_ROUTES = [
  { href: '/', label: 'Home', exact: true },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/platforms', label: 'Work' },
  { href: '/updates', label: 'Lab' },
  { href: '/#cv-download-bar', label: 'CV', anchorId: 'cv-download-bar' },
  { href: '/contact', label: 'Contact' },
] as const;

const DRAWER_NAV_ROUTES = [
  { href: '/', label: 'Home', exact: true },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/platforms', label: 'Work' },
  { href: '/updates', label: 'Lab' },
  { href: '/guides', label: 'Guides' },
  { href: '/#cv-download-bar', label: 'CV', anchorId: 'cv-download-bar' },
  { href: '/contact', label: 'Contact' },
] as const;

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  isMuted,
  onToggleMute,
  onStartTour,
  onOpenChat,
  onOpenSearch,
  personaName,
  theme,
  onToggleTheme,
  activeLanguage = 'en-US',
  onSelectLanguage,
  currentUser,
  currentRoutePath = '/',
  onOpenAuthModal,
}) => {
  const isDark = theme === 'dark';
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const currentLang = getLanguageByCode(activeLanguage);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    if (langMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [langMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const y = window.scrollY;
      setIsScrolled(y > 8);
      setScrollProgress(Math.max(0, Math.min(1, y / maxScroll)));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleCvClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setMobileMenuOpen(false);
    if (currentRoutePath === '/') {
      const target = document.getElementById('cv-download-bar');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      <header
        id="site-header"
        className={`w-full h-16 lg:h-[72px] sticky top-0 z-50 transition-colors duration-200 flex items-center border-b ${
          isScrolled
            ? 'hud-panel border-[var(--line)]'
            : 'bg-[var(--bg)] border-[var(--line)]'
        }`}
      >
        <Container className="flex items-center justify-between gap-4 lg:gap-6 h-full">
          {/* Left: Avatar + MRS */}
          <a
            href="/"
            id="site-logo-link"
            className="flex items-center gap-3 text-[var(--ink)] hover:text-[var(--gold-text)] whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <span className="flex items-center justify-center w-9 h-9 rounded-[10px] overflow-hidden shrink-0 bg-[#0B1530] border border-[var(--gold)]">
              <img
                src="/site.svg"
                alt="M R S"
                id="site-logo"
                width={36}
                height={36}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </span>
            <span className="font-heading text-lg font-semibold text-[var(--ink)] whitespace-nowrap">
              M R S
            </span>
          </a>

          {/* Center: Navigation Links */}
          <nav
            aria-label="Primary Portfolio Navigation"
            className="hidden lg:flex items-center justify-center gap-6 text-sm font-medium text-[var(--ink-2)] flex-1 min-w-0"
          >
            {DESKTOP_NAV_ROUTES.map((item) => {
              const isExact = 'exact' in item && item.exact;
              const isCvAnchor = 'anchorId' in item;
              const isActive = isExact
                ? currentRoutePath === '/'
                : !isCvAnchor &&
                  (currentRoutePath === item.href ||
                    currentRoutePath.startsWith(`${item.href}/`));
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={isCvAnchor ? handleCvClick : undefined}
                  className={`py-2 whitespace-nowrap shrink-0 underline-offset-8 ${
                    isActive
                      ? 'text-[var(--ink)] font-semibold underline decoration-[var(--gold)] decoration-2'
                      : 'hover:text-[var(--ink)] hover:underline decoration-[var(--gold)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop Action Group: [Search] [Language] [Audio] */}
            <div className="hidden lg:flex items-center gap-1">
              {onOpenSearch && (
                <button
                  id="hud-search-btn"
                  type="button"
                  onClick={onOpenSearch}
                  title="Search site (Cmd/Ctrl+K)"
                  aria-label="Search site"
                  className="min-w-[44px] min-h-[44px] rounded-[12px] hover:bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer flex items-center justify-center shrink-0"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}

              {onSelectLanguage && (
                <div className="relative shrink-0" ref={langMenuRef}>
                  <button
                    id="hud-language-selector-btn"
                    type="button"
                    onClick={() => setLangMenuOpen((prev) => !prev)}
                    title={`Audio Language: ${currentLang.name}`}
                    aria-label={`Change Language (Current: ${currentLang.name})`}
                    className="min-h-[44px] px-2.5 rounded-[12px] hover:bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Globe className="w-5 h-5 text-[var(--gold)] shrink-0" />
                    <span className="text-xs font-semibold text-[var(--ink)]">
                      {currentLang.flag}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-2)] shrink-0" />
                  </button>

                  {langMenuOpen && (
                    <div className="absolute right-0 mt-2 w-60 max-h-80 overflow-y-auto rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-panel)] z-50 py-1.5 text-xs">
                      <div className="px-3 py-2 text-xs font-semibold text-[var(--ink-2)] border-b border-[var(--line)] flex items-center justify-between mb-1">
                        <span>Narration Language</span>
                        <Volume2 className="w-3.5 h-3.5 text-[var(--gold)]" />
                      </div>
                      {SUPPORTED_LANGUAGES.map((lang) => {
                        const isSelected = lang.code.toLowerCase() === activeLanguage.toLowerCase();
                        return (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => {
                              onSelectLanguage(lang.code);
                              setLangMenuOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 cursor-pointer min-h-[44px] ${
                              isSelected
                                ? 'bg-[var(--surface-2)] text-[var(--gold-text)] font-semibold'
                                : 'text-[var(--ink)] hover:bg-[var(--surface-2)]'
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              <span className="text-sm shrink-0">{lang.flag}</span>
                              <span className="truncate">{lang.name}</span>
                              <span className="text-xs text-[var(--ink-2)] truncate">
                                ({lang.nativeName})
                              </span>
                            </div>
                            {isSelected && <Check className="w-4 h-4 text-[var(--gold)] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <button
                id="hud-mute-btn"
                type="button"
                onClick={onToggleMute}
                title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                className={`min-w-[44px] min-h-[44px] rounded-[12px] hover:bg-[var(--surface-2)] cursor-pointer flex items-center justify-center shrink-0 ${
                  isMuted ? 'text-[var(--danger)]' : 'text-[var(--gold)]'
                }`}
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
            </div>

            {/* Theme Toggle (Desktop + Mobile, 44px minimum) */}
            <button
              id="themeToggle"
              type="button"
              onClick={onToggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              className="min-w-[44px] min-h-[44px] px-2.5 rounded-[12px] bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--line)] text-[var(--ink)] cursor-pointer flex items-center justify-center shrink-0"
            >
              {isDark ? (
                <Sun className="w-5 h-5 text-[var(--gold)] shrink-0" />
              ) : (
                <Moon className="w-5 h-5 text-[var(--gold)] shrink-0" />
              )}
            </button>

            {/* Desktop Primary CTA: Download CV */}
            <a
              href="/#cv-download-bar"
              onClick={handleCvClick}
              className="hidden lg:inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Download CV</span>
            </a>

            {/* Mobile Menu Button (< 1024px) */}
            <button
              id="hud-mobile-nav-btn"
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-label="Open Navigation Menu"
              className="lg:hidden min-w-[44px] min-h-[44px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] hover:border-[var(--gold)] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <Menu className="w-5 h-5 shrink-0" />
              <span className="text-sm font-semibold hidden sm:inline">Menu</span>
            </button>
          </div>
        </Container>

        {/* 2px Gold Scroll Progress Line */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent overflow-hidden pointer-events-none"
        >
          <div
            className="h-full w-full origin-left bg-[var(--gold)] transition-transform duration-75 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </header>

      {/* Mobile Right Slide Drawer — z-[60] */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-[60] flex justify-end">
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 animate-fadeIn"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Drawer"
            className="relative z-[60] w-full max-w-[360px] h-full bg-[var(--surface)] border-l border-[var(--line)] shadow-2xl flex flex-col justify-between overflow-y-auto animate-slideInRight"
          >
            <div>
              <div className="h-16 px-5 border-b border-[var(--line)] flex items-center justify-between gap-3">
                <span className="font-heading text-lg font-semibold text-[var(--ink)]">
                  M R S
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Navigation Menu"
                  className="min-w-[44px] min-h-[44px] rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-[var(--ink)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 48px Navigation Links */}
              <nav aria-label="Mobile Navigation Links" className="p-4 space-y-1">
                {DRAWER_NAV_ROUTES.map((item) => {
                  const isExact = 'exact' in item && item.exact;
                  const isCvAnchor = 'anchorId' in item;
                  const isActive = isExact
                    ? currentRoutePath === '/'
                    : !isCvAnchor &&
                      (currentRoutePath === item.href ||
                        currentRoutePath.startsWith(`${item.href}/`));
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => {
                        if (isCvAnchor) {
                          handleCvClick(e);
                        } else {
                          setMobileMenuOpen(false);
                        }
                      }}
                      className={`min-h-[48px] px-4 rounded-[12px] flex items-center justify-between text-base font-medium whitespace-nowrap ${
                        isActive
                          ? 'bg-[var(--surface-2)] text-[var(--gold-text)] font-semibold border border-[var(--line)]'
                          : 'text-[var(--ink)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </nav>

              {/* Search, Language, Audio rows */}
              <div className="px-4 py-4 border-t border-[var(--line)] space-y-3">
                {onOpenSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenSearch();
                    }}
                    className="w-full min-h-[48px] px-4 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-sm font-semibold text-[var(--ink)] flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Search className="w-4 h-4 text-[var(--gold)]" />
                      <span>Search Site</span>
                    </span>
                    <span className="font-mono text-xs text-[var(--ink-2)]">⌘K</span>
                  </button>
                )}

                {onSelectLanguage && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="drawer-lang-select"
                      className="text-xs font-semibold text-[var(--ink-2)] block"
                    >
                      Audio Narration Language
                    </label>
                    <select
                      id="drawer-lang-select"
                      value={activeLanguage}
                      onChange={(e) => onSelectLanguage(e.target.value)}
                      className="w-full h-12 px-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--gold)]"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.flag} {lang.name} ({lang.nativeName})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onToggleMute}
                    className="min-h-[48px] px-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-sm font-semibold text-[var(--ink)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4 text-[var(--danger)]" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-[var(--gold)]" />
                    )}
                    <span>{isMuted ? 'Muted' : 'Audio On'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onStartTour();
                    }}
                    className="min-h-[48px] px-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-sm font-semibold text-[var(--ink)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 text-[var(--gold)]" />
                    <span>Audio Tour</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenChat();
                  }}
                  className="w-full min-h-[48px] px-4 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-sm font-semibold text-[var(--gold-text)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Ask {personaName || 'Camellia'} AI</span>
                </button>

                {onOpenAuthModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuthModal(currentUser ? 'signin' : 'signup');
                    }}
                    className="w-full min-h-[48px] px-4 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-sm font-semibold text-[var(--ink)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {currentUser ? (
                      <>
                        <UserCheck className="w-4 h-4 text-[var(--gold)] shrink-0" />
                        <span className="truncate">
                          {currentUser.displayName || currentUser.email || 'Account'}
                        </span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 text-[var(--gold)] shrink-0" />
                        <span>Sign In / Subscribe</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Actions: Book a Call & Download CV */}
            <div className="p-4 border-t border-[var(--line)] bg-[var(--surface-2)] space-y-2.5 safe-pb">
              <a
                href="https://calendly.com/mrxshahin"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 px-5 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4 text-[var(--gold)] shrink-0" />
                <span>Book a Call</span>
              </a>
              <a
                href="/#cv-download-bar"
                onClick={handleCvClick}
                className="w-full h-12 px-5 rounded-[12px] bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--on-gold)] text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Download CV</span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
