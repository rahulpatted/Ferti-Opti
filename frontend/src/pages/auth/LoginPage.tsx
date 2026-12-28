import React, { useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sprout, Lock, User, Phone, Mail, ArrowRight, Eye, EyeOff, 
  CheckCircle2, AlertCircle, MapPin, Layers
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const redirectTarget = params.get('redirect') || '/setup';
  const reason = params.get('reason');

  const { login, register, isAuthenticated, isAdmin, user } = useAuth();
  const { language } = useLanguage();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [taluk, setTaluk] = useState('gadag');
  const [farmAcres, setFarmAcres] = useState<number>(5.0);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // If already authenticated, redirect
  if (isAuthenticated && user) {
    if (isAdmin && redirectTarget === '/admin') {
      setLocation('/admin');
    } else {
      setLocation(redirectTarget || '/setup');
    }
  }

  // Multi-language text helper
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const loggedUser = await login(identifier, password);
      setSuccessMessage(loc('Welcome back, ', 'वापसी पर स्वागत है, ', 'ಮರಳಿ ಸ್ವಾಗತ, ') + loggedUser.name + '!');
      
      setTimeout(() => {
        if (loggedUser.role === 'admin' && redirectTarget === '/admin') {
          setLocation('/admin');
        } else {
          setLocation(redirectTarget);
        }
      }, 600);
    } catch (err: any) {
      setErrorMessage(err.message || loc('Invalid credentials. Please try again.', 'अमान्य क्रेडेंशियल्स। पुन: प्रयास करें।', 'ಅಮಾನ್ಯ ರುಜುವಾತುಗಳು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const newUser = await register({
        name,
        identifier,
        password,
        taluk,
        district: 'gadag',
        farm_size_acres: Number(farmAcres) || 5.0,
      });
      setSuccessMessage(loc('Account created successfully!', 'खाता सफलतापूर्वक बन गया!', 'ಖಾತೆ ಯಶಸ್ವಿಯಾಗಿ ರಚನೆಯಾಗಿದೆ!'));
      setTimeout(() => {
        setLocation(redirectTarget);
      }, 600);
    } catch (err: any) {
      setErrorMessage(err.message || loc('Registration failed. Please check your inputs.', 'पंजीकरण विफल रहा।', 'ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center py-10 px-4 bg-gradient-to-b from-background via-emerald-950/[0.03] to-background dark:from-[#050f0a] dark:via-[#091810] dark:to-[#050f0a] relative text-foreground">
      
      {/* Background Soft Ambient Light */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[350px] bg-emerald-500/[0.05] dark:bg-emerald-500/[0.08] rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-[420px] z-10">

        {/* Informational Banner if redirected from Analyze */}
        {reason === 'analyze' && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-3 text-amber-700 dark:text-amber-300 text-xs"
          >
            <Sprout className="w-4 h-4 shrink-0 text-amber-500" />
            <p className="leading-snug">
              {loc(
                'Please sign in to analyze your farm and track crop yields.',
                'खेत का विश्लेषण करने के लिए कृपया साइन इन करें।',
                'ಜಮೀನಿನ ವಿಶ್ಲೇಷಣೆ ನಡೆಸಲು ದಯವಿಟ್ಟು ಸೈನ್ ಇನ್ ಮಾಡಿ.'
              )}
            </p>
          </motion.div>
        )}

        {/* Sleek Minimalist Auth Card */}
        <div className="rounded-3xl border border-border bg-card/95 backdrop-blur-md shadow-xl shadow-emerald-950/5 dark:shadow-2xl dark:shadow-black/60 p-6 sm:p-7">
          
          {/* Header */}
          <div className="text-center mb-5">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-emerald-600/10 border border-emerald-600/20 text-emerald-700 dark:text-emerald-400 mb-2.5">
              <Sprout className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              {mode === 'login' 
                ? loc('Farmer Sign In', 'किसान साइन इन', 'ರೈತರ ಸೈನ್ ಇನ್') 
                : loc('Create Farmer Account', 'किसान खाता बनाएं', 'ಹೊಸ ರೈತ ಖಾತೆ')}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {mode === 'login'
                ? loc('Enter your details to access your farm', 'अपने खेत तक पहुँचने के लिए विवरण दर्ज करें', 'ನಿಮ್ಮ ಜಮೀನನ್ನು ಪ್ರವೇಶಿಸಲು ವಿವರ ನಮೂದಿಸಿ')
                : loc('Register to save soil tests & track crop yield', 'मृदा परीक्षण और पैदावार सहेजने के लिए पंजीकरण करें', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಮತ್ತು ಇಳುವರಿ ದಾಖಲಿಸಲು ನೋಂದಾಯಿಸಿ')}
            </p>
          </div>

          {/* Segmented Control Switcher */}
          <div className="flex p-1 bg-muted/60 dark:bg-slate-900/80 rounded-xl mb-5 border border-border/50">
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMessage(null); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {loc('Sign In', 'साइन इन', 'ಸೈನ್ ಇನ್')}
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setErrorMessage(null); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {loc('New Account', 'नया खाता', 'ಹೊಸ ಖಾತೆ')}
            </button>
          </div>

          {/* Alerts */}
          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </motion.div>
            )}
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2"
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{successMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-3.5">
            
            {/* Name Field (Register Mode Only) */}
            {mode === 'register' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <label className="block text-[11px] font-semibold text-foreground/80 mb-1">
                  {loc('Farmer Full Name', 'पूरा नाम', 'ಪೂರ್ಣ ಹೆಸರು')}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Basavaraj Patil"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-muted/30 dark:bg-slate-950/50 border border-border rounded-xl pl-9 pr-3.5 py-2 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 dark:focus:border-emerald-400 transition-all"
                  />
                </div>
              </motion.div>
            )}

            {/* Smart Identifier Field (Email or Phone Number) */}
            <div>
              <label className="block text-[11px] font-semibold text-foreground/80 mb-1">
                {loc('Mobile Number or Email', 'मोबाइल नंबर या ईमेल', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಅಥವಾ ಇಮೇಲ್')}
              </label>
              <div className="relative">
                <div className="absolute left-3 top-2.5 text-muted-foreground flex items-center gap-0.5">
                  <Phone className="w-3.5 h-3.5" />
                  <span className="text-[10px] opacity-40">/</span>
                  <Mail className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  required
                  placeholder={loc('10-digit mobile or email', 'मोबाइल या ईमेल दर्ज करें', 'ಮೊಬೈಲ್ ಅಥವಾ ಇಮೇಲ್')}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full bg-muted/30 dark:bg-slate-950/50 border border-border rounded-xl pl-12 pr-3.5 py-2 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 dark:focus:border-emerald-400 transition-all"
                />
              </div>
            </div>

            {/* Registration Additional Fields: Taluk & Farm Acres */}
            {mode === 'register' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-foreground/80 mb-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>{loc('Taluk', 'तालुक', 'ತಾಲ್ಲೂಕು')}</span>
                  </label>
                  <select
                    value={taluk}
                    onChange={(e) => setTaluk(e.target.value)}
                    className="w-full bg-muted/30 dark:bg-slate-950/50 border border-border rounded-xl px-2.5 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 transition-all"
                  >
                    <option value="gadag">Gadag</option>
                    <option value="ron">Ron</option>
                    <option value="shirahatti">Shirahatti</option>
                    <option value="mundargi">Mundargi</option>
                    <option value="naragund">Naragund</option>
                    <option value="gajendragad">Gajendragad</option>
                    <option value="lakshmeshwar">Lakshmeshwar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-foreground/80 mb-1 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>{loc('Acres', 'एकड़', 'ಎಕರೆ')}</span>
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="100"
                    value={farmAcres}
                    onChange={(e) => setFarmAcres(parseFloat(e.target.value) || 1)}
                    className="w-full bg-muted/30 dark:bg-slate-950/50 border border-border rounded-xl px-2.5 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 transition-all"
                  />
                </div>
              </motion.div>
            )}

            {/* Password Field */}
            <div>
              <label className="block text-[11px] font-semibold text-foreground/80 mb-1">
                {loc('Password or PIN', 'पासवर्ड या पिन', 'ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ ಪಿನ್')}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-muted/30 dark:bg-slate-950/50 border border-border rounded-xl pl-9 pr-9 py-2 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 dark:focus:border-emerald-400 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground transition-colors p-0.5"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white shadow-md shadow-emerald-900/10 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>{loc('Please wait...', 'कृपया प्रतीक्षा करें...', 'ದಯವಿಟ್ಟು ನಿರೀಕ್ಷಿಸಿ...')}</span>
              ) : (
                <>
                  <span>
                    {mode === 'login'
                      ? loc('Sign In', 'साइन इन करें', 'ಸೈನ್ ಇನ್ ಮಾಡಿ')
                      : loc('Create Account', 'खाता बनाएं', 'ಖಾತೆ ರಚಿಸಿ')}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Toggle Mode Footer Link */}
          <div className="mt-4 pt-3.5 border-t border-border/50 text-center">
            {mode === 'login' ? (
              <p className="text-xs text-muted-foreground">
                {loc("Don't have an account?", 'खाता नहीं है?', 'ಖಾತೆ ಇಲ್ಲವೇ?')}{' '}
                <button
                  type="button"
                  onClick={() => { setMode('register'); setErrorMessage(null); }}
                  className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer ml-1"
                >
                  {loc('Register now', 'पंजीकरण करें', 'ಈಗಲೇ ನೋಂದಾಯಿಸಿ')}
                </button>
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                {loc('Already have an account?', 'पहले से खाता है?', 'ಈಗಾಗಲೇ ಖಾತೆ ಹೊಂದಿದ್ದೀರಾ?')}{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setErrorMessage(null); }}
                  className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer ml-1"
                >
                  {loc('Sign in', 'साइन इन करें', 'ಸೈನ್ ಇನ್ ಮಾಡಿ')}
                </button>
              </p>
            )}
          </div>

        </div>

        {/* Minimal Footer Note */}
        <p className="mt-4 text-center text-[10px] text-muted-foreground/70">
          FertiOpt AI · Gadag Soil Health Portal · Powered by MongoDB Cloud
        </p>

      </div>
    </div>
  );
}
