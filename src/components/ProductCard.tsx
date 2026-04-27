'use client';

import { Product } from '@/types';
import Link from 'next/link';

/* ── SVG Product Shapes for placeholders ─────────── */
function ProductBottleSVG({ category }: { category: string }) {
    const colors: Record<string, [string, string]> = {
        skin: ['#f48fb1', '#ec407a'],
        hand: ['#90caf9', '#42a5f5'],
        body: ['#80cbc4', '#4db6ac'],
        toothpaste: ['#a5d6a7', '#66bb6a'],
    };
    const [c1, c2] = colors[category] || ['#ce93d8', '#ab47bc'];

    // Vary the bottle shape based on category
    if (category === 'body') {
        return (
            <svg viewBox="0 0 60 150" fill="none" className="h-28 drop-shadow-lg mx-auto">
                <defs><linearGradient id={`pcard-${category}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c1} /><stop offset="100%" stopColor={c2} /></linearGradient></defs>
                <rect x="12" y="0" width="20" height="6" rx="2" fill={c1} opacity="0.8" />
                <rect x="27" y="6" width="6" height="20" rx="1" fill={c1} opacity="0.6" />
                <rect x="18" y="26" width="24" height="8" rx="3" fill={c1} opacity="0.75" />
                <rect x="8" y="34" width="44" height="100" rx="10" fill={`url(#pcard-${category})`} />
                <rect x="14" y="55" width="32" height="35" rx="4" fill="white" opacity="0.22" />
                <rect x="12" y="36" width="6" height="45" rx="3" fill="white" opacity="0.14" />
            </svg>
        );
    }

    if (category === 'toothpaste') {
        return (
            <svg viewBox="0 0 50 130" fill="none" className="h-24 drop-shadow-lg mx-auto">
                <defs><linearGradient id={`pcard-${category}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c1} /><stop offset="100%" stopColor={c2} /></linearGradient></defs>
                <rect x="15" y="0" width="20" height="12" rx="4" fill={c1} opacity="0.85" />
                <path d="M8 12 L42 12 L44 110 Q44 125 25 125 Q6 125 6 110 Z" fill={`url(#pcard-${category})`} />
                <rect x="12" y="40" width="26" height="36" rx="4" fill="white" opacity="0.22" />
                <rect x="12" y="14" width="5" height="50" rx="2.5" fill="white" opacity="0.13" />
            </svg>
        );
    }

    if (category === 'hand') {
        return (
            <svg viewBox="0 0 50 130" fill="none" className="h-24 drop-shadow-lg mx-auto">
                <defs><linearGradient id={`pcard-${category}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c1} /><stop offset="100%" stopColor={c2} /></linearGradient></defs>
                <rect x="15" y="0" width="20" height="12" rx="4" fill={c1} opacity="0.85" />
                <path d="M8 12 L42 12 L44 110 Q44 125 25 125 Q6 125 6 110 Z" fill={`url(#pcard-${category})`} />
                <rect x="12" y="40" width="26" height="36" rx="4" fill="white" opacity="0.22" />
                <rect x="12" y="14" width="5" height="50" rx="2.5" fill="white" opacity="0.13" />
            </svg>
        );
    }

    // Default — skin: standard bottle
    return (
        <svg viewBox="0 0 60 140" fill="none" className="h-28 drop-shadow-lg mx-auto">
            <defs><linearGradient id={`pcard-${category}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c1} /><stop offset="100%" stopColor={c2} /></linearGradient></defs>
            <rect x="22" y="2" width="16" height="14" rx="3" fill={c1} opacity="0.9" />
            <rect x="24" y="16" width="12" height="10" rx="2" fill={c1} opacity="0.7" />
            <rect x="10" y="26" width="40" height="100" rx="8" fill={`url(#pcard-${category})`} />
            <rect x="14" y="50" width="32" height="30" rx="4" fill="white" opacity="0.25" />
            <rect x="14" y="28" width="6" height="40" rx="3" fill="white" opacity="0.15" />
        </svg>
    );
}

interface ProductCardProps {
    product: Product;
    index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
    return (
        <div
            className="group relative rounded-[var(--radius)] bg-white border border-[var(--border-light)] overflow-hidden transition-all duration-500 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up"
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
                    <ProductBottleSVG category={product.category} />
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
                <p className="text-xs text-[var(--muted-foreground)] mb-4 line-clamp-2 leading-relaxed">
                    {product.description}
                </p>
                <div className="flex items-center justify-between">
                    <span className="font-bold text-lg">{product.price.toLocaleString()} FCFA</span>
                    <span className="text-[11px] text-[var(--muted-foreground)] bg-[var(--muted)] px-2.5 py-1 rounded-full font-medium">
                        {product.brand || 'General'}
                    </span>
                </div>
            </div>
        </div>
    );
}
