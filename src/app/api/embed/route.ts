import { NextRequest, NextResponse } from 'next/server';
import { getEmbedding, buildEmbeddingText } from '@/lib/embeddings';

/**
 * POST /api/embed
 * Generate a 384-dim embedding from text or product fields.
 *
 * Body: { text: string } OR { name, description, category?, occasion?, style?, color? }
 * Returns: { embedding: number[], dimensions: number }
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        let text: string;

        if (body.text) {
            text = body.text;
        } else if (body.name && body.description) {
            text = buildEmbeddingText(body);
        } else {
            return NextResponse.json(
                { error: 'Provide either "text" or product fields (name, description).' },
                { status: 400 }
            );
        }

        const embedding = await getEmbedding(text);

        return NextResponse.json({
            embedding,
            dimensions: embedding.length,
        });
    } catch (error) {
        console.error('Embedding error:', error);
        return NextResponse.json(
            { error: 'Failed to generate embedding. ' + (error as Error).message },
            { status: 500 }
        );
    }
}
