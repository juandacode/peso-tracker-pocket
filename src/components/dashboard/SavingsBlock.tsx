import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PiggyBank, Trash2, Plus } from 'lucide-react';
import { useSavings } from '@/hooks/useSavings';
import { useToast } from '@/hooks/use-toast';

export const SavingsBlock = () => {
  const { records, addRecord, deleteRecord } = useSavings();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    fecha: new Date().toISOString().split('T')[0],
    monto: '',
    descripcion: '',
  });

  const total = records.reduce((s, r) => s + r.monto, 0);
  const fmt = (v: number) => `$${v.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.monto) return;
    await addRecord({
      fecha: form.fecha,
      monto: parseFloat(form.monto),
      descripcion: form.descripcion,
    });
    setForm({ fecha: new Date().toISOString().split('T')[0], monto: '', descripcion: '' });
    setOpen(false);
    toast({ title: 'Ahorro registrado' });
  };

  const handleDelete = async (id: string) => {
    await deleteRecord(id);
    toast({ title: 'Ahorro eliminado', variant: 'destructive' });
  };

  return (
    <Card className="mb-6">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-pink-50">
            <PiggyBank className="h-5 w-5 text-pink-600" />
          </div>
          <div>
            <CardTitle className="text-base">Ahorros</CardTitle>
            <CardDescription>Total ahorrado: <span className="font-semibold text-foreground">{fmt(total)}</span></CardDescription>
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={() => setOpen(!open)}>
          <Plus className="h-4 w-4 mr-1" /> {open ? 'Cancelar' : 'Nuevo'}
        </Button>
      </CardHeader>
      <CardContent>
        {open && (
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4 p-3 bg-muted/30 rounded-md">
            <div>
              <Label htmlFor="s-fecha" className="text-xs">Fecha</Label>
              <Input id="s-fecha" type="date" value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })} required />
            </div>
            <div>
              <Label htmlFor="s-monto" className="text-xs">Monto (COP)</Label>
              <Input id="s-monto" type="number" step="0.01" placeholder="100000" value={form.monto} onChange={e => setForm({ ...form, monto: e.target.value })} required />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="s-desc" className="text-xs">Descripción</Label>
              <Input id="s-desc" placeholder="Opcional" value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} />
            </div>
            <div className="sm:col-span-4 flex justify-end">
              <Button type="submit" size="sm">Guardar</Button>
            </div>
          </form>
        )}
        {records.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No has registrado ahorros aún</p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {records.map(r => (
              <div key={r.id} className="flex items-center justify-between p-2 rounded-md border bg-card">
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{fmt(r.monto)}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {r.fecha}{r.descripcion ? ` · ${r.descripcion}` : ''}
                  </div>
                </div>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(r.id)}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};