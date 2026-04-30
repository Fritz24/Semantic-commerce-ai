// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { getEmbedding, cosineSimilarity } from '@/lib/embeddings';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { mockProducts } from '@/data/mockProducts';
import { Product } from '@/types';
import { analyzeQuery, enrichQuery, logSearchFeedback } from '@/lib/nlp/analyzer';
import { formatProductList } from '@/lib/nlp/reasoning';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

// Temporary serverless memory (would use Redis/Supabase in production)
const memoryCache: Record<string, { lastIntents: string[] }> = {};

function getSessionId(req: NextRequest) {
    // For local dev, IP or simple token suffices
    return req.headers.get('x-forwarded-for') || 'local-session';
}

function processPriceScore(price: number, budget: [number, number] | null): number {
    if (!budget) return 0;
    const [min, max] = budget;

    // Soft scoring logic
    if (price >= min && price <= max) return 30; // Perfect fit
    if (price < min) return 10; // Under expected minimum (bargain)
    if (price > max && price <= max * 1.3) return -5; // Slightly over
    return -20; // Violates budget heavily
}

function dynamicResponseBuilder(isGreeting: boolean, isRefine: boolean, productCount: number, listStr: string): string {
    const intros = [
        "I've analyzed your request. Here's what I found:",
        "Based on what you're looking for, these are the strongest matches:",
        "Scanning the catalog... here are the best options for you:",
        "Cross-referencing your criteria with our inventory:",
    ];
    const greetIntros = [
        "Hey there! 👋 I'm ready to help you find the perfect items. Just tell me what you're looking for.",
        "Hello! Welcome to the store. Describe what you need — style, price, category — and I'll find it.",
        "Hi! 🛍️ I can help you discover products. What are you shopping for today?",
    ];
    const refineIntros = [
        "Got it, adjusting the search:",
        "Sure, let me refine those results:",
        "Looking for alternatives:",
    ];
    const thanksResponses = [
        "You're welcome! Let me know if you need anything else. 😊",
        "Happy to help! Feel free to ask anytime.",
        "Glad I could assist! Anything else you'd like to explore?",
    ];

    if (isGreeting && productCount === 0) {
        return greetIntros[Math.floor(Math.random() * greetIntros.length)];
    }

    if (productCount === 0) {
        return "I couldn't find a high-confidence match for that. Could you describe the style, price, or category you have in mind differently?";
    }

    let intro: string;
    if (isRefine) {
        intro = refineIntros[Math.floor(Math.random() * refineIntros.length)];
    } else {
        intro = intros[Math.floor(Math.random() * intros.length)];
    }
    if (isGreeting) intro = `Hey! 👋 ${intro}`;

    return `${intro}\n\n${listStr}\n\nCan I get you more details on any of these, or refine the search?`;
}

export async function POST(req: NextRequest) {
    try {
        const { message } = await req.json();
        const sessionId = getSessionId(req);

        if (!message || typeof message !== 'string') {
            return NextResponse.json({ error: 'Message is required' }, { status: 400 });
        }

        if (!memoryCache[sessionId]) memoryCache[sessionId] = { lastIntents: [] };

        // Step 1: Start analysis and pre-load embedding extractor in parallel
        const [analysis, _] = await Promise.all([
            analyzeQuery(message),
            getEmbedding("Warmup") // Ensures model is loaded and ready
        ]);

        // Step 4: Hybrid Search Engine execution
        let matchedProducts: { product: Product, score: number }[] = [];

        try {
            // A: Vector Semantic Retrieval on Contextually Enriched String
            const queryEmbedding = await getEmbedding(analysis.enrichedText);

            if (isSupabaseConfigured()) {
                const { data, error } = (await supabase.rpc('match_products', {
                    query_embedding: queryEmbedding,
                    match_threshold: 0.15, // lowered to allow scoring logic to filter
                    match_count: 15,
                })) as { data: any[], error: any };

                if (!error && data && data.length > 0) {
                    matchedProducts = data.map(row => ({
                        product: { ...row, price: Number(row.price), popularity: Number(row.popularity) },
                        score: Number(row.similarity) * 100
                    }));
                }
            }

            // B: Keyword Fallback for Supabase (Handles newly added products without embeddings yet)
            if (matchedProducts.length === 0 && isSupabaseConfigured()) {
                const searchWords = message.toLowerCase().split(/\s+/).filter(w => w.length > 2);
                if (searchWords.length > 0) {
                    const orFilter = searchWords.map(w => `name.ilike.*${w}*,description.ilike.*${w}*,category.ilike.*${w}*`).join(',');
                    const { data: kwData } = await supabase
                        .from('products')
                        .select('id,name,description,category,brand,price,color,style,popularity,image_url')
                        .or(orFilter)
                        .limit(5);

                    if (kwData && kwData.length > 0) {
                        matchedProducts = kwData.map(p => ({
                            product: { ...p, price: Number(p.price), popularity: Number(p.popularity) },
                            score: 50 // Generic high score for keyword matches
                        }));
                    }
                }
            }

            // C: Fallback to mock products if no Supabase matches
            if (matchedProducts.length === 0) {
                matchedProducts = await Promise.all(
                    mockProducts.map(async (p) => {
                        const bText = `${p.name} ${p.brand} ${p.category} ${p.description}`;
                        const pEmbed = await getEmbedding(bText);
                        return {
                            product: p,
                            score: cosineSimilarity(queryEmbedding, pEmbed) * 100
                        };
                    })
                );
            }
        } catch (err) {
            // Severe Vector failure
            console.error('Vector processing failed, cascading to soft NLP retrieval', err);
            // Simulate retrieval for hybrid path continuation
            matchedProducts = mockProducts.map(p => ({ product: p, score: 30 }));
        }

        // Step 5: Advanced Custom Reasoning Scoring (Soft filtering)
        matchedProducts.forEach(match => {
            // Add price score proximity
            match.score += processPriceScore(match.product.price, analysis.signals.budget);
            // Popularity boost
            match.score += match.product.popularity / 10;
        });

        // Step 5b: Hard price filter — ONLY when user gave explicit numbers (e.g. "under 15000")
        if (analysis.signals.budget && analysis.signals.budgetIsHard) {
            const [min, max] = analysis.signals.budget;
            const hardFiltered = matchedProducts.filter(
                m => m.product.price >= min && m.product.price <= max
            );
            // Only apply hard filter if it leaves us with results; otherwise keep soft-scored list
            if (hardFiltered.length > 0) {
                matchedProducts = hardFiltered;
            }
        }

        // Rank by final composite score
        matchedProducts.sort((a, b) => b.score - a.score);

        // Take top 3 confident matches
        const finalProducts = matchedProducts.filter(m => m.score > 15).slice(0, 3).map(m => m.product);

        // Step 6: Response Builder (Dynamic, Non-LLM)
        let responseText = dynamicResponseBuilder(
            analysis.signals.isGreeting,
            analysis.signals.isRefine,
            finalProducts.length,
            formatProductList(finalProducts, analysis.signals)
        );

        // Step 7: Fallback to Gemma if the custom engine completely crashed or has zero confidence
        let usedGeminiFallback = false;
        if (finalProducts.length === 0 && !analysis.signals.isGreeting && process.env.GEMINI_API_KEY) {
            try {
                // Parallelize category fetching and AI initialization
                const [catRes, dynamicGenAI] = await Promise.all([
                    isSupabaseConfigured()
                        ? supabase.from('products').select('category').limit(100) // Limit scan for speed
                        : Promise.resolve({ data: null }),
                    Promise.resolve(new GoogleGenerativeAI(process.env.GEMINI_API_KEY))
                ]);

                let availableCategories = ['Skin Care', 'Clothing', 'Shoes', 'Electronics'];
                if (catRes.data) {
                    const found = Array.from(new Set(catRes.data.map(c => c.category))).filter(Boolean);
                    if (found.length > 0) availableCategories = found as string[];
                }

                const model = dynamicGenAI.getGenerativeModel({
                    model: 'gemini-1.5-flash', // Flash supports powerful Search Grounding
                    tools: [{ googleSearchRetrieval: {} }] as any
                });

                const prompt = `You are the MALL AI Expert. A user is asking about: "${message}"
You have access to Google Search to perform "Quick Research" on products, brands, or categories mentioned.

Available Categories in Store: ${availableCategories.join(', ')}

Your Goal:
1. Perform a quick research on the product or brand if needed.
2. provide a detailed, expert-level response grounded in facts.
3. If relevant, providing a CLICKABLE link: [Browse Category Name](/shop?category=categoryname).

Respond warmly and professionally. Keep it under 4 sentences unless the user asked for technical specs.`;

                const res = await model.generateContent(prompt);
                const geminiText = res.response.text();
                responseText = `${geminiText.trim()}\n\n[Research Grounded by Google Search]`;
                usedGeminiFallback = true;
            } catch (e) {
                console.error('Gemma fallback failed:', e);
                responseText = "I'm having a bit of trouble finding that right now. Feel free to browse our full catalog!";
            }
        }

        // 📊 SEARCH FEEDBACK: Log every search for analytics
        logSearchFeedback(
            message,
            finalProducts.length,
            finalProducts[0]?.id,
            sessionId
        );

        // Save memory
        memoryCache[sessionId].lastIntents.push(analysis.intent);

        return NextResponse.json({
            message: responseText,
            products: finalProducts,
            meta: {
                intent: analysis.intent,
                confidence: analysis.score,
                usedGeminiFallback,
            }
        });

    } catch (err) {
        console.error('Core routing constraint failure:', err);
        return NextResponse.json(
            { message: "A critical system error occurred in the logic pipeline.", products: [] },
            { status: 500 }
        );
    }
}
