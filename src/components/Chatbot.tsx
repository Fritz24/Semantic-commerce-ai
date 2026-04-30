'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChatMessage, Product } from '@/types';
import { useTracker } from '@/hooks/useTracker';

const greetings = [
    "Hey there! 👋 I'm your shopping assistant. Ask me anything — like \"I need something for the beach\" or \"show me affordable skincare\"!",
    "Hi! 🌟 Welcome to MALL! I can help you find the perfect products. Try asking me about occasions, budgets, or categories!",
    "Hello! ✨ I'm here to help you discover amazing products. What are you looking for today?",
];

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (isOpen && messages.length === 0) {
            const greeting = greetings[Math.floor(Math.random() * greetings.length)];
            setMessages([{
                id: 'greeting',
                role: 'bot',
                content: greeting,
                timestamp: new Date(),
            }]);
        }
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 200);
        }
    }, [isOpen]);

    const handleSend = async () => {
        const text = input.trim();
        if (!text || isTyping) return;

        const userMsg: ChatMessage = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: text,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text }),
            });

            const data = await res.json();

            const botMsg: ChatMessage = {
                id: `bot-${Date.now()}`,
                role: 'bot',
                content: data.message || 'Sorry, something went wrong. Please try again!',
                products: data.products || [],
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, botMsg]);
        } catch {
            setMessages((prev) => [...prev, {
                id: `bot-${Date.now()}`,
                role: 'bot',
                content: "Oops! I'm having trouble connecting right now. Please try again in a moment. 😅",
                timestamp: new Date(),
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <>
            {/* ── Floating Button ──────────────────────── */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[var(--foreground)] text-white shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-300"
                aria-label="Toggle chat"
            >
                {isOpen ? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                )}
            </button>

            {/* ── Chat Window ──────────────────────────── */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[540px] max-h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-2xl border border-[var(--border)] flex flex-col overflow-hidden animate-slide-up">
                    {/* Header */}
                    <div className="px-5 py-4 border-b border-[var(--border)] bg-gradient-to-r from-[#dbeef5] to-[#a8d5e2]">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[var(--foreground)] flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-sm">MALL Assistant</h3>
                                <p className="text-xs text-[var(--foreground)]/60">AI-powered shopping help</p>
                            </div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div
                                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'user'
                                        ? 'bg-[var(--foreground)] text-white rounded-br-md'
                                        : 'bg-[var(--muted)] text-[var(--foreground)] rounded-bl-md'
                                        }`}
                                >
                                    {/* Parse markdown (Links and Bold) */}
                                    {msg.content.split('\n').map((line, i) => (
                                        <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
                                            {line.split(/(\[.+?\]\(.+?\))|(\*\*.+?\*\*)|(\*[^*]+\*)/g).filter(Boolean).map((part, j) => {
                                                // 1. Link pattern: [Text](URL)
                                                const linkMatch = part.match(/\[(.+?)\]\((.+?)\)/);
                                                if (linkMatch) {
                                                    return (
                                                        <Link
                                                            key={j}
                                                            href={linkMatch[2]}
                                                            className={`${msg.role === 'user' ? 'text-white bg-white/10' : 'text-blue-600 bg-blue-50'} hover:underline font-semibold underline-offset-2 px-1.5 py-0.5 rounded inline-flex items-center gap-1`}
                                                        >
                                                            {linkMatch[1]}
                                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                            </svg>
                                                        </Link>
                                                    );
                                                }
                                                // 2. Bold pattern: **Text**
                                                if (part.startsWith('**') && part.endsWith('**')) {
                                                    return (
                                                        <strong key={j} className={`font-semibold ${msg.role === 'user' ? 'text-white' : 'text-[var(--foreground)]'}`}>
                                                            {part.slice(2, -2)}
                                                        </strong>
                                                    );
                                                }
                                                // 3. Italic pattern: *Text*
                                                if (part.startsWith('*') && part.endsWith('*')) {
                                                    return (
                                                        <em key={j} className="italic opacity-90">
                                                            {part.slice(1, -1)}
                                                        </em>
                                                    );
                                                }
                                                // 4. Plain text
                                                return <span key={j}>{part}</span>;
                                            })}
                                        </p>
                                    ))}

                                    {/* Product cards */}
                                    {msg.products && msg.products.length > 0 && (
                                        <div className="mt-3 space-y-2">
                                            {msg.products.map((product) => (
                                                <ChatProductCard key={product.id} product={product} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* Typing indicator */}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-[var(--muted)] rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-[var(--muted-foreground)]/40" style={{ animation: 'pulse-dot 1.2s infinite 0ms' }} />
                                    <span className="w-2 h-2 rounded-full bg-[var(--muted-foreground)]/40" style={{ animation: 'pulse-dot 1.2s infinite 200ms' }} />
                                    <span className="w-2 h-2 rounded-full bg-[var(--muted-foreground)]/40" style={{ animation: 'pulse-dot 1.2s infinite 400ms' }} />
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-3 border-t border-[var(--border)]">
                        <div className="flex items-center gap-2 bg-[var(--muted)] rounded-xl px-3 py-2">
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Ask me anything about products..."
                                className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted-foreground)]/50"
                            />
                            <button
                                onClick={handleSend}
                                disabled={!input.trim()}
                                className="w-8 h-8 rounded-lg bg-[var(--foreground)] text-white flex items-center justify-center disabled:opacity-30 hover:bg-[var(--foreground)]/80 transition-all"
                                aria-label="Send"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19V5m0 0l-7 7m7-7l7 7" />
                                </svg>
                            </button>
                        </div>
                        <p className="text-center text-[9px] text-[var(--muted-foreground)]/50 mt-2">
                            Powered by local AI · No data sent to external servers
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}

function ChatProductCard({ product }: { product: Product }) {
    const { track } = useTracker();
    const [isFav, setIsFav] = useState(false);
    const [inCart, setInCart] = useState(false);

    const handleFavorite = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsFav(!isFav);
        if (!isFav) track(product.id, 'favorite');
    };

    const handleCart = (e: React.MouseEvent) => {
        e.stopPropagation();
        setInCart(!inCart);
        if (!inCart) track(product.id, 'cart');
    };

    const handleClick = () => {
        track(product.id, 'click');
    };

    // Tracking view
    useEffect(() => {
        track(product.id, 'view');
    }, [product.id, track]);

    return (
        <div
            onClick={handleClick}
            className="group flex items-center justify-between p-2.5 rounded-xl bg-white border border-[var(--border)] hover:shadow-md transition-all cursor-pointer hover:-translate-y-0.5"
        >
            <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-lg flex-shrink-0 flex items-center justify-center bg-gray-100 overflow-hidden">
                    {product.image_url && !product.image_url.startsWith('/products/') ? (
                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-xl">🛍️</span>
                    )}
                </div>
                <div className="flex-1 min-w-0 pr-2">
                    <p className="text-xs font-semibold truncate text-[var(--foreground)]">{product.name}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)] truncate flex items-center gap-1">
                        <span>{product.category} · {product.brand}</span>
                        {product.color && (
                            <span className="flex gap-0.5 ml-1">
                                {product.color.split(',').filter(Boolean).map(c => (
                                    <span key={c.trim()} className="w-2.5 h-2.5 rounded-full border border-gray-200" style={{ backgroundColor: c.trim() }} />
                                ))}
                            </span>
                        )}
                    </p>
                    <p className="text-[11px] font-bold text-[var(--foreground)] mt-0.5">{product.price.toLocaleString()} FCFA</p>
                </div>
            </div>

            {/* Quick Actions (Cart & Favorite) inside chat! */}
            <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity pr-1">
                <button
                    onClick={handleFavorite}
                    className={`p-1 rounded-md transition-all ${isFav ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-red-500 hover:bg-gray-100'}`}
                >
                    <svg className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                </button>
                <button
                    onClick={handleCart}
                    className={`p-1 rounded-md transition-all ${inCart ? 'text-green-600 bg-green-50' : 'text-gray-400 hover:text-green-600 hover:bg-gray-100'}`}
                >
                    <svg className="w-3.5 h-3.5" fill={inCart ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
