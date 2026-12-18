// import { NextResponse } from "next/server";
// import { createServerClient } from "@supabase/ssr";
// import { cookies } from "next/headers";

// const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// async function supabase() {
//   const store = await cookies();
//   return createServerClient(URL, ANON, {
//     cookies: {
//       get: (n) => store.get(n)?.value,
//       set: (n, v, o) => {
//         try { store.set({ name: n, value: v, ...o }); } catch {}
//       },
//       remove: (n, o) => {
//         try { store.set({ name: n, value: "", ...o, maxAge: 0 }); } catch {}
//       },
//     },
//   });
// }

// export async function POST(req: Request) {
//   try {
//     const { promo_code, service_id, amount_paise } = await req.json();

//     if (!promo_code || !amount_paise) {
//       return NextResponse.json({ error: "Invalid request" }, { status: 400 });
//     }

//     const sb = await supabase();

//     // 1️⃣ Fetch promo
//     const { data: promo, error } = await sb
//       .from("promo_codes")
//       .select("*")
//       .eq("code", promo_code)
//       .eq("is_active", true)
//       .single();

//     if (error || !promo) {
//       return NextResponse.json({ error: "Invalid promo code" }, { status: 400 });
//     }

//     // 2️⃣ Check applicability
//     if (!["services", "all"].includes(promo.applies_to)) {
//       return NextResponse.json(
//         { error: "Promo not applicable for services" },
//         { status: 400 }
//       );
//     }

//     // 3️⃣ Min order check
//     if (
//       promo.min_order_value_paise &&
//       amount_paise < promo.min_order_value_paise
//     ) {
//       return NextResponse.json(
//         { error: "Order value too low for this promo" },
//         { status: 400 }
//       );
//     }

//     // 4️⃣ Calculate discount
//     let discount_paise = 0;

//     if (promo.discount_type === "percentage") {
//       discount_paise = Math.floor(
//         (amount_paise * promo.discount_value) / 100
//       );

//       if (promo.max_discount_paise) {
//         discount_paise = Math.min(
//           discount_paise,
//           promo.max_discount_paise
//         );
//       }
//     } else {
//       discount_paise = promo.discount_value;
//     }

//     const final_amount_paise = Math.max(
//       amount_paise - discount_paise,
//       0
//     );

//     return NextResponse.json({
//       promo_code: promo.code,
//       discount_paise,
//       final_amount_paise,
//     });
//   } catch (e: any) {
//     return NextResponse.json(
//       { error: e.message || "Promo validation failed" },
//       { status: 500 }
//     );
//   }
// }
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
      set: () => {},
      remove: () => {},
    },
  });
}

export async function POST(req: Request) {
  try {
    const { code, amount_paise } = await req.json();

    if (!code || !amount_paise || amount_paise <= 0) {
      return NextResponse.json(
        { error: "Invalid request" },
        { status: 400 },
      );
    }

    const sb = await supabase();
    const now = new Date().toISOString();

    const { data: promo, error } = await sb
      .from("promo_codes") // ✅ correct table
      .select("*")
      .eq("code", code)
      .eq("is_active", true)
      .lte("valid_from", now)
      .gte("valid_until", now)
      .single();

    if (error || !promo) {
      return NextResponse.json(
        { error: "Invalid or expired promo code" },
        { status: 400 },
      );
    }

    // ✅ Minimum order value check
    if (
      promo.min_order_value_paise &&
      amount_paise < promo.min_order_value_paise
    ) {
      return NextResponse.json(
        { error: "Order value too low for this promo" },
        { status: 400 },
      );
    }

    // ✅ Calculate discount
    let discount = 0;

    if (promo.discount_type === "percentage") {
      discount = Math.floor(
        (amount_paise * promo.discount_value) / 100,
      );
    } else {
      discount = promo.discount_value;
    }

    // ✅ Max cap
    if (promo.max_discount_paise) {
      discount = Math.min(discount, promo.max_discount_paise);
    }

    const finalAmount = Math.max(0, amount_paise - discount);

    return NextResponse.json({
      discount_paise: discount,
      final_amount_paise: finalAmount,
      promo: {
        code: promo.code,
        title: promo.title,
        description: promo.description,
      },
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message || "Promo validation failed" },
      { status: 400 },
    );
  }
}
