import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import { Position, PositionInput } from '@/types/positions';

interface Props {
  onSubmit: (input: PositionInput) => void;
  onUpdate?: (id: string, input: PositionInput) => void;
  editingPosition?: Position | null;
  onCancelEdit?: () => void;
  usdDisponible: number;
  tasaSugerida: number;
}

const emptyForm = {
  fecha: new Date().toISOString().split('T')[0],
  ticker: '',
  nombre: '',
  tipo: 'compra' as 'compra' | 'venta',
  acciones: '',
  precioAccionUsd: '',
  comisionUsd: '',
  tasaCop: '',
  notas: '',
};

const fmtUSD = (v: number) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtCOP = (v: number) => `$${v.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;

export const PositionForm = ({
  onSubmit,
  onUpdate,
  editingPosition,
  onCancelEdit,
  usdDisponible,
  tasaSugerida,
}: Props) => {
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    if (editingPosition) {
      setFormData({
        fecha: editingPosition.fecha,
        ticker: editingPosition.ticker,
        nombre: editingPosition.nombre,
        tipo: editingPosition.tipo,
        acciones: editingPosition.acciones.toString(),
        precioAccionUsd: editingPosition.precioAccionUsd.toString(),
        comisionUsd: editingPosition.comisionUsd ? editingPosition.comisionUsd.toString() : '',
        tasaCop: editingPosition.tasaCop ? editingPosition.tasaCop.toString() : '',
        notas: editingPosition.notas,
      });
    }
  }, [editingPosition]);

  const acciones = parseFloat(formData.acciones) || 0;
  const precio = parseFloat(formData.precioAccionUsd) || 0;
  const comision = parseFloat(formData.comisionUsd) || 0;
  const totalUsd = acciones * precio;
  const tasa = formData.tasaCop !== '' ? parseFloat(formData.tasaCop) : tasaSugerida;
  const totalCop = tasa > 0 ? (totalUsd + (formData.tipo === 'compra' ? comision : 0)) * tasa : 0;

  // Al editar una compra, el monto original ya está descontado del disponible
  const disponibleEfectivo =
    editingPosition && editingPosition.tipo === 'compra'
      ? usdDisponible + editingPosition.totalUsd + editingPosition.comisionUsd
      : usdDisponible;

  const excedeDisponible = formData.tipo === 'compra' && totalUsd + comision > disponibleEfectivo + 0.001;

  const valido =
    formData.ticker.trim() !== '' && acciones > 0 && precio > 0 && !excedeDisponible;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valido) return;

    const input: PositionInput = {
      fecha: formData.fecha,
      ticker: formData.ticker.trim().toUpperCase(),
      nombre: formData.nombre,
      tipo: formData.tipo,
      acciones,
      precioAccionUsd: precio,
      totalUsd,
      comisionUsd: comision,
      tasaCop: tasa > 0 ? tasa : null,
      totalCop: totalCop > 0 ? totalCop : null,
      notas: formData.notas,
    };

    if (editingPosition && onUpdate) onUpdate(editingPosition.id, input);
    else onSubmit(input);

    setFormData(emptyForm);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card className="bg-muted/50 p-3 text-sm flex items-center justify-between">
        <span className="text-muted-foreground">Efectivo disponible en USD</span>
        <span className={`font-semibold ${disponibleEfectivo <= 0 ? 'text-destructive' : 'text-emerald-600'}`}>
          {fmtUSD(disponibleEfectivo)}
        </span>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="pos-fecha">Fecha</Label>
          <Input
            id="pos-fecha"
            type="date"
            value={formData.fecha}
            onChange={e => setFormData({ ...formData, fecha: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Tipo</Label>
          <Select
            value={formData.tipo}
            onValueChange={(v: 'compra' | 'venta') => setFormData({ ...formData, tipo: v })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="compra">Compra de activo</SelectItem>
              <SelectItem value="venta">Venta de activo</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pos-ticker">Ticker</Label>
          <Input
            id="pos-ticker"
            placeholder="VOO, AAPL, QQQ"
            value={formData.ticker}
            onChange={e => setFormData({ ...formData, ticker: e.target.value.toUpperCase() })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pos-nombre">Nombre (opcional)</Label>
          <Input
            id="pos-nombre"
            placeholder="Vanguard S&P 500 ETF"
            value={formData.nombre}
            onChange={e => setFormData({ ...formData, nombre: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pos-acciones">Número de acciones</Label>
          <Input
            id="pos-acciones"
            type="number"
            step="0.000001"
            min="0"
            placeholder="1.5"
            value={formData.acciones}
            onChange={e => setFormData({ ...formData, acciones: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pos-precio">Precio por acción (USD)</Label>
          <Input
            id="pos-precio"
            type="number"
            step="0.0001"
            min="0"
            placeholder="520.35"
            value={formData.precioAccionUsd}
            onChange={e => setFormData({ ...formData, precioAccionUsd: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pos-comision">Comisión (USD)</Label>
          <Input
            id="pos-comision"
            type="number"
            step="0.01"
            min="0"
            placeholder="0"
            value={formData.comisionUsd}
            onChange={e => setFormData({ ...formData, comisionUsd: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pos-tasa">Tasa COP/USD (costo fiscal)</Label>
          <Input
            id="pos-tasa"
            type="number"
            step="0.01"
            min="0"
            placeholder={tasaSugerida ? tasaSugerida.toFixed(2) : '4200'}
            value={formData.tasaCop}
            onChange={e => setFormData({ ...formData, tasaCop: e.target.value })}
          />
          <p className="text-xs text-muted-foreground">
            Vacío usa tu costo promedio del dólar: {tasaSugerida ? fmtCOP(tasaSugerida) : 'sin datos'}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="pos-notas">Notas</Label>
        <Textarea
          id="pos-notas"
          rows={2}
          value={formData.notas}
          onChange={e => setFormData({ ...formData, notas: e.target.value })}
        />
      </div>

      <Card className="p-3 space-y-1 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Total en USD</span>
          <span className="font-semibold">{fmtUSD(totalUsd + (formData.tipo === 'compra' ? comision : 0))}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Costo estimado en COP</span>
          <span className="font-semibold">{fmtCOP(totalCop)}</span>
        </div>
      </Card>

      {excedeDisponible && (
        <div className="flex items-start gap-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>
            No tienes suficientes dólares. Disponible: {fmtUSD(disponibleEfectivo)}. Registra primero una compra
            de dólares en Transacciones.
          </span>
        </div>
      )}

      <div className="flex gap-2">
        <Button type="submit" className="flex-1" disabled={!valido}>
          {editingPosition ? 'Guardar cambios' : 'Registrar operación'}
        </Button>
        {editingPosition && onCancelEdit && (
          <Button type="button" variant="outline" onClick={onCancelEdit}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
};