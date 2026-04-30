import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: NextRequest) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 });
        }

        const { name, category, brand, style, color } = await req.json();

        if (!name) {
            return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemma-3-12b-it' });

        const prompt = `Write a short, compelling e-commerce product description (2-3 sentences max) for:
Product: ${name}
Category: ${category || 'general'}
${brand ? `Brand: ${brand}` : ''}
${style ? `Style: ${style}` : ''}
${color ? `Color: ${color}` : ''}

Rules:
- Be concise and persuasive
- Highlight key benefits
- Sound professional but friendly
- Do NOT use markdown or bullet points
- Return ONLY the description text, nothing else`;

        const result = await model.generateContent(prompt);
        const description = result.response.text().trim();

        return NextResponse.json({ description });
    } catch (err) {
        console.error('Description generation failed:', err);
        return NextResponse.json({ error: 'Failed to generate description' }, { status: 500 });
    }
}
