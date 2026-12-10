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
import { PWAInstallButton } from './PWAInstallButton';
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

  // GPU Scroll-Progress Hairline & scrolled blur state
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
        className={`w-full h-16 lg:h-[72px] sticky top-0 z-50 transition-all duration-200 flex items-center ${
          isScrolled
            ? 'bg-[var(--hud-bg)] backdrop-blur-lg border-b border-[var(--border)] shadow-xs'
            : 'bg-[var(--bg)]/85 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <Container className="flex items-center justify-between gap-4 lg:gap-6 h-full">
          {/* Zone 1: Brand / Monogram (Left) */}
          <a
            href="/"
            id="site-logo-link"
            className="flex items-center gap-3 text-[var(--text)] hover:text-[var(--gold)] transition-colors duration-150 group whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <span className="flex items-center justify-center w-9 h-9 rounded-xl overflow-hidden shrink-0 bg-[var(--panel)] border border-[var(--border)] shadow-xs">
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
            <span className="font-heading text-lg font-bold tracking-tight text-[var(--text)] whitespace-nowrap">
              M R S
            </span>
          </a>

          {/* Zone 2: Centered Editorial Nav (Desktop >= 1024px) */}
          <nav
            aria-label="Primary Portfolio Navigation"
            className="hidden lg:flex items-center justify-center gap-5 xl:gap-7 text-sm font-medium text-[var(--text-secondary)] flex-1 min-w-0"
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
                  className={`py-2 transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-8 ${
                    isActive
                      ? 'text-[var(--gold)] font-semibold underline decoration-[var(--gold)] decoration-2'
                      : 'hover:text-[var(--text)] hover:underline decoration-[var(--gold)]/60'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Actions (Right) */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop Utility Controls (>= 1024px) */}
            <div className="hidden lg:flex items-center gap-1">
              {onOpenSearch && (
                <button
                  id="hud-search-btn"
                  type="button"
                  onClick={onOpenSearch}
                  title="Semantic Search (Cmd+K / Ctrl+K)"
                  aria-label="Semantic Search"
                  className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-transparent hover:bg-[var(--panel-raised)] text-[var(--text-secondary)] hover:text-[var(--gold)] transition-colors duration-150 cursor-pointer flex items-center justify-center whitespace-nowrap shrink-0 touch-manipulation"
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
                    title={`Audio Language: ${currentLang.name} (${currentLang.nativeName})`}
                    aria-label={`Change Language (Current: ${currentLang.name})`}
                    className="min-h-[44px] px-2.5 rounded-xl bg-transparent hover:bg-[var(--panel-raised)] text-[var(--text-secondary)] hover:text-[var(--gold)] transition-colors duration-150 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 touch-manipulation"
                  >
                    <Globe className="w-5 h-5 text-[var(--gold)] shrink-0" />
                    <span className="text-xs font-mono font-medium whitespace-nowrap text-[var(--text)]">
                      {currentLang.flag}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  </button>

                  {langMenuOpen && (
                    <div className="absolute right-0 mt-2 w-60 max-h-80 overflow-y-auto rounded-2xl bg-[var(--panel)] border border-[var(--border)] shadow-[var(--shadow-panel)] z-50 py-1.5 text-xs font-mono animate-scaleUp origin-top-right">
                      <div className="px-3 py-2 text-[11px] font-medium text-[var(--text-secondary)] border-b border-[var(--border-subtle)] flex items-center justify-between mb-1">
                        <span>Spoken Narration Language</span>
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
                            className={`w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer min-h-[44px] ${
                              isSelected
                                ? 'bg-[var(--gold-tint)] text-[var(--gold)] font-semibold'
                                : 'text-[var(--text)] hover:bg-[var(--panel-raised)] hover:text-[var(--gold)]'
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              <span className="text-sm shrink-0">{lang.flag}</span>
                              <span className="truncate">{lang.name}</span>
                              <span className="text-[10px] text-[var(--text-muted)] font-normal truncate">
                                ({lang.nativeName})
                              </span>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />}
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
                title={isMuted ? 'Unmute Audio & Voice' : 'Mute Audio & Voice'}
                aria-label={isMuted ? 'Unmute Audio & Voice' : 'Mute Audio & Voice'}
                className={`min-w-[44px] min-h-[44px] px-2.5 rounded-xl text-xs font-medium transition-colors duration-150 cursor-pointer flex items-center justify-center whitespace-nowrap shrink-0 touch-manipulation ${
                  isMuted
                    ? 'bg-rose-500/15 text-[var(--danger-text)]'
                    : 'bg-transparent hover:bg-[var(--panel-raised)] text-[var(--gold)]'
                }`}
              >
                {isMuted ? <VolumeX className="w-5 h-5 shrink-0" /> : <Volume2 className="w-5 h-5 shrink-0" />}
              </button>

              <button
                id="hud-tour-btn"
                type="button"
                onClick={onStartTour}
                title="Start Concierge Guided Audio Tour"
                aria-label="Start Concierge Guided Audio Tour"
                className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-transparent hover:bg-[var(--panel-raised)] text-[var(--text-secondary)] hover:text-[var(--gold)] transition-colors duration-150 cursor-pointer hidden xl:flex items-center justify-center whitespace-nowrap shrink-0 touch-manipulation"
              >
                <Play className="w-5 h-5 shrink-0" />
              </button>

              <PWAInstallButton variant="header" />
            </div>

            {/* Theme Toggle (Always visible on Desktop & Mobile >= 44px target) */}
            <button
              id="themeToggle"
              type="button"
              onClick={onToggleTheme}
              title={isDark ? 'Switch to Day / Light Mode' : 'Switch to Night / Dark Mode'}
              aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-[var(--text)] transition-colors duration-150 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 touch-manipulation"
            >
              {isDark ? (
                <Sun className="w-5 h-5 text-[var(--gold)] shrink-0" />
              ) : (
                <Moon className="w-5 h-5 text-[var(--gold)] shrink-0" />
              )}
              <span className="hidden xl:inline text-xs font-medium text-[var(--text-secondary)]">
                {isDark ? 'Light' : 'Dark'}
              </span>
            </button>

            {/* Desktop Primary CTA: Download CV (48px tall, 24px px, single line) */}
            <a
              href="/#cv-download-bar"
              onClick={handleCvClick}
              className="hidden lg:inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 shadow-sm touch-manipulation"
            >
              <Download className="w-5 h-5 shrink-0" />
              <span>Download CV</span>
            </a>

            {/* Mobile Drawer Trigger (< 1024px) */}
            <button
              id="hud-mobile-nav-btn"
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-label="Open Navigation Menu"
              className="lg:hidden min-w-[44px] min-h-[44px] px-3 rounded-xl bg-[var(--panel)] border border-[var(--border)] text-[var(--text)] hover:text-[var(--gold)] transition-colors duration-150 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 touch-manipulation"
            >
              <Menu className="w-5 h-5 shrink-0" />
              <span className="text-sm font-medium hidden sm:inline">Menu</span>
            </button>
          </div>
        </Container>

        {/* GPU-Accelerated Scroll Progress Hairline */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent overflow-hidden pointer-events-none"
        >
          <div
            className="h-full w-full origin-left bg-gradient-to-r from-[var(--gold)]/50 via-[var(--gold)] to-[var(--gold)]/80 transition-transform duration-75 ease-out will-change-transform"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </header>

      {/* Full-Height Right Slide Drawer (< 1024px) — z-index 60 */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-[60] flex justify-end">
          {/* Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-fadeIn"
          />

          {/* Slide Panel from Right */}
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Drawer"
            className="relative z-[60] w-full max-w-[360px] h-full bg-[var(--panel)] border-l border-[var(--border)] shadow-2xl flex flex-col justify-between overflow-y-auto animate-slideInRight"
          >
            <div>
              {/* Drawer Top Header */}
              <div className="h-16 px-5 border-b border-[var(--border)] flex items-center justify-between gap-3">
                <span className="font-heading text-lg font-bold text-[var(--text)]">
                  M R S Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Navigation Menu"
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--gold)] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Large 48px Navigation Links */}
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
                      className={`min-h-[48px] px-4 rounded-xl flex items-center justify-between text-base font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-[var(--gold-tint)] text-[var(--gold)] font-semibold'
                          : 'text-[var(--text)] hover:bg-[var(--panel-raised)]'
                      }`}
                    >
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </nav>

              {/* Concierge & Utility Tools Inside Drawer */}
              <div className="px-4 py-3 border-t border-[var(--border-subtle)] space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenChat();
                    }}
                    className="min-h-[44px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-medium text-[var(--gold)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Camellia AI</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onStartTour();
                    }}
                    className="min-h-[44px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-medium text-[var(--text)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 text-[var(--gold)] shrink-0" />
                    <span>Audio Tour</span>
                  </button>

                  {onOpenSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenSearch();
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-medium text-[var(--text)] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Search className="w-4 h-4 text-[var(--gold)] shrink-0" />
                      <span>Search</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onToggleMute}
                    className="min-h-[44px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-medium text-[var(--text)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4 text-[var(--danger-text)] shrink-0" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-[var(--gold)] shrink-0" />
                    )}
                    <span>{isMuted ? 'Muted' : 'Voice On'}</span>
                  </button>
                </div>

                {onOpenAuthModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuthModal(currentUser ? 'signin' : 'signup');
                    }}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-medium text-[var(--text)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {currentUser ? (
                      <>
                        <UserCheck className="w-4 h-4 text-[var(--gold)] shrink-0" />
                        <span>{currentUser.displayName || currentUser.email || 'Account'}</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 text-[var(--gold)] shrink-0" />
                        <span>Sign In for Updates ({personaName || 'Camellia'})</span>
                      </>
                    )}
                  </button>
                )}

                {onSelectLanguage && (
                  <div className="pt-1">
                    <label
                      htmlFor="drawer-lang-select"
                      className="text-xs font-mono text-[var(--text-muted)] block mb-1.5"
                    >
                      Spoken Narration Language
                    </label>
                    <select
                      id="drawer-lang-select"
                      value={activeLanguage}
                      onChange={(e) => onSelectLanguage(e.target.value)}
                      className="w-full h-12 px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--gold)]"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.flag} {lang.name} ({lang.nativeName})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Pinned Bottom Actions: Download CV & Book a Call */}
            <div className="p-4 border-t border-[var(--border)] bg-[var(--bg-elevated)] space-y-3 safe-pb">
              <a
                href="/#cv-download-bar"
                onClick={handleCvClick}
                className="w-full h-12 px-6 rounded-xl bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[var(--gold-ink)] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <Download className="w-5 h-5 shrink-0" />
                <span>Download CV</span>
              </a>
              <a
                href="https://calendly.com/mrxshahin"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 px-6 rounded-xl bg-[var(--panel)] hover:bg-[var(--panel-raised)] border border-[var(--border)] text-[var(--text)] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <Calendar className="w-5 h-5 text-[var(--gold)] shrink-0" />
                <span>Book a Call</span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
