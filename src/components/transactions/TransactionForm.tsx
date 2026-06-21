
import { useState, useEffect } from 'react';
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
  onUpdate?: (id: string, transaction: Omit<Transaction, 'id'>) => void;
  editingTransaction?: Transaction | null;
  onCancelEdit?: () => void;
}

export const TransactionForm = ({ 
  onSubmit, 
  onUpdate, 
  editingTransaction, 
  onCancelEdit 
}: TransactionFormProps) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    type: '' as 'compra' | 'retiro' | '',
    amountUSD: '',
    dollarPrice: '',
    ticker: '',
  });

  // Load data when editing
  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        date: editingTransaction.date,
        description: editingTransaction.description,
        type: editingTransaction.type,
        amountUSD: editingTransaction.amountUSD.toString(),
        dollarPrice: editingTransaction.dollarPrice.toString(),
        ticker: editingTransaction.ticker || '',
      });
    }
  }, [editingTransaction]);

  const totalPesos = formData.amountUSD && formData.dollarPrice 
    ? parseFloat(formData.amountUSD) * parseFloat(formData.dollarPrice)
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.type || !formData.amountUSD || !formData.dollarPrice) {
      return;
    }

    const transactionData = {
      date: formData.date,
      description: formData.description,
      type: formData.type,
      amountUSD: parseFloat(formData.amountUSD),
      dollarPrice: parseFloat(formData.dollarPrice),
      totalPesos,
      ticker: formData.ticker.trim().toUpperCase(),
    };

    if (editingTransaction && onUpdate) {
      onUpdate(editingTransaction.id, transactionData);
    } else {
      onSubmit(transactionData);
    }

    // Reset form
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      description: '',
      type: '',
      amountUSD: '',
      dollarPrice: '',
      ticker: '',
    });
    if (onCancelEdit) {
      onCancelEdit();
    }
  };

  const handleCancel = () => {
    resetForm();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {editingTransaction && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <p className="text-sm text-blue-800 font-medium">
            Editando transacción
          </p>
          <p className="text-xs text-blue-600">
            Modifica los campos necesarios y guarda los cambios
          </p>
        </div>
      )}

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

      {/* Ticker (optional) */}
      <div className="space-y-2">
        <Label htmlFor="ticker">Ticker / Activo (opcional)</Label>
        <Input
          id="ticker"
          type="text"
          placeholder="Ej: VOO, AAPL, BTC"
          value={formData.ticker}
          onChange={(e) => setFormData(prev => ({ ...prev, ticker: e.target.value.toUpperCase() }))}
          maxLength={20}
        />
        <p className="text-xs text-muted-foreground">Identifica la acción o ETF que compraste para ver resúmenes anuales.</p>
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

      <div className="flex gap-2">
        <Button 
          type="submit" 
          className="flex-1" 
          disabled={!formData.type || !formData.amountUSD || !formData.dollarPrice}
        >
          {editingTransaction ? 'Guardar Cambios' : 'Registrar Transacción'}
        </Button>
        
        {editingTransaction && (
          <Button 
            type="button" 
            variant="outline" 
            onClick={handleCancel}
            className="px-6"
          >
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
};
