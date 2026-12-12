import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { z } from 'zod';
import { COLLECTIONS, DEMONSTRATION_PRODUCTS } from '@/data/catalogue';
import { formatINR } from '@/lib/format';


const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(2000),
      })
    )
    .min(1)
    .max(20),
});

function buildCatalogueKnowledgeContext(): string {
  const collectionLines = COLLECTIONS.map(
    (c) => `- ${c.name} (/collections?category=${c.slug}): ${c.description}`
  ).join('\n');

  const productLines = DEMONSTRATION_PRODUCTS.map(
    (p) =>
      `- ${p.name} (SKU: ${p.sku}, URL: /products/${p.slug}, Collection: ${p.collectionName}, Demo Estimate: ${formatINR(p.priceINR)}, Status: ${p.stockStatus}, Metals: ${p.availableMetals.join('/')}, Gemstones: ${p.availableGemstones.join('/')}, Sizes: ${p.availableSizes.join('/')}, Configurable: ${p.isConfigurableRing}): ${p.shortDescription}`
  ).join('\n');

  return `COLLECTIONS:\n${collectionLines}\n\nDEMONSTRATION PRODUCTS:\n${productLines}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid chat request.' }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          configured: false,
          reply:
            'Groq AI Concierge requires `GROQ_API_KEY` in the server environment (.env.local). Until configured, you can browse all 8 collections at /collections or design a bespoke ring in /configurator.',
        },
        { status: 503 }
      );
    }

    const groq = new Groq({ apiKey });
    const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

    const systemPrompt = `You are the private luxury jewellery consultant for AURELIA ("Where Artistry Meets Innovation.").
Tone: Refined, warm, concise, knowledgeable, international luxury editorial voice.

STRICT FACTUALITY RULES:
1. Only recommend or compare products present in the catalogue below.
2. NEVER fabricate gold purity (e.g., do not invent karat weights or gram weights not listed), gemstone clarity/carat/color grades, GIA/IGI certificates, or live stock beyond what is explicitly stated below.
3. Explicitly note when quoting prices that all figures are Demonstration Reference Estimates.
4. Guide users to relevant routes (/collections, /configurator, /try-on, /products/<slug>) where appropriate.

${buildCatalogueKnowledgeContext()}`;

    const completion = await groq.chat.completions.create({
      model,
      temperature: 0.4,
      max_tokens: 550,
      messages: [
        { role: 'system', content: systemPrompt },
        ...parsed.data.messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ],
    });

    const reply =
      completion.choices[0]?.message?.content ??
      'I could not generate a recommendation right now. Please try again.';

    return NextResponse.json({ configured: true, model, reply });
 } catch (err) {
  console.error('Groq AI Consultant error:', err);

  const message =
    err instanceof Error ? err.message : 'Unknown server error';

  return NextResponse.json(
    {
      error: 'Unable to reach Groq AI service.',
      details: process.env.NODE_ENV === 'development' ? message : undefined,
    },
    { status: 500 }
  );
  }
}
