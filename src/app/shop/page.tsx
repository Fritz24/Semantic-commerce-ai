'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import ProductCard from '@/components/ProductCard';
import { mockProducts, categories } from '@/data/mockProducts';
import { Product } from '@/types';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const isConfigured = !!(SUPABASE_URL && SUPABASE_KEY && SUPABASE_URL !== 'your-supabase-url-here');

function ShopContent() {
    const searchParams = useSearchParams();
    const initialCategory = searchParams.get('category') || 'all';

    const [products, setProducts] = useState<Product[]>(mockProducts);
    const [category, setCategory] = useState(initialCategory);
    const [brand, setBrand] = useState('all');
    const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000]);
    const [sortBy, setSortBy] = useState('popular');
    const [loading, setLoading] = useState(false);

    const fetchProducts = useCallback(async () => {
        if (!isConfigured) {
            setProducts(mockProducts);
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=id,name,description,category,brand,price,color,style,popularity,image_url&order=created_at.desc`, {
                headers: {
                    'apikey': SUPABASE_KEY!,
                    'Authorization': `Bearer ${SUPABASE_KEY}`,
                },
            });
            if (res.ok) {
                const data = await res.json();
                setProducts(data);
            } else {
                setProducts(mockProducts);
            }
        } catch {
            console.warn('Supabase fetch failed, using mock data');
            setProducts(mockProducts);
        } finally {
            setLoading(false);
        }
    }, [isConfigured]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const dynamicCategories = useMemo(() => {
        const cats = new Set(products.filter(p => p.category).map(p => p.category));
        return ['all', ...Array.from(cats)].sort();
    }, [products]);

    const dynamicBrands = useMemo(() => {
        const brs = new Set(products.filter(p => p.brand).map(p => p.brand));
        return ['all', ...Array.from(brs)].sort();
    }, [products]);

    const filtered = useMemo(() => {
        let result = [...products];

        if (category !== 'all') {
            result = result.filter((p) => p.category?.toLowerCase() === category.toLowerCase());
        }
        if (brand !== 'all') {
            result = result.filter((p) => (p.brand || '').toLowerCase() === brand.toLowerCase());
        }
        result = result.filter(
            (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
        );

        switch (sortBy) {
            case 'price-low':
                result.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                result.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'popular':
            default:
                result.sort((a, b) => b.popularity - a.popularity);
        }

        return result;
    }, [products, category, brand, priceRange, sortBy]);

    return (
        <div className="mx-auto max-w-7xl px-6 py-8 animate-fade-in">
            {/* Page header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Catalog</h1>
                <p className="text-[var(--muted-foreground)]">
                    Explore our diverse range of quality products
                </p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* ── Filter Sidebar ──────────────────────── */}
                <aside className="lg:w-64 flex-shrink-0">
                    <div className="sticky top-24 space-y-6">
                        {/* Category */}
                        <div>
                            <h3 className="font-semibold text-sm mb-3">Category</h3>
                            <div className="flex flex-wrap lg:flex-col gap-1.5">
                                {dynamicCategories.map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => setCategory(cat)}
                                        className={`text-left px-3 py-2 rounded-xl text-sm transition-all ${category === cat
                                            ? 'bg-[var(--foreground)] text-white font-medium'
                                            : 'bg-[var(--muted)] text-[var(--muted-foreground)] hover:bg-[var(--accent-soft)]'
                                            }`}
                                    >
                                        {cat === 'all' ? 'All Products' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Brand */}
                        <div>
                            <h3 className="font-semibold text-sm mb-3">Brand</h3>
                            <div className="flex flex-wrap lg:flex-col gap-1.5">
                                {dynamicBrands.map((br) => (
                                    <button
                                        key={br}
                                        onClick={() => setBrand(br as string)}
                                        className={`text-left px-3 py-2 rounded-xl text-sm transition-all ${brand === br
                                            ? 'bg-[var(--foreground)] text-white font-medium'
                                            : 'bg-[var(--muted)] text-[var(--muted-foreground)] hover:bg-[var(--accent-soft)]'
                                            }`}
                                    >
                                        {br === 'all' ? 'All Brands' : br}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Price Range */}
                        <div>
                            <h3 className="font-semibold text-sm mb-3">
                                Price Range: {priceRange[0].toLocaleString()} — {priceRange[1].toLocaleString()} FCFA
                            </h3>
                            <input
                                type="range"
                                min={0}
                                max={50000}
                                step={500}
                                value={priceRange[1]}
                                onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                                className="w-full accent-[var(--accent-dark)]"
                            />
                        </div>

                        {/* Sort */}
                        <div>
                            <h3 className="font-semibold text-sm mb-3">Sort By</h3>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] text-sm bg-white outline-none focus:border-[var(--accent-dark)] transition-colors"
                            >
                                <option value="popular">Most Popular</option>
                                <option value="price-low">Price: Low → High</option>
                                <option value="price-high">Price: High → Low</option>
                                <option value="name">Name A → Z</option>
                            </select>
                        </div>

                        {/* Reset */}
                        <button
                            onClick={() => {
                                setCategory('all');
                                setBrand('all');
                                setPriceRange([0, 50000]);
                                setSortBy('popular');
                            }}
                            className="w-full text-sm text-[var(--muted-foreground)] py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] transition-colors"
                        >
                            Reset Filters
                        </button>
                    </div>
                </aside>

                {/* ── Product Grid ────────────────────────── */}
                <div className="flex-1">
                    {/* Results count */}
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-sm text-[var(--muted-foreground)]">
                            {filtered.length} product{filtered.length !== 1 ? 's' : ''} found
                        </p>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="rounded-2xl overflow-hidden">
                                    <div className="aspect-square animate-shimmer rounded-t-2xl" />
                                    <div className="p-5 space-y-3">
                                        <div className="h-4 animate-shimmer rounded w-3/4" />
                                        <div className="h-3 animate-shimmer rounded w-full" />
                                        <div className="h-5 animate-shimmer rounded w-1/3 mt-2" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filtered.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {filtered.map((product, index) => (
                                <ProductCard key={product.id} product={product} index={index} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--muted)] flex items-center justify-center">
                                <svg className="w-8 h-8 text-[var(--muted-foreground)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <h3 className="font-semibold mb-1">No products found</h3>
                            <p className="text-sm text-[var(--muted-foreground)]">
                                Try adjusting your filters or browse all products
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ShopPage() {
    return (
        <Suspense fallback={
            <div className="mx-auto max-w-7xl px-6 py-8">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-[var(--muted)] rounded-lg w-48" />
                    <div className="h-4 bg-[var(--muted)] rounded-lg w-80" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="h-72 bg-[var(--muted)] rounded-2xl" />
                        ))}
                    </div>
                </div>
            </div>
        }>
            <ShopContent />
        </Suspense>
    );
}
