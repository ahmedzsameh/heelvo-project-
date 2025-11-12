import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Store, Gift, Ticket, Calendar, FileText } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { cn } from '@/lib/utils';

interface VendorLayoutProps {
  children: ReactNode;
}

const VendorLayout = ({ children }: VendorLayoutProps) => {
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/vendor' },
    { icon: Store, label: 'My Store', path: '/vendor/store' },
    { icon: Gift, label: 'Offers', path: '/vendor/offers' },
    { icon: Ticket, label: 'Coupons', path: '/vendor/coupons' },
    { icon: Calendar, label: 'Events', path: '/vendor/events' },
    { icon: FileText, label: 'Blog Posts', path: '/vendor/blog' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex">
        {/* Sidebar */}
        <aside className="w-56 bg-background border-r border-border">
          <div className="p-4">
            <div className="mb-6">
              <p className="text-xs text-muted-foreground mb-2">Current View</p>
              <div className="px-3 py-2 bg-primary/10 rounded-md">
                <p className="text-sm font-medium text-primary">Vendor Portal</p>
              </div>
            </div>
            
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                      isActive 
                        ? "bg-primary text-primary-foreground font-medium" 
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 bg-muted/30">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default VendorLayout;
