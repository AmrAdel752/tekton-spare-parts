export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  username: string;
  displayName: string;
  role: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ContactMessagePayload {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

export interface DashboardSummary {
  totalProducts: number;
  totalCategories: number;
  totalBrands: number;
  featuredProducts: number;
  productsOnOffer: number;
  newQuoteRequests: number;
  totalQuoteRequests: number;
  unreadContactMessages: number;
  newsletterSubscribers: number;
  quoteRequestsByMonth: { label: string; count: number }[];
  mostRequestedProducts: { productId: number; name: string; requestCount: number }[];
  recentQuoteRequests: {
    id: number;
    customerName: string;
    itemCount: number;
    status: string;
    createdAt: string;
  }[];
}
