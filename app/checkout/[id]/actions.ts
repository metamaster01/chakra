'use server'

import { cookies } from 'next/headers'
import { createServerClient, type CookieOptions } from '@supabase/ssr'

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

function server() {
  const c = require('next/headers').cookies()
  return createServerClient(URL, ANON, {
    cookies: {
      get: (n: string) => c.get(n)?.value,
      set: (n: string, v: string, o: CookieOptions) => { try { c.set({ name:n, value:v, ...o }) } catch {} },
      remove: (n: string, o: CookieOptions) => { try { c.set({ name:n, value:'', ...o, maxAge:0 }) } catch {} },
    },
  })
}


export async function repriceDraftOrder(orderId: number) {
  const supabase = server();

  // Fetch items
  const { data: items, error: iErr } = await supabase
    .from("order_items")
    .select("id, product_id, variant_id, quantity")
    .eq("order_id", orderId);

  if (iErr) throw iErr;
  if (!items?.length) return;

  const variantIds = items.map(i => i.variant_id).filter(Boolean) as number[];
  const productIds = items.filter(i => !i.variant_id).map(i => i.product_id).filter(Boolean) as number[];

  const [variantRes, productRes] = await Promise.all([
    variantIds.length
      ? supabase.from("product_variants").select("id, price_paise").in("id", variantIds)
      : Promise.resolve({ data: [], error: null } as any),
    productIds.length
      ? supabase.from("products").select("id, price_paise").in("id", productIds)
      : Promise.resolve({ data: [], error: null } as any),
  ]);

  if (variantRes.error) throw variantRes.error;
  if (productRes.error) throw productRes.error;

  const variantPrice = new Map<number, number>((variantRes.data ?? []).map((v: any) => [v.id, Number(v.price_paise)]));
  const productPrice = new Map<number, number>((productRes.data ?? []).map((p: any) => [p.id, Number(p.price_paise)]));

  let subtotal = 0;

  for (const it of items) {
    const qty = Number(it.quantity ?? 1);
    const unit = it.variant_id
      ? variantPrice.get(Number(it.variant_id))
      : productPrice.get(Number(it.product_id));

    if (unit == null) throw new Error("Missing price for item");

    subtotal += unit * qty;

    const { error: uErr } = await supabase
      .from("order_items")
      .update({ unit_price_paise: unit })
      .eq("id", it.id)
      .eq("order_id", orderId);

    if (uErr) throw uErr;
  }

  // Keep shipping fee in DB if you want; for now just update subtotal into total_paise
  // (Checkout can add shipping on top later, but at least prices match.)
  const { error: oErr } = await supabase
    .from("orders")
    .update({ total_paise: subtotal, updated_at: new Date().toISOString() })
    .eq("id", orderId);

  if (oErr) throw oErr;
}


// export async function saveCheckout(input: {
//   orderId: number
//   contact: { email: string; phone: string }
//   address: any
//   shipping: 'standard'|'fast'|'premium'
//   paymentMethod: 'razorpay'|'cod'
//   grandTotalPaise: number
// }) {
//   try {
//     const supabase = server()
//     // owner RLS enforced by policy
//     const { error } = await supabase.from('orders').update({
//       contact_email: input.contact.email,
//       contact_phone: input.contact.phone,
//       address: input.address,
//       shipping_method: input.shipping,
//       payment_method: input.paymentMethod,
//       total_paise: input.grandTotalPaise
//     }).eq('id', input.orderId)
//     if (error) throw error
//     return { ok: true }
//   } catch (e: any) {
//     console.error('[saveCheckout] failed:', e?.message || e)
//     return { ok: false, error: e?.message || 'Failed to save checkout' }
//   }
// }




export async function saveCheckout(input: {
  orderId: number
  contact: { email: string; phone: string }
  address: any
  shipping: 'standard'|'fast'|'premium'
  paymentMethod: 'razorpay'|'cod'
  grandTotalPaise: number // will be ignored (kept for backward compat)
}) {
  try {
    const supabase = server()

    // 0) ensure authenticated (RLS owner)
    const { data: au } = await supabase.auth.getUser()
    if (!au?.user) return { ok: false, error: "Unauthorized" }

    // 1) load order items
    const { data: items, error: iErr } = await supabase
      .from("order_items")
      .select("id, product_id, variant_id, quantity")
      .eq("order_id", input.orderId)

    if (iErr) throw iErr
    if (!items || items.length === 0) throw new Error("Order has no items.")

    // 2) fetch latest prices
    const variantIds = items.map(i => i.variant_id).filter(Boolean) as number[]
    const productIds = items
      .filter(i => !i.variant_id)
      .map(i => i.product_id)
      .filter(Boolean) as number[]

    const [variantRes, productRes] = await Promise.all([
      variantIds.length
        ? supabase.from("product_variants").select("id, price_paise").in("id", variantIds)
        : Promise.resolve({ data: [], error: null } as any),
      productIds.length
        ? supabase.from("products").select("id, price_paise").in("id", productIds)
        : Promise.resolve({ data: [], error: null } as any),
    ])

    if (variantRes.error) throw variantRes.error
    if (productRes.error) throw productRes.error

    const variantPrice = new Map<number, number>(
      (variantRes.data ?? []).map((v: any) => [v.id, Number(v.price_paise)])
    )
    const productPrice = new Map<number, number>(
      (productRes.data ?? []).map((p: any) => [p.id, Number(p.price_paise)])
    )

    // 3) compute new line prices and total
    let subtotal = 0
    const updates: { id: number; unit_price_paise: number }[] = []

    for (const it of items) {
      const qty = Number(it.quantity ?? 1)
      let unit = 0

      if (it.variant_id) {
        const v = variantPrice.get(Number(it.variant_id))
        if (v == null) throw new Error(`Variant price not found (variant_id=${it.variant_id})`)
        unit = v
      } else {
        const p = productPrice.get(Number(it.product_id))
        if (p == null) throw new Error(`Product price not found (product_id=${it.product_id})`)
        unit = p
      }

      updates.push({ id: it.id, unit_price_paise: unit })
      subtotal += unit * qty
    }

    // shipping fee logic (keep simple; adjust as your business rules)
    const shippingFee =
      input.shipping === "standard" ? 0 :
      input.shipping === "fast" ? 9900 :
      19900

    const grandTotal = subtotal + shippingFee

    // 4) persist updated snapshot unit prices (line_total is generated automatically)
    // Supabase doesn't support bulk update in one call, do sequential updates.
    for (const u of updates) {
      const { error: uErr } = await supabase
        .from("order_items")
        .update({ unit_price_paise: u.unit_price_paise })
        .eq("id", u.id)
        .eq("order_id", input.orderId)

      if (uErr) throw uErr
    }

    // 5) save checkout details + authoritative totals
    const { error: oErr } = await supabase
      .from("orders")
      .update({
        contact_email: input.contact.email,
        contact_phone: input.contact.phone,
        address: input.address,
        shipping_method: input.shipping,
        payment_method: input.paymentMethod,
        total_paise: grandTotal,
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.orderId)

    if (oErr) throw oErr

    return {
      ok: true,
      totals: { subtotalPaise: subtotal, shippingFeePaise: shippingFee, grandTotalPaise: grandTotal },
    }
  } catch (e: any) {
    console.error("[saveCheckout] failed:", e?.message || e)
    return { ok: false, error: e?.message || "Failed to save checkout" }
  }
}


export async function markPaid(input: {
  orderId: number
  razorpay_order_id?: string
  razorpay_payment_id?: string
  notes?: string
}) {
  try {
    const supabase = server()
    const { error } = await supabase.from('orders').update({
      status: 'paid',             // or 'confirmed' if that’s your enum
      payment_status: 'paid',
      razorpay_order_id: input.razorpay_order_id ?? null,
      razorpay_payment_id: input.razorpay_payment_id ?? null,
      notes: input.notes ?? null
    }).eq('id', input.orderId)
    if (error) throw error
    return { ok: true }
  } catch (e: any) {
    console.error('[markPaid] failed:', e?.message || e)
    return { ok: false, error: e?.message || 'Failed to mark paid' }
  }
}
