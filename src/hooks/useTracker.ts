'use client';

import { useCallback, useRef } from 'react';

// Generate a stable session ID per browser tab
function getSessionId(): string {
    if (typeof window === 'undefined') return 'ssr';
    let sid = sessionStorage.getItem('chatbot_session_id');
    if (!sid) {
        sid = `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        sessionStorage.setItem('chatbot_session_id', sid);
    }
    return sid;
}

type EventType = 'view' | 'click' | 'favorite' | 'cart' | 'purchase';

export function useTracker() {
    // Debounce: prevent duplicate "view" events for the same product within 5s
    const recentEvents = useRef<Set<string>>(new Set());

    const track = useCallback(async (productId: string, eventType: EventType) => {
        const key = `${productId}:${eventType}`;
        if (recentEvents.current.has(key)) return;

        recentEvents.current.add(key);
        setTimeout(() => recentEvents.current.delete(key), 5000);

        try {
            await fetch('/api/track', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    product_id: productId,
                    event_type: eventType,
                    session_id: getSessionId(),
                }),
            });
        } catch {
            // Silently fail — tracking should never block the UX
        }
    }, []);

    return { track };
}
