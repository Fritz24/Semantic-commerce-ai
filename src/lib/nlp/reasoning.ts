import { Product } from '@/types';
import { AnalyzedQuery } from './analyzer';

export function generateReasoning(product: Product, signals: AnalyzedQuery['signals']): string {
    const reasons: string[] = [];

    // 1. Budget Fit
    if (signals.budget) {
        const [min, max] = signals.budget;
        if (product.price <= max && product.price >= min) {
            reasons.push(`it perfectly fits your budget at ${product.price.toLocaleString()} FCFA`);
        } else if (product.price < min) {
            reasons.push(`it's a massive bargain well under your limit`);
        } else if (product.price > max && product.price <= max * 1.2) {
            reasons.push(`it's slightly over budget but totally worth the premium`);
        }
    }

    // 2. Category Fit
    if (signals.categoryWords.includes(product.category.toLowerCase())) {
        reasons.push(`it matches the exact category you're looking for`);
    } else if (signals.categoryWords.length > 0) {
        reasons.push(`it bridges the gap between what you described and ${product.category}`);
    }

    // 3. Status/Brand
    if (product.popularity >= 90) {
        reasons.push(`it is currently one of our most loved items`);
    }

    if (product.brand) {
        reasons.push(`it comes from the reliable ${product.brand} line`);
    }

    // Assembly -> Natural language generation without LLM
    if (reasons.length === 0) return "It's a solid overall match for your search.";

    // Shuffle and pick top 2 reasons for variation
    const shuffled = reasons.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 2);

    if (selected.length === 1) {
        return `Because ${selected[0]}.`;
    } else {
        return `Because ${selected[0]} and ${selected[1]}.`;
    }
}

// Hard-coded fluid structures to keep responses non-robotic
export function formatProductList(products: Product[], signals: AnalyzedQuery['signals']): string {
    const list = products.map((p, i) => {
        const reason = generateReasoning(p, signals);
        return `${i + 1}. **${p.name}**\n   *💰 ${p.price.toLocaleString()} FCFA*\n   💡 *Why this?* ${reason}`;
    }).join('\n\n');

    return list;
}
