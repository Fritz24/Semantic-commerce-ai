export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  brand?: string;
  price: number;
  attributes?: Record<string, string>;
  color: string;
  style: string;
  popularity: number;
  image_url: string;
  embedding?: number[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  content: string;
  products?: Product[];
  timestamp: Date;
}

export interface FilterState {
  category: string;
  priceRange: [number, number];
  sortBy: string;
}
