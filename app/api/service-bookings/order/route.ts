import Razorpay from "razorpay";
import { NextResponse } from "next/server";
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
    const { booking_id } = await req.json();
    if (!booking_id) return NextResponse.json({ error: "booking_id required" }, { status: 400 });

    const sb = await supabase();
    const { data: au } = await sb.auth.getUser();
    const user = au?.user;

    // Fetch booking + service price
    const { data: booking, error: bErr } = await sb
      .from("service_bookings")
      .select("id, user_id, contact_email, payment_status, service_id, service_price_paise, currency")
      .eq("id", booking_id)
      .single();

    if (bErr || !booking) throw bErr || new Error("Booking not found");

    // RLS should protect: only owner can pay (or allow guest pay by email — optional)
    // If you allow guest pay: you can skip user check; else enforce:
    if (user && booking.user_id && booking.user_id !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Snapshot price if not already saved
    let amount = booking.service_price_paise;

    if (!amount) {
      const { data: svc, error: sErr } = await sb
        .from("services")
        .select("price_paise")
        .eq("id", booking.service_id)
        .single();

      if (sErr || !svc) throw sErr || new Error("Service not found");

      amount = Number(svc.price_paise);

      const { error: snapErr } = await sb
        .from("service_bookings")
        .update({ service_price_paise: amount })
        .eq("id", booking_id);

      if (snapErr) throw snapErr;
    }

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid service price" }, { status: 400 });
    }

    const rzp = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const ro = await rzp.orders.create({
      amount,
      currency: "INR",
      receipt: `svc_booking_${booking_id}`,
      notes: { booking_id: String(booking_id) },
    });

    // Store order id on booking + create payment row
    await sb.from("service_bookings").update({
      razorpay_order_id: ro.id,
      payment_method: "razorpay",
    }).eq("id", booking_id);

    await sb.from("service_booking_payments").insert({
      booking_id,
      user_id: user?.id ?? null,
      amount_paise: amount,
      currency: "INR",
      provider: "razorpay",
      razorpay_order_id: ro.id,
      status: "created",
    });

    return NextResponse.json({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      razorpay_order_id: ro.id,
      amount_paise: amount,
      currency: "INR",
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed" }, { status: 500 });
  }
}
