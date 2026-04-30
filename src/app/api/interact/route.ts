import { NextRequest, NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export async function POST(req: NextRequest) {
    try {
        const { productId, eventType } = await req.json();
        const sessionId = req.headers.get('x-forwarded-for') || 'local-session';

        if (!productId || !eventType) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
        }

        // Validate event type
        const validEvents = ['view', 'click', 'favorite', 'cart', 'purchase'];
        if (!validEvents.includes(eventType)) {
            return NextResponse.json({ error: 'Invalid event type' }, { status: 400 });
        }

        if (isSupabaseConfigured()) {
            const { error } = await supabase
                .from('product_interactions')
                .insert({
                    product_id: productId,
                    event_type: eventType,
                    session_id: sessionId
                });

            if (error) {
                console.error('Supabase interaction error:', error);
                // Continue anyway to avoid blocking UI
            }
        }

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error('Interaction logging failure:', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
