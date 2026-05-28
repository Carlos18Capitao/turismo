import { useState } from "react";
import { CreditCard, Building2, Loader2, Lock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Product, ProductVariant } from "@/types/product";
import { Booking, Traveler, BookingExtra, PaymentMethod } from "@/types/booking";
import { ApiError, apiFetch } from "@/lib/apiClient";
import { useToast } from "@/hooks/use-toast";
import { isTravelerCompleteForApi } from "@/lib/bookingTravelerValidation";

interface StepPaymentProps {
  product: Product;
  variant: ProductVariant | undefined;
  checkIn: string;
  checkOut: string;
  quantity: number;
  travelers: Traveler[];
  selectedExtras: BookingExtra[];
  basePrice: number;
  extrasTotal: number;
  totalPrice: number;
  onComplete: (booking: Booking) => void;
}

export const StepPayment = ({
  product,
  variant,
  checkIn,
  checkOut,
  quantity,
  travelers,
  selectedExtras,
  basePrice,
  extrasTotal,
  totalPrice,
  onComplete,
}: StepPaymentProps) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("credit_card");
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardName, setCardName] = useState("");
  const { toast } = useToast();

  const handlePayment = async () => {
    const incomplete = travelers.find((t) => !isTravelerCompleteForApi(t));
    if (incomplete) {
      toast({
        title: "Dados dos viajantes incompletos",
        description:
          "Volte ao passo «Viajantes» e preencha telefone, data de nascimento, tipo e número do documento e nacionalidade para todos.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      const payload: Booking = {
        id: crypto.randomUUID(),
        bookingNumber: "",
        confirmationCode: "",
        productId: product.id,
        productName: product.name,
        productType: product.type,
        variantId: variant?.id,
        variantName: variant?.name,
        travelers,
        extras: selectedExtras,
        checkIn,
        checkOut,
        quantity,
        basePrice,
        extrasTotal,
        totalPrice,
        status: "confirmed",
        payment: {
          id: crypto.randomUUID(),
          method: paymentMethod,
          amount: totalPrice,
          status: paymentMethod === "bank_transfer" ? "pending" : "paid",
          transactionId: `TXN${Date.now()}`,
          processedAt: new Date(),
        },
        notes: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const created = await apiFetch<Booking>("/bookings", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setIsProcessing(false);
      onComplete(created);
    } catch (error) {
      console.error("Failed to save booking:", error);
      setIsProcessing(false);
      const apiMsg =
        error instanceof ApiError
          ? error.body?.message || error.message
          : null;
      toast({
        title: "Erro ao gravar reserva",
        description:
          apiMsg ||
          "Não foi possível gravar a reserva no servidor. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(" ") : value;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (v.length >= 2) {
      return v.substring(0, 2) + "/" + v.substring(2, 4);
    }
    return v;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Pagamento
        </h2>
        <p className="text-muted-foreground">
          Revise a sua reserva e complete o pagamento
        </p>
      </div>

      {/* Order Summary */}
      <div className="bg-muted/30 rounded-lg p-6 border border-border">
        <h3 className="font-medium text-foreground mb-4">Resumo da Reserva</h3>
        
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Produto</span>
            <span className="text-foreground font-medium">{product.name}</span>
          </div>
          {variant && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Variante</span>
              <span className="text-foreground">{variant.name}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Datas</span>
            <span className="text-foreground">
              {new Date(checkIn).toLocaleDateString("pt-PT")} - {new Date(checkOut).toLocaleDateString("pt-PT")}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Viajantes</span>
            <span className="text-foreground">{quantity}</span>
          </div>
          
          <Separator className="my-3" />
          
          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Preço base ({quantity} × {basePrice.toLocaleString()} Akz)
            </span>
            <span className="text-foreground">{(basePrice * quantity).toLocaleString()} Akz</span>
          </div>
          
          {selectedExtras.length > 0 && (
            <>
              {selectedExtras.map((extra) => (
                <div key={extra.id} className="flex justify-between">
                  <span className="text-muted-foreground">
                    {extra.name} × {extra.quantity}
                  </span>
                  <span className="text-foreground">
                    {(extra.price * extra.quantity).toLocaleString()} Akz
                  </span>
                </div>
              ))}
            </>
          )}
          
          <Separator className="my-3" />
          
          <div className="flex justify-between text-lg font-semibold">
            <span className="text-foreground">Total</span>
            <span className="text-primary">{totalPrice.toLocaleString()} Akz</span>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="space-y-4">
        <Label className="text-base font-medium">Método de Pagamento</Label>
        <RadioGroup
          value={paymentMethod}
          onValueChange={(value: PaymentMethod) => setPaymentMethod(value)}
          className="grid gap-3"
        >
          <div
            className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
              paymentMethod === "credit_card"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
            onClick={() => setPaymentMethod("credit_card")}
          >
            <RadioGroupItem value="credit_card" id="credit_card" />
            <CreditCard className="w-5 h-5 text-muted-foreground" />
            <Label htmlFor="credit_card" className="flex-1 cursor-pointer">
              Cartão de Crédito/Débito
            </Label>
          </div>
          <div
            className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
              paymentMethod === "bank_transfer"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
            onClick={() => setPaymentMethod("bank_transfer")}
          >
            <RadioGroupItem value="bank_transfer" id="bank_transfer" />
            <Building2 className="w-5 h-5 text-muted-foreground" />
            <Label htmlFor="bank_transfer" className="flex-1 cursor-pointer">
              Transferência Bancária
            </Label>
          </div>
        </RadioGroup>
      </div>

      {/* Card Details (Simulated) */}
      {paymentMethod === "credit_card" && (
        <div className="space-y-4 p-4 bg-muted/30 rounded-lg border border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Lock className="w-4 h-4" />
            <span>Pagamento seguro simulado (ambiente de teste)</span>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="cardName">Nome no Cartão</Label>
            <Input
              id="cardName"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              placeholder="JOÃO SILVA"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="cardNumber">Número do Cartão</Label>
            <Input
              id="cardNumber"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
              placeholder="4242 4242 4242 4242"
              maxLength={19}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cardExpiry">Validade</Label>
              <Input
                id="cardExpiry"
                value={cardExpiry}
                onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                placeholder="MM/AA"
                maxLength={5}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cardCvc">CVC</Label>
              <Input
                id="cardCvc"
                value={cardCvc}
                onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="123"
                maxLength={4}
              />
            </div>
          </div>
        </div>
      )}

      {paymentMethod === "bank_transfer" && (
        <div className="p-4 bg-muted/30 rounded-lg border border-border">
          <p className="text-sm text-muted-foreground mb-4">
            Após confirmar, receberá os dados bancários para efetuar a transferência.
            A reserva será confirmada após verificação do pagamento.
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">IBAN</span>
              <span className="font-mono text-foreground">AO50 0000 0000 0000 0000 0000 1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Referência</span>
              <span className="font-mono text-foreground">REF{Date.now().toString().slice(-8)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Complete Button */}
      <Button
        onClick={handlePayment}
        disabled={isProcessing}
        className="w-full gap-2"
        size="lg"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            A processar pagamento...
          </>
        ) : (
          <>
            <CheckCircle2 className="w-4 h-4" />
            Confirmar e Pagar {totalPrice.toLocaleString()} Akz
          </>
        )}
      </Button>
    </div>
  );
};
