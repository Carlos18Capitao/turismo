import { CheckCircle2, Download, FileText, Printer, Copy, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Booking, bookingStatusConfig, paymentStatusConfig } from "@/types/booking";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import { formatCurrency, CURRENCY_SYMBOL } from "@/lib/currency";

interface StepConfirmationProps {
  booking: Booking;
}

export const StepConfirmation = ({ booking }: StepConfirmationProps) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyConfirmationCode = () => {
    navigator.clipboard.writeText(booking.confirmationCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: "Código copiado",
      description: "Código de confirmação copiado para a área de transferência",
    });
  };

  const generateVoucherPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFillColor(59, 130, 246);
    doc.rect(0, 0, pageWidth, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("VOUCHER DE RESERVA", pageWidth / 2, 25, { align: "center" });

    // Confirmation Code
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("Código de Confirmação:", 20, 55);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text(booking.confirmationCode, 20, 65);

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Número da Reserva: ${booking.bookingNumber}`, 20, 80);
    doc.text(`Data da Reserva: ${booking.createdAt.toLocaleDateString("pt-PT")}`, 20, 88);

    // Product Details
    doc.setFillColor(245, 245, 245);
    doc.rect(15, 95, pageWidth - 30, 45, "F");
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Detalhes do Produto", 20, 108);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Produto: ${booking.productName}`, 20, 118);
    if (booking.variantName) {
      doc.text(`Variante: ${booking.variantName}`, 20, 126);
    }
    doc.text(`Check-in: ${new Date(booking.checkIn).toLocaleDateString("pt-PT")}`, 20, 134);
    doc.text(`Check-out: ${new Date(booking.checkOut).toLocaleDateString("pt-PT")}`, 120, 134);

    // Travelers
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Viajantes", 20, 155);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    booking.travelers.forEach((traveler, index) => {
      doc.text(
        `${index + 1}. ${traveler.firstName} ${traveler.lastName} - ${traveler.email}`,
        20,
        165 + index * 8
      );
    });

    // Extras
    const extrasY = 165 + booking.travelers.length * 8 + 10;
    if (booking.extras.length > 0) {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Extras Incluídos", 20, extrasY);
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      booking.extras.forEach((extra, index) => {
        doc.text(`• ${extra.name}`, 20, extrasY + 10 + index * 7);
      });
    }

    // Payment Summary
    const paymentY = extrasY + (booking.extras.length > 0 ? 10 + booking.extras.length * 7 + 15 : 10);
    doc.setFillColor(59, 130, 246, 0.1);
    doc.rect(15, paymentY, pageWidth - 30, 35, "F");
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Resumo do Pagamento", 20, paymentY + 12);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Estado: Pago`, 20, paymentY + 22);
    doc.text(`ID Transação: ${booking.payment.transactionId}`, 20, paymentY + 30);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(`Total: ${booking.totalPrice.toLocaleString()} ${CURRENCY_SYMBOL}`, pageWidth - 20, paymentY + 26, { align: "right" });

    // Footer
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(128, 128, 128);
    doc.text(
      "Este voucher serve como comprovativo de reserva. Apresente-o no check-in.",
      pageWidth / 2,
      280,
      { align: "center" }
    );

    doc.save(`voucher-${booking.bookingNumber}.pdf`);
    toast({
      title: "PDF gerado",
      description: "O voucher foi descarregado com sucesso",
    });
  };

  const generateInvoicePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("FATURA", pageWidth - 20, 25, { align: "right" });
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("SisTur", 20, 25);
    doc.setFontSize(10);
    doc.text("Sistema de Gestão Turística", 20, 32);

    // Invoice Details
    doc.setFontSize(10);
    doc.text(`Fatura Nº: INV-${booking.bookingNumber}`, pageWidth - 20, 35, { align: "right" });
    doc.text(`Data: ${new Date().toLocaleDateString("pt-PT")}`, pageWidth - 20, 42, { align: "right" });

    // Customer Details
    const customer = booking.travelers[0];
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Faturado a:", 20, 55);
    doc.setFont("helvetica", "normal");
    doc.text(`${customer.firstName} ${customer.lastName}`, 20, 63);
    doc.text(customer.email, 20, 70);

    // Line Items Table
    const tableTop = 90;
    doc.setFillColor(59, 130, 246);
    doc.rect(15, tableTop, pageWidth - 30, 10, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text("Descrição", 20, tableTop + 7);
    doc.text("Qtd", 120, tableTop + 7);
    doc.text("Preço", 145, tableTop + 7);
    doc.text("Total", pageWidth - 20, tableTop + 7, { align: "right" });

    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");
    let currentY = tableTop + 18;

    // Product line
    doc.text(booking.productName + (booking.variantName ? ` - ${booking.variantName}` : ""), 20, currentY);
    doc.text(booking.quantity.toString(), 120, currentY);
    doc.text(`${booking.basePrice.toLocaleString()} ${CURRENCY_SYMBOL}`, 145, currentY);
    doc.text(`${(booking.basePrice * booking.quantity).toLocaleString()} ${CURRENCY_SYMBOL}`, pageWidth - 20, currentY, { align: "right" });
    currentY += 10;

    // Extras
    booking.extras.forEach((extra) => {
      doc.text(extra.name, 20, currentY);
      doc.text(extra.quantity.toString(), 120, currentY);
      doc.text(`${extra.price.toLocaleString()} ${CURRENCY_SYMBOL}`, 145, currentY);
      doc.text(`${(extra.price * extra.quantity).toLocaleString()} ${CURRENCY_SYMBOL}`, pageWidth - 20, currentY, { align: "right" });
      currentY += 10;
    });

    // Totals
    doc.line(15, currentY + 5, pageWidth - 15, currentY + 5);
    currentY += 15;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Total:", 140, currentY);
    doc.text(`${booking.totalPrice.toLocaleString()} ${CURRENCY_SYMBOL}`, pageWidth - 20, currentY, { align: "right" });

    // Payment Status
    currentY += 15;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Estado do Pagamento: Pago`, 20, currentY);
    doc.text(`Método: Cartão de Crédito`, 20, currentY + 7);
    doc.text(`ID Transação: ${booking.payment.transactionId}`, 20, currentY + 14);

    // Footer
    doc.setFontSize(9);
    doc.setTextColor(128, 128, 128);
    doc.text(
      "Obrigado pela sua preferência!",
      pageWidth / 2,
      280,
      { align: "center" }
    );

    doc.save(`fatura-${booking.bookingNumber}.pdf`);
    toast({
      title: "PDF gerado",
      description: "A fatura foi descarregada com sucesso",
    });
  };

  return (
    <div className="text-center space-y-6">
      {/* Success Icon */}
      <div className="flex justify-center">
        <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-success" />
        </div>
      </div>

      {/* Success Message */}
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Reserva Confirmada!
        </h2>
        <p className="text-muted-foreground">
          A sua reserva foi processada com sucesso
        </p>
      </div>

      {/* Confirmation Code */}
      <div className="bg-muted/50 rounded-xl p-6 inline-block">
        <p className="text-sm text-muted-foreground mb-2">Código de Confirmação</p>
        <div className="flex items-center gap-3 justify-center">
          <span className="text-3xl font-mono font-bold text-foreground tracking-wider">
            {booking.confirmationCode}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={copyConfirmationCode}
            className="h-8 w-8"
          >
            {copied ? (
              <Check className="w-4 h-4 text-success" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Nº Reserva: {booking.bookingNumber}
        </p>
      </div>

      {/* Booking Summary */}
      <div className="bg-card border border-border rounded-xl p-6 text-left max-w-md mx-auto">
        <h3 className="font-semibold text-foreground mb-4">Resumo</h3>
        
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Produto</span>
            <span className="text-foreground font-medium">{booking.productName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Datas</span>
            <span className="text-foreground">
              {new Date(booking.checkIn).toLocaleDateString("pt-PT")} - {new Date(booking.checkOut).toLocaleDateString("pt-PT")}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Viajantes</span>
            <span className="text-foreground">{booking.quantity}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Estado</span>
            <Badge className={bookingStatusConfig[booking.status].className}>
              {bookingStatusConfig[booking.status].label}
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Pagamento</span>
            <Badge className={paymentStatusConfig[booking.payment.status].className}>
              {paymentStatusConfig[booking.payment.status].label}
            </Badge>
          </div>
          
          <Separator className="my-3" />
          
          <div className="flex justify-between text-lg font-semibold">
            <span className="text-foreground">Total Pago</span>
            <span className="text-primary">{formatCurrency(booking.totalPrice)}</span>
          </div>
        </div>
      </div>

      {/* Document Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
        <Button onClick={generateVoucherPDF} variant="outline" className="gap-2">
          <FileText className="w-4 h-4" />
          Descarregar Voucher
        </Button>
        <Button onClick={generateInvoicePDF} variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Descarregar Fatura
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        Um email de confirmação foi enviado para {booking.travelers[0]?.email}
      </p>
    </div>
  );
};
