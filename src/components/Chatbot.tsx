'use client';

import { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '@/types';

const greetings = [
    "Hey there! 👋 I'm your shopping assistant. Ask me anything — like \"I need something for the beach\" or \"show me affordable skincare\"!",
    "Hi! 🌟 Welcome to HAAN! I can help you find the perfect products. Try asking me about occasions, budgets, or skin types!",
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
                                <h3 className="font-semibold text-sm">HAAN Assistant</h3>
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
                                    {/* Parse bold text */}
                                    {msg.content.split('\n').map((line, i) => (
                                        <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
                                            {line.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
                                                part.startsWith('**') && part.endsWith('**') ? (
                                                    <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong>
                                                ) : (
                                                    <span key={j}>{part}</span>
                                                )
                                            )}
                                        </p>
                                    ))}

                                    {/* Product cards */}
                                    {msg.products && msg.products.length > 0 && (
                                        <div className="mt-3 space-y-2">
                                            {msg.products.map((product) => {
                                                const catColors: Record<string, string> = {
                                                    skin: 'from-[#fce4ec] to-[#f8bbd0]',
                                                    hand: 'from-[#e3f2fd] to-[#bbdefb]',
                                                    body: 'from-[#e0f2f1] to-[#b2dfdb]',
                                                    toothpaste: 'from-[#e8f5e9] to-[#c8e6c9]',
                                                };
                                                const grad = catColors[product.category] || 'from-[#f3e5f5] to-[#e1bee7]';
                                                return (
                                                    <div
                                                        key={product.id}
                                                        className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[var(--border)] hover:shadow-md transition-all cursor-pointer hover:-translate-y-0.5"
                                                    >
                                                        <div className={`w-11 h-11 rounded-lg flex-shrink-0 flex items-center justify-center bg-gradient-to-br ${grad}`}>
                                                            <svg viewBox="0 0 30 60" fill="none" className="h-7">
                                                                <rect x="11" y="1" width="8" height="6" rx="1.5" fill="currentColor" opacity="0.3" />
                                                                <rect x="12" y="7" width="6" height="4" rx="1" fill="currentColor" opacity="0.2" />
                                                                <rect x="5" y="11" width="20" height="44" rx="4" fill="currentColor" opacity="0.25" />
                                                                <rect x="8" y="22" width="14" height="12" rx="2" fill="white" opacity="0.3" />
                                                            </svg>
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-xs font-semibold truncate">{product.name}</p>
                                                            <p className="text-[10px] text-[var(--muted-foreground)]">{product.category} · {product.brand}</p>
                                                        </div>
                                                        <span className="text-xs font-bold text-[var(--accent-dark)]">{product.price.toLocaleString()} FCFA</span>
                                                    </div>
                                                );
                                            })}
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
