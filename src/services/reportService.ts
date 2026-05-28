import { ReportPeriod } from "@/types/report";

export const reportService = {
  periodLabels: {
    daily: "Diário",
    weekly: "Semanal",
    monthly: "Mensal",
    quarterly: "Trimestral",
    yearly: "Anual",
    custom: "Personalizado",
  } as Record<ReportPeriod, string>,
};
