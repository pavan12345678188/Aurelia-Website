import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isRazorpayConfigured, verifyRazorpaySignature } from '@/lib/razorpay';
import { createSupabaseServiceClient } from '@/lib/supabase/server';

const verifySchema = z.object({
  razorpay_order_id: z.string().min(5),
  razorpay_payment_id: z.string().min(5),
  razorpay_signature: z.string().min(10),
  orderNumber: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { verified: false, error: 'Missing required Razorpay verification fields.' },
        { status: 400 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          verified: false,
          configured: false,
          error: 'RAZORPAY_KEY_SECRET is not configured on the server; cannot verify signature.',
        },
        { status: 503 }
      );
    }

    const isValid = verifyRazorpaySignature({
      razorpayOrderId: parsed.data.razorpay_order_id,
      razorpayPaymentId: parsed.data.razorpay_payment_id,
      razorpaySignature: parsed.data.razorpay_signature,
      secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    if (!isValid) {
      return NextResponse.json(
        { verified: false, error: 'Invalid Razorpay HMAC-SHA256 signature.' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createSupabaseServiceClient();
    if (supabaseAdmin && parsed.data.orderNumber) {
      await supabaseAdmin
        .from('orders')
        .update({
          payment_status: 'paid',
          order_status: 'confirmed',
          razorpay_order_id: parsed.data.razorpay_order_id,
          razorpay_payment_id: parsed.data.razorpay_payment_id,
          razorpay_signature: parsed.data.razorpay_signature,
        })
        .eq('order_number', parsed.data.orderNumber);
    }

    return NextResponse.json({
      verified: true,
      paymentStatus: 'paid',
      razorpayOrderId: parsed.data.razorpay_order_id,
      razorpayPaymentId: parsed.data.razorpay_payment_id,
    });
  } catch (err) {
    console.error('Razorpay verification error:', err);
    return NextResponse.json(
      { verified: false, error: 'Server error during payment verification.' },
      { status: 500 }
    );
  }
}
