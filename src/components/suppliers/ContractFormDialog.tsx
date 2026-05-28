import { useEffect, useState } from 'react';
import { SupplierContract, ContractStatus, NegotiatedRate, contractStatusConfig } from '@/types/supplier';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Trash2 } from 'lucide-react';
import { CURRENCY_SYMBOL } from '@/lib/currency';

interface ContractFormDialogProps {
  contract: SupplierContract | null;
  supplierId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: Omit<SupplierContract, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

const emptyRate: NegotiatedRate = {
  service: '',
  standardRate: 0,
  negotiatedRate: 0,
  discount: 0,
  validUntil: '',
};

export function ContractFormDialog({
  contract,
  supplierId,
  open,
  onOpenChange,
  onSave,
}: ContractFormDialogProps) {
  const [formData, setFormData] = useState({
    supplierId: supplierId,
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'pending' as ContractStatus,
    terms: '',
    commissionRate: 0,
    negotiatedRates: [] as NegotiatedRate[],
    documentUrl: '',
  });

  useEffect(() => {
    if (contract) {
      setFormData({
        supplierId: contract.supplierId,
        title: contract.title,
        description: contract.description,
        startDate: contract.startDate,
        endDate: contract.endDate,
        status: contract.status,
        terms: contract.terms,
        commissionRate: contract.commissionRate || 0,
        negotiatedRates: contract.negotiatedRates || [],
        documentUrl: contract.documentUrl || '',
      });
    } else {
      setFormData({
        supplierId: supplierId,
        title: '',
        description: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        status: 'pending',
        terms: '',
        commissionRate: 0,
        negotiatedRates: [],
        documentUrl: '',
      });
    }
  }, [contract, supplierId, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dataToSave = {
      ...formData,
      commissionRate: formData.commissionRate || undefined,
      negotiatedRates: formData.negotiatedRates.length > 0 ? formData.negotiatedRates : undefined,
      documentUrl: formData.documentUrl || undefined,
    };
    onSave(dataToSave);
    onOpenChange(false);
  };

  const addRate = () => {
    setFormData(prev => ({
      ...prev,
      negotiatedRates: [...prev.negotiatedRates, { ...emptyRate, validUntil: prev.endDate }],
    }));
  };

  const removeRate = (index: number) => {
    setFormData(prev => ({
      ...prev,
      negotiatedRates: prev.negotiatedRates.filter((_, i) => i !== index),
    }));
  };

  const updateRate = (index: number, updates: Partial<NegotiatedRate>) => {
    setFormData(prev => ({
      ...prev,
      negotiatedRates: prev.negotiatedRates.map((r, i) => {
        if (i === index) {
          const updated = { ...r, ...updates };
          if (updates.standardRate !== undefined || updates.negotiatedRate !== undefined) {
            const standard = updates.standardRate ?? r.standardRate;
            const negotiated = updates.negotiatedRate ?? r.negotiatedRate;
            updated.discount = standard > 0 ? ((standard - negotiated) / standard) * 100 : 0;
          }
          return updated;
        }
        return r;
      }),
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{contract ? 'Editar Contrato' : 'Novo Contrato'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Descrição</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="startDate">Data Início *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="endDate">Data Fim *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="status">Estado *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: ContractStatus) => setFormData(prev => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(contractStatusConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="terms">Termos e Condições *</Label>
                <Textarea
                  id="terms"
                  value={formData.terms}
                  onChange={(e) => setFormData(prev => ({ ...prev, terms: e.target.value }))}
                  rows={3}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="commissionRate">Taxa de Comissão (%)</Label>
                  <Input
                    id="commissionRate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={formData.commissionRate}
                    onChange={(e) => setFormData(prev => ({ ...prev, commissionRate: parseFloat(e.target.value) || 0 }))}
                  />
                </div>

                <div>
                  <Label htmlFor="documentUrl">URL do Documento</Label>
                  <Input
                    id="documentUrl"
                    type="url"
                    value={formData.documentUrl}
                    onChange={(e) => setFormData(prev => ({ ...prev, documentUrl: e.target.value }))}
                    placeholder="https://"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Tarifas Negociadas</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addRate}>
                    <Plus className="h-4 w-4 mr-1" />
                    Adicionar
                  </Button>
                </div>

                {formData.negotiatedRates.map((rate, index) => (
                  <div key={index} className="border rounded-lg p-3 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Tarifa {index + 1}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeRate(index)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      <div className="col-span-2">
                        <Label className="text-xs">Serviço</Label>
                        <Input
                          value={rate.service}
                          onChange={(e) => updateRate(index, { service: e.target.value })}
                          placeholder="Ex: Quarto Standard"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Tarifa Standard ({CURRENCY_SYMBOL})</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={rate.standardRate}
                          onChange={(e) => updateRate(index, { standardRate: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Tarifa Negociada ({CURRENCY_SYMBOL})</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={rate.negotiatedRate}
                          onChange={(e) => updateRate(index, { negotiatedRate: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Desconto: <span className="text-green-600 font-medium">{rate.discount.toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollArea>

          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {contract ? 'Guardar Alterações' : 'Criar Contrato'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
