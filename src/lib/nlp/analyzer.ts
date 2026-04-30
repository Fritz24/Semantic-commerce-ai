// @ts-nocheck
import { NlpManager } from 'node-nlp';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const isDbConfigured = !!(SUPABASE_URL && SUPABASE_KEY && SUPABASE_URL !== 'your-supabase-url-here');

// Global cache for the NLP manager so it isn't rebuilt on every hot-reload
let manager = global.nlpManager;

if (!manager) {
    manager = new NlpManager({ languages: ['en'], forceNER: true, autoSave: false });

    /** ── Static Training Corpus for Intents ────────────────────── **/
    // NOTE: The NLP model is trained ONLY on this curated corpus.
    // User text is analyzed for temporary signals but NEVER stored
    // or used to modify long-term NLP behavior.

    const greetings = [
        'hello', 'hi', 'hey', 'good morning', 'good afternoon',
        'whats up', 'salut', 'bonjour', 'yo', 'greetings',
        'good evening', 'howdy',
    ];
    greetings.forEach(g => manager.addDocument('en', g, 'greetings.hello'));

    const searches = [
        'i need', 'looking for', 'find me', 'show me', 'i want',
        'what about', 'do you have', 'can you find', 'recommend me',
        'suggest something', 'any good', 'help me find', 'search for',
        'i am searching for', 'give me options for',
    ];
    searches.forEach(q => manager.addDocument('en', q, 'product.search'));

    const comparisons = [
        'what about cheaper', 'anything else', 'show me more',
        'something similar', 'alternatives', 'other options',
        'what about something different', 'more like this',
    ];
    comparisons.forEach(q => manager.addDocument('en', q, 'product.refine'));

    const thanks = [
        'thanks', 'thank you', 'merci', 'thx', 'appreciate it',
        'that helps', 'perfect', 'great', 'awesome',
    ];
    thanks.forEach(q => manager.addDocument('en', q, 'conversation.thanks'));

    // Train on static corpus only
    global.nlpManagerPromise = (async () => {
        await manager.train();
        console.log('✅ NLP Manager trained (static corpus)');
    })();

    global.nlpManager = manager;
}

export interface AnalyzedQuery {
    intent: 'greetings.hello' | 'product.search' | 'product.refine' | 'conversation.thanks' | 'None';
    score: number;
    entities: Record<string, string | number>;
    signals: {
        budget: [number, number] | null;
        budgetIsHard: boolean;
        isGreeting: boolean;
        isRefine: boolean;
        categoryWords: string[];
    };
    enrichedText: string;
}

function extractBudget(query: string): { budget: [number, number] | null; isHard: boolean } {
    const lower = query.toLowerCase();

    // Explicit numerical detection → HARD constraint
    const underMatch = lower.match(/(?:under|less\s*than|below|max\s*of)\s*(\d+(?:\.?\d+)?)\s*(?:fcfa|\$)?/i);
    if (underMatch) return { budget: [0, parseInt(underMatch[1].replace(/\./g, ''))], isHard: true };

    const overMatch = lower.match(/(?:over|more\s*than|above|min\s*of)\s*(\d+(?:\.?\d+)?)\s*(?:fcfa|\$)?/i);
    if (overMatch) return { budget: [parseInt(overMatch[1].replace(/\./g, '')), 999999], isHard: true };

    // Implicit keywords → SOFT constraint (only affects scoring, never excludes)
    if (/cheap|affordable|budget|inexpensive|value|low.?cost/.test(lower)) return { budget: [0, 10000], isHard: false };
    if (/expensive|luxury|premium|high.?end|splurge|best/.test(lower)) return { budget: [20000, 999999], isHard: false };
    if (/mid.?range|moderate|reasonable/.test(lower)) return { budget: [10000, 20000], isHard: false };

    return { budget: null, isHard: false };
}

function extractCategories(query: string): string[] {
    const lower = query.toLowerCase();
    const categories: string[] = [];

    if (/skin|face|facial|complexion/.test(lower)) categories.push('skincare');
    if (/shoes|sneakers|kicks|boots|footwear/.test(lower)) {
        categories.push('shoes');
        categories.push('sneakers'); // Match DB exactly
    }
    if (/electronics|phone|tech|device/.test(lower)) categories.push('electronics');
    if (/clothes|shirt|jeans|fashion|wear/.test(lower)) categories.push('clothing');
    if (/beach|summer|vacation/.test(lower)) categories.push('summer-wear');
    if (/evening|night|bedtime/.test(lower)) categories.push('nighttime-care');

    return categories;
}

export function enrichQuery(query: string, signals: any): string {
    const contextWords = ['shopping', 'products', 'commerce', 'purchase'];

    if (signals.budget && signals.budget[1] <= 10000) contextWords.push('affordable', 'value');
    if (signals.budget && signals.budget[0] >= 20000) contextWords.push('premium', 'high-quality');

    const enriched = `
        ${query}
        Context Tags: ${contextWords.join(', ')}
        Detected Categories: ${signals.categoryWords.join(', ')}
    `.trim();

    return enriched;
}

export async function analyzeQuery(query: string): Promise<AnalyzedQuery> {
    await global.nlpManagerPromise; // ensure it's trained

    const response = await manager.process('en', query);

    const intent = response.intent || 'None';
    const score = response.score || 0;
    const isGreeting = (intent === 'greetings.hello' || intent === 'conversation.thanks') && score > 0.6;
    const isRefine = intent === 'product.refine' && score > 0.5;

    const { budget, isHard } = extractBudget(query);
    const signals = {
        budget,
        budgetIsHard: isHard,
        isGreeting,
        isRefine,
        categoryWords: extractCategories(query)
    };

    return {
        intent: intent as AnalyzedQuery['intent'],
        score,
        entities: response.entities || {},
        signals,
        enrichedText: enrichQuery(query, signals)
    };
}



// Helper: log search feedback
export async function logSearchFeedback(query: string, resultCount: number, topProductId?: string, sessionId?: string) {
    if (!isDbConfigured) return;
    try {
        await fetch(`${SUPABASE_URL}/rest/v1/search_feedback`, {
            method: 'POST',
            headers: {
                'apikey': SUPABASE_KEY!,
                'Authorization': `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=minimal',
            },
            body: JSON.stringify({
                query,
                result_count: resultCount,
                top_product_id: topProductId || null,
                session_id: sessionId || 'anonymous',
            }),
        });
    } catch (e) {
        console.warn('Failed to log search feedback:', e);
    }
}
