import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Wallet, Building2, Menu, Plus } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const left = [
  { title: 'Inicio', url: '/', icon: LayoutDashboard },
  { title: 'Finanzas', url: '/finanzas', icon: Wallet },
];
const right = [{ title: 'Bancos', url: '/banco', icon: Building2 }];

export function MobileTabBar({ onAdd }: { onAdd: () => void }) {
  const { pathname } = useLocation();
  const { toggleSidebar } = useSidebar();

  const base = 'flex flex-col items-center justify-center gap-0.5 h-14 text-[11px] font-medium';
  const link = (i: { title: string; url: string; icon: any }) => (
    <Link key={i.url} to={i.url} className={cn(base, pathname === i.url ? 'text-primary' : 'text-muted-foreground')}>
      <i.icon className="h-5 w-5" />
      {i.title}
    </Link>
  );

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="grid grid-cols-5 items-center">
        {left.map(link)}
        <button
          onClick={onAdd}
          aria-label="Registrar gasto"
          className="mx-auto -mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg active:scale-95 transition-transform"
        >
          <Plus className="h-7 w-7" />
        </button>
        {right.map(link)}
        <button onClick={toggleSidebar} className={cn(base, 'text-muted-foreground')}>
          <Menu className="h-5 w-5" />
          Más
        </button>
      </div>
    </nav>
  );
}
