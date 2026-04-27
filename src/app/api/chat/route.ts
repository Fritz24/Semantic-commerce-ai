// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { getEmbedding, cosineSimilarity, buildEmbeddingText } from '@/lib/embeddings';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { mockProducts } from '@/data/mockProducts';
import { Product } from '@/types';

/* ── Synonym expansion ────────────────────────────── */
const synonymMap: Record<string, string[]> = {
    cheap: ['affordable', 'budget', 'inexpensive', 'low-cost', 'economical', 'value'],
    expensive: ['luxury', 'premium', 'high-end', 'upscale', 'deluxe'],
    beach: ['summer', 'ocean', 'tropical', 'seaside', 'sun', 'vacation', 'holiday'],
    everyday: ['daily', 'regular', 'routine', 'basic', 'casual'],
    evening: ['night', 'nighttime', 'pm', 'bedtime', 'sleep'],
    skin: ['face', 'facial', 'skincare', 'complexion', 'derma'],
    body: ['lotion', 'moisturizer', 'hydrating', 'shower'],
    hand: ['hands', 'palm', 'sanitizer', 'wash'],
    natural: ['organic', 'clean', 'eco', 'green', 'plant-based'],
    anti_aging: ['wrinkle', 'fine lines', 'youthful', 'rejuvenate', 'revitalize'],
};

function expandQueryText(query: string): string {
    let expanded = query.toLowerCase();
    Object.entries(synonymMap).forEach(([key, syns]) => {
        for (const syn of syns) {
            if (expanded.includes(syn)) {
                expanded += ` ${key}`;
                break;
            }
        }
        if (expanded.includes(key)) {
            expanded += ` ${syns.slice(0, 3).join(' ')}`;
        }
    });
    return expanded;
}

/* ── Price bracket detection ──────────────────────── */
function detectPriceBracket(query: string): [number, number] | null {
    const lower = query.toLowerCase();

    // "under X FCFA"
    const underMatch = lower.match(/(?:under|less\s*than|below|max)\s*(\d+(?:\.?\d+)?)\s*(?:\$|fcfa)?/i);
    if (underMatch) return [0, parseInt(underMatch[1].replace(/\./g, ''))];

    // "over X FCFA"
    const overMatch = lower.match(/(?:over|more\s*than|above|min)\s*(\d+(?:\.?\d+)?)\s*(?:\$|fcfa)?/i);
    if (overMatch) return [parseInt(overMatch[1].replace(/\./g, '')), 999999];

    // Keywords
    if (/cheap|affordable|budget|inexpensive|value/.test(lower)) return [0, 10000];
    if (/expensive|luxury|premium|high.?end|splurge/.test(lower)) return [20000, 999999];
    if (/mid.?range|moderate|reasonable/.test(lower)) return [10000, 20000];

    return null;
}

/* ── Dynamic response builder ─────────────────────── */
function generateResponse(query: string, products: Product[]): string {
    const lower = query.toLowerCase();

    if (products.length === 0) {
        const fallbacks = [
            "Hmm, I couldn't find an exact match for that, but I'd love to help! Could you tell me more about what you're looking for? 🤔",
            "I'm not finding a perfect match — could you give me a bit more detail? For example, what occasion is it for, or what's your budget? 💭",
            "That's a tricky one! Try describing what you need differently — like the occasion, your style preference, or a price range. 🔍",
        ];
        return fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }

    // Detect intent categories
    const isBeach = /beach|summer|ocean|tropical|sun|vacation/.test(lower);
    const isCheap = /cheap|affordable|budget|under|inexpensive|value/.test(lower);
    const isLuxury = /luxury|premium|expensive|best|high.?end|splurge/.test(lower);
    const isSkin = /skin|face|facial|complexion/.test(lower);
    const isBody = /body|lotion|moisturiz/.test(lower);
    const isEvening = /evening|night|bedtime|sleep/.test(lower);
    const isGift = /gift|present|someone|friend/.test(lower);

    // Build dynamic intro
    const intros: string[] = [];

    if (isBeach && isCheap) {
        intros.push(
            "🏖️ Beach vibes on a budget? Say no more! Here are some fantastic finds:",
            "🌊 Affordable beach essentials coming right up! These won't break the bank:",
        );
    } else if (isBeach) {
        intros.push(
            "🏖️ Ready for some sun and surf? These products are perfect for beach days:",
            "🌴 Beach-ready picks just for you! Here's what I recommend:",
        );
    } else if (isCheap) {
        intros.push(
            "💰 Great taste doesn't have to cost a fortune! Check these out:",
            "✨ Budget-friendly and still amazing — here are my top picks:",
        );
    } else if (isLuxury) {
        intros.push(
            "💎 Treat yourself to the best! Here are our premium selections:",
            "✨ For those who appreciate the finer things — you'll love these:",
        );
    } else if (isEvening) {
        intros.push(
            "🌙 Perfect for your evening routine! These products work while you rest:",
            "💤 Nighttime self-care at its finest — here are my recommendations:",
        );
    } else if (isGift) {
        intros.push(
            "🎁 Great gift ideas! Any of these would make someone's day:",
            "💝 Looking for the perfect gift? These are crowd-pleasers:",
        );
    } else if (isSkin) {
        intros.push(
            "🧴 For glowing, healthy skin — here are my top recommendations:",
            "✨ Skincare goals? These products have you covered:",
        );
    } else if (isBody) {
        intros.push(
            "🧴 Body care essentials that feel amazing — check these out:",
            "💧 Keep your skin hydrated and happy with these picks:",
        );
    } else {
        intros.push(
            "🔍 Based on what you're looking for, I think you'll love these:",
            "✨ Great choices! Here's what matches your vibe:",
            "👀 I found some perfect matches for you:",
        );
    }

    const intro = intros[Math.floor(Math.random() * intros.length)];

    // Build product details with reasons
    const details = products.map((p, i) => {
        const reasons: string[] = [];

        if (isBeach && /beach|summer|sun|tropical/.test(`${p.description} ${p.brand}`.toLowerCase()))
            reasons.push('beach-ready');
        if (isCheap && p.price <= 10000) reasons.push('great value');
        if (isLuxury && p.price >= 20000) reasons.push('premium choice');
        if (p.popularity > 90) reasons.push('⭐ customer favorite');
        if (isEvening && /night|evening|sleep/.test(p.description.toLowerCase())) reasons.push('perfect for nighttime');
        if (isSkin && p.category === 'skin') reasons.push('skincare match');

        const reasonText = reasons.length > 0 ? ` — ${reasons.join(', ')}` : '';
        return `${i + 1}. **${p.name}** (${p.price.toLocaleString()} FCFA)${reasonText}`;
    }).join('\n');

    // Dynamic closing
    const closings = [
        "Want me to narrow it down further or find something different? 😊",
        "Need more details about any of these? Just ask! 💬",
        "I can also filter by price, occasion, or style — just let me know! 🎯",
        "Shall I look for more options or tell you more about any of these? 🛍️",
    ];
    const closing = closings[Math.floor(Math.random() * closings.length)];

    return `${intro}\n\n${details}\n\n${closing}`;
}

/* ── Main chat handler ────────────────────────────── */
export async function POST(req: NextRequest) {
    try {
        const { message } = await req.json();

        if (!message || typeof message !== 'string') {
            return NextResponse.json(
                { error: 'Message is required' },
                { status: 400 }
            );
        }

        // Expand query with synonyms for better semantic matching
        const expandedQuery = expandQueryText(message);
        const priceBracket = detectPriceBracket(message);

        let matchedProducts: Product[] = [];

        if (isSupabaseConfigured()) {
            // ── Supabase path: true semantic search ──────
            try {
                const queryEmbedding = await getEmbedding(expandedQuery);

                const { data, error } = (await supabase.rpc('match_products', {
                    query_embedding: queryEmbedding,
                    match_threshold: 0.25,
                    match_count: 10,
                })) as { data: any[] | null, error: any };

                if (error) throw error;

                if (data && data.length > 0) {
                    matchedProducts = data.map((row: Record<string, unknown>) => ({
                        id: row.id as string,
                        name: row.name as string,
                        description: row.description as string,
                        category: row.category as string,
                        price: Number(row.price),
                        brand: (row.brand as string) || '',
                        color: (row.color as string) || '',
                        style: (row.style as string) || '',
                        popularity: Number(row.popularity),
                        image_url: (row.image_url as string) || '',
                        similarity: Number((row as Record<string, unknown>).similarity),
                    }));
                }
            } catch (err) {
                console.error('Supabase search failed, falling back to mock:', err);
                // Fall through to mock search
            }
        }

        // ── Fallback: mock data with keyword + embedding-like scoring ──
        if (matchedProducts.length === 0) {
            try {
                // Try to use embeddings on mock data
                const queryEmbedding = await getEmbedding(expandedQuery);

                // Generate embeddings for mock products on the fly
                const scored = await Promise.all(
                    mockProducts.map(async (product) => {
                        const productText = buildEmbeddingText(product);
                        const productEmbedding = await getEmbedding(productText);
                        const similarity = cosineSimilarity(queryEmbedding, productEmbedding);

                        // Composite score: similarity + price fit + popularity
                        let score = similarity * 100;

                        if (priceBracket) {
                            if (product.price >= priceBracket[0] && product.price <= priceBracket[1]) {
                                score += 15;
                            } else {
                                score -= 10;
                            }
                        }

                        score += product.popularity / 20;

                        return { product: { ...product, similarity }, score };
                    })
                );

                scored.sort((a, b) => b.score - a.score);
                matchedProducts = scored.slice(0, 5).map((s) => s.product);
            } catch {
                // If embeddings fail too, use basic keyword matching
                console.warn('Embeddings unavailable, using keyword fallback');
                const keywords = expandedQuery.split(/\s+/);
                const scored = mockProducts.map((product) => {
                    const text = `${product.name} ${product.description} ${product.category} ${product.brand || ''} ${product.style}`.toLowerCase();
                    let score = 0;
                    keywords.forEach((kw) => {
                        if (text.includes(kw)) score += 10;
                    });
                    if (priceBracket) {
                        if (product.price >= priceBracket[0] && product.price <= priceBracket[1]) score += 15;
                        else score -= 5;
                    }
                    score += product.popularity / 20;
                    return { product, score };
                });
                scored.sort((a, b) => b.score - a.score);
                matchedProducts = scored.filter((s) => s.score > 5).slice(0, 5).map((s) => s.product);

                if (matchedProducts.length === 0) {
                    matchedProducts = [...mockProducts].sort((a, b) => b.popularity - a.popularity).slice(0, 3);
                }
            }
        }

        // Apply price filter post-search if needed
        if (priceBracket && matchedProducts.length > 3) {
            const filtered = matchedProducts.filter(
                (p) => p.price >= priceBracket[0] && p.price <= priceBracket[1]
            );
            if (filtered.length >= 2) {
                matchedProducts = filtered;
            }
        }

        // Limit to top 5
        matchedProducts = matchedProducts.slice(0, 5);

        const response = generateResponse(message, matchedProducts);

        return NextResponse.json({
            message: response,
            products: matchedProducts,
        });
    } catch (error) {
        console.error('Chat error:', error);
        return NextResponse.json(
            { error: 'Something went wrong. Please try again.' },
            { status: 500 }
        );
    }
}
