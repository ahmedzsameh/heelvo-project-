import { ReactNode } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { WriterSidebar } from './WriterSidebar';
import { UserMenu } from '../UserMenu';
import Footer from '../Footer';
import heelvoLogo from "@/assets/heelvo-logo.png";

interface WriterLayoutProps {
  children: ReactNode;
}

const WriterLayout = ({ children }: WriterLayoutProps) => {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full">
        <WriterSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Header with sidebar trigger */}
          <header className="h-14 flex items-center justify-between border-b px-4 bg-background sticky top-0 z-40">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-primary">HEELVO</span>
                <span className="text-sm text-muted-foreground hidden sm:block">Writer Dashboard</span>
              </div>
            </div>
            <UserMenu />
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-auto">
            {children}
          </main>

          <Footer />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default WriterLayout;
