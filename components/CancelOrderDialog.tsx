"use client";

import React, { useState } from "react";
import type { AccountOrder } from "./order-list";
import { createClient } from "@/lib/supabase-browser";

export default function CancelOrderDialog({
  open,
  onClose,
  order,
  onCancelled,
}: {
  open: boolean;
  onClose: () => void;
  order: AccountOrder | null;
  onCancelled: (orderId: number) => void;
}) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!open || !order) return null;

  async function confirmCancel() {
    if (!order) return;
    setErr(null);
    const r = reason.trim();
    if (r.length < 5) {
      setErr("Please add a short reason (min 5 characters).");
      return;
    }

    setLoading(true);
    try {
      const supabase = await (createClient() as any);

      // 1) current user (to store user_id in cancellation request)
      const { data: userRes, error: uErr } = await supabase.auth.getUser();
      if (uErr) throw uErr;
      const userId = userRes?.user?.id;
      if (!userId) throw new Error("Not authenticated.");

    

      // 2) insert request
      const { error: insErr } = await supabase
        .from("order_cancellation_requests")
        .insert({
          order_id: order.id,
          user_id: userId,
          reason: r,
        });

      if (insErr) throw insErr;

      // 3) update orders.shipping_status => cancelled
      const { error: upErr } = await supabase
        .from("orders")
        .update({ shipping_status: "cancelled", updated_at: new Date().toISOString() })
        .eq("id", order.id);

      if (upErr) throw upErr;

      onCancelled(order.id);
      onClose();
      setReason("");
    } catch (e: any) {
      setErr(e?.message ?? "Failed to cancel order.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 w-[min(560px,95vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white shadow-xl">
        <div className="border-b border-gray-100 px-6 py-5">
          <h3 className="text-lg font-semibold text-gray-900">Cancel Order #{order.id}</h3>
          <p className="mt-1 text-sm text-gray-500">
            This will mark the order as cancelled and notify the admin.
          </p>
        </div>

        <div className="px-6 py-5">
          {err ? <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</div> : null}

          <label className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Reason
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            placeholder="Tell us why you want to cancel..."
            className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500/20"
          />

          <div className="mt-6 flex justify-end gap-2">
            <button
              onClick={onClose}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              Keep order
            </button>
            <button
              onClick={confirmCancel}
              disabled={loading}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
            >
              {loading ? "Cancelling..." : "Confirm cancel"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
