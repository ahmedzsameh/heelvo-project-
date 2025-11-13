import { ReactNode } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { WriterSidebar } from './WriterSidebar';
import Footer from '../Footer';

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
          <header className="h-14 flex items-center border-b px-4 bg-background sticky top-0 z-40">
            <SidebarTrigger />
            <div className="ml-4 flex items-center gap-2">
              <span className="text-xl font-bold text-primary">HEELVO</span>
              <span className="text-sm text-muted-foreground hidden sm:block">Writer Dashboard</span>
            </div>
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
