import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { Position } from '@/types/positions';

interface Props {
  positions: Position[];
  onEdit: (position: Position) => void;
  onDelete: (id: string) => void;
}

const fmtUSD = (v: number) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const PositionList = ({ positions, onEdit, onDelete }: Props) => {
  if (positions.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-10">
        <p className="mb-1">Aún no registras compras de activos</p>
        <p className="text-sm">Registra tu primera compra de acciones o ETFs con los dólares disponibles.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
      {positions.map(p => (
        <div key={p.id} className="border rounded-lg p-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold">{p.ticker}</span>
              <Badge variant={p.tipo === 'compra' ? 'default' : 'destructive'}>{p.tipo}</Badge>
              <span className="text-xs text-muted-foreground">{p.fecha}</span>
            </div>
            {p.nombre && <p className="text-sm text-muted-foreground truncate">{p.nombre}</p>}
            <p className="text-sm mt-1">
              {p.acciones} acc. × {fmtUSD(p.precioAccionUsd)} ={' '}
              <span className="font-medium">{fmtUSD(p.totalUsd)}</span>
              {p.comisionUsd > 0 && (
                <span className="text-muted-foreground"> + {fmtUSD(p.comisionUsd)} comisión</span>
              )}
            </p>
            {p.notas && <p className="text-xs text-muted-foreground mt-1">{p.notas}</p>}
          </div>
          <div className="flex gap-1 shrink-0">
            <Button variant="ghost" size="icon" onClick={() => onEdit(p)} aria-label="Editar operación">
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete(p.id)} aria-label="Eliminar operación">
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};