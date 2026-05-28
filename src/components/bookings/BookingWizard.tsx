import { useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Product } from "@/types/product";
import { Booking, Traveler, BookingExtra, availableExtras } from "@/types/booking";
import { useAuth } from "@/contexts/AuthContext";
import { isOwnPublicTrip } from "@/lib/publicTripBookingRules";
import { isActivityCatalogStarted } from "@/lib/portalCatalogFilters";
import { StepProductSelection } from "./steps/StepProductSelection";
import { StepTravelerDetails } from "./steps/StepTravelerDetails";
import { StepExtras } from "./steps/StepExtras";
import { StepPayment } from "./steps/StepPayment";
import { StepConfirmation } from "./steps/StepConfirmation";
import { formatCurrency } from "@/lib/currency";
import { isTravelerCompleteForApi } from "@/lib/bookingTravelerValidation";
import { activityCatalogDateRange } from "@/lib/packageDateRange";
import { toTripDateKey } from "@/lib/tripCalendarDate";

function initialBookingDates(product: Product): { checkIn: string; checkOut: string } {
  if (product.type !== "activity") {
    return { checkIn: "", checkOut: "" };
  }
  const { start, end } = activityCatalogDateRange(product);
  return {
    checkIn: toTripDateKey(start) ?? "",
    checkOut: toTripDateKey(end) ?? "",
  };
}

interface BookingWizardProps {
  product: Product;
  onComplete: (booking: Booking) => void;
  onCancel: () => void;
}

const steps = [
  { id: 1, name: "Seleção", description: "Escolha opções" },
  { id: 2, name: "Viajantes", description: "Dados pessoais" },
  { id: 3, name: "Extras", description: "Serviços adicionais" },
  { id: 4, name: "Pagamento", description: "Confirmar e pagar" },
  { id: 5, name: "Confirmação", description: "Reserva concluída" },
];

export const BookingWizard = ({
  product,
  onComplete,
  onCancel,
}: BookingWizardProps) => {
  const { currentUser } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product.variants[0]?.id
  );
  const [checkIn, setCheckIn] = useState(() => initialBookingDates(product).checkIn);
  const [checkOut, setCheckOut] = useState(() => initialBookingDates(product).checkOut);
  const [quantity, setQuantity] = useState(1);
  const [travelers, setTravelers] = useState<Traveler[]>([]);
  const [selectedExtras, setSelectedExtras] = useState<BookingExtra[]>([]);
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  if (isOwnPublicTrip(product, currentUser?.id)) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-card border border-border rounded-xl p-8 text-center space-y-4">
          <h2 className="text-lg font-semibold text-foreground">
            Não é possível reservar este roteiro
          </h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Este roteiro público foi criado por si. O plano já é seu — apenas outros utilizadores
            podem efetuar a reserva.
          </p>
          <Button variant="outline" onClick={onCancel} className="gap-2">
            <ChevronLeft className="w-4 h-4" />
            Voltar ao catálogo
          </Button>
        </div>
      </div>
    );
  }

  if (isActivityCatalogStarted(product)) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-card border border-border rounded-xl p-8 text-center space-y-4">
          <h2 className="text-lg font-semibold text-foreground">
            Não é possível reservar esta atividade
          </h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Esta atividade já começou. As reservas só estão disponíveis antes do horário de início.
          </p>
          <Button variant="outline" onClick={onCancel} className="gap-2">
            <ChevronLeft className="w-4 h-4" />
            Voltar ao catálogo
          </Button>
        </div>
      </div>
    );
  }

  const variant = product.variants.find((v) => v.id === selectedVariant);
  const basePrice = product.price + (variant?.priceModifier || 0);
  const extrasTotal = selectedExtras.reduce(
    (sum, extra) => sum + extra.price * extra.quantity,
    0
  );
  const totalPrice = basePrice * quantity + extrasTotal;

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return checkIn && checkOut && quantity > 0;
      case 2:
        return (
          travelers.length === quantity &&
          travelers.every((t) => isTravelerCompleteForApi(t))
        );
      case 3:
        return true; // Extras are optional
      case 4:
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length && canProceed()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePaymentComplete = (booking: Booking) => {
    setCreatedBooking(booking);
    setCurrentStep(5);
    onComplete(booking);
  };

  const toggleExtra = (extraId: string) => {
    const existingIndex = selectedExtras.findIndex((e) => e.id === extraId);
    if (existingIndex >= 0) {
      setSelectedExtras((prev) => prev.filter((e) => e.id !== extraId));
    } else {
      const extra = availableExtras.find((e) => e.id === extraId);
      if (extra) {
        setSelectedExtras((prev) => [...prev, { ...extra, quantity: quantity }]);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-colors ${
                    currentStep > step.id
                      ? "bg-success text-success-foreground"
                      : currentStep === step.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {currentStep > step.id ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    step.id
                  )}
                </div>
                <div className="mt-2 text-center hidden sm:block">
                  <p
                    className={`text-sm font-medium ${
                      currentStep >= step.id
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {step.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 ${
                    currentStep > step.id ? "bg-success" : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-card border border-border rounded-xl p-6 mb-6">
        {currentStep === 1 && (
          <StepProductSelection
            product={product}
            selectedVariant={selectedVariant}
            onVariantChange={setSelectedVariant}
            checkIn={checkIn}
            onCheckInChange={setCheckIn}
            checkOut={checkOut}
            onCheckOutChange={setCheckOut}
            quantity={quantity}
            onQuantityChange={setQuantity}
            basePrice={basePrice}
          />
        )}

        {currentStep === 2 && (
          <StepTravelerDetails
            quantity={quantity}
            travelers={travelers}
            onTravelersChange={setTravelers}
          />
        )}

        {currentStep === 3 && (
          <StepExtras
            extras={availableExtras}
            selectedExtras={selectedExtras}
            quantity={quantity}
            onToggleExtra={toggleExtra}
          />
        )}

        {currentStep === 4 && (
          <StepPayment
            product={product}
            variant={variant}
            checkIn={checkIn}
            checkOut={checkOut}
            quantity={quantity}
            travelers={travelers}
            selectedExtras={selectedExtras}
            basePrice={basePrice}
            extrasTotal={extrasTotal}
            totalPrice={totalPrice}
            onComplete={handlePaymentComplete}
          />
        )}

        {currentStep === 5 && createdBooking && (
          <StepConfirmation booking={createdBooking} />
        )}
      </div>

      {/* Navigation */}
      {currentStep < 5 && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={currentStep === 1 ? onCancel : handleBack}
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            {currentStep === 1 ? "Cancelar" : "Voltar"}
          </Button>

          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total estimado</p>
            <p className="text-xl font-bold text-foreground">
              {formatCurrency(totalPrice)}
            </p>
          </div>

          {currentStep < 4 && (
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="gap-2"
            >
              Continuar
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
          {currentStep === 4 && <div className="w-24" />}
        </div>
      )}
    </div>
  );
};
