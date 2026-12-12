import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { z } from 'zod';
import { isRazorpayConfigured } from '@/lib/razorpay';

const createOrderSchema = z.object({
  amountINR: z.number().int().positive().max(100000000),
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email(),
  receipt: z.string().min(3).max(40).optional(),
  items: z
    .array(
      z.object({
        name: z.string(),
        quantity: z.number().int().positive(),
        unitPriceINR: z.number().int().nonnegative(),
      })
    )
    .min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid order payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          configured: false,
          error:
            'Razorpay live/test API credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured on the server. No payment order was fabricated.',
        },
        { status: 503 }
      );
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const amountPaise = parsed.data.amountINR * 100;
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: parsed.data.receipt ?? `aur_${Date.now()}`,
      notes: {
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail,
        inventoryType: 'demonstration',
      },
    });

    return NextResponse.json({
      configured: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('Razorpay order creation failed:', err);
    return NextResponse.json(
      { error: 'Failed to create Razorpay order on server.' },
      { status: 500 }
    );
  }
}
