import { useEffect, useState } from 'react';
import { SupplierPayment, PaymentStatus, PaymentMethod, paymentStatusConfig, paymentMethodConfig } from '@/types/supplier';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PaymentFormDialogProps {
  payment: SupplierPayment | null;
  supplierId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: Omit<SupplierPayment, 'id'>) => void;
}

export function PaymentFormDialog({
  payment,
  supplierId,
  open,
  onOpenChange,
  onSave,
}: PaymentFormDialogProps) {
  const [formData, setFormData] = useState({
    supplierId: supplierId,
    contractId: '',
    amount: 0,
    currency: 'AOA',
    description: '',
    dueDate: '',
    paidDate: '',
    status: 'scheduled' as PaymentStatus,
    method: 'bank_transfer' as PaymentMethod,
    reference: '',
    invoiceNumber: '',
    notes: '',
  });

  useEffect(() => {
    if (payment) {
      setFormData({
        supplierId: payment.supplierId,
        contractId: payment.contractId || '',
        amount: payment.amount,
        currency: payment.currency,
        description: payment.description,
        dueDate: payment.dueDate,
        paidDate: payment.paidDate || '',
        status: payment.status,
        method: payment.method || 'bank_transfer',
        reference: payment.reference || '',
        invoiceNumber: payment.invoiceNumber || '',
        notes: payment.notes || '',
      });
    } else {
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      setFormData({
        supplierId: supplierId,
        contractId: '',
        amount: 0,
        currency: 'AOA',
        description: '',
        dueDate: nextMonth.toISOString().split('T')[0],
        paidDate: '',
        status: 'scheduled',
        method: 'bank_transfer',
        reference: '',
        invoiceNumber: '',
        notes: '',
      });
    }
  }, [payment, supplierId, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dataToSave = {
      ...formData,
      contractId: formData.contractId || undefined,
      paidDate: formData.paidDate || undefined,
      method: formData.status === 'paid' ? formData.method : undefined,
      reference: formData.reference || undefined,
      invoiceNumber: formData.invoiceNumber || undefined,
      notes: formData.notes || undefined,
    };
    onSave(dataToSave);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{payment ? 'Editar Pagamento' : 'Novo Pagamento'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="description">Descrição *</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="amount">Valor *</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                required
              />
            </div>

            <div>
              <Label htmlFor="currency">Moeda</Label>
              <Select
                value={formData.currency}
                onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AOA">AOA (Kwanza)</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="dueDate">Data Vencimento *</Label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                required
              />
            </div>

            <div>
              <Label htmlFor="status">Estado *</Label>
              <Select
                value={formData.status}
                onValueChange={(value: PaymentStatus) => setFormData(prev => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(paymentStatusConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>{config.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {formData.status === 'paid' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="paidDate">Data Pagamento</Label>
                <Input
                  id="paidDate"
                  type="date"
                  value={formData.paidDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, paidDate: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="method">Método de Pagamento</Label>
                <Select
                  value={formData.method}
                  onValueChange={(value: PaymentMethod) => setFormData(prev => ({ ...prev, method: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(paymentMethodConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>{config.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="invoiceNumber">Nº Fatura</Label>
              <Input
                id="invoiceNumber"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, invoiceNumber: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="reference">Referência</Label>
              <Input
                id="reference"
                value={formData.reference}
                onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notas</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {payment ? 'Guardar Alterações' : 'Criar Pagamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
