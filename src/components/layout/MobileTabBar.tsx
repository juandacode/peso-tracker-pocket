import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, DollarSign, Wallet, Building2, Menu } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const items = [
  { title: 'Inicio', url: '/', icon: LayoutDashboard },
  { title: 'Inversión', url: '/inversiones', icon: DollarSign },
  { title: 'Finanzas', url: '/finanzas', icon: Wallet },
  { title: 'Bancos', url: '/banco', icon: Building2 },
];

export function MobileTabBar() {
  const { pathname } = useLocation();
  const { toggleSidebar } = useSidebar();

  const base = 'flex flex-col items-center justify-center gap-0.5 h-14 text-[11px] font-medium';

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="grid grid-cols-5">
        {items.map((i) => (
          <Link
            key={i.url}
            to={i.url}
            className={cn(base, pathname === i.url ? 'text-primary' : 'text-muted-foreground')}
          >
            <i.icon className="h-5 w-5" />
            {i.title}
          </Link>
        ))}
        <button onClick={toggleSidebar} className={cn(base, 'text-muted-foreground')}>
          <Menu className="h-5 w-5" />
          Más
        </button>
      </div>
    </nav>
  );
}
