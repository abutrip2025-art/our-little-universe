import { Navigate, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isConfigured, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian px-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <Sparkles className="h-8 w-8 animate-pulse text-rosegold-300" />
          <p className="font-serif text-xl tracking-wide text-cream-200">
            Opening Our Little Universe...
          </p>
        </div>
      </div>
    );
  }

  if (!isConfigured || !isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
