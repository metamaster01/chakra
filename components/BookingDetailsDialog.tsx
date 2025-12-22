"use client";

import React, { useMemo } from "react";
import type { AccountBooking } from "./booking-list";

function safeObj(v: any) {
  if (!v) return null;
  if (typeof v === "object") return v;
  if (typeof v === "string") {
    try { return JSON.parse(v); } catch { return null; }
  }
  return null;
}

export default function BookingDetailsDialog({
  open,
  onClose,
  booking,
}: {
  open: boolean;
  onClose: () => void;
  booking: AccountBooking | null;
}) {
  const addr = useMemo(() => safeObj(booking?.address), [booking]);

  if (!open || !booking) return null;

  const title = booking.services?.title ?? booking.other_therapy ?? "Service";

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 w-[min(820px,95vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Booking #{booking.id}</h3>
            <p className="mt-1 text-sm text-gray-500">{title}</p>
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
              <h4 className="text-sm font-semibold text-gray-900">Schedule</h4>
              <div className="mt-2 text-sm text-gray-700 space-y-1">
                <div><span className="text-gray-500">Date:</span> {booking.preferred_date ?? "—"}</div>
                <div><span className="text-gray-500">Time:</span> {booking.preferred_slot ?? "—"}</div>
                <div><span className="text-gray-500">Timezone:</span> {booking.timezone ?? "—"}</div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 p-4">
              <h4 className="text-sm font-semibold text-gray-900">Contact</h4>
              <div className="mt-2 text-sm text-gray-700 space-y-1">
                <div className="font-medium text-gray-900">{booking.contact_name}</div>
                <div>{booking.contact_email ?? "—"}</div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 p-4">
              <h4 className="text-sm font-semibold text-gray-900">Status</h4>
              <div className="mt-2 text-sm text-gray-700 space-y-1">
                <div><span className="text-gray-500">Booking:</span> {booking.status}</div>
                <div><span className="text-gray-500">Payment:</span> {booking.payment_status}</div>
                <div><span className="text-gray-500">Location:</span> {booking.preferred_location ?? "—"}</div>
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

          {booking.notes ? (
            <div className="rounded-2xl border border-gray-100 p-4">
              <h4 className="text-sm font-semibold text-gray-900">Notes</h4>
              <div className="mt-2 text-sm text-gray-700">{booking.notes}</div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
