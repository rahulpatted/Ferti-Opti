import { Link } from 'wouter';
import { Sprout } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex-1 bg-[#fcfbf7] flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-6">
        <Sprout className="w-8 h-8 text-primary" />
      </div>
      <h2 className="text-4xl font-serif font-black text-foreground mb-2">404 - Page Not Found</h2>
      <p className="text-muted-foreground max-w-sm mb-8">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link href="/" className="px-6 py-3 bg-primary hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold tracking-wide transition-all shadow-sm">
        Return Home
      </Link>
    </div>
  );
}
