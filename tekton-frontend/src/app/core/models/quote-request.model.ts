import { Product } from './product.model';

export interface QuoteRequestItemPayload {
  productId: number;
  quantity: number;
  note?: string;
}

export interface QuoteRequestPayload {
  customerName: string;
  phone: string;
  email?: string;
  company?: string;
  message?: string;
  items: QuoteRequestItemPayload[];
}

export enum QuoteStatus {
  New = 1,
  Contacted = 2,
  Closed = 3,
}

export const quoteStatusLabels: Record<QuoteStatus, string> = {
  [QuoteStatus.New]: 'New',
  [QuoteStatus.Contacted]: 'Contacted',
  [QuoteStatus.Closed]: 'Closed',
};

export interface QuoteRequestItem {
  id: number;
  productId: number;
  product: Product;
  quantity: number;
  note?: string;
}

export interface QuoteRequest {
  id: number;
  customerName: string;
  phone: string;
  email?: string;
  company?: string;
  message?: string;
  status: QuoteStatus;
  createdAt: string;
  items: QuoteRequestItem[];
}
