import React from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  component: React.ComponentType<any>;
  requireAdmin?: boolean;
}

export default function ProtectedRoute({ component: Component, requireAdmin = false }: ProtectedRouteProps) {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400" />
        <p className="text-xs text-slate-400 font-medium tracking-wide">Verifying farmer credentials...</p>
      </div>
    );
  }

  // Not logged in -> Redirect to login
  if (!isAuthenticated) {
    const redirectUrl = `/login?redirect=${encodeURIComponent(location)}&reason=analyze`;
    setLocation(redirectUrl);
    return null;
  }

  // Requires admin but user is not admin
  if (requireAdmin && !isAdmin) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500 mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Access Restricted</h2>
        <p className="text-sm text-muted-foreground max-w-md mt-2">
          This command center requires administrative privileges. Please log in with an authorized administrator account.
        </p>
        <button
          onClick={() => setLocation('/')}
          className="mt-5 px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer transition-all"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return <Component />;
}

