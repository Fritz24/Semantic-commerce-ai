'use client';

import Link from 'next/link';

/* ── SVG Product Shapes ──────────────────────────── */
function BottleSVG({ color1, color2, className }: { color1: string; color2: string; className?: string }) {
    return (
        <svg viewBox="0 0 60 140" className={className} fill="none">
            <defs>
                <linearGradient id={`bg-${color1}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color1} />
                    <stop offset="100%" stopColor={color2} />
                </linearGradient>
            </defs>
            {/* Cap */}
            <rect x="22" y="2" width="16" height="14" rx="3" fill={color1} opacity="0.9" />
            {/* Neck */}
            <rect x="24" y="16" width="12" height="10" rx="2" fill={color1} opacity="0.7" />
            {/* Body */}
            <rect x="10" y="26" width="40" height="100" rx="8" fill={`url(#bg-${color1})`} />
            {/* Label area */}
            <rect x="14" y="50" width="32" height="30" rx="4" fill="white" opacity="0.25" />
            {/* Shine */}
            <rect x="14" y="28" width="6" height="40" rx="3" fill="white" opacity="0.15" />
        </svg>
    );
}

function TubeSVG({ color1, color2, className }: { color1: string; color2: string; className?: string }) {
    return (
        <svg viewBox="0 0 50 130" className={className} fill="none">
            <defs>
                <linearGradient id={`tb-${color1}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color1} />
                    <stop offset="100%" stopColor={color2} />
                </linearGradient>
            </defs>
            {/* Cap */}
            <rect x="15" y="0" width="20" height="12" rx="4" fill={color1} opacity="0.85" />
            {/* Body */}
            <path d="M8 12 L42 12 L44 110 Q44 125 25 125 Q6 125 6 110 Z" fill={`url(#tb-${color1})`} />
            {/* Label */}
            <rect x="12" y="40" width="26" height="36" rx="4" fill="white" opacity="0.22" />
            {/* Shine */}
            <rect x="12" y="14" width="5" height="50" rx="2.5" fill="white" opacity="0.13" />
        </svg>
    );
}

function JarSVG({ color1, color2, className }: { color1: string; color2: string; className?: string }) {
    return (
        <svg viewBox="0 0 90 80" className={className} fill="none">
            <defs>
                <linearGradient id={`jr-${color1}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color1} />
                    <stop offset="100%" stopColor={color2} />
                </linearGradient>
            </defs>
            {/* Lid */}
            <rect x="5" y="0" width="80" height="22" rx="10" fill={color2} opacity="0.7" />
            {/* Body */}
            <rect x="3" y="22" width="84" height="50" rx="12" fill={`url(#jr-${color1})`} />
            {/* Label */}
            <rect x="20" y="32" width="50" height="18" rx="4" fill="white" opacity="0.2" />
            {/* Shine */}
            <rect x="10" y="24" width="8" height="30" rx="4" fill="white" opacity="0.12" />
        </svg>
    );
}

function PumpSVG({ color1, color2, className }: { color1: string; color2: string; className?: string }) {
    return (
        <svg viewBox="0 0 60 150" className={className} fill="none">
            <defs>
                <linearGradient id={`pm-${color1}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color1} />
                    <stop offset="100%" stopColor={color2} />
                </linearGradient>
            </defs>
            {/* Pump head */}
            <rect x="12" y="0" width="20" height="6" rx="2" fill={color1} opacity="0.8" />
            {/* Pump stem */}
            <rect x="27" y="6" width="6" height="20" rx="1" fill={color1} opacity="0.6" />
            {/* Collar */}
            <rect x="18" y="26" width="24" height="8" rx="3" fill={color1} opacity="0.75" />
            {/* Body */}
            <rect x="8" y="34" width="44" height="100" rx="10" fill={`url(#pm-${color1})`} />
            {/* Label */}
            <rect x="14" y="55" width="32" height="35" rx="4" fill="white" opacity="0.22" />
            {/* Shine */}
            <rect x="12" y="36" width="6" height="45" rx="3" fill="white" opacity="0.14" />
        </svg>
    );
}

const categoryCards = [
    {
        label: 'skin',
        products: (
            <div className="flex items-end justify-center gap-2 h-full pb-3">
                <TubeSVG color1="#f48fb1" color2="#ec407a" className="h-24 drop-shadow-lg" />
                <BottleSVG color1="#ef9a9a" color2="#e57373" className="h-28 drop-shadow-lg" />
                <TubeSVG color1="#f8bbd0" color2="#f06292" className="h-20 drop-shadow-lg" />
            </div>
        ),
    },
    {
        label: 'hand',
        products: (
            <div className="flex items-end justify-center gap-3 h-full pb-3">
                <TubeSVG color1="#90caf9" color2="#64b5f6" className="h-24 drop-shadow-lg" />
                <BottleSVG color1="#82b1ff" color2="#448aff" className="h-28 drop-shadow-lg" />
            </div>
        ),
    },
    {
        label: 'body',
        products: (
            <div className="flex items-end justify-center gap-2 h-full pb-3">
                <PumpSVG color1="#80cbc4" color2="#4db6ac" className="h-28 drop-shadow-lg" />
                <JarSVG color1="#b2dfdb" color2="#80cbc4" className="w-16 drop-shadow-lg" />
            </div>
        ),
    },
    {
        label: 'toothpaste',
        products: (
            <div className="flex items-end justify-center gap-2 h-full pb-3">
                <TubeSVG color1="#a5d6a7" color2="#66bb6a" className="h-24 drop-shadow-lg" />
                <TubeSVG color1="#c8e6c9" color2="#81c784" className="h-20 drop-shadow-lg" />
            </div>
        ),
    },
];

const pressLogos = ['VANITY FAIR', 'ICON', 'ELLE', 'GQ', 'Monocle', 'WGSN', 'VOGUE', 'TATLER'];

export default function HeroSection() {
    return (
        <div className="animate-fade-in">
            {/* ── Hero Banner ─────────────────────────────── */}
            <section className="relative mx-4 mt-3 rounded-[var(--radius-lg)] overflow-hidden" style={{ minHeight: '520px' }}>
                {/* Background — lifestyle blue gradient with subtle pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#b8dce8] via-[#8ec5d6] to-[#5ba4c9]">
                    {/* Decorative soft circles */}
                    <div className="absolute top-10 right-[20%] w-64 h-64 rounded-full bg-white/10 blur-3xl" />
                    <div className="absolute bottom-10 left-[10%] w-48 h-48 rounded-full bg-white/8 blur-2xl" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/8 to-transparent" />
                </div>

                {/* Floating product bottles in the background */}
                <div className="absolute inset-0 z-[1] pointer-events-none overflow-hidden">
                    <div className="absolute top-[15%] right-[8%] opacity-25 rotate-[-12deg]">
                        <BottleSVG color1="#ffffff" color2="#e0e0e0" className="h-40" />
                    </div>
                    <div className="absolute top-[25%] right-[25%] opacity-20 rotate-[8deg]">
                        <PumpSVG color1="#ffffff" color2="#e0e0e0" className="h-36" />
                    </div>
                    <div className="absolute bottom-[10%] right-[15%] opacity-15 rotate-[-5deg]">
                        <TubeSVG color1="#ffffff" color2="#e0e0e0" className="h-32" />
                    </div>
                </div>

                {/* Content overlay */}
                <div className="relative z-10 flex flex-col md:flex-row items-stretch h-full min-h-[520px]">
                    {/* Left text */}
                    <div className="flex-1 flex flex-col justify-end p-8 md:p-12">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.05] tracking-tight mb-8 drop-shadow-sm">
                            YOUR DAILY<br />
                            ADVENTURE<br />
                            PARTNERS
                        </h1>

                        {/* Mini product callout */}
                        <div className="glass inline-flex items-center gap-3 rounded-2xl px-5 py-4 max-w-xs shadow-lg">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f8bbd0] to-[#f48fb1] flex items-center justify-center shadow-inner">
                                <TubeSVG color1="#ffffff" color2="#f5f5f5" className="h-8" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-[var(--foreground)]">Hand Creams</p>
                                <p className="text-[11px] text-[var(--muted-foreground)] leading-snug">Transform your hands into silky smooth adventure-ready companions</p>
                            </div>
                        </div>
                    </div>

                    {/* Right featured card */}
                    <div className="flex-1 flex items-start justify-end p-6 md:p-10">
                        <div className="glass rounded-2xl p-6 max-w-xs w-full shadow-xl">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-[0.15em] font-semibold">Best Seller</span>
                                <Link href="/shop" className="w-8 h-8 rounded-lg bg-[var(--foreground)] flex items-center justify-center hover:scale-105 transition-transform">
                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7v10" />
                                    </svg>
                                </Link>
                            </div>

                            <h3 className="font-bold text-xl leading-tight mb-4">
                                Hand Cream<br />Fig Fizz
                            </h3>

                            {/* Product image row */}
                            <div className="flex items-end gap-2 mb-4 bg-gradient-to-br from-[#e8f4f8] to-[#d4edf5] rounded-xl p-4 h-24">
                                <BottleSVG color1="#8ec5d6" color2="#5ba4c9" className="h-16 drop-shadow-md" />
                                <JarSVG color1="#b8dce8" color2="#8ec5d6" className="w-14 drop-shadow-md" />
                                <TubeSVG color1="#a8d5e2" color2="#7ec8d9" className="h-14 drop-shadow-md" />
                            </div>

                            {/* Category pills */}
                            <div className="flex flex-wrap gap-1.5">
                                {['Aesthetic', 'Skin', 'Clean'].map((pill) => (
                                    <span key={pill} className="text-[10px] px-3 py-1.5 rounded-full bg-[var(--muted)] text-[var(--foreground)] font-medium">
                                        {pill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Press Strip ─────────────────────────────── */}
            <section className="py-8 border-b border-[var(--border)]">
                <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-center gap-x-10 gap-y-3 px-6">
                    {pressLogos.map((logo) => (
                        <span key={logo} className="text-[13px] font-semibold tracking-[0.2em] text-[#c0c0c0] uppercase select-none">
                            {logo}
                        </span>
                    ))}
                </div>
            </section>

            {/* ── Category Grid ───────────────────────────── */}
            <section className="py-16 px-6">
                <div className="mx-auto max-w-6xl grid grid-cols-2 md:grid-cols-4 gap-4">
                    {categoryCards.map((cat, idx) => (
                        <Link
                            key={cat.label}
                            href={`/shop?category=${cat.label}`}
                            className="group relative rounded-[var(--radius)] overflow-hidden bg-white border border-[var(--border-light)] transition-all duration-500 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up"
                            style={{ animationDelay: `${idx * 100}ms` }}
                        >
                            {/* Category header */}
                            <div className="flex items-center justify-between px-5 pt-5">
                                <span className="text-sm font-semibold text-[var(--foreground)]">[{cat.label}]</span>
                                <div className="w-7 h-7 rounded-lg bg-[var(--muted)] flex items-center justify-center group-hover:bg-[var(--foreground)] group-hover:text-white transition-all duration-300">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7v10" />
                                    </svg>
                                </div>
                            </div>

                            {/* Product visuals area */}
                            <div className="mt-4 mx-4 mb-5 h-44 rounded-xl bg-gradient-to-b from-[#f9fafb] to-[#f3f4f6] flex items-end justify-center overflow-hidden">
                                {cat.products}
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ── Brand Mission ───────────────────────────── */}
            <section className="py-20 px-6 bg-[var(--muted)]">
                <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                    <div>
                        <p className="text-sm italic text-[var(--muted-foreground)] mb-5">Brand mission</p>
                        <h2 className="text-3xl md:text-[2.6rem] font-bold leading-[1.15] tracking-tight">
                            Building a better future for the planet and humanity
                        </h2>
                    </div>
                    <div>
                        <p className="text-[var(--muted-foreground)] leading-[1.75] mb-8 text-[15px]">
                            <span className="font-semibold text-[var(--foreground)]">MALL is a modern multi-product</span> store that wants to build a
                            better future for the planet and humanity. Our aim is to celebrate the pleasure of self-care through a disruptive
                            approach where sustainability and effectiveness meet style.
                        </p>
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--foreground)] px-7 py-3 text-sm font-semibold hover:bg-[var(--foreground)] hover:text-white transition-all duration-300"
                        >
                            Learn more
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── Featured Bundle ─────────────────────────── */}
            <section className="relative py-24 px-6 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#d4edf5] via-[#a8d5e2] to-[#7ec8d9]" />
                {/* Decorative blurs */}
                <div className="absolute top-0 right-[30%] w-72 h-72 rounded-full bg-white/10 blur-3xl" />
                <div className="absolute bottom-0 left-[20%] w-56 h-56 rounded-full bg-white/8 blur-2xl" />

                <div className="relative z-10 mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-[var(--foreground)]/50 mb-2 font-semibold">Bundle · Save 20%</p>
                        <h2 className="text-4xl md:text-5xl font-bold leading-[1.1] mb-5">
                            Full Skin Care<br />Routine
                        </h2>
                        <p className="text-3xl font-bold mb-8">22.500 FCFA</p>
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--foreground)] px-7 py-3.5 text-sm font-semibold hover:bg-[var(--foreground)] hover:text-white transition-all duration-300"
                        >
                            Buy now
                        </Link>
                    </div>

                    {/* Product display */}
                    <div className="flex items-end justify-center gap-5">
                        <div className="relative group">
                            <div className="absolute inset-0 bg-white/10 rounded-2xl blur-xl scale-110" />
                            <div className="relative bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-4 shadow-lg">
                                <PumpSVG color1="#80cbc4" color2="#4db6ac" className="h-32 drop-shadow-xl" />
                            </div>
                            <p className="text-center text-[10px] font-medium text-[var(--foreground)]/60 mt-2">Face Cleanser</p>
                        </div>

                        <div className="relative group -mt-6">
                            <div className="absolute inset-0 bg-white/10 rounded-2xl blur-xl scale-110" />
                            <div className="relative bg-white/30 backdrop-blur-sm border border-white/40 rounded-2xl p-5 shadow-xl">
                                <BottleSVG color1="#5ba4c9" color2="#3d8db3" className="h-36 drop-shadow-xl" />
                            </div>
                            <p className="text-center text-[10px] font-medium text-[var(--foreground)]/60 mt-2">Face Serum</p>
                        </div>

                        <div className="relative group">
                            <div className="absolute inset-0 bg-white/10 rounded-2xl blur-xl scale-110" />
                            <div className="relative bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-4 shadow-lg">
                                <JarSVG color1="#a8d5e2" color2="#7ec8d9" className="w-20 drop-shadow-xl" />
                            </div>
                            <p className="text-center text-[10px] font-medium text-[var(--foreground)]/60 mt-2">Moisturizer</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
