import { Route, Switch, useLocation } from 'wouter';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import Home from './pages/Home';
import Setup from './pages/Setup';
import Analysis from './pages/Analysis';
import Explore from './pages/Explore';
import IntelligenceReport from './pages/IntelligenceReport';
import CropLibrary from './pages/CropLibrary';
import FarmerAcademy from './pages/FarmerAcademy';
import IntelligenceCenter from './pages/IntelligenceCenter';
import LoginPage from './pages/auth/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import NotFound from './pages/NotFound';

const ProtectedSetup = () => <ProtectedRoute component={Setup} />;
const ProtectedAnalysis = () => <ProtectedRoute component={Analysis} />;
const ProtectedAdmin = () => <ProtectedRoute component={AdminDashboard} requireAdmin={true} />;

export default function App() {
  const [location] = useLocation();
  const isAdmin = location === '/admin';

  return (
    <LanguageProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-background font-sans antialiased text-foreground transition-colors duration-300">
          
          {/* Navigation Header */}
          <Header />

          {/* Dynamic Route Switching via Wouter */}
          <main className="flex-1 flex flex-col">
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/login" component={LoginPage} />
              
              {/* Protected Routes: Only authenticated farmers can analyze */}
              <Route path="/setup" component={ProtectedSetup} />
              <Route path="/analysis" component={ProtectedAnalysis} />
              
              {/* Hidden Admin Dashboard: Only users with role: 'admin' */}
              <Route path="/admin" component={ProtectedAdmin} />
              
              {/* Public educational & exploration pages */}
              <Route path="/explore" component={Explore} />
              <Route path="/intelligence-report" component={IntelligenceReport} />
              <Route path="/library" component={CropLibrary} />
              <Route path="/academy" component={FarmerAcademy} />
              <Route path="/intelligence" component={IntelligenceCenter} />
              <Route component={NotFound} />
            </Switch>
          </main>

          {/* ── Premium Footer (Hidden on Admin Console) ── */}
          {!isAdmin && (
            <footer className="bg-[#0f1a12] dark:bg-[#090e0a] border-t border-emerald-900/40 text-white transition-colors duration-300">
            {/* Top bar */}
            <div className="container mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-10">

              {/* Col 1: Brand */}
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center">
                    <span className="text-lg">🌿</span>
                  </div>
                  <div>
                    <p className="text-sm font-black text-white tracking-wide">FertiOpt AI</p>
                    <p className="text-[10px] text-emerald-400/70 font-mono uppercase tracking-widest">Farm Intelligence Platform</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                  A precision agriculture decision engine built to reduce chemical fertilizer waste, improve soil health,
                  and increase farmer profitability across Karnataka.
                </p>
                <div className="flex gap-2 flex-wrap pt-1">
                  {['13 AI Modules', '40% Less Fertilizer', '30% Water Saved'].map(tag => (
                    <span key={tag} className="px-2 py-0.5 rounded-full border border-emerald-700/40 bg-emerald-900/20 text-[10px] text-emerald-400 font-semibold">{tag}</span>
                  ))}
                </div>
              </div>

              {/* Col 2: Navigation */}
              <div className="space-y-3">
                <p className="text-[10px] uppercase font-black tracking-widest text-emerald-400">Quick Navigation</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  {[
                    { label: '🏠 Home', href: '/?home=1' },
                    { label: '🧪 Analyze Farm', href: '/setup' },
                    { label: '🔍 Explore Crops', href: '/explore' },
                    { label: '📚 Crop Library', href: '/library' },
                    { label: '🎓 Farmer Academy', href: '/academy' },
                    { label: '🧠 Intelligence', href: '/intelligence' },
                    { label: '📊 Reports', href: '/intelligence-report' },
                    { label: '🌾 My Farm', href: '/' },
                  ].map(({ label, href }) => (
                    <a key={href} href={href} className="text-xs text-slate-400 hover:text-emerald-400 transition-colors">{label}</a>
                  ))}
                </div>
              </div>

              {/* Col 3: Team / Project */}
              <div className="space-y-3">
                <p className="text-[10px] uppercase font-black tracking-widest text-emerald-400">About This Project</p>
                <div className="space-y-2 text-xs text-slate-400">
                  <p className="text-white font-bold text-sm">Soil Health Management System</p>
                  <p>Department of Computer Science & Design Engineering</p>
                  <p>Tontadarya College of Engineering, Gadag</p>
                  <div className="pt-2 border-t border-slate-800 space-y-1">
                    <p className="text-[11px]"><span className="text-emerald-400 font-semibold">Project Guide:</span> Asst. Prof. SanthoshKumar Merwade</p>
                    <p className="text-[11px]"><span className="text-emerald-400 font-semibold">Team:</span> Pushpa Tadahal · Rahul Patted · Sahana Bandi · Shivarajkumar Ningoji</p>
                    <p className="text-[11px]"><span className="text-emerald-400 font-semibold">Academic Year:</span> 2026–27</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom bar */}
            <div className="border-t border-emerald-900/30 py-4">
              <div className="container mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
                <p>© {new Date().getFullYear()} FertiOpt AI — Gadag Crop Advisor. All rights reserved.</p>
                <p>Powered by <span className="text-emerald-500 font-semibold">Agricultural Decision Engine</span> & Neural Insights</p>
              </div>
            </div>
          </footer>
          )}

        </div>
      </AuthProvider>
    </LanguageProvider>
  );
}
