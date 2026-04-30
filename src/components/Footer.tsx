'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export default function Footer() {
    const [categories, setCategories] = useState<string[]>(['Skin Care', 'Clothing', 'Shoes', 'Electronics']);

    useEffect(() => {
        const fetchCategories = async () => {
            if (!SUPABASE_URL || !SUPABASE_KEY || SUPABASE_URL === 'your-supabase-url-here') return;
            try {
                const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=category`, {
                    headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    const uniqueCats = Array.from(new Set(data.map((p: any) => p.category))).filter(Boolean);
                    if (uniqueCats.length > 0) setCategories(uniqueCats as string[]);
                }
            } catch (err) {
                console.warn('Footer categories fetch failed');
            }
        };
        fetchCategories();
    }, []);

    return (
        <footer className="border-t border-[var(--border)] bg-white">
            <div className="mx-auto max-w-7xl px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
                    {/* Brand */}
                    <div className="md:col-span-1">
                        <Link href="/" className="text-xl font-bold tracking-[0.25em] uppercase">
                            MALL
                        </Link>
                        <p className="mt-3 text-sm text-[var(--muted-foreground)] leading-relaxed">
                            MALL: Your global destination for diverse products and lifestyle essentials.
                        </p>
                    </div>

                    {/* Shop */}
                    <div>
                        <h4 className="font-semibold text-sm mb-4">Shop</h4>
                        <ul className="space-y-2.5">
                            {categories.slice(0, 5).map((item) => (
                                <li key={item}>
                                    <Link href={`/shop?category=${item.toLowerCase()}`} className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors capitalize">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="font-semibold text-sm mb-4">Company</h4>
                        <ul className="space-y-2.5">
                            {['About Us', 'Sustainability', 'Careers', 'Press'].map((item) => (
                                <li key={item}>
                                    <Link href="#" className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="font-semibold text-sm mb-4">Support</h4>
                        <ul className="space-y-2.5">
                            {['FAQ', 'Shipping', 'Returns', 'Contact'].map((item) => (
                                <li key={item}>
                                    <Link href="#" className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="mt-12 pt-8 border-t border-[var(--border)] flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4 text-sm text-[var(--muted-foreground)]">
                        <span>© 2026 MALL</span>
                        <span>·</span>
                        <span>Privacy Policy</span>
                        <span>·</span>
                        <span>Terms of Service</span>
                    </div>

                    {/* Social icons */}
                    <div className="flex items-center gap-3">
                        {['instagram', 'facebook', 'youtube'].map((social) => (
                            <a
                                key={social}
                                href="#"
                                className="w-9 h-9 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--foreground)] transition-all"
                                aria-label={social}
                            >
                                {social === 'instagram' && (
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                                    </svg>
                                )}
                                {social === 'facebook' && (
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                    </svg>
                                )}
                                {social === 'youtube' && (
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                    </svg>
                                )}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
