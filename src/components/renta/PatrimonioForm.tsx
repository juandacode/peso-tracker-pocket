import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  CATEGORIAS_ACTIVO,
  CATEGORIAS_PASIVO,
  CorteRenta,
  NaturalezaRenta,
  PatrimonioItem,
} from '@/types/renta';

interface Props {
  anio: number;
  corte: CorteRenta;
  trmCierre: number | null;
  editing: PatrimonioItem | null;
  onSubmit: (item: Omit<PatrimonioItem, 'id'>) => Promise<void> | void;
  onUpdate: (id: string, item: Omit<PatrimonioItem, 'id'>) => Promise<void> | void;
  onCancelEdit: () => void;
}

export function PatrimonioForm({ anio, corte, trmCierre, editing, onSubmit, onUpdate, onCancelEdit }: Props) {
  const [naturaleza, setNaturaleza] = useState<NaturalezaRenta>('activo');
  const [categoria, setCategoria] = useState<string>(CATEGORIAS_ACTIVO[0]);
  const [descripcion, setDescripcion] = useState('');
  const [moneda, setMoneda] = useState<'COP' | 'USD'>('COP');
  const [valorOrigen, setValorOrigen] = useState('');
  const [tasaCambio, setTasaCambio] = useState('');
  const [notas, setNotas] = useState('');

  useEffect(() => {
    if (editing) {
      setNaturaleza(editing.naturaleza);
      setCategoria(editing.categoria);
      setDescripcion(editing.descripcion);
      setMoneda(editing.moneda);
      setValorOrigen(String(editing.valorOrigen));
      setTasaCambio(editing.tasaCambio ? String(editing.tasaCambio) : '');
      setNotas(editing.notas);
    }
  }, [editing]);

  useEffect(() => {
    if (!editing && moneda === 'USD' && !tasaCambio && trmCierre) setTasaCambio(String(trmCierre));
  }, [moneda, trmCierre, editing, tasaCambio]);

  const categorias = naturaleza === 'activo' ? CATEGORIAS_ACTIVO : CATEGORIAS_PASIVO;
  const valorNum = Number(valorOrigen) || 0;
  const tasaNum = Number(tasaCambio) || 0;
  const valorCop = moneda === 'USD' ? valorNum * tasaNum : valorNum;

  const reset = () => {
    setNaturaleza('activo');
    setCategoria(CATEGORIAS_ACTIVO[0]);
    setDescripcion('');
    setMoneda('COP');
    setValorOrigen('');
    setTasaCambio('');
    setNotas('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valorNum) return;
    const payload: Omit<PatrimonioItem, 'id'> = {
      anio,
      corte,
      naturaleza,
      categoria,
      descripcion,
      moneda,
      valorOrigen: valorNum,
      tasaCambio: moneda === 'USD' ? tasaNum : null,
      valorCop,
      origen: 'manual',
      notas,
    };
    if (editing) {
      await onUpdate(editing.id, payload);
    } else {
      await onSubmit(payload);
    }
    reset();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Naturaleza</Label>
          <Select
            value={naturaleza}
            onValueChange={(v: NaturalezaRenta) => {
              setNaturaleza(v);
              setCategoria(v === 'activo' ? CATEGORIAS_ACTIVO[0] : CATEGORIAS_PASIVO[0]);
            }}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="activo">Activo (bien / derecho)</SelectItem>
              <SelectItem value="pasivo">Pasivo (deuda)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Categoría</Label>
          <Select value={categoria} onValueChange={setCategoria}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {categorias.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Descripción</Label>
        <Input
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Ej. Cuenta Bancolombia ahorros 1234"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Moneda</Label>
          <Select value={moneda} onValueChange={(v: 'COP' | 'USD') => setMoneda(v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="COP">COP</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Valor en {moneda}</Label>
          <Input type="number" step="any" value={valorOrigen} onChange={(e) => setValorOrigen(e.target.value)} required />
        </div>
      </div>

      {moneda === 'USD' && (
        <div className="space-y-2">
          <Label>TRM a usar</Label>
          <Input type="number" step="any" value={tasaCambio} onChange={(e) => setTasaCambio(e.target.value)} required />
          <p className="text-xs text-muted-foreground">
            Valor fiscal: {valorCop.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })}
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label>Notas / soporte</Label>
        <Textarea value={notas} onChange={(e) => setNotas(e.target.value)} rows={2} placeholder="Ej. Extracto Dic 2026" />
      </div>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">{editing ? 'Guardar cambios' : 'Agregar al patrimonio'}</Button>
        {editing && (
          <Button type="button" variant="outline" onClick={() => { reset(); onCancelEdit(); }}>Cancelar</Button>
        )}
      </div>
    </form>
  );
}