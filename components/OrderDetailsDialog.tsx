"use client";

import React, { useMemo } from "react";
import type { AccountOrder } from "./order-list";

function fmtMoney(paise: number, currency: string) {
  const amount = (paise ?? 0) / 100;
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount);
  } catch {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
}

function safeObj(v: any) {
  if (!v) return null;
  if (typeof v === "object") return v;
  if (typeof v === "string") {
    try { return JSON.parse(v); } catch { return null; }
  }
  return null;
}

export default function OrderDetailsDialog({
  open,
  onClose,
  order,
}: {
  open: boolean;
  onClose: () => void;
  order: AccountOrder | null;
}) {
  const addr = useMemo(() => safeObj(order?.address), [order]);

  if (!open || !order) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 w-[min(920px,95vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Order #{order.id}</h3>
            <p className="mt-1 text-sm text-gray-500">{new Date(order.created_at).toLocaleString("en-IN")}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
          >
            Close
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-gray-100 p-4">
              <h4 className="text-sm font-semibold text-gray-900">Payment</h4>
              <div className="mt-2 text-sm text-gray-700 space-y-1">
                <div><span className="text-gray-500">Method:</span> {order.payment_method ?? "—"}</div>
                <div><span className="text-gray-500">Status:</span> {order.payment_status ?? order.status ?? "—"}</div>
                <div className="font-semibold text-gray-900">{fmtMoney(order.total_paise, order.currency ?? "INR")}</div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 p-4">
              <h4 className="text-sm font-semibold text-gray-900">Contact</h4>
              <div className="mt-2 text-sm text-gray-700 space-y-1">
                <div>{order.contact_email ?? "—"}</div>
                <div>{order.contact_phone ?? "—"}</div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 p-4">
              <h4 className="text-sm font-semibold text-gray-900">Shipping</h4>
              <div className="mt-2 text-sm text-gray-700 space-y-1">
                <div><span className="text-gray-500">Method:</span> {order.shipping_method ?? "—"}</div>
                <div><span className="text-gray-500">Status:</span> {order.shipping_status ?? "in_process"}</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 p-4">
            <h4 className="text-sm font-semibold text-gray-900">Address</h4>
            {addr ? (
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                {Object.entries(addr).map(([k, v]) => (
                  <div key={k} className="col-span-2 sm:col-span-1">
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-500">{k.replaceAll("_", " ")}</div>
                    <div className="mt-1 text-gray-800">{String(v)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-2 text-sm text-gray-500">No address found.</div>
            )}
          </div>

          <div className="rounded-2xl border border-gray-100 overflow-hidden">
            <div className="border-b border-gray-100 px-4 py-3">
              <h4 className="text-sm font-semibold text-gray-900">Items</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500">
                  <tr className="border-b border-gray-50">
                    <th className="px-4 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">Variant</th>
                    <th className="px-4 py-3 font-medium">Qty</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.order_items ?? []).map((it) => {
                    const line = it.line_total_paise ?? it.unit_price_paise * it.quantity;
                    return (
                      <tr key={it.id} className="border-b border-gray-50">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-gray-100 ring-1 ring-gray-200 overflow-hidden">
                              {it.image_snapshot ? <img src={it.image_snapshot} className="h-full w-full object-cover" /> : null}
                            </div>
                            <div className="font-medium text-gray-900">{it.name_snapshot}</div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-gray-700">
                          {it.size_snapshot ? `Size: ${it.size_snapshot}` : "—"}
                          {it.color_snapshot ? ` • Color: ${it.color_snapshot}` : ""}
                        </td>
                        <td className="px-4 py-4">{it.quantity}</td>
                        <td className="px-4 py-4 font-semibold text-gray-900">{fmtMoney(line, order.currency ?? "INR")}</td>
                      </tr>
                    );
                  })}
                  {(order.order_items ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-gray-500">No items found.</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
