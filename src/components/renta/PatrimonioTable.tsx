import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2 } from 'lucide-react';
import { PatrimonioItem } from '@/types/renta';

const cop = (n: number) =>
  n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

interface Props {
  items: PatrimonioItem[];
  onEdit: (item: PatrimonioItem) => void;
  onDelete: (id: string) => void;
}

export function PatrimonioTable({ items, onEdit, onDelete }: Props) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground py-6 text-center">Aún no hay registros en este corte.</p>;
  }

  const groups: { naturaleza: 'activo' | 'pasivo'; label: string }[] = [
    { naturaleza: 'activo', label: 'Activos' },
    { naturaleza: 'pasivo', label: 'Pasivos' },
  ];

  return (
    <div className="space-y-6">
      {groups.map((g) => {
        const rows = items.filter((i) => i.naturaleza === g.naturaleza);
        if (rows.length === 0) return null;
        const total = rows.reduce((s, i) => s + i.valorCop, 0);
        return (
          <div key={g.naturaleza} className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm">{g.label}</h4>
              <span className={`text-sm font-semibold ${g.naturaleza === 'activo' ? 'text-primary' : 'text-destructive'}`}>
                {cop(total)}
              </span>
            </div>
            <div className="divide-y rounded-md border">
              {rows.map((item) => (
                <div key={item.id} className="flex items-start gap-2 p-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium truncate">{item.descripcion || item.categoria}</span>
                      {item.origen === 'app' && <Badge variant="secondary" className="text-[10px]">Precargado</Badge>}
                      {item.moneda === 'USD' && <Badge variant="outline" className="text-[10px]">USD</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">{item.categoria}</p>
                    {item.moneda === 'USD' && (
                      <p className="text-xs text-muted-foreground">
                        ${item.valorOrigen.toLocaleString('en-US')} × TRM {item.tasaCambio?.toLocaleString('es-CO')}
                      </p>
                    )}
                    {item.notas && <p className="text-xs text-muted-foreground italic">{item.notas}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold">{cop(item.valorCop)}</p>
                    <div className="flex justify-end gap-1 mt-1">
                      <Button variant="ghost" size="icon" className="h-10 w-10 sm:h-7 sm:w-7" onClick={() => onEdit(item)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-10 w-10 sm:h-7 sm:w-7" onClick={() => onDelete(item.id)}>
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}