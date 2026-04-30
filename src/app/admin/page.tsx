'use client';

import { useState, useEffect, useCallback } from 'react';
import { Product } from '@/types';
import { mockProducts } from '@/data/mockProducts';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const isConfigured = !!(SUPABASE_URL && SUPABASE_KEY && SUPABASE_URL !== 'your-supabase-url-here');

const emptyProduct: Omit<Product, 'id'> = {
    name: '',
    description: '',
    category: 'skin',
    price: 0,
    brand: '',
    attributes: {},
    color: '',
    style: '',
    popularity: 50,
    image_url: '',
};

export default function AdminPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<Omit<Product, 'id'>>(emptyProduct);
    const [searchTerm, setSearchTerm] = useState('');
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [generatingDesc, setGeneratingDesc] = useState(false);
    const [embeddingStatus, setEmbeddingStatus] = useState<string>('');
    const [dbMode, setDbMode] = useState<'supabase' | 'mock'>(isConfigured ? 'supabase' : 'mock');

    const [activeTab, setActiveTab] = useState<'products' | 'analytics'>('products');
    const [analyticsData, setAnalyticsData] = useState({ searchFeedback: [], isLoading: false });

    /** 
     * Behavioral Learning Loop:
     * This dashboard now focuses on search analytics (gaps) and interaction patterns.
     * Raw user text absorption has been removed for academic and safety reasons.
     */

    const fetchAnalytics = useCallback(async () => {
        if (dbMode !== 'supabase') return;
        setAnalyticsData(prev => ({ ...prev, isLoading: true }));
        try {
            const feedbackRes = await fetch(`${SUPABASE_URL}/rest/v1/search_feedback?order=created_at.desc&limit=50`, {
                headers: { 'apikey': SUPABASE_KEY!, 'Authorization': `Bearer ${SUPABASE_KEY}` }
            });

            const searchFeedback = feedbackRes.ok ? await feedbackRes.json() : [];

            setAnalyticsData({ searchFeedback, isLoading: false });
        } catch {
            setAnalyticsData(prev => ({ ...prev, isLoading: false }));
        }
    }, [dbMode]);

    useEffect(() => {
        if (activeTab === 'analytics') {
            fetchAnalytics();
        }
    }, [activeTab, fetchAnalytics]);

    const handleGenerateDescription = async () => {
        if (!form.name) return alert('Enter a product name first');
        setGeneratingDesc(true);
        try {
            const res = await fetch('/api/generate-description', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: form.name,
                    category: form.category,
                    brand: form.brand,
                    style: form.style,
                    color: form.color,
                }),
            });
            if (res.ok) {
                const data = await res.json();
                setForm(prev => ({ ...prev, description: data.description }));
            } else {
                alert('Failed to generate description');
            }
        } catch {
            alert('Generation service unavailable');
        } finally {
            setGeneratingDesc(false);
        }
    };

    // Fetch products from Supabase if configured
    const fetchProducts = useCallback(async () => {
        if (dbMode !== 'supabase') return;
        try {
            const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&order=created_at.desc`, {
                headers: {
                    'apikey': SUPABASE_KEY!,
                    'Authorization': `Bearer ${SUPABASE_KEY}`,
                },
            });
            if (res.ok) {
                const data = await res.json();
                setProducts(data);
            } else {
                console.warn('Supabase fetch failed, using mock data');
                setProducts(mockProducts);
                setDbMode('mock');
            }
        } catch {
            console.warn('Supabase unreachable, using mock data');
            setDbMode('mock');
        }
    }, [dbMode]);

    useEffect(() => {
        if (dbMode === 'supabase') {
            fetchProducts();
        } else {
            setProducts(mockProducts);
        }
    }, [fetchProducts, dbMode]);

    const filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleOpen = (product?: Product) => {
        if (product) {
            setEditingId(product.id);
            const { id, ...rest } = product;
            setForm(rest);
        } else {
            setEditingId(null);
            setForm(emptyProduct);
        }
        setIsFormOpen(true);
        setEmbeddingStatus('');
    };

    const handleSave = async () => {
        if (!form.name || !form.description) return;
        setSaving(true);

        try {
            // Step 1: Generate embedding
            setEmbeddingStatus('Generating AI embedding...');
            let embedding: number[] | null = null;

            try {
                const embedRes = await fetch('/api/embed', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: form.name,
                        description: form.description,
                        category: form.category,
                        brand: form.brand,
                        attributes: form.attributes,
                        style: form.style,
                        color: form.color,
                    }),
                });

                if (embedRes.ok) {
                    const embedData = await embedRes.json();
                    embedding = embedData.embedding;
                    setEmbeddingStatus(`✅ Embedding generated (${embedData.dimensions} dimensions)`);
                } else {
                    setEmbeddingStatus('⚠️ Embedding generation failed — saving without embedding');
                }
            } catch {
                setEmbeddingStatus('⚠️ Embedding service unavailable — saving without embedding');
            }

            // Step 2: Save to Supabase or local state
            if (dbMode === 'supabase') {
                setEmbeddingStatus((prev) => prev + '\nSaving to database...');

                const productData = {
                    name: form.name,
                    description: form.description,
                    category: form.category,
                    price: form.price,
                    brand: form.brand || null,
                    attributes: form.attributes || {},
                    color: form.color,
                    style: form.style,
                    popularity: form.popularity,
                    image_url: form.image_url,
                    ...(embedding ? { embedding: `[${embedding.join(',')}]` } : {}),
                };

                const url = editingId
                    ? `${SUPABASE_URL}/rest/v1/products?id=eq.${editingId}`
                    : `${SUPABASE_URL}/rest/v1/products`;

                const res = await fetch(url, {
                    method: editingId ? 'PATCH' : 'POST',
                    headers: {
                        'apikey': SUPABASE_KEY!,
                        'Authorization': `Bearer ${SUPABASE_KEY}`,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=representation',
                    },
                    body: JSON.stringify(editingId ? productData : productData),
                });

                if (res.ok) {
                    setEmbeddingStatus((prev) => prev + '\n✅ Saved to Supabase!');
                    await fetchProducts();
                } else {
                    throw new Error('Supabase save failed');
                }
            } else {
                // Mock mode — save locally
                if (editingId) {
                    setProducts((prev) =>
                        prev.map((p) => (p.id === editingId ? { ...form, id: editingId, embedding: embedding || undefined } : p))
                    );
                } else {
                    const newProduct: Product = {
                        ...form,
                        id: `new-${Date.now()}`,
                        embedding: embedding || undefined,
                    };
                    setProducts((prev) => [newProduct, ...prev]);
                }
                setEmbeddingStatus((prev) => prev + '\n✅ Saved locally (mock mode)');
            }

            // Close form after brief delay so user sees status
            setTimeout(() => {
                setIsFormOpen(false);
                setForm(emptyProduct);
                setEditingId(null);
                setEmbeddingStatus('');
            }, 1200);
        } catch (err) {
            console.error('Save error:', err);
            setEmbeddingStatus('❌ Save failed. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isConfigured) return alert('Database must be configured for image uploads.');
        if (!e.target.files || e.target.files.length === 0) return;
        
        const file = e.target.files[0];
        setUploadingImage(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            
            // Generate a unique filename
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
            const filePath = `${fileName}`;

            // Upload via REST
            const res = await fetch(`${SUPABASE_URL}/storage/v1/object/products/${filePath}`, {
                method: 'POST',
                headers: {
                    'apikey': SUPABASE_KEY!,
                    'Authorization': `Bearer ${SUPABASE_KEY}`,
                    'Content-Type': file.type || 'application/octet-stream',
                    'x-upsert': 'true'
                },
                body: file
            });

            if (!res.ok) throw new Error('Failed to upload image. Please check bucket rules.');
            
            // Build the Public URL natively
            const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/products/${filePath}`;
            setForm({ ...form, image_url: publicUrl });
        } catch (error) {
            console.error('Upload failed:', error);
            alert('Failed to upload image. Please ensure the "products" storage bucket is created and public in Supabase.');
        } finally {
            setUploadingImage(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this product?')) return;

        if (dbMode === 'supabase') {
            try {
                await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${id}`, {
                    method: 'DELETE',
                    headers: {
                        'apikey': SUPABASE_KEY!,
                        'Authorization': `Bearer ${SUPABASE_KEY}`,
                    },
                });
                await fetchProducts();
            } catch {
                console.error('Delete failed');
            }
        } else {
            setProducts((prev) => prev.filter((p) => p.id !== id));
        }
    };

    return (
        <div className="mx-auto max-w-7xl px-6 py-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-1">Admin Dashboard</h1>
                    <p className="text-[var(--muted-foreground)]">
                        Manage your product catalog
                        <span className={`ml-2 text-xs font-medium px-2 py-0.5 rounded-full ${dbMode === 'supabase' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                            }`}>
                            {dbMode === 'supabase' ? '🟢 Supabase' : '🟡 Mock Data'}
                        </span>
                    </p>
                </div>
                <button
                    onClick={() => handleOpen()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--foreground)] text-white text-sm font-medium hover:bg-[var(--foreground)]/90 transition-all hover:shadow-lg"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Product
                </button>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-4 border-b border-[var(--border)] mb-8">
                <button
                    onClick={() => setActiveTab('products')}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${activeTab === 'products' ? 'border-[var(--foreground)] text-[var(--foreground)]' : 'border-transparent text-[var(--muted-foreground)] hover:text-gray-800'}`}
                >
                    Product Catalog
                </button>
                <button
                    onClick={() => setActiveTab('analytics')}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'analytics' ? 'border-[var(--foreground)] text-[var(--foreground)]' : 'border-transparent text-[var(--muted-foreground)] hover:text-gray-800'}`}
                >
                    Learning Dashboard <span className="px-2 py-0.5 rounded text-[10px] bg-purple-100 text-purple-700 font-bold uppercase tracking-wider">Experimental</span>
                </button>
            </div>

            {activeTab === 'products' ? (
                <>
                    {/* Search */}
                    <div className="mb-6">
                        <div className="relative max-w-md">
                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search products..."
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border)] text-sm outline-none focus:border-[var(--accent-dark)] transition-colors"
                            />
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                        {[
                            { label: 'Total Products', value: products.length, color: 'bg-blue-50 text-blue-700' },
                            { label: 'Categories', value: new Set(products.map((p) => p.category)).size, color: 'bg-green-50 text-green-700' },
                            { label: 'Avg. Price', value: `${(products.reduce((s, p) => s + p.price, 0) / (products.length || 1)).toLocaleString(undefined, { maximumFractionDigits: 0 })} FCFA`, color: 'bg-purple-50 text-purple-700' },
                            { label: 'With Embeddings', value: products.filter((p) => p.embedding).length, color: 'bg-amber-50 text-amber-700' },
                        ].map((stat) => (
                            <div key={stat.label} className="rounded-xl border border-[var(--border)] p-4 bg-white">
                                <p className="text-xs text-[var(--muted-foreground)] mb-1">{stat.label}</p>
                                <p className="text-2xl font-bold">{stat.value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Product Table */}
                    <div className="rounded-2xl border border-[var(--border)] overflow-hidden bg-white">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-[var(--muted)]">
                                        <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wider text-[var(--muted-foreground)]">Product</th>
                                        <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wider text-[var(--muted-foreground)]">Category</th>
                                        <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wider text-[var(--muted-foreground)]">Price</th>
                                        <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wider text-[var(--muted-foreground)]">Brand</th>
                                        <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wider text-[var(--muted-foreground)]">Popularity</th>
                                        <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wider text-[var(--muted-foreground)]">AI</th>
                                        <th className="text-right px-5 py-3 font-semibold text-xs uppercase tracking-wider text-[var(--muted-foreground)]">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--border-light)]">
                                    {filteredProducts.map((product) => (
                                        <tr key={product.id} className="hover:bg-[var(--muted)]/50 transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center bg-gradient-to-br ${product.category === 'skin' ? 'from-[#fce4ec] to-[#f48fb1]' :
                                                        product.category === 'hand' ? 'from-[#e3f2fd] to-[#90caf9]' :
                                                            product.category === 'body' ? 'from-[#e0f2f1] to-[#80cbc4]' :
                                                                product.category === 'toothpaste' ? 'from-[#e8f5e9] to-[#a5d6a7]' :
                                                                    'from-[#f3e5f5] to-[#ce93d8]'
                                                        }`}>
                                                        <svg viewBox="0 0 30 60" fill="none" className="h-6 text-white/70">
                                                            <rect x="11" y="1" width="8" height="6" rx="1.5" fill="currentColor" opacity="0.3" />
                                                            <rect x="12" y="7" width="6" height="4" rx="1" fill="currentColor" opacity="0.2" />
                                                            <rect x="5" y="11" width="20" height="44" rx="4" fill="currentColor" opacity="0.25" />
                                                            <rect x="8" y="22" width="14" height="12" rx="2" fill="white" opacity="0.3" />
                                                        </svg>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{product.name}</p>
                                                        <p className="text-xs text-[var(--muted-foreground)] line-clamp-1">{product.description}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--muted)]">
                                                    {product.category}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 font-semibold">{product.price.toLocaleString()} FCFA</td>
                                            <td className="px-5 py-4 text-[var(--muted-foreground)]">{product.brand || 'N/A'}</td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-1.5 bg-[var(--muted)] rounded-full overflow-hidden max-w-[80px]">
                                                        <div
                                                            className="h-full bg-[var(--accent-dark)] rounded-full transition-all"
                                                            style={{ width: `${product.popularity}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-xs text-[var(--muted-foreground)]">{product.popularity}%</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                {product.embedding ? (
                                                    <span className="text-green-600 text-xs font-medium">✓ embedded</span>
                                                ) : (
                                                    <span className="text-[var(--muted-foreground)] text-xs">—</span>
                                                )}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        onClick={() => handleOpen(product)}
                                                        className="p-2 rounded-lg hover:bg-[var(--accent-soft)] transition-colors"
                                                        aria-label="Edit"
                                                    >
                                                        <svg className="w-4 h-4 text-[var(--accent-dark)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(product.id)}
                                                        className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                                                        aria-label="Delete"
                                                    >
                                                        <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="space-y-8 animate-fade-in-up">
                    <div className="grid grid-cols-1 gap-6">
                        {/* Panel: Search Analytics */}
                        <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden flex flex-col">
                            <div className="px-5 py-4 border-b border-[var(--border)] bg-gray-50/50 flex items-center justify-between">
                                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                                    <span>📊</span> Search Analytics Matrix
                                </h2>
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-md font-medium">Real-time Traffic & Catalog Gaps</span>
                            </div>
                            <div className="p-0 flex-1 max-h-[600px] overflow-y-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 sticky top-0">
                                        <tr>
                                            <th className="px-5 py-3 font-medium text-[var(--muted-foreground)]">Raw Query</th>
                                            <th className="px-5 py-3 font-medium text-[var(--muted-foreground)]">Matches</th>
                                            <th className="px-5 py-3 font-medium text-[var(--muted-foreground)]">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {analyticsData.isLoading ? (
                                            <tr><td colSpan={3} className="text-center py-8 text-gray-400 text-sm">Loading...</td></tr>
                                        ) : analyticsData.searchFeedback.length === 0 ? (
                                            <tr><td colSpan={3} className="text-center py-8 text-gray-500 text-sm">No searches performed yet.</td></tr>
                                        ) : (
                                            analyticsData.searchFeedback.map((fb: any) => (
                                                <tr key={fb.id} className="hover:bg-gray-50">
                                                    <td className="px-5 py-3 align-top font-medium text-gray-800">{fb.query}</td>
                                                    <td className="px-5 py-3 align-top">
                                                        <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-xs font-bold ${fb.result_count === 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                                            {fb.result_count} {fb.result_count === 0 ? '(Gap!)' : ''}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3 align-top text-xs text-gray-500">{new Date(fb.created_at).toLocaleDateString()}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Modal Form ──────────────────────────── */}
            {isFormOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={() => !saving && setIsFormOpen(false)}
                    />

                    {/* Form */}
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
                        {/* Header */}
                        <div className="sticky top-0 bg-white z-10 px-6 py-5 border-b border-[var(--border)] flex items-center justify-between rounded-t-2xl">
                            <h2 className="text-lg font-bold">
                                {editingId ? 'Edit Product' : 'Add New Product'}
                            </h2>
                            <button
                                onClick={() => !saving && setIsFormOpen(false)}
                                className="p-1.5 rounded-lg hover:bg-[var(--muted)] transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {/* Name */}
                            <div>
                                <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5 uppercase tracking-wider">Name</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm outline-none focus:border-[var(--accent-dark)] transition-colors"
                                    placeholder="Product name"
                                    disabled={saving}
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Description</label>
                                    <button
                                        type="button"
                                        onClick={handleGenerateDescription}
                                        disabled={saving || generatingDesc || !form.name}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-[10px] font-semibold hover:from-purple-600 hover:to-indigo-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        {generatingDesc ? (
                                            <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                        ) : (
                                            <span>✨</span>
                                        )}
                                        {generatingDesc ? 'Generating...' : 'Generate with AI'}
                                    </button>
                                </div>
                                <textarea
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm outline-none focus:border-[var(--accent-dark)] transition-colors resize-none"
                                    placeholder="Product description (used for AI embeddings)"
                                    disabled={saving}
                                />
                            </div>

                            {/* Grid: Category + Price */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5 uppercase tracking-wider">Category</label>
                                    <input
                                        type="text"
                                        list="category-list"
                                        value={form.category || ''}
                                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm outline-none focus:border-[var(--accent-dark)] transition-colors bg-white"
                                        placeholder="Type or select category..."
                                        disabled={saving}
                                    />
                                    <datalist id="category-list">
                                        {Array.from(new Set(products.map(p => p.category).filter(Boolean))).sort().map(c => (
                                            <option key={c} value={c} />
                                        ))}
                                    </datalist>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5 uppercase tracking-wider">Price (FCFA)</label>
                                    <input
                                        type="number"
                                        value={form.price}
                                        onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm outline-none focus:border-[var(--accent-dark)] transition-colors"
                                        min={0}
                                        step={100}
                                        disabled={saving}
                                    />
                                </div>
                            </div>

                            {/* Grid: Brand + Style */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5 uppercase tracking-wider">Brand</label>
                                    <input
                                        type="text"
                                        list="brand-list"
                                        value={form.brand || ''}
                                        onChange={(e) => setForm({ ...form, brand: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm outline-none focus:border-[var(--accent-dark)] transition-colors"
                                        placeholder="Type or select brand..."
                                        disabled={saving}
                                    />
                                    <datalist id="brand-list">
                                        {Array.from(new Set(products.map(p => p.brand).filter(Boolean))).sort().map(b => (
                                            <option key={b} value={b} />
                                        ))}
                                    </datalist>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5 uppercase tracking-wider">Style</label>
                                    <input
                                        type="text"
                                        value={form.style}
                                        onChange={(e) => setForm({ ...form, style: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm outline-none focus:border-[var(--accent-dark)] transition-colors"
                                        placeholder="e.g. minimal, luxury"
                                        disabled={saving}
                                    />
                                </div>
                            </div>

                            {/* Colors (Visual) */}
                            <div>
                                <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5 uppercase tracking-wider">Variants (Colors)</label>
                                <div className="flex gap-2 items-center flex-wrap">
                                    {form.color && form.color.split(',').filter(Boolean).map(c => (
                                        <div
                                            key={c.trim()}
                                            className="group relative cursor-pointer"
                                            onClick={() => {
                                                const current = form.color ? form.color.split(',').map(x => x.trim()) : [];
                                                setForm({ ...form, color: current.filter(x => x !== c.trim()).join(',') });
                                            }}
                                        >
                                            <div
                                                className="w-8 h-8 rounded-full border border-gray-200 shadow-sm"
                                                style={{ backgroundColor: c.trim() }}
                                            />
                                            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                            </div>
                                        </div>
                                    ))}

                                    <div className="relative flex items-center group">
                                        <input
                                            type="color"
                                            className="w-8 h-8 rounded-full cursor-pointer opacity-0 absolute z-10 top-0 left-0"
                                            onChange={(e) => {
                                                const newColor = e.target.value;
                                                const current = form.color ? form.color.split(',').map(x => x.trim()) : [];
                                                if (!current.includes(newColor)) {
                                                    setForm({ ...form, color: [...current, newColor].join(',') });
                                                }
                                            }}
                                            title="Add new color"
                                        />
                                        <div className="w-8 h-8 rounded-full border border-dashed border-gray-400 flex items-center justify-center bg-gray-50 group-hover:bg-gray-100 transition-colors">
                                            <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                                        </div>
                                    </div>
                                    <span className="text-xs text-gray-400 ml-2">(Click + to add hex, click swatch to remove)</span>
                                </div>
                            </div>

                            {/* Popularity info */}
                            <div className="flex items-start gap-3 p-3 rounded-xl bg-green-50 border border-green-100">
                                <span className="text-lg">📊</span>
                                <p className="text-xs text-green-700 leading-relaxed">
                                    <strong>Popularity</strong> is auto-computed from user behavior (views, clicks, favorites, cart adds, purchases). No manual input needed.
                                </p>
                            </div>

                            {/* Image URL / Uploader */}
                            <div>
                                <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5 uppercase tracking-wider">Product Image</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={form.image_url}
                                        onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                                        className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm outline-none focus:border-[var(--accent-dark)] transition-colors"
                                        placeholder="https://... or click upload ->"
                                        disabled={saving}
                                    />
                                    <div className="relative flex-shrink-0">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileUpload}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                            disabled={saving || uploadingImage}
                                            title="Upload image from computer"
                                        />
                                        <button
                                            type="button"
                                            className="px-4 py-2.5 rounded-xl bg-gray-100 text-[var(--foreground)] text-sm font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 border border-gray-200 min-w-[100px]"
                                            disabled={saving || uploadingImage}
                                        >
                                            {uploadingImage ? (
                                                <span className="animate-spin text-sm">⏳</span>
                                            ) : (
                                                <><span>📁</span> Upload</>
                                            )}
                                        </button>
                                    </div>
                                </div>
                                {form.image_url && (
                                    <div className="mt-3 relative w-full h-40 bg-gray-50 rounded-xl border border-dashed border-gray-300 overflow-hidden">
                                        <img src={form.image_url} alt="Preview" className="w-full h-full object-contain" />
                                    </div>
                                )}
                            </div>

                            {/* Embedding info */}
                            <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--accent-soft)]">
                                <svg className="w-5 h-5 text-[var(--accent-dark)] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                                </svg>
                                <p className="text-xs text-[var(--accent-dark)] leading-relaxed">
                                    <strong>AI Embeddings:</strong> On save, the description is converted into a 384-dimensional vector using transformers.js (all-MiniLM-L6-v2) for semantic search.
                                </p>
                            </div>

                            {/* Status messages */}
                            {embeddingStatus && (
                                <div className="p-3 rounded-xl bg-[var(--muted)] text-xs text-[var(--foreground)] whitespace-pre-line leading-relaxed font-mono">
                                    {embeddingStatus}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="sticky bottom-0 bg-white z-10 px-6 py-4 border-t border-[var(--border)] flex items-center justify-end gap-3 rounded-b-2xl">
                            <button
                                onClick={() => setIsFormOpen(false)}
                                disabled={saving}
                                className="px-5 py-2.5 rounded-full text-sm font-medium border border-[var(--border)] hover:bg-[var(--muted)] transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={!form.name || !form.description || saving}
                                className="px-5 py-2.5 rounded-full bg-[var(--foreground)] text-white text-sm font-medium hover:bg-[var(--foreground)]/90 transition-all disabled:opacity-30 hover:shadow-lg flex items-center gap-2"
                            >
                                {saving && (
                                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                )}
                                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Product'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
