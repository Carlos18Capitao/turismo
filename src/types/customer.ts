export type CustomerSegment = "vip" | "frequent" | "occasional" | "new" | "inactive";

export type InteractionType = "email" | "phone" | "sms" | "chat" | "in_person";

export type FeedbackRating = 1 | 2 | 3 | 4 | 5;

export interface CustomerPreferences {
  preferredDestinations: string[];
  preferredProductTypes: string[];
  travelStyle: "luxury" | "budget" | "adventure" | "family" | "business";
  communicationPreference: "email" | "sms" | "phone";
  newsletter: boolean;
  specialRequests?: string;
}

export interface CustomerInteraction {
  id: string;
  customerId: string;
  type: InteractionType;
  subject: string;
  description: string;
  date: string;
  handledBy: string;
  resolved: boolean;
}

export interface CustomerFeedback {
  id: string;
  customerId: string;
  bookingId?: string;
  rating: FeedbackRating;
  title: string;
  comment: string;
  date: string;
  productName?: string;
  response?: string;
  responseDate?: string;
}

export interface Customer {
  id: string;
  /** Linked `users.id` when this CRM record has portal login */
  userId?: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  nationality?: string;
  passportNumber?: string;
  address?: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  segment: CustomerSegment;
  preferences: CustomerPreferences;
  totalBookings: number;
  totalSpent: number;
  averageRating: number;
  loyaltyPoints: number;
  createdAt: string;
  lastActivityAt: string;
  notes?: string;
}

export const segmentConfig: Record<CustomerSegment, { label: string; color: string; minBookings: number; minSpent: number }> = {
  vip: { label: "VIP", color: "bg-amber-500 text-white", minBookings: 10, minSpent: 10000 },
  frequent: { label: "Frequente", color: "bg-blue-500 text-white", minBookings: 5, minSpent: 3000 },
  occasional: { label: "Ocasional", color: "bg-green-500 text-white", minBookings: 2, minSpent: 500 },
  new: { label: "Novo", color: "bg-purple-500 text-white", minBookings: 0, minSpent: 0 },
  inactive: { label: "Inativo", color: "bg-gray-500 text-white", minBookings: 0, minSpent: 0 },
};

export const ratingLabels: Record<FeedbackRating, string> = {
  1: "Muito Insatisfeito",
  2: "Insatisfeito",
  3: "Neutro",
  4: "Satisfeito",
  5: "Muito Satisfeito",
};
