import { NextResponse } from "next/server";
import crypto from "crypto";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

async function supabase() {
  const store = await cookies();
  return createServerClient(URL, ANON, {
    cookies: {
      get: (n) => store.get(n)?.value,
      set: (n, v, o) => { try { store.set({ name: n, value: v, ...o }) } catch {} },
      remove: (n, o) => { try { store.set({ name: n, value: "", ...o, maxAge: 0 }) } catch {} },
    },
  });
}

export async function POST(req: Request) {
  try {
    const { booking_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

    const text = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(text)
      .digest("hex");

    const ok = expected === razorpay_signature;
    if (!ok) return NextResponse.json({ ok: false }, { status: 400 });

    const sb = await supabase();

    // Mark booking paid
    const { error: bErr } = await sb
      .from("service_bookings")
      .update({
        payment_status: "paid",
        status: "confirmed", // if your enum supports it; otherwise keep pending
        razorpay_order_id,
        razorpay_payment_id,
        paid_at: new Date().toISOString(),
      })
      .eq("id", booking_id);

    if (bErr) throw bErr;

    // Update payment row
    await sb
      .from("service_booking_payments")
      .update({
        status: "paid",
        razorpay_payment_id,
      })
      .eq("booking_id", booking_id)
      .eq("razorpay_order_id", razorpay_order_id);

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "Failed" }, { status: 500 });
  }
}
