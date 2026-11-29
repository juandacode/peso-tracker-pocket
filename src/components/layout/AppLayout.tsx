import { useState } from 'react';
import { QuickExpenseDrawer } from '@/components/finances/QuickExpenseDrawer';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { MobileTabBar } from './MobileTabBar';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [quickOpen, setQuickOpen] = useState(false);
  return (
    <SidebarProvider>
      <div className="min-h-dvh flex w-full">
        <AppSidebar />
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Móvil: solo reserva el espacio de la Dynamic Island */}
          <div className="sticky top-0 z-30 h-[env(safe-area-inset-top)] bg-background md:hidden" />

          <header className="hidden md:flex h-14 items-center border-b bg-background px-2">
            <SidebarTrigger className="h-10 w-10" />
          </header>

          <main className="flex-1 bg-muted/30 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
            {children}
          </main>
        </div>
      </div>
      <MobileTabBar onAdd={() => setQuickOpen(true)} />
      <QuickExpenseDrawer open={quickOpen} onOpenChange={setQuickOpen} />
    </SidebarProvider>
  );
}
