import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { InfoTip } from '@/components/common/InfoTip';
import { opcionesPara, getFiscal } from '@/types/fiscal';
import { CalendarDays } from 'lucide-react';
import { esCategoriaPasiva } from '@/types/finance';
import { FinanceRecord, CATEGORIAS_INGRESO, CATEGORIAS_GASTO } from '@/types/finance';

interface FinanceFormProps {
  onSubmit: (record: Omit<FinanceRecord, 'id'>) => void;
  onUpdate?: (id: string, record: Omit<FinanceRecord, 'id'>) => void;
  editingRecord?: FinanceRecord | null;
  onCancelEdit?: () => void;
}

export const FinanceForm = ({ onSubmit, onUpdate, editingRecord, onCancelEdit }: FinanceFormProps) => {
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    tipo: '' as 'ingreso' | 'gasto' | 'ingreso_pasivo' | '',
    categoria: '',
    descripcion: '',
    monto: '',
    clasificacionFiscal: 'no_definido',
    esDeTerceros: false,
    retencion: '',
    soporteRef: '',
  });

  useEffect(() => {
    if (editingRecord) {
      const uiTipo: 'ingreso' | 'gasto' | 'ingreso_pasivo' =
        editingRecord.tipo === 'ingreso' && editingRecord.esIngresoPasivo
          ? 'ingreso_pasivo'
          : editingRecord.tipo === 'ingreso'
            ? 'ingreso'
            : 'gasto';
      setFormData({
        fecha: editingRecord.fecha,
        tipo: uiTipo,
        categoria: editingRecord.categoria,
        descripcion: editingRecord.descripcion,
        monto: editingRecord.monto.toString(),
        clasificacionFiscal: editingRecord.clasificacionFiscal || 'no_definido',
        esDeTerceros: editingRecord.esDeTerceros ?? false,
        retencion: editingRecord.retencion ? String(editingRecord.retencion) : '',
        soporteRef: editingRecord.soporteRef || '',
      });
    }
  }, [editingRecord]);

  const categorias =
    formData.tipo === 'ingreso' || formData.tipo === 'ingreso_pasivo'
      ? CATEGORIAS_INGRESO
      : formData.tipo === 'gasto'
        ? CATEGORIAS_GASTO
        : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.tipo || !formData.categoria || !formData.monto) return;

    const isPasivo =
      formData.tipo === 'ingreso_pasivo' ||
      (formData.tipo === 'ingreso' && esCategoriaPasiva(formData.categoria));

    const recordData: Omit<FinanceRecord, 'id'> = {
      fecha: formData.fecha,
      tipo: (isPasivo ? 'ingreso' : formData.tipo) as 'ingreso' | 'gasto' | 'inversion',
      categoria: formData.categoria,
      descripcion: formData.descripcion,
      monto: parseFloat(formData.monto),
      esIngresoPasivo: isPasivo,
      clasificacionFiscal: formData.clasificacionFiscal,
      esDeTerceros: formData.esDeTerceros,
      retencion: parseFloat(formData.retencion) || 0,
      soporteRef: formData.soporteRef,
    };

    if (editingRecord && onUpdate) {
      onUpdate(editingRecord.id, recordData);
    } else {
      onSubmit(recordData);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      fecha: new Date().toISOString().split('T')[0],
      tipo: '',
      categoria: '',
      descripcion: '',
      monto: '',
      clasificacionFiscal: 'no_definido',
      esDeTerceros: false,
      retencion: '',
      soporteRef: '',
    });
    onCancelEdit?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {editingRecord && (
        <div className="bg-accent/50 border border-accent rounded-lg p-3 mb-4">
          <p className="text-sm font-medium text-accent-foreground">Editando registro</p>
          <p className="text-xs text-muted-foreground">Modifica los campos y guarda los cambios</p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="fecha" className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4" />
          Fecha
        </Label>
        <Input
          id="fecha"
          type="date"
          value={formData.fecha}
          onChange={(e) => setFormData(prev => ({ ...prev, fecha: e.target.value }))}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Tipo</Label>
        <Select
          value={formData.tipo}
          onValueChange={(value: 'ingreso' | 'gasto' | 'ingreso_pasivo') =>
            setFormData(prev => ({ ...prev, tipo: value, categoria: '' }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecciona el tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ingreso">Ingreso</SelectItem>
            <SelectItem value="gasto">Gasto</SelectItem>
            <SelectItem value="ingreso_pasivo">Ingreso Pasivo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {formData.tipo && (
        <div className="space-y-2">
          <Label>Categoría</Label>
          <Select
            value={formData.categoria}
            onValueChange={(value) => setFormData(prev => ({ ...prev, categoria: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecciona categoría" />
            </SelectTrigger>
            <SelectContent>
              {categorias.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {formData.tipo === 'ingreso' && esCategoriaPasiva(formData.categoria) && (
            <p className="text-xs text-amber-600">⚡ Se contará como ingreso pasivo automáticamente.</p>
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="monto">Monto (COP)</Label>
        <Input
          id="monto"
          type="number"
          inputMode="numeric"
          step="1"
          placeholder="0"
          value={formData.monto}
          onChange={(e) => setFormData(prev => ({ ...prev, monto: e.target.value }))}
          required
        />
      </div>

      {formData.tipo && (
        <>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              Clasificación fiscal
              <InfoTip title="Gravado, exento, no constitutivo…">
                <p>
                  <strong>Gravado:</strong> ingreso normal que sí paga impuesto.
                </p>
                <p>
                  <strong>Exento:</strong> sí se declara, pero la ley lo libera de impuesto (tiene topes).
                </p>
                <p>
                  <strong>No constitutivo de renta:</strong> ni se considera renta (ej. aportes obligatorios a salud y pensión).
                </p>
                <p>
                  <strong>Deducible:</strong> gasto o costo con factura que puedes restar de tus ingresos.
                </p>
                <p>Si tienes dudas, deja “Sin clasificar” y ajústalo después.</p>
              </InfoTip>
            </Label>
            <Select
              value={formData.clasificacionFiscal}
              onValueChange={(v) => setFormData(prev => ({ ...prev, clasificacionFiscal: v }))}
            >
              <SelectTrigger><SelectValue placeholder="Selecciona clasificación" /></SelectTrigger>
              <SelectContent>
                {opcionesPara(formData.tipo === 'gasto' ? 'gasto' : 'ingreso').map(o => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {getFiscal(formData.clasificacionFiscal).short}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                Retención
                <InfoTip title="Retención en la fuente">
                  <p>Valor que te retuvieron (o que practicaste) sobre este movimiento. Sirve como anticipo del impuesto en tu declaración.</p>
                </InfoTip>
              </Label>
              <Input type="number" step="1" placeholder="0" value={formData.retencion} onChange={e => setFormData(p => ({ ...p, retencion: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                Soporte
                <InfoTip title="Referencia del soporte">
                  <p>Número de factura electrónica o comprobante. Sin soporte válido un gasto no es deducible.</p>
                </InfoTip>
              </Label>
              <Input placeholder="FE-1234" value={formData.soporteRef} onChange={e => setFormData(p => ({ ...p, soporteRef: e.target.value }))} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border p-3 gap-3">
            <div className="space-y-0.5">
              <Label className="text-sm">Dinero de terceros</Label>
              <p className="text-xs text-muted-foreground">No es tu ingreso ni tu gasto: solo pasa por tus cuentas.</p>
            </div>
            <Switch checked={formData.esDeTerceros} onCheckedChange={v => setFormData(p => ({ ...p, esDeTerceros: v }))} />
          </div>
        </>
      )}

      <div className="space-y-2">
        <Label htmlFor="descripcion">Descripción</Label>
        <Textarea
          id="descripcion"
          placeholder="Describe el movimiento..."
          value={formData.descripcion}
          onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
          rows={2}
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1" disabled={!formData.tipo || !formData.categoria || !formData.monto}>
          {editingRecord ? 'Guardar Cambios' : 'Registrar'}
        </Button>
        {editingRecord && (
          <Button type="button" variant="outline" onClick={resetForm} className="px-6">
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
};