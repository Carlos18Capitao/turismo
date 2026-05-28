import { useState } from 'react';
import { FileText, Download, Send, CheckCircle, MoreHorizontal, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Invoice, invoiceStatusConfig } from '@/types/financial';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { toast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { InvoiceDetailsDialog } from './InvoiceDetailsDialog';

interface InvoicesTableProps {
  invoices: Invoice[];
  onMarkAsPaid: (invoiceId: string) => void;
  onUpdateStatus: (invoiceId: string, status: Invoice['status']) => void;
}

export const InvoicesTable = ({ invoices, onMarkAsPaid, onUpdateStatus }: InvoicesTableProps) => {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const generateInvoicePDF = (invoice: Invoice) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('FATURA', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text(invoice.number, 105, 28, { align: 'center' });
    
    // Company info
    doc.setFontSize(10);
    doc.text('SisTur Pro', 20, 45);
    doc.text('NIF: 123456789', 20, 52);
    
    // Customer info
    doc.text('Faturado a:', 120, 45);
    doc.text(invoice.customerName, 120, 52);
    
    // Dates
    doc.text(`Data Emissão: ${format(new Date(invoice.issueDate), 'dd/MM/yyyy')}`, 20, 68);
    doc.text(`Data Vencimento: ${format(new Date(invoice.dueDate), 'dd/MM/yyyy')}`, 120, 68);
    
    // Items table
    let yPos = 85;
    doc.setFillColor(240, 240, 240);
    doc.rect(20, yPos - 5, 170, 10, 'F');
    doc.text('Descrição', 22, yPos);
    doc.text('Qtd', 120, yPos);
    doc.text('Preço Unit.', 140, yPos);
    doc.text('Total', 170, yPos);
    
    yPos += 12;
    invoice.items.forEach(item => {
      doc.text(item.description.substring(0, 40), 22, yPos);
      doc.text(item.quantity.toString(), 124, yPos);
      doc.text(`${item.unitPrice.toFixed(0)} Akz`, 140, yPos);
      doc.text(`${item.total.toFixed(0)} Akz`, 170, yPos);
      yPos += 8;
    });
    
    // Totals
    yPos += 10;
    doc.line(120, yPos - 5, 190, yPos - 5);
    doc.text(`Subtotal: ${invoice.subtotal.toFixed(0)} Akz`, 140, yPos);
    doc.text(`IVA (14%): ${invoice.tax.toFixed(0)} Akz`, 140, yPos + 8);
    doc.setFontSize(12);
    doc.text(`Total: ${invoice.total.toFixed(0)} Akz`, 140, yPos + 18);
    
    doc.save(`fatura-${invoice.number}.pdf`);
    
    toast({
      title: 'PDF Gerado',
      description: `Fatura ${invoice.number} exportada com sucesso.`,
    });
  };

  const handleSendInvoice = (invoice: Invoice) => {
    onUpdateStatus(invoice.id, 'sent');
    toast({
      title: 'Fatura Enviada',
      description: `Fatura ${invoice.number} enviada para ${invoice.customerName}.`,
    });
  };

  return (
    <>
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Faturas
        </CardTitle>
        <Button size="sm" variant="outline">
          Nova Fatura
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Emissão</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => {
              const statusConfig = invoiceStatusConfig[invoice.status];
              return (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{invoice.number}</TableCell>
                  <TableCell>{invoice.customerName}</TableCell>
                  <TableCell>
                    {format(new Date(invoice.issueDate), 'dd MMM yyyy', { locale: pt })}
                  </TableCell>
                  <TableCell>
                    {format(new Date(invoice.dueDate), 'dd MMM yyyy', { locale: pt })}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {invoice.total.toLocaleString('pt-AO')} Akz
                  </TableCell>
                  <TableCell>
                    <Badge className={statusConfig.color} variant="secondary">
                      {statusConfig.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setSelectedInvoice(invoice); setDetailsOpen(true); }}>
                          <Eye className="w-4 h-4 mr-2" />
                          Ver Detalhes
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => generateInvoicePDF(invoice)}>
                          <Download className="w-4 h-4 mr-2" />
                          Exportar PDF
                        </DropdownMenuItem>
                        {invoice.status === 'draft' && (
                          <DropdownMenuItem onClick={() => handleSendInvoice(invoice)}>
                            <Send className="w-4 h-4 mr-2" />
                            Enviar
                          </DropdownMenuItem>
                        )}
                        {(invoice.status === 'sent' || invoice.status === 'overdue') && (
                          <DropdownMenuItem onClick={() => onMarkAsPaid(invoice.id)}>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Marcar como Paga
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <InvoiceDetailsDialog
      invoice={selectedInvoice}
      open={detailsOpen}
      onOpenChange={setDetailsOpen}
    />
    </>
  );
};
