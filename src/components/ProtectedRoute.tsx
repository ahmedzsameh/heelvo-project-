import { ReactNode, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { useApprovalStatus } from '@/hooks/useApprovalStatus';
import type { Database } from '@/integrations/supabase/types';
import { Loader2, Clock } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';

type AppRole = Database['public']['Enums']['app_role'];

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: AppRole[];
  requireAuth?: boolean;
  requireApproval?: boolean;
}

export const ProtectedRoute = ({ 
  children, 
  allowedRoles,
  requireAuth = true,
  requireApproval = true
}: ProtectedRouteProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const { role, loading: roleLoading } = useUserRole();
  const { approvalStatus, loading: approvalLoading } = useApprovalStatus();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Show loading state
  if (isAuthenticated === null || roleLoading || approvalLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Check authentication
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  // Check role authorization
  if (allowedRoles && allowedRoles.length > 0) {
    if (!role || !allowedRoles.includes(role)) {
      // Redirect based on user's role
      if (role === 'admin') {
        return <Navigate to="/admin" replace />;
      } else if (role === 'vendor') {
        return <Navigate to="/vendor" replace />;
      } else if (role === 'writer') {
        return <Navigate to="/writer" replace />;
      }
      
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <h1 className="text-4xl font-bold text-destructive mb-4">Access Denied</h1>
          <p className="text-muted-foreground text-center mb-6">
            You don't have permission to access this page.
          </p>
          <a href="/" className="text-primary hover:underline">
            Return to Home
          </a>
        </div>
      );
    }
  }

  // Check approval status for vendors and writers
  if (requireApproval && (role === 'vendor' || role === 'writer')) {
    if (approvalStatus === 'pending') {
      const handleSignOut = async () => {
        await supabase.auth.signOut();
        window.location.href = '/';
      };
      const handleSwitchAccount = async () => {
        await supabase.auth.signOut();
        window.location.href = '/auth';
      };
      return (
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1 flex flex-col items-center justify-center p-4">
            <Clock className="h-16 w-16 text-primary mb-4" />
            <h1 className="text-4xl font-bold mb-2">Pending Approval</h1>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              Your {role} account is currently under review. You'll be notified once an administrator approves your registration.
            </p>
            <div className="flex gap-4">
              <a href="/" className="text-primary hover:underline">
                Return to Home
              </a>
              <button
                onClick={handleSwitchAccount}
                className="text-primary hover:underline"
              >
                Switch Account
              </button>
              <button 
                onClick={handleSignOut}
                className="text-destructive hover:underline"
              >
                Sign Out
              </button>
            </div>
          </main>
          <Footer />
        </div>
      );
    }

    if (approvalStatus === 'rejected') {
      const handleSignOut = async () => {
        await supabase.auth.signOut();
        window.location.href = '/';
      };
      const handleSwitchAccount = async () => {
        await supabase.auth.signOut();
        window.location.href = '/auth';
      };
      return (
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1 flex flex-col items-center justify-center p-4">
            <h1 className="text-4xl font-bold text-destructive mb-2">Registration Rejected</h1>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              Unfortunately, your {role} registration was not approved. Please contact support for more information.
            </p>
            <div className="flex gap-4">
              <a href="/" className="text-primary hover:underline">
                Return to Home
              </a>
              <button
                onClick={handleSwitchAccount}
                className="text-primary hover:underline"
              >
                Switch Account
              </button>
              <button 
                onClick={handleSignOut}
                className="text-destructive hover:underline"
              >
                Sign Out
              </button>
            </div>
          </main>
          <Footer />
        </div>
      );
    }
  }

  return <>{children}</>;
};
