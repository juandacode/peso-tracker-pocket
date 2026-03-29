import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { useIsMobile } from '@/hooks/use-mobile';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center border-b bg-background px-2 pt-2 md:pt-0">
            <SidebarTrigger className="hidden h-10 w-10 md:inline-flex" />
          </header>

          {isMobile && (
            <SidebarTrigger className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-50 h-12 w-12 rounded-full border border-border bg-background shadow-md" />
          )}

          <main className="flex-1 bg-muted/30">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
