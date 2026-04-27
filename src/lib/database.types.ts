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
