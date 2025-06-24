
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { CalendarDays, DollarSign } from 'lucide-react';
import { Transaction } from '@/pages/Index';

interface TransactionFormProps {
  onSubmit: (transaction: Omit<Transaction, 'id'>) => void;
}

export const TransactionForm = ({ onSubmit }: TransactionFormProps) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    type: '' as 'compra' | 'retiro' | '',
    amountUSD: '',
    dollarPrice: '',
  });

  const totalPesos = formData.amountUSD && formData.dollarPrice 
    ? parseFloat(formData.amountUSD) * parseFloat(formData.dollarPrice)
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.type || !formData.amountUSD || !formData.dollarPrice) {
      return;
    }

    onSubmit({
      date: formData.date,
      description: formData.description,
      type: formData.type,
      amountUSD: parseFloat(formData.amountUSD),
      dollarPrice: parseFloat(formData.dollarPrice),
      totalPesos,
    });

    // Reset form
    setFormData({
      date: new Date().toISOString().split('T')[0],
      description: '',
      type: '',
      amountUSD: '',
      dollarPrice: '',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Date */}
      <div className="space-y-2">
        <Label htmlFor="date" className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4" />
          Fecha de Operación
        </Label>
        <Input
          id="date"
          type="date"
          value={formData.date}
          onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
          required
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Descripción</Label>
        <Textarea
          id="description"
          placeholder="Describe la operación..."
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          rows={2}
        />
      </div>

      {/* Type */}
      <div className="space-y-2">
        <Label>Tipo de Operación</Label>
        <Select
          value={formData.type}
          onValueChange={(value: 'compra' | 'retiro') => 
            setFormData(prev => ({ ...prev, type: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecciona el tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="compra">Compra</SelectItem>
            <SelectItem value="retiro">Retiro</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Amount USD */}
      <div className="space-y-2">
        <Label htmlFor="amountUSD" className="flex items-center gap-2">
          <DollarSign className="h-4 w-4" />
          Monto en USD
        </Label>
        <Input
          id="amountUSD"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.amountUSD}
          onChange={(e) => setFormData(prev => ({ ...prev, amountUSD: e.target.value }))}
          required
        />
      </div>

      {/* Dollar Price */}
      <div className="space-y-2">
        <Label htmlFor="dollarPrice">Precio del Dólar (COP)</Label>
        <Input
          id="dollarPrice"
          type="number"
          step="0.01"
          placeholder="4000.00"
          value={formData.dollarPrice}
          onChange={(e) => setFormData(prev => ({ ...prev, dollarPrice: e.target.value }))}
          required
        />
      </div>

      {/* Total Pesos (Calculated) */}
      {totalPesos > 0 && (
        <Card className="p-3 bg-green-50 border-green-200">
          <div className="text-sm text-green-800">
            <strong>Total en Pesos: </strong>
            ${totalPesos.toLocaleString('es-CO', { 
              minimumFractionDigits: 2, 
              maximumFractionDigits: 2 
            })} COP
          </div>
        </Card>
      )}

      <Button type="submit" className="w-full" disabled={!formData.type || !formData.amountUSD || !formData.dollarPrice}>
        Registrar Transacción
      </Button>
    </form>
  );
};
