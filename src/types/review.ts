export type MyReviewsStats = {
  submittedCount: number;
  pendingCount: number;
  averageRating: number | null;
};

export type ReviewAwaitingDto = {
  bookingId: string;
  productName: string;
  productType: string;
  destination: string | null;
  completedDate: string;
};

export type ReviewSubmittedDto = {
  id: string;
  bookingId: string | null;
  productName: string;
  destination: string | null;
  rating: number;
  comment: string;
  createdAt: string;
};

export type MyReviewsResponse = {
  awaiting: ReviewAwaitingDto[];
  submitted: ReviewSubmittedDto[];
  stats: MyReviewsStats;
  profileIncomplete?: boolean;
};
