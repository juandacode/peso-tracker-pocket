import { useState } from 'react';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFinances } from '@/hooks/useFinances';
import { useToast } from '@/hooks/use-toast';
import { CATEGORIAS_GASTO } from '@/types/finance';
import { cn } from '@/lib/utils';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const today = () => new Date().toISOString().split('T')[0];

export function QuickExpenseDrawer({ open, onOpenChange }: Props) {
  const { addRecord } = useFinances();
  const { toast } = useToast();
  const [monto, setMonto] = useState('');
  const [categoria, setCategoria] = useState<string>('');
  const [descripcion, setDescripcion] = useState('');
  const [fecha, setFecha] = useState(today());
  const [saving, setSaving] = useState(false);

  const valor = Number(monto) || 0;
  const valido = valor > 0 && categoria !== '';

  const reset = () => {
    setMonto('');
    setCategoria('');
    setDescripcion('');
    setFecha(today());
  };

  const guardar = async () => {
    if (!valido || saving) return;
    setSaving(true);
    await addRecord({
      fecha,
      tipo: 'gasto',
      categoria,
      descripcion,
      monto: valor,
      esIngresoPasivo: false,
      clasificacionFiscal: 'no_deducible',
      esDeTerceros: false,
      retencion: 0,
      soporteRef: '',
    });
    // Avisa a las demás pantallas para que se refresquen
    window.dispatchEvent(new Event('finanzas:changed'));
    toast({
      title: 'Gasto registrado',
      description: `${categoria} · $${valor.toLocaleString('es-CO')}`,
    });
    setSaving(false);
    reset();
    onOpenChange(false);
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92dvh]">
        <div className="overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <DrawerHeader className="px-0">
            <DrawerTitle>Nuevo gasto</DrawerTitle>
            <DrawerDescription>Registra el gasto apenas lo hagas</DrawerDescription>
          </DrawerHeader>

          <div className="space-y-4">
            <div>
              <Input
                type="number"
                inputMode="numeric"
                autoFocus
                placeholder="0"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                className="h-14 text-3xl font-bold text-center"
              />
              <p className="text-center text-sm text-muted-foreground mt-1 h-5">
                {valor > 0 && `$${valor.toLocaleString('es-CO')} COP`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {CATEGORIAS_GASTO.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategoria(c)}
                  className={cn(
                    'h-12 rounded-lg border text-sm font-medium transition-colors',
                    categoria === c
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background hover:bg-accent'
                  )}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Input
                placeholder="Descripción (opcional)"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                className="h-12"
              />
              <Input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="h-12 w-[150px]"
              />
            </div>

            <Button className="w-full h-12 text-base" disabled={!valido || saving} onClick={guardar}>
              {saving ? 'Guardando…' : 'Guardar gasto'}
            </Button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
