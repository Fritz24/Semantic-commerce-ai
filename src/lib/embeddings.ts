import { pipeline, type FeatureExtractionPipeline } from '@xenova/transformers';

let extractor: FeatureExtractionPipeline | null = null;
let loading = false;
let available = true; // Track if the model is reachable
const waiters: Array<(pipe: FeatureExtractionPipeline) => void> = [];

/**
 * Lazily load the sentence-transformer model (server-side).
 * The model (~23 MB) is downloaded once and cached.
 */
async function getExtractor(): Promise<FeatureExtractionPipeline> {
    if (!available) throw new Error('Embedding model is currently unavailable');
    if (extractor) return extractor;

    if (loading) {
        return new Promise<FeatureExtractionPipeline>((resolve) => {
            waiters.push(resolve);
        });
    }

    loading = true;
    console.log('🔄 Loading embedding model (all-MiniLM-L6-v2)...');

    try {
        // Create a promise that rejects after 15 seconds
        const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Embedding model load timed out')), 15000)
        );

        // Race the pipeline loading against the timeout
        extractor = await Promise.race([
            pipeline(
                'feature-extraction',
                'Xenova/all-MiniLM-L6-v2',
                { quantized: true }
            ),
            timeoutPromise
        ]);

        console.log('✅ Embedding model loaded');
    } catch (err) {
        console.error('❌ Failed to load embedding model:', err);
        available = false; // Disable future attempts
        loading = false;
        throw err;
    }

    loading = false;

    // Resolve any waiting callers
    waiters.forEach((resolve) => resolve(extractor!));
    waiters.length = 0;

    return extractor;
}

/**
 * Generate a 384-dimensional embedding for the given text.
 */
export async function getEmbedding(text: string): Promise<number[]> {
    const ext = await getExtractor();
    const output = await ext(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data as Float32Array);
}

/**
 * Compute cosine similarity between two vectors.
 * Both vectors are expected to be normalized (unit length),
 * so cosine similarity = dot product.
 */
export function cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;
    let dot = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
    }
    return dot;
}

/**
 * Build a rich text string from product fields for better embeddings (Universal semantic structure).
 */
export function buildEmbeddingText(product: any): string {
    return `
    ${product.name} ${product.name}
    ${product.brand || ''} ${product.brand || ''}
    ${product.category || ''}
    ${product.color || ''}
    ${product.style || ''}
    ${product.description || ''}
    ${JSON.stringify(product.attributes || {})}
    `.trim();
}
