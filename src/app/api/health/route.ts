import { NextResponse } from 'next/server';
import { isSupabaseServerConfigured } from '@/lib/supabase/server';
import { isRazorpayConfigured } from '@/lib/razorpay';
import { isCloudinaryConfigured } from '@/lib/cloudinary';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'aurelia-platform',
    integrations: {
      supabase: isSupabaseServerConfigured(),
      razorpay: isRazorpayConfigured(),
      groqAI: Boolean(process.env.GROQ_API_KEY),
      cloudinary: isCloudinaryConfigured(),
    },
  });
}
