import { NextRequest, NextResponse } from 'next/server';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function POST(req: NextRequest) {
    try {
        const { product_id, event_type, session_id } = await req.json();

        if (!product_id || !event_type) {
            return NextResponse.json({ error: 'product_id and event_type required' }, { status: 400 });
        }

        const validEvents = ['view', 'click', 'favorite', 'cart', 'purchase'];
        if (!validEvents.includes(event_type)) {
            return NextResponse.json({ error: `event_type must be one of: ${validEvents.join(', ')}` }, { status: 400 });
        }

        if (!SUPABASE_URL || !SUPABASE_KEY) {
            // Silently skip if no Supabase — don't break the UX
            return NextResponse.json({ tracked: false, reason: 'no-db' });
        }

        const res = await fetch(`${SUPABASE_URL}/rest/v1/product_interactions`, {
            method: 'POST',
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=minimal',
            },
            body: JSON.stringify({
                product_id,
                event_type,
                session_id: session_id || 'anonymous',
            }),
        });

        if (!res.ok) {
            const text = await res.text();
            console.error('Tracking insert failed:', text);
            return NextResponse.json({ tracked: false, reason: text });
        }

        return NextResponse.json({ tracked: true });
    } catch (err) {
        console.error('Tracking error:', err);
        return NextResponse.json({ tracked: false }, { status: 500 });
    }
}
