import { ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserRole } from '@/hooks/useUserRole';
import { Loader2 } from 'lucide-react';

interface ClientRouteProps {
  children: ReactNode;
}

export const ClientRoute = ({ children }: ClientRouteProps) => {
  const navigate = useNavigate();
  const { role, loading } = useUserRole();

  useEffect(() => {
    if (!loading && role) {
      // Redirect special users to their dashboards
      if (role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (role === 'vendor') {
        navigate('/vendor', { replace: true });
      } else if (role === 'writer') {
        navigate('/writer', { replace: true });
      }
    }
  }, [role, loading, navigate]);

  // Show loading state while checking role
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Only render for clients or non-authenticated users
  if (!role || role === 'client') {
    return <>{children}</>;
  }

  // Return null while redirecting
  return null;
};
