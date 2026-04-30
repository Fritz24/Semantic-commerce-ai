export interface Database {
    public: {
        Tables: {
            products: {
                Row: {
                    id: string;
                    name: string;
                    description: string;
                    category: string;
                    price: number;
                    brand: string | null;
                    attributes: any;
                    color: string;
                    style: string;
                    popularity: number;
                    image_url: string;
                    embedding: number[] | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    name: string;
                    description: string;
                    category?: string;
                    price?: number;
                    brand?: string | null;
                    attributes?: any;
                    color?: string;
                    style?: string;
                    popularity?: number;
                    image_url?: string;
                    embedding?: number[] | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    name?: string;
                    description?: string;
                    category?: string;
                    price?: number;
                    brand?: string | null;
                    attributes?: any;
                    color?: string;
                    style?: string;
                    popularity?: number;
                    image_url?: string;
                    embedding?: number[] | null;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            product_interactions: {
                Row: { id: string; product_id: string; event_type: string; session_id: string; created_at: string; };
                Insert: { id?: string; product_id: string; event_type: string; session_id?: string; created_at?: string; };
                Update: { id?: string; product_id?: string; event_type?: string; session_id?: string; created_at?: string; };
            };
            search_feedback: {
                Row: { id: string; query: string; result_count: number; top_product_id: string | null; session_id: string | null; created_at: string; };
                Insert: { id?: string; query: string; result_count?: number; top_product_id?: string | null; session_id?: string | null; created_at?: string; };
                Update: { id?: string; query?: string; result_count?: number; top_product_id?: string | null; session_id?: string | null; created_at?: string; };
            };
        };
        Functions: {
            match_products: {
                Args: {
                    query_embedding: any;
                    match_threshold?: number;
                    match_count?: number;
                };
                Returns: {
                    id: string;
                    name: string;
                    description: string;
                    category: string;
                    price: number;
                    brand: string | null;
                    attributes: any;
                    color: string;
                    style: string;
                    popularity: number;
                    image_url: string;
                    similarity: number;
                }[];
            };
        };
    };
}
