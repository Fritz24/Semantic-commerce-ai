'use client';

import { Product } from '@/types';
import { useTracker } from '@/hooks/useTracker';
import { useEffect, useState } from 'react';
import Link from 'next/link';

/* ── SVG Product Shapes for placeholders ─────────── */
/* ── SVG Product Shapes for placeholders ─────────── */
function ProductPlaceholderSVG({ category }: { category: string }) {
    const cat = category?.toLowerCase() || 'other';
    const colors: Record<string, [string, string]> = {
        skin: ['#f48fb1', '#ec407a'],
        hand: ['#90caf9', '#42a5f5'],
        body: ['#80cbc4', '#4db6ac'],
        toothpaste: ['#a5d6a7', '#66bb6a'],
        shoes: ['#ffcc80', '#fb8c00'],
        clothing: ['#ce93d8', '#ab47bc'],
        electronics: ['#90a4ae', '#455a64'],
    };
    const [c1, c2] = colors[cat] || ['#e0e0e0', '#9e9e9e'];

    // 1. Shoes/Clothing/Electronics → Box shape
    if (cat === 'shoes' || cat === 'clothing' || cat === 'electronics' || cat === 'sneakers') {
        return (
            <svg viewBox="0 0 120 120" fill="none" className="h-24 drop-shadow-lg mx-auto">
                <defs><linearGradient id={`pcard-${cat}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c1} /><stop offset="100%" stopColor={c2} /></linearGradient></defs>
                <path d="M10 40 L60 20 L110 40 L110 90 L60 110 L10 90 Z" fill={`url(#pcard-${cat})`} />
                <path d="M10 40 L60 60 L110 40" stroke="white" strokeWidth="2" opacity="0.3" />
                <path d="M60 60 L60 110" stroke="white" strokeWidth="2" opacity="0.3" />
                <rect x="35" y="75" width="50" height="15" rx="2" fill="white" opacity="0.15" />
            </svg>
        );
    }

    // 2. Personal Care Body
    if (cat === 'body') {
        return (
            <svg viewBox="0 0 60 150" fill="none" className="h-28 drop-shadow-lg mx-auto">
                <defs><linearGradient id={`pcard-${cat}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c1} /><stop offset="100%" stopColor={c2} /></linearGradient></defs>
                <rect x="12" y="0" width="20" height="6" rx="2" fill={c1} opacity="0.8" />
                <rect x="27" y="6" width="6" height="20" rx="1" fill={c1} opacity="0.6" />
                <rect x="18" y="26" width="24" height="8" rx="3" fill={c1} opacity="0.75" />
                <rect x="8" y="34" width="44" height="100" rx="10" fill={`url(#pcard-${cat})`} />
                <rect x="14" y="55" width="32" height="35" rx="4" fill="white" opacity="0.22" />
                <rect x="12" y="36" width="6" height="45" rx="3" fill="white" opacity="0.14" />
            </svg>
        );
    }

    // 3. Default Bottle (Skin/Hand/etc)
    return (
        <svg viewBox="0 0 60 140" fill="none" className="h-28 drop-shadow-lg mx-auto">
            <defs><linearGradient id={`pcard-${cat}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c1} /><stop offset="100%" stopColor={c2} /></linearGradient></defs>
            <rect x="18" y="0" width="24" height="12" rx="4" fill={c1} opacity="0.8" />
            <path d="M12 12 L48 12 L52 130 Q52 140 30 140 Q8 140 8 130 Z" fill={`url(#pcard-${cat})`} />
            <rect x="18" y="45" width="24" height="40" rx="2" fill="white" opacity="0.2" />
            <rect x="15" y="18" width="4" height="60" rx="2" fill="white" opacity="0.1" />
        </svg>
    );
}

interface ProductCardProps {
    product: Product;
    index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
    const { track } = useTracker();
    const [isFav, setIsFav] = useState(false);
    const [inCart, setInCart] = useState(false);

    // Track "view" when card scrolls into viewport
    useEffect(() => {
        track(product.id, 'view');
    }, [product.id, track]);

    const handleClick = () => {
        track(product.id, 'click');
    };

    const handleFavorite = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsFav(!isFav);
        if (!isFav) track(product.id, 'favorite');
    };

    const handleCart = (e: React.MouseEvent) => {
        e.stopPropagation();
        setInCart(!inCart);
        if (!inCart) track(product.id, 'cart');
    };

    return (
        <div
            onClick={handleClick}
            className="group relative rounded-[var(--radius)] bg-white border border-[var(--border-light)] overflow-hidden transition-all duration-500 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up cursor-pointer"
            style={{ animationDelay: `${index * 80}ms`, animationFillMode: 'both' }}
        >
            {/* Image / Placeholder area */}
            <div className="relative aspect-square bg-gradient-to-b from-[#f9fafb] to-[#f0f2f5] overflow-hidden flex items-center justify-center">
                {product.image_url && !product.image_url.startsWith('/products/') ? (
                    <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                        }}
                    />
                ) : null}

                {/* SVG product placeholder */}
                <div className={`flex items-center justify-center transition-transform duration-700 group-hover:scale-110 ${product.image_url && !product.image_url.startsWith('/products/') ? 'hidden' : ''}`}>
                    <ProductPlaceholderSVG category={product.category} />
                </div>

                {/* Arrow link */}
                <Link
                    href="#"
                    className="absolute top-4 right-4 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white shadow-sm"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7v10" />
                    </svg>
                </Link>

                {/* Category badge */}
                <span className="absolute top-4 left-4 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm text-[var(--foreground)] shadow-sm">
                    [{product.category}]
                </span>
            </div>

            {/* Info */}
            <div className="p-5">
                <h3 className="font-semibold text-[15px] leading-tight mb-1.5 line-clamp-1 group-hover:text-[var(--accent-dark)] transition-colors">
                    {product.name}
                </h3>
                <p className="text-xs text-[var(--muted-foreground)] mb-3 line-clamp-2 leading-relaxed">
                    {product.description}
                </p>

                {/* Color Swatches */}
                {product.color && product.color.trim() !== '' && (
                    <div className="flex gap-1 mb-4">
                        {product.color.split(',').filter(Boolean).map(c => (
                            <div
                                key={c.trim()}
                                className="w-3.5 h-3.5 rounded-full border border-gray-200 shadow-sm"
                                style={{ backgroundColor: c.trim() }}
                                title={c.trim()}
                            />
                        ))}
                    </div>
                )}
                <div className="flex items-center justify-between">
                    <span className="font-bold text-lg">{product.price.toLocaleString()} FCFA</span>
                    <div className="flex items-center gap-1.5">
                        <button
                            onClick={handleFavorite}
                            className={`p-1.5 rounded-lg transition-all ${isFav ? 'text-red-500 bg-red-50' : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)]'}`}
                            aria-label="Favorite"
                        >
                            <svg className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                        </button>
                        <button
                            onClick={handleCart}
                            className={`p-1.5 rounded-lg transition-all ${inCart ? 'text-green-600 bg-green-50' : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)]'}`}
                            aria-label="Add to cart"
                        >
                            <svg className="w-4 h-4" fill={inCart ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
