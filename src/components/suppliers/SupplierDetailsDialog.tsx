import { Supplier, SupplierContract, SupplierPayment, supplierTypeConfig, contractStatusConfig, paymentStatusConfig, paymentMethodConfig } from '@/types/supplier';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Star, Mail, Phone, Globe, MapPin, Building2, CreditCard, FileText, Calendar, Percent, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';

interface SupplierDetailsDialogProps {
  supplier: Supplier | null;
  contracts: SupplierContract[];
  payments: SupplierPayment[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMarkPaymentPaid: (paymentId: string) => void;
}

export function SupplierDetailsDialog({
  supplier,
  contracts,
  payments,
  open,
  onOpenChange,
  onMarkPaymentPaid,
}: SupplierDetailsDialogProps) {
  if (!supplier) return null;

  const typeConfig = supplierTypeConfig[supplier.type];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            {supplier.name}
            <Badge className={typeConfig.color}>{typeConfig.label}</Badge>
            {!supplier.isActive && <Badge variant="outline">Inativo</Badge>}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile">Perfil</TabsTrigger>
              <TabsTrigger value="contacts">Contactos</TabsTrigger>
              <TabsTrigger value="contracts">Contratos ({contracts.length})</TabsTrigger>
              <TabsTrigger value="payments">Pagamentos ({payments.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Informações Gerais</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">NIF:</span>
                      <span className="font-medium">{supplier.taxId}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-muted-foreground">Avaliação:</span>
                      <span className="font-medium">{supplier.rating.toFixed(1)} / 5.0</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <a href={`mailto:${supplier.email}`} className="text-primary hover:underline">
                        {supplier.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <a href={`tel:${supplier.phone}`} className="hover:underline">
                        {supplier.phone}
                      </a>
                    </div>
                    {supplier.website && (
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <a href={supplier.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                          {supplier.website.replace('https://', '')}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Morada</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p>{supplier.address.street}</p>
                        <p>{supplier.address.postalCode} {supplier.address.city}</p>
                        <p>{supplier.address.country}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {supplier.bankDetails && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Dados Bancários</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Banco:</span>
                      <span>{supplier.bankDetails.bankName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground ml-6">IBAN:</span>
                      <span className="font-mono">{supplier.bankDetails.iban}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground ml-6">SWIFT:</span>
                      <span className="font-mono">{supplier.bankDetails.swift}</span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {supplier.notes && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Notas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{supplier.notes}</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="contacts" className="space-y-4 mt-4">
              {supplier.contacts.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Nenhum contacto registado</p>
              ) : (
                <div className="grid gap-3">
                  {supplier.contacts.map((contact, index) => (
                    <Card key={index}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{contact.name}</p>
                            <p className="text-sm text-muted-foreground">{contact.role}</p>
                          </div>
                          <div className="text-right text-sm space-y-1">
                            <a href={`mailto:${contact.email}`} className="flex items-center gap-1 text-primary hover:underline justify-end">
                              <Mail className="h-3.5 w-3.5" />
                              {contact.email}
                            </a>
                            <a href={`tel:${contact.phone}`} className="flex items-center gap-1 hover:underline justify-end text-muted-foreground">
                              <Phone className="h-3.5 w-3.5" />
                              {contact.phone}
                            </a>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="contracts" className="space-y-4 mt-4">
              {contracts.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Nenhum contrato registado</p>
              ) : (
                <div className="space-y-3">
                  {contracts.map((contract) => {
                    const statusConfig = contractStatusConfig[contract.status];
                    return (
                      <Card key={contract.id}>
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-base">{contract.title}</CardTitle>
                              <p className="text-sm text-muted-foreground">{contract.description}</p>
                            </div>
                            <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span>{format(new Date(contract.startDate), 'dd/MM/yyyy', { locale: pt })}</span>
                              <span className="text-muted-foreground">até</span>
                              <span>{format(new Date(contract.endDate), 'dd/MM/yyyy', { locale: pt })}</span>
                            </div>
                            {contract.commissionRate && (
                              <div className="flex items-center gap-1.5">
                                <Percent className="h-4 w-4 text-muted-foreground" />
                                <span>Comissão: {contract.commissionRate}%</span>
                              </div>
                            )}
                          </div>

                          <div className="text-sm">
                            <p className="text-muted-foreground">{contract.terms}</p>
                          </div>

                          {contract.negotiatedRates && contract.negotiatedRates.length > 0 && (
                            <div className="border rounded-lg overflow-hidden">
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Serviço</TableHead>
                                    <TableHead className="text-right">Tarifa Standard</TableHead>
                                    <TableHead className="text-right">Tarifa Negociada</TableHead>
                                    <TableHead className="text-right">Desconto</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {contract.negotiatedRates.map((rate, idx) => (
                                    <TableRow key={idx}>
                                      <TableCell>{rate.service}</TableCell>
                                      <TableCell className="text-right text-muted-foreground line-through">
                                        {formatCurrency(rate.standardRate)}
                                      </TableCell>
                                      <TableCell className="text-right font-medium">
                                        {formatCurrency(rate.negotiatedRate)}
                                      </TableCell>
                                      <TableCell className="text-right text-green-600">
                                        -{rate.discount.toFixed(1)}%
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="payments" className="space-y-4 mt-4">
              {payments.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Nenhum pagamento registado</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Fatura</TableHead>
                      <TableHead>Data Vencimento</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => {
                      const statusConfig = paymentStatusConfig[payment.status];
                      return (
                        <TableRow key={payment.id}>
                          <TableCell className="font-medium">{payment.description}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {payment.invoiceNumber || '-'}
                          </TableCell>
                          <TableCell>
                            {format(new Date(payment.dueDate), 'dd/MM/yyyy', { locale: pt })}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(payment.amount)}
                          </TableCell>
                          <TableCell>
                            <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
                          </TableCell>
                          <TableCell>
                            {(payment.status === 'pending' || payment.status === 'scheduled' || payment.status === 'overdue') && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => onMarkPaymentPaid(payment.id)}
                              >
                                Marcar Pago
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </TabsContent>
          </Tabs>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
