// 'use client';
// type Booking = {
//   id:number; status:string; start_time:string; end_time:string;
//   services?: { name:string } | null;
// };

// const tone: Record<string,string> = {
//   pending: 'bg-amber-100 text-purple-900',
//   confirmed: 'bg-emerald-100 text-emerald-900',
//   cancelled: 'bg-rose-100 text-rose-900',
//   completed: 'bg-purple-100 text-purple-900',
// };

// export default function BookingsList({ bookings=[] }: { bookings: Booking[] }) {
//   if (!bookings.length) {
//     return <div className="rounded-xl border border-purple-900/10 p-5 text-purple-900/70 bg-white">No bookings yet.</div>;
//   }
//   return (
//     <div className="grid gap-4 sm:grid-cols-2">
//       {bookings.map(b => (
//         <div key={b.id} className="rounded-xl border border-purple-900/10 bg-white overflow-hidden">
//           <div className="px-4 py-3 bg-gradient-to-r from-amber-200 to-amber-300 flex items-center justify-between">
//             <div className="text-purple-900 font-medium">{b.services?.name || 'Service'}</div>
//             <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${tone[b.status] ?? 'bg-slate-100 text-slate-700'}`}>{b.status}</span>
//           </div>
//           <div className="p-4 text-sm text-purple-900">
//             <div>Starts: {new Date(b.start_time).toLocaleString()}</div>
//             <div>Ends: {new Date(b.end_time).toLocaleString()}</div>
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// }



"use client";

import React, { useMemo, useState } from "react";
import BookingDetailsDialog from "./BookingDetailsDialog";
import CancelBookingDialog from "./CancelBookingDialog";

export type AccountBooking = {
  id: number;
  status: string;
  created_at: string;

  service_id: number | null;
  other_therapy: string | null;

  contact_name: string;
  contact_email: string | null;

  address: any | null;

  preferred_date: string | null; // date
  // preferred_time: string | null;
  preferred_slot: string | null;
  timezone: string | null;
  preferred_location: string | null;

  notes: string | null;
  payment_status: string;

  services: { title: string; slug: string; image_path: string | null } | null;
};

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

function normalizeBookingStatus(s: string | null | undefined) {
  const v = (s ?? "").toLowerCase();
  if (v === "confirmed") return { label: "Confirmed", tone: "green" as const };
  if (v === "completed") return { label: "Completed", tone: "gray" as const };
  if (v === "cancelled" || v === "canceled") return { label: "Cancelled", tone: "red" as const };
  return { label: "Pending", tone: "yellow" as const };
}

function canCancel(b: AccountBooking) {
  const s = (b.status ?? "").toLowerCase();
  if (s === "cancelled" || s === "completed") return false;
  return true;
}

function prettySchedule(b: AccountBooking) {
  if (!b.preferred_date && !b.preferred_slot) return "—";
  const d = b.preferred_date ?? "";
  const t = b.preferred_slot ?? "";
  const tz = b.timezone ? ` (${b.timezone})` : "";
  return `${d}${t ? ` • ${t}` : ""}${tz}`;
}

export default function BookingsSection({ bookings }: { bookings: AccountBooking[] }) {
  const [rows, setRows] = useState<AccountBooking[]>(bookings ?? []);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selected, setSelected] = useState<AccountBooking | null>(null);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [canceling, setCanceling] = useState<AccountBooking | null>(null);

  const visible = useMemo(() => rows ?? [], [rows]);

  if (!visible.length) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 text-gray-600">
        No bookings yet.
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
      <div className="border-b border-gray-100 p-5">
        <h3 className="text-base font-semibold text-gray-900">My Bookings</h3>
        <p className="mt-1 text-sm text-gray-500">{visible.length} booking(s)</p>
      </div>

      <div className="divide-y divide-gray-100">
        {visible.map((b) => {
          const s = normalizeBookingStatus(b.status);
          const title = b.services?.title ?? b.other_therapy ?? "Service";
          const sched = prettySchedule(b);

          return (
            <div key={b.id} className="p-5 hover:bg-gray-50/60">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-sm font-semibold text-gray-900">Booking #{b.id}</div>
                    {pill(s.tone, s.label)}
                    <div className="text-xs text-gray-500">{new Date(b.created_at).toLocaleString("en-IN")}</div>
                  </div>

                  <div className="mt-2 text-sm text-gray-700">
                    <span className="font-medium text-gray-900">{title}</span>
                    <span className="text-gray-400"> • </span>
                    <span>{sched}</span>
                  </div>

                  {b.preferred_location ? (
                    <div className="mt-1 text-sm text-gray-600">Location: {b.preferred_location}</div>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setSelected(b); setDetailsOpen(true); }}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
                  >
                    View details
                  </button>

                  {canCancel(b) ? (
                    <button
                      onClick={() => { setCanceling(b); setCancelOpen(true); }}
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

      <BookingDetailsDialog open={detailsOpen} onClose={() => setDetailsOpen(false)} booking={selected} />

      <CancelBookingDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        booking={canceling}
        onCancelled={(id) => setRows((cur) => cur.map((x) => (x.id === id ? { ...x, status: "cancelled" } : x)))}
      />
    </div>
  );
}
