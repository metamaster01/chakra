// 'use client';
// type Order = {
//   id: number;
//   status: string;
//   created_at: string;
//   subtotal_paise?: number;
//   order_items?: { id:number; name_snapshot:string; qty:number; total_paise:number }[];
// };

// const fmtINR = (p:number) => new Intl.NumberFormat('en-IN',{ style:'currency', currency:'INR'}).format(p/100);

// const statusTone: Record<string, string> = {
//   created: 'bg-amber-100 text-purple-900',
//   pending: 'bg-amber-100 text-purple-900',
//   paid: 'bg-emerald-100 text-emerald-900',
//   shipped: 'bg-blue-100 text-blue-900',
//   delivered: 'bg-purple-100 text-purple-900',
//   cancelled: 'bg-rose-100 text-rose-900',
//   expired: 'bg-slate-100 text-slate-700',
// };

// export default function OrdersList({ orders=[] }: { orders: Order[] }) {
//   if (!orders.length) {
//     return <div className="rounded-xl border border-purple-900/10 p-5 text-purple-900/70 bg-white">No orders yet.</div>;
//   }

//   return (
//     <div className="space-y-4">
//       {orders.map(o => (
//         <div key={o.id} className="rounded-xl border border-purple-900/10 bg-white overflow-hidden">
//           <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-amber-200 to-amber-300">
//             <div className="text-purple-900 font-medium">Order #{o.id}</div>
//             <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusTone[o.status] ?? 'bg-slate-100 text-slate-700'}`}>
//               {o.status}
//             </span>
//           </div>
//           <div className="p-4 text-sm">
//             <div className="text-purple-900/80">Placed: {new Date(o.created_at).toLocaleString()}</div>
//             <div className="mt-2 space-y-2">
//               {(o.order_items||[]).map(it => (
//                 <div key={it.id} className="flex items-center justify-between">
//                   <div className="text-purple-900">{it.name_snapshot} <span className="text-purple-900/60">× {it.qty}</span></div>
//                   <div className="text-purple-900 font-medium">{fmtINR(it.total_paise)}</div>
//                 </div>
//               ))}
//             </div>
//             <div className="mt-3 border-t pt-3 flex justify-end">
//               <div className="text-purple-900 font-semibold">Subtotal: {fmtINR(o.subtotal_paise)}</div>
//             </div>
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// }


"use client";

import React, { useMemo, useState } from "react";
import OrderDetailsDialog from "./OrderDetailsDialog";
import CancelOrderDialog from "./CancelOrderDialog";

export type AccountOrderItem = {
  id: number;
  name_snapshot: string;
  quantity: number;
  unit_price_paise: number;
  line_total_paise: number | null;
  image_snapshot: string | null;
  color_snapshot: string | null;
  size_snapshot: string | null;
};

export type AccountOrder = {
  id: number;
  created_at: string;
  currency: string;
  total_paise: number;

  status: string | null; // order_status
  payment_status: string | null;
  payment_method: string | null;

  shipping_method: string | null;
  shipping_status: string | null;

  notes: string | null;
  address: any | null;
  contact_email: string | null;
  contact_phone: string | null;

  order_items: AccountOrderItem[];
};

function fmtMoney(paise: number, currency: string) {
  const amount = (paise ?? 0) / 100;
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount);
  } catch {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
}

function pill(tone: "green" | "yellow" | "red" | "gray", label: string) {
  const cls =
    tone === "green"
      ? "bg-green-50 text-green-700 ring-green-200"
      : tone === "yellow"
        ? "bg-yellow-50 text-yellow-700 ring-yellow-200"
        : tone === "red"
          ? "bg-red-50 text-red-700 ring-red-200"
          : "bg-gray-50 text-gray-700 ring-gray-200";

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1 ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}

function normalizeShippingStatus(v: string | null | undefined) {
  const s = (v ?? "").toLowerCase();
  if (s === "completed") return "completed";
  if (s === "cancelled" || s === "canceled") return "cancelled";
  if (s === "in_process" || s === "in process" || s === "inprogress" || s === "in-progress") return "in_process";
  return "in_process";
}

function canCancel(o: AccountOrder) {
  const paid = (o.payment_status ?? "").toLowerCase() === "paid" || (o.status ?? "").toLowerCase() === "paid";
  if (!paid) return false;
  const ss = normalizeShippingStatus(o.shipping_status);
  if (ss === "completed" || ss === "cancelled") return false;
  return true;
}

export default function OrdersSection({ orders }: { orders: AccountOrder[] }) {
  const [rows, setRows] = useState<AccountOrder[]>(orders ?? []);

  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState<AccountOrder | null>(null);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [canceling, setCanceling] = useState<AccountOrder | null>(null);

  const totalOrders = rows.length;

  const paidOrders = useMemo(() => {
    return rows.filter((o) => ((o.payment_status ?? "").toLowerCase() === "paid" || (o.status ?? "").toLowerCase() === "paid"));
  }, [rows]);

  if (!totalOrders) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 text-gray-600">
        No orders yet.
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
      <div className="border-b border-gray-100 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900">My Orders</h3>
            <p className="mt-1 text-sm text-gray-500">
              {paidOrders.length} paid order{paidOrders.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {paidOrders.map((o) => {
          const ss = normalizeShippingStatus(o.shipping_status);
          const statusPill =
            ss === "completed" ? pill("green", "Completed")
              : ss === "cancelled" ? pill("red", "Cancelled")
              : pill("yellow", "In process");

          const qty = (o.order_items ?? []).reduce((s, it) => s + (it.quantity ?? 0), 0);
          const first = o.order_items?.[0];

          return (
            <div key={o.id} className="p-5 hover:bg-gray-50/60">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-sm font-semibold text-gray-900">Order #{o.id}</div>
                    {statusPill}
                    <div className="text-xs text-gray-500">{new Date(o.created_at).toLocaleString("en-IN")}</div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-700">
                    <span className="font-medium">{fmtMoney(o.total_paise, o.currency ?? "INR")}</span>
                    <span className="text-gray-400">•</span>
                    <span className="uppercase">{o.payment_method ?? "—"}</span>
                    <span className="text-gray-400">•</span>
                    <span>{qty} item{qty === 1 ? "" : "s"}</span>
                  </div>

                  {first?.name_snapshot ? (
                    <div className="mt-2 text-sm text-gray-600">
                      {first.name_snapshot}
                      {o.order_items.length > 1 ? <span className="text-gray-500"> +{o.order_items.length - 1} more</span> : null}
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setSelected(o); setViewOpen(true); }}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
                  >
                    View details
                  </button>

                  {canCancel(o) ? (
                    <button
                      onClick={() => { setCanceling(o); setCancelOpen(true); }}
                      className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <OrderDetailsDialog open={viewOpen} onClose={() => setViewOpen(false)} order={selected} />

      <CancelOrderDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        order={canceling}
        onCancelled={(orderId) => {
          setRows((cur) => cur.map((o) => (o.id === orderId ? { ...o, shipping_status: "cancelled" } : o)));
        }}
      />
    </div>
  );
}

