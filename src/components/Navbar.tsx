'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Catalog' },
    { href: '/admin', label: 'Admin' },
];

export default function Navbar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <header
            className={`sticky z-[100] transition-all duration-700 ease-in-out
                ${scrolled
                    ? 'top-4 mx-4 md:mx-auto max-w-5xl rounded-full glass shadow-xl border border-white/20 h-16'
                    : 'top-0 w-full bg-white/90 backdrop-blur-md border-b border-[var(--border)] h-20'}`}
        >
            <div className="mx-auto flex h-full items-center justify-between transition-all duration-500 px-6 md:px-10">
                {/* Logo */}
                <Link href="/" className="text-xl font-bold tracking-[0.25em] uppercase hover:scale-105 transition-transform">
                    HAAN
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-1 rounded-full bg-[var(--muted)] px-2 py-1">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-300 ${pathname === link.href
                                ? 'bg-white text-[var(--foreground)] shadow-sm'
                                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                                }`}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                {/* Right side */}
                <div className="flex items-center gap-3">
                    {/* Language toggle */}
                    <div className="hidden md:flex items-center gap-1 text-xs font-medium text-[var(--muted-foreground)]">
                        <span className="text-[var(--foreground)]">EN</span>
                        <span>|</span>
                        <span className="cursor-pointer hover:text-[var(--foreground)] transition-colors">FR</span>
                    </div>

                    {/* Icons */}
                    <div className="hidden md:flex items-center gap-2">
                        <button className="p-2 rounded-full hover:bg-[var(--muted)] transition-colors" aria-label="Search">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </button>
                        <button className="p-2 rounded-full hover:bg-[var(--muted)] transition-colors" aria-label="Wishlist">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                        </button>
                        <button className="p-2 rounded-full hover:bg-[var(--muted)] transition-colors relative" aria-label="Cart">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[var(--accent-dark)] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                2
                            </span>
                        </button>
                    </div>

                    {/* Contact Button */}
                    <Link
                        href="/shop"
                        className="hidden md:inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] text-white px-5 py-2.5 text-sm font-medium hover:bg-[var(--foreground)]/90 transition-all duration-300 hover:shadow-lg"
                    >
                        Shop Now
                    </Link>

                    {/* Mobile hamburger */}
                    <button
                        className="md:hidden p-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        aria-label="Menu"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {mobileOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className={`md:hidden animate-slide-up transition-all duration-300 ${scrolled
                        ? 'mt-2 rounded-3xl glass border shadow-xl'
                        : 'border-t border-[var(--border)] bg-white'
                    }`}>
                    <nav className="flex flex-col gap-1 p-4">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileOpen(false)}
                                className={`rounded-xl px-4 py-3 text-sm font-medium transition-all ${pathname === link.href
                                    ? 'bg-[var(--accent-soft)] text-[var(--accent-dark)]'
                                    : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)]'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            )}
        </header>
    );
}
