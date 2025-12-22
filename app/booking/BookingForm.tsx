"use client";

import { useEffect, useMemo, useState } from "react";
// import { createServerAnon } from '@/lib/supabase-anon';
import { createClient } from "@/lib/supabase-browser";
import Image from "next/image";
import Link from "next/link";

declare global {
  interface Window {
    Razorpay?: any;
  }
}

const TIME_SLOTS = [
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 13:00",
  "13:00 - 14:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
  "16:00 - 17:00",
  "17:00 - 18:00",
  "18:00 - 19:00",
];

const inr = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    (paise || 0) / 100
  );

async function loadRazorpayScript() {
  if (typeof window === "undefined") return false;
  if (window.Razorpay) return true;

  return await new Promise<boolean>((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

type ServiceRow = {
  id: number;
  slug: string;
  title: string;
  image_path: string | null;
  price_paise?: number | null;
};

function toPublicUrl(path?: string | null) {
  if (!path) return "/placeholder.jpg";
  if (path.startsWith("http")) return path;
  // storage bucket assumed "services"
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/service-images/${path}`;
}

type Props = {
  initialServiceSlug: string | null;
};

export default function BookingForm({ initialServiceSlug }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [services, setServices] = useState<ServiceRow[]>([]);
  // const [selected, setSelected] = useState<ServiceRow | null>(null);
  type SelectedItem = { service: ServiceRow; qty: number };

  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const selectedTotalPaise = useMemo(
    () =>
      selectedItems.reduce(
        (s, it) => s + Number(it.service.price_paise || 0) * it.qty,
        0
      ),
    [selectedItems]
  );

  // form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState(""); // free text -> will be saved in JSON
  const [date, setDate] = useState(""); // YYYY-MM-DD
  // const [time, setTime] = useState(""); // HH:MM
  const [slot, setSlot] = useState("");

  const [location, setLocation] = useState<"center">("center");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const [bookingId, setBookingId] = useState<number | null>(null);
  const [payError, setPayError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      const u = data?.user;
      if (u?.email && !email) setEmail(u.email);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // fetch all services (for dropdown / preselect)
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("services")
        .select("id, slug, title, image_path, is_active, price_paise")
        .eq("is_active", true)
        .order("created_at", { ascending: true });

      const rows = (data ?? []).map((r: any) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        image_path: r.image_path,
        price_paise: r.price_paise ?? 0,
      })) as ServiceRow[];

      setServices(rows);

      // if (initialServiceSlug) {
      //   const found = rows.find((s) => s.slug === initialServiceSlug) || null;
      //   setSelected(found);
      // }

      if (initialServiceSlug) {
        const found = rows.find((s) => s.slug === initialServiceSlug);
        if (found) setSelectedItems([{ service: found, qty: 1 }]);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialServiceSlug]);

  // const onSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (submitting) return;
  //   setSubmitting(true);

  //   try {
  //     const { data: ures, error: uErr } = await supabase.auth.getUser();
  //     if (uErr) throw uErr;

  //     const userId = ures?.user?.id ?? null;
  //     const authEmail = ures?.user?.email ?? null;
  //     const authPhone = ures?.user?.phone ?? null;

  //     // Prefer: typed email -> auth email -> null
  //     const finalEmail = (email?.trim() || authEmail || null) as string | null;
  //     const finalPhone = (phone?.trim() || authPhone || null) as string | null;

  //     if (!userId && !finalEmail && !finalPhone) {
  //       alert("Please enter your email or phone so we can share booking updates.");
  //       setSubmitting(false);
  //       return;
  //     }

  //     const payload: any = {
  //       service_id: selected ? selected.id : null,
  //       other_therapy: selected ? null : null,

  //       // ✅ new: link booking to logged in user (nullable for guests)
  //       user_id: userId,

  //       contact_name: name.trim(),
  //       contact_email: finalEmail,
  //       contact_phone: finalPhone,

  //       // save as jsonb (your schema)
  //       address: address?.trim() ? { line1: address.trim() } : null,

  //       preferred_date: date || null,
  //       preferred_time: time || null,
  //       timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,

  //       preferred_location: location,
  //       notes: note?.trim() || null,
  //     };

  //     const { error } = await supabase
  //       .from("service_bookings")
  //       .insert([payload]);
  //     if (error) throw error;

  //     setDone(true);
  //     // optionally reset fields
  //     // setName(''); setEmail(''); setAddress(''); setDate(''); setTime(''); setNote('');
  //   } catch (err: any) {
  //     alert(`Failed to submit booking: ${err.message || err}`);
  //   } finally {
  //     setSubmitting(false);
  //   }
  // };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setPayError(null);

    try {
      if (!selectedItems.length) {
        setSubmitting(false);
        alert("Please select at least one service.");
        return;
      }

      // Ensure Razorpay script
      const ok = await loadRazorpayScript();
      if (!ok)
        throw new Error("Razorpay SDK failed to load. Please try again.");

      // auth (optional)
      const { data: ures, error: uErr } = await supabase.auth.getUser();
      if (uErr) throw uErr;

      const userId = ures?.user?.id ?? null;
      const authEmail = ures?.user?.email ?? null;
      const authPhone = (ures?.user as any)?.phone ?? null;

      const finalEmail = (email?.trim() || authEmail || null) as string | null;
      const finalPhone = (phone?.trim() || authPhone || null) as string | null;

      if (!userId && !finalEmail && !finalPhone) {
        alert(
          "Please enter your email or phone so we can share booking updates."
        );
        setSubmitting(false);
        return;
      }

      // 1) Create booking (UNPAID) first
      const payload: any = {
        service_id: null,
        other_therapy: null,
        user_id: userId,

        contact_name: name.trim(),
        contact_email: finalEmail,
        contact_phone: finalPhone,

        address: address?.trim() ? { line1: address.trim() } : null,
        preferred_date: date || null,
        // preferred_time: time || null,
        preferred_slot: slot || null,

        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,

        preferred_location: location,
        notes: note?.trim() || null,

        payment_status: "unpaid",
      };

      const { data: created, error: insErr } = await supabase
        .from("service_bookings")
        .insert([payload])
        .select("id")
        .single();

      if (insErr) throw insErr;

      const newBookingId = created.id as number;
      setBookingId(newBookingId);

      const itemsPayload = selectedItems.map(({ service, qty }) => ({
        booking_id: newBookingId,
        service_id: service.id,
        title_snapshot: service.title,
        unit_price_paise: Number(service.price_paise || 0),
        quantity: qty,
      }));

      const { error: itemsErr } = await supabase
        .from("service_booking_items")
        .insert(itemsPayload);

      if (itemsErr) throw itemsErr;

      const { error: totErr } = await supabase
        .from("service_bookings")
        .update({ service_price_paise: selectedTotalPaise })
        .eq("id", newBookingId);

      if (totErr) throw totErr;

      // 2) Create Razorpay order (server computes amount)
      const orderRes = await fetch("/api/service-bookings/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ booking_id: newBookingId }),
      });

      const orderJson = await orderRes.json();
      if (!orderRes.ok)
        throw new Error(orderJson?.error || "Failed to start payment");

      const { razorpay_order_id, key, amount_paise, currency } = orderJson;

      // 3) Open Razorpay checkout
      const rzp = new window.Razorpay({
        key,
        amount: amount_paise,
        currency: currency || "INR",
        name: "Chakra Healing",
        description: selectedItems.map((item) => item.service.title).join(", "),
        order_id: razorpay_order_id,
        prefill: {
          name: name.trim(),
          email: finalEmail || "",
          contact: finalPhone || "",
        },
        notes: {
          booking_id: String(newBookingId),
        },
        handler: async function (resp: any) {
          try {
            // 4) Verify signature + mark booking paid on server
            const vr = await fetch("/api/service-bookings/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                booking_id: newBookingId,
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
              }),
            });

            const vj = await vr.json();
            if (!vr.ok || !vj.ok)
              throw new Error(vj?.error || "Payment verification failed");

            setDone(true);
          } catch (e: any) {
            setPayError(e?.message || "Payment verification failed");
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            // payment cancelled by user
            setSubmitting(false);
          },
        },
        theme: { color: "#5B21B6" },
      });

      rzp.open();
    } catch (err: any) {
      setPayError(err?.message || "Something went wrong");
      setSubmitting(false);
    }
  };

  function addService(s: ServiceRow) {
    setSelectedItems((prev) => {
      const idx = prev.findIndex((p) => p.service.id === s.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { service: s, qty: 1 }];
    });
  }

  function removeService(serviceId: number) {
    setSelectedItems((prev) => prev.filter((p) => p.service.id !== serviceId));
  }

  function setQty(serviceId: number, qty: number) {
    const safe = Math.max(1, Math.min(99, qty || 1));
    setSelectedItems((prev) =>
      prev.map((p) => (p.service.id === serviceId ? { ...p, qty: safe } : p))
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-10">
      {/* Left info column (address & note as per your design) */}
      <aside className="md:col-span-2">
        <h2 className="text-2xl md:text-3xl font-semibold text-purple-900">
          Book Your Chakra Healing Session
        </h2>
        <p className="mt-2 text-purple-900/70 text-sm md:text-base">
          Rebalance your mind, body, and spirit — one session at a time. Select
          your therapy, share your details, and we’ll prepare your peaceful
          space.
        </p>

        <div className="mt-8 space-y-6 text-sm md:text-base text-purple-900">
          <div>
            <div className="font-semibold">Address</div>
            <div className="text-purple-900/80">
              Hong Kong Bazaar, Sector 57, Gurgaon
            </div>
            {location === "center" && (
              <p className="mt-1 text-[12px] text-purple-900/60">
                Note: You have to be physically present at this location for
                therapy.
              </p>
            )}
          </div>

          <div>
            <div className="font-semibold">Phone number</div>
            <div className="text-purple-900/80">+91 98765 43210</div>
          </div>

          <div>
            <div className="font-semibold">Email</div>
            <div className="text-purple-900/80">chakra@gmail.com</div>
          </div>

          <div className="flex gap-4">
            <Link
              href="https://instagram.com"
              className="text-purple-700 hover:underline"
            >
              Instagram
            </Link>
            <Link
              href="https://twitter.com"
              className="text-purple-700 hover:underline"
            >
              Twitter
            </Link>
            <Link
              href="https://facebook.com"
              className="text-purple-700 hover:underline"
            >
              Facebook
            </Link>
          </div>
        </div>
      </aside>

      {/* Right form */}
      <section className="md:col-span-3">
        <form onSubmit={onSubmit} className="space-y-4">
          {/* Selected therapy (pre-filled if coming from service) */}
          <div className="rounded-2xl border border-purple-900/10 p-4">
            <label className="block text-sm font-medium text-purple-900 mb-2">
              Select Therapy Type
            </label>

            {/* visible selected capsule */}
            {/* <div className="flex items-center gap-3">
              {selected ? (
                <>
                  <div className="relative w-10 h-10 overflow-hidden rounded-lg">
                    <Image
                      src={toPublicUrl(selected.image_path)}
                      alt={selected.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  

                  <div className="font-medium text-purple-900">
                    {selected.title}
                    <div className="text-xs text-purple-900/70 mt-0.5">
                      {inr(selected.price_paise ?? 0)}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="ml-auto text-sm text-purple-700 hover:underline"
                    onClick={() => setSelected(null)}
                  >
                    Change
                  </button>
                </>
              ) : (
                <div className="text-sm text-purple-900/70">
                  No therapy pre-selected
                </div>
              )}
            </div> */}

            <div className="flex flex-col gap-3">
              {selectedItems.length ? (
                <div className="space-y-2">
                  {selectedItems.map(({ service, qty }) => (
                    <div
                      key={service.id}
                      className="flex items-center gap-3 rounded-xl border border-purple-900/10 p-2"
                    >
                      <div className="relative w-10 h-10 overflow-hidden rounded-lg shrink-0">
                        <Image
                          src={toPublicUrl(service.image_path)}
                          alt={service.title}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="font-medium text-purple-900 truncate">
                          {service.title}
                        </div>
                        <div className="text-xs text-purple-900/70">
                          {inr(service.price_paise ?? 0)}
                        </div>
                      </div>

                      <div className="ml-auto flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={99}
                          value={qty}
                          onChange={(e) =>
                            setQty(service.id, Number(e.target.value))
                          }
                          className="w-16 rounded-lg border border-purple-900/10 px-2 py-1 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removeService(service.id)}
                          className="text-sm text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between pt-1">
                    <div className="text-sm text-purple-900/70">Total</div>
                    <div className="text-sm font-semibold text-purple-900">
                      {inr(selectedTotalPaise)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-purple-900/70">
                  No therapy selected yet.
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between">
              <div className="text-xs text-purple-900/60">
                Add multiple services in one booking.
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  const el = document.getElementById("svc-list");
                  if (el) el.classList.toggle("hidden");
                }}
                className="inline-flex items-center rounded-xl border border-purple-900/10 px-3 py-2 text-sm text-purple-900/80 hover:bg-purple-50"
              >
                + Add Service
              </button>
            </div>

            {/* Dropdown list (shows thumbnails) */}
            <div className="mt-3">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  const el = document.getElementById("svc-list");
                  if (el) el.classList.toggle("hidden");
                }}
                className="inline-flex items-center rounded-xl border border-purple-900/10 px-3 py-2 text-sm text-purple-900/80 hover:bg-purple-50"
              >
                {selectedItems
                  ? "Choose a different therapy"
                  : "Choose a therapy"}
                <svg
                  className="w-4 h-4 ml-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <div
                id="svc-list"
                className="hidden mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {services.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    // onClick={() => {
                    //   setSelected(s);
                    //   const el = document.getElementById("svc-list");
                    //   if (el) el.classList.add("hidden");
                    // }}

                    onClick={() => {
                      addService(s);
                      const el = document.getElementById("svc-list");
                      if (el) el.classList.add("hidden");
                    }}
                    className="flex items-center gap-3 rounded-xl border border-purple-900/10 p-2 hover:bg-purple-50"
                  >
                    <div className="relative w-10 h-10 overflow-hidden rounded-lg shrink-0">
                      <Image
                        src={toPublicUrl(s.image_path)}
                        alt={s.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="text-left">
                      <div className="text-left">
                        <div className="text-sm font-medium text-purple-900">
                          {s.title}
                        </div>
                        <div className="text-xs text-purple-900/70">
                          {inr(s.price_paise ?? 0)}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Contact fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-purple-900 mb-1">
                Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-purple-900/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-purple-900 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-purple-900/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
                placeholder="you@example.com"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-purple-900 mb-1">
              Phome Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-purple-900/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="+91 xxxxx xxxxx"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-purple-900 mb-1">
              Address
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-purple-900/10 px-3 py-2 min-h-[80px] focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="House / Street, City, State, Postal code"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-purple-900 mb-1">
                Preferred Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-purple-900/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-purple-900">
                Preferred Slot
              </label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-purple-900/10 px-4 py-2 text-sm focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Select a time slot</option>
                {TIME_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location selector (for now: one option) */}
          <div>
            <label className="block text-sm font-medium text-purple-900 mb-1">
              Preferred Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value as any)}
              className="w-full rounded-xl border border-purple-900/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              <option value="center">
                Center – Hong Kong Bazaar, Sector 57, Gurgaon
              </option>
            </select>
            {location === "center" && (
              <p className="mt-1 text-[12px] text-purple-900/60">
                Note: You have to be physically present at this location for
                therapy.
              </p>
            )}
          </div>

          {/* Special request */}
          <div>
            <label className="block text-sm font-medium text-purple-900 mb-1">
              Special Request
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-purple-900/10 px-3 py-2 min-h-[110px] focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="Anything we should know before your session?"
            />
          </div>

          {payError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {payError}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting || !name || selectedItems.length === 0}
            className="mt-2 inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold text-white
                       bg-gradient-to-r from-purple-900 to-purple-700 hover:opacity-95
                       focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-60"
          >
            {submitting
              ? "Opening payment..."
              : `Pay Securely with Razorpay • ${inr(selectedTotalPaise)}`}
          </button>

          {/* note area */}
          <p className="text-xs text-purple-900/60">
            We’ll confirm your session via call or message within 24 hours. Pay
            securely online or at our center.
          </p>
        </form>
      </section>

      {/* Confirmation dialog */}
      {done && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="grid place-items-center w-10 h-10 rounded-full bg-green-100 text-green-700">
                <svg
                  viewBox="0 0 24 24"
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                >
                  <path strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-purple-900">
                You’re all set!
              </h3>
            </div>
            <p className="mt-3 text-sm text-purple-900/70">
              Thank you for your booking. Our team will contact you shortly to
              confirm your session.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                href="/services"
                className="inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium text-white
                           bg-purple-800 hover:bg-purple-900"
              >
                Explore more services
              </Link>
              <Link
                href="/account#services"
                className="inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium
                           text-purple-900 border border-purple-900/15 hover:bg-purple-50"
              >
                Track your booking
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
