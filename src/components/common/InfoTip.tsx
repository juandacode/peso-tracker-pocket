import { HelpCircle } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Link } from 'react-router-dom';

interface InfoTipProps {
  title: string;
  children: React.ReactNode;
  guideLink?: boolean;
}

export const InfoTip = ({ title, children, guideLink = true }: InfoTipProps) => (
  <Popover>
    <PopoverTrigger
      type="button"
      className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors"
      aria-label={`Ayuda: ${title}`}
    >
      <HelpCircle className="h-4 w-4" />
    </PopoverTrigger>
    <PopoverContent className="w-80 text-sm space-y-2" align="start">
      <p className="font-semibold">{title}</p>
      <div className="text-muted-foreground space-y-2">{children}</div>
      {guideLink && (
        <Link to="/guia" className="text-xs text-primary underline block pt-1">
          Ver guía fiscal completa →
        </Link>
      )}
    </PopoverContent>
  </Popover>
);