import { useState } from 'react';
import { Link, useLocation, useSearch } from 'wouter';
import { 
  Sprout, Globe, Sun, Moon, ShieldCheck, Menu, X, ChevronRight, 
  FlaskConical, Search, LogIn, LogOut, Shield, User as UserIcon, BrainCircuit, BarChart3 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

// ─── Journey Progress Bar ─────────────────────────────────────────────────────
const JOURNEY_STEPS = [
  { id: 'analyze',     label: 'Analyze',   labelHi: 'विश्लेषण',  labelKn: 'ವಿಶ್ಲೇಷಣೆ', icon: FlaskConical, paths: ['/setup', '/analysis'] },
  { id: 'explore',     label: 'Explore',   labelHi: 'अन्वेषण',   labelKn: 'ಅನ್ವೇಷಣೆ',  icon: Search,       paths: ['/explore'] },
  { id: 'companion',   label: 'Companion', labelHi: 'साथी',       labelKn: 'ಸಂಗಾತಿ',    icon: Sprout,       paths: ['/'] },
  { id: 'intelligence',label: 'Pipeline',  labelHi: 'पाइपलाइन',  labelKn: 'ಪೈಪ್‌ಲೈನ್', icon: BrainCircuit, paths: ['/intelligence'] },
  { id: 'reports',     label: 'Reports',   labelHi: 'रिपोर्ट',   labelKn: 'ವರದಿ',       icon: BarChart3,    paths: ['/intelligence-report'] },
];

const JOURNEY_PAGES = ['/setup', '/analysis', '/explore', '/', '/intelligence', '/intelligence-report'];

function JourneyProgressBar({ location, language, search }: { location: string; language: string; search: string }) {
  if (location === '/' && search.includes('home=1')) return null;
  if (!JOURNEY_PAGES.includes(location)) return null;

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const activeIdx = JOURNEY_STEPS.findIndex(s => s.paths.includes(location));

  return (
    <div className="w-full bg-gradient-to-r from-emerald-950/90 via-emerald-900/80 to-emerald-950/90 dark:from-[#030a05]/95 dark:via-[#071209]/90 border-b border-emerald-800/30 dark:border-emerald-900/40 backdrop-blur-sm">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-center gap-0 py-2">
          {JOURNEY_STEPS.map((step, idx) => {
            const isActive = activeIdx === idx;
            const isCompleted = idx < activeIdx;
            const Icon = step.icon;
            const isLast = idx === JOURNEY_STEPS.length - 1;
            const href = step.paths[0] === '/' ? '/' : step.paths[0];

            return (
              <div key={step.id} className="flex items-center">
                <Link href={href}>
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer select-none ${
                    isActive
                      ? 'bg-emerald-500/25 text-emerald-300 ring-1 ring-emerald-500/40'
                      : isCompleted
                        ? 'text-emerald-400/80 hover:text-emerald-300 hover:bg-emerald-800/30'
                        : 'text-emerald-700/50 hover:text-emerald-600/70 hover:bg-emerald-900/20'
                  }`}>
                    <Icon className={`w-3 h-3 shrink-0 ${isActive ? 'text-emerald-400' : isCompleted ? 'text-emerald-500' : 'text-emerald-800'}`} />
                    <span className="hidden sm:inline">{loc(step.label, step.labelHi, step.labelKn)}</span>
                    {isCompleted && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    )}
                  </div>
                </Link>
                {!isLast && (
                  <ChevronRight className={`w-3 h-3 mx-0.5 shrink-0 ${isCompleted ? 'text-emerald-600' : 'text-emerald-900'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const [location, navigate] = useLocation();
  const { language, setLanguage, t } = useLanguage();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('farm_theme');
      if (saved === 'dark') {
        document.documentElement.classList.add('dark');
        return 'dark';
      }
    }
    return 'light';
  });

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('farm_theme', next);
    if (next === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const hasSelectedCrop = typeof window !== 'undefined' && !!localStorage.getItem('selected_crop');
  const search = useSearch();
  const isCompanionActive = location === '/' && !search.includes('home=1');

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const navItems = [
    { id: 'home', label: loc('🏠 Home', '🏠 होम', '🏠 ಮುಖಪುಟ'), href: '/?home=1', isButton: false },
    { id: 'myfarm', label: loc('🌾 My Farm', '🌾 मेरा खेत', '🌾 ನನ್ನ ಹೊಲ'), href: '/', isButton: true },
    { id: 'analyze', label: loc('🧪 Analyze', '🧪 विश्लेषण', '🧪 ವಿಶ್ಲೇಷಣೆ'), href: '/setup', isButton: false },
    { id: 'explore', label: loc('🔍 Explore', '🔍 अन्वेषण', '🔍 ಅನ್ವೇಷಣೆ'), href: '/explore', isButton: false },
    { id: 'library', label: loc('📚 Library', '📚 पुस्तकालय', '📚 ಗ್ರಂಥಾಲಯ'), href: '/library', isButton: false },
    { id: 'academy', label: loc('🎓 Academy', '🎓 अकादमी', '🎓 ಅಕಾಡೆಮಿ'), href: '/academy', isButton: false },
    { id: 'intelligence', label: loc('🧠 Pipeline', '🧠 पाइपलाइन', '🧠 ಪೈಪ್‌ಲೈನ್'), href: '/intelligence', isButton: false },
    { id: 'reports', label: loc('📊 Reports', '📊 रिपोर्ट', '📊 ವರದಿಗಳು'), href: '/intelligence-report', isButton: false }
  ];

  const handleNavClick = (item: typeof navItems[0]) => {
    if (item.id === 'analyze') {
      if (!isAuthenticated) {
        navigate('/login?redirect=/setup&reason=analyze');
        setIsMenuOpen(false);
        return;
      }
      navigate('/setup');
      setIsMenuOpen(false);
      return;
    }

    if (item.id === 'myfarm') {
      const crop = localStorage.getItem('selected_crop');
      const results = localStorage.getItem('last_run_results');
      if (crop && results) {
        navigate('/');
      } else {
        if (!isAuthenticated) {
          navigate('/login?redirect=/setup&reason=analyze');
        } else {
          navigate('/setup');
        }
      }
      setIsMenuOpen(false);
      return;
    }

    navigate(item.href);
    setIsMenuOpen(false);
  };

  // ─── If in Admin Portal, render dedicated clean Admin Top Bar ───
  if (location === '/admin') {
    return (
      <header className="sticky top-0 z-50 w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 px-4 sm:px-6 h-14 flex items-center justify-between shadow-xs transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shadow-xs">
            <Sprout className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">FertiOpt Admin Console</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Atlas DB Live
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-xs">
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-all cursor-pointer shadow-xs"
            title="Toggle theme"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-emerald-600" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
          </button>
          <span className="text-slate-600 dark:text-slate-400 hidden md:inline font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
            {user?.email}
          </span>
          <button
            onClick={() => navigate('/')}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer transition-all shadow-xs"
          >
            ← Exit to Website
          </button>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900 font-semibold cursor-pointer transition-all"
          >
            Sign Out
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full">

      {/* ─── Tri-Color Government Banner ─── */}
      <div className="flex w-full h-1">
        <div className="flex-1 bg-[#FF9933]" />
        <div className="flex-1 bg-white dark:bg-slate-200" />
        <div className="flex-1 bg-[#138808]" />
      </div>

      {/* ─── Official Department Sub-header ─── */}
      <div className="w-full bg-[#1b4332] dark:bg-[#0a2118] border-b border-[#2d6a4f]/60 py-1.5 px-4">
        <div className="container mx-auto flex items-center justify-between gap-4">

          {/* Left: Emblem + Department Title */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0 w-8 h-8 rounded-full bg-[#d4af37]/20 border border-[#d4af37]/50 flex items-center justify-center">
              <Sprout className="w-4 h-4 text-[#d4af37]" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-[#d4af37] uppercase tracking-widest leading-tight truncate">
                {t('deptName')} — {t('govName')}
              </p>
              <p className="text-[9px] text-emerald-300/70 leading-tight hidden sm:block">
                Soil Health Management Portal · Gadag District · MongoDB Cloud Verified
              </p>
            </div>
          </div>

          {/* Right: Verified Badge */}
          <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-900/60 border border-emerald-600/30">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span className="text-[9px] font-semibold text-emerald-300 hidden xs:block whitespace-nowrap">
              {t('nicCertified')}
            </span>
          </div>

        </div>
      </div>

      {/* ─── Main Navigation Bar ─── */}
      <div className="w-full bg-card/95 backdrop-blur-md border-b border-border transition-all duration-300">
        <div className="container mx-auto px-4 md:px-6 h-14 flex items-center justify-between">

          {/* Logo/Branding */}
          <button
            onClick={() => { navigate('/?home=1'); setIsMenuOpen(false); }}
            className="flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer bg-transparent border-0 shrink-0"
          >
            <Sprout className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <span className="font-serif text-base md:text-lg font-bold tracking-tight text-emerald-800 dark:text-emerald-400">
              {t('appName')}
            </span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden xl:flex items-center gap-5">
            <nav className="flex items-center gap-4 text-xs font-semibold tracking-wide uppercase">
              {navItems.map((item) => {
                const isActive = (item.id === 'home' && location === '/' && search.includes('home=1')) ||
                                 (item.id === 'analyze' && (location === '/setup' || location === '/analysis')) ||
                                 (item.id === 'explore' && location === '/explore') ||
                                 (item.id === 'library' && location === '/library') ||
                                 (item.id === 'academy' && location === '/academy') ||
                                 (item.id === 'intelligence' && location === '/intelligence') ||
                                 (item.id === 'reports' && location === '/intelligence-report');

                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item)}
                    className={`relative flex items-center gap-1 py-1 cursor-pointer bg-transparent border-0 font-bold transition-all duration-200 ${
                      isActive
                        ? 'text-emerald-800 dark:text-emerald-400'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.id === 'myfarm' && hasSelectedCrop && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    )}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700 dark:bg-emerald-400 rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Auth, Language & Theme Controls */}
            <div className="flex items-center gap-2">
              
              {/* Language Switcher */}
              <button
                onClick={() => {
                  const next: Record<'en' | 'hi' | 'kn', 'en' | 'hi' | 'kn'> = { en: 'hi', hi: 'kn', kn: 'en' };
                  setLanguage(next[language]);
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-card hover:bg-slate-50/50 dark:hover:bg-slate-800/50 text-[10px] font-bold text-foreground transition-all cursor-pointer uppercase tracking-wider"
                title="Toggle Language"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{language === 'en' ? 'हिंदी' : language === 'hi' ? 'ಕನ್ನಡ' : 'English'}</span>
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="flex items-center justify-center p-2 rounded-lg border border-border bg-card hover:bg-slate-50/50 dark:hover:bg-slate-800/50 text-foreground transition-all cursor-pointer"
                title="Toggle Dark Mode"
              >
                {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-emerald-700" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
              </button>

              {/* Auth Status & Profile */}
              {isAuthenticated && user ? (
                <div className="flex items-center gap-1.5 pl-2 border-l border-border">
                  {/* Hidden Admin Shortcut (Visible ONLY when admin logs in) */}
                  {isAdmin && (
                    <button
                      onClick={() => navigate('/admin')}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-[10px] font-bold text-emerald-400 hover:bg-emerald-900/80 transition-all cursor-pointer"
                      title="Admin Command Center"
                    >
                      <Shield className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Admin</span>
                    </button>
                  )}

                  {/* Farmer Name Badge */}
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted/50 border border-border text-xs font-semibold text-foreground">
                    <UserIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                  </div>

                  {/* Logout Button */}
                  <button
                    onClick={logout}
                    className="p-1.5 rounded-lg border border-border bg-card hover:bg-rose-500/10 hover:text-rose-500 text-muted-foreground transition-all cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow-sm cursor-pointer ml-1"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{loc('Sign In', 'लॉगिन', 'ಸೈನ್ ಇನ್')}</span>
                </button>
              )}

            </div>
          </div>

          {/* Mobile controls & hamburger toggle */}
          <div className="flex items-center gap-2 xl:hidden">
            {isAuthenticated && user && isAdmin && (
              <button
                onClick={() => navigate('/admin')}
                className="p-1.5 rounded-lg bg-emerald-900/60 border border-emerald-500/40 text-emerald-400 text-xs font-bold cursor-pointer"
                title="Admin"
              >
                <Shield className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={() => {
                const next: Record<'en' | 'hi' | 'kn', 'en' | 'hi' | 'kn'> = { en: 'hi', hi: 'kn', kn: 'en' };
                setLanguage(next[language]);
              }}
              className="flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-card text-[10px] font-bold text-foreground transition-all cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{language === 'en' ? 'हिंदी' : language === 'hi' ? 'ಕನ್ನಡ' : 'Eng'}</span>
            </button>

            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-lg border border-border bg-card text-foreground transition-all cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-emerald-700" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
            </button>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-1.5 rounded-lg border border-border bg-card text-foreground hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* ─── Journey Progress Bar ─── */}
      <JourneyProgressBar location={location} language={language} search={search} />

      {/* Mobile Drawer menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="xl:hidden bg-card border-b border-border w-full overflow-hidden"
          >
            <div className="container mx-auto px-4 py-4 space-y-3">
              
              {/* Mobile Auth Banner */}
              <div className="p-3 rounded-xl bg-muted/40 border border-border flex items-center justify-between">
                {isAuthenticated && user ? (
                  <div className="flex items-center justify-between w-full">
                    <div>
                      <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        <UserIcon className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{user.name}</span>
                        {isAdmin && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                            ADMIN
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-muted-foreground">{user.email || user.phone}</p>
                    </div>
                    <button
                      onClick={() => { logout(); setIsMenuOpen(false); }}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-500 text-xs font-bold"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { navigate('/login'); setIsMenuOpen(false); }}
                    className="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold text-center flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In / Register</span>
                  </button>
                )}
              </div>

              {navItems.map((item) => {
                const isActive = (item.id === 'home' && location === '/' && search.includes('home=1')) ||
                                 (item.id === 'analyze' && (location === '/setup' || location === '/analysis')) ||
                                 (item.id === 'explore' && location === '/explore') ||
                                 (item.id === 'library' && location === '/library') ||
                                 (item.id === 'academy' && location === '/academy') ||
                                 (item.id === 'intelligence' && location === '/intelligence') ||
                                 (item.id === 'reports' && location === '/intelligence-report');

                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item)}
                    className={`w-full block p-3 rounded-xl text-left text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                        : 'hover:bg-muted/40 text-foreground'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              {isAuthenticated && isAdmin && (
                <button
                  onClick={() => { navigate('/admin'); setIsMenuOpen(false); }}
                  className="w-full p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-bold text-left flex items-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  <span>Admin Command Center</span>
                </button>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </header>
  );
}
