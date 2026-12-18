// 'use client';

// import { useEffect, useState } from 'react';
// import { createClient } from '@/lib/supabase-browser';
// import CountdownTimer from './CountdownTimer';
// import { MarketingPopup as PopupType } from './popup.types';

// export default function MarketingPopup({
//   productId,
//   serviceId,
// }: {
//   productId?: string;
//   serviceId?: string;
// }) {
//   const supabase = createClient();
//   const [popup, setPopup] = useState<PopupType | null>(null);
//   const [open, setOpen] = useState(false);

//   useEffect(() => {
//     const fetchPopup = async () => {
//       const { data } = await supabase
//         .from('marketing_popups')
//         .select('*')
//         .eq('is_active', true)
//         .order('priority', { ascending: false });

//       if (!data?.length) return;

//       const matched = data.find((p) => {
//         if (p.target_scope === 'global') return true;
//         if (p.target_scope === 'product' && p.product_id === productId)
//           return true;
//         if (p.target_scope === 'service' && p.service_id === serviceId)
//           return true;
//         return false;
//       });

//       if (!matched) return;

//       const key = `popup_seen_${matched.id}`;
//       const lastSeen = localStorage.getItem(key);
//       if (lastSeen) {
//         const diff =
//           Date.now() - new Date(lastSeen).getTime();
//         if (diff < matched.dismiss_cooldown_hours * 3600000) {
//           return;
//         }
//       }

//       setPopup(matched);
//       setTimeout(
//         () => setOpen(true),
//         matched.show_after_seconds * 1000
//       );
//     };

//     fetchPopup();
//   }, [productId, serviceId, supabase]);

//   if (!popup || !open) return null;

//   return (
//     <div className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center px-4">
//       <div className="bg-white w-full max-w-md rounded-2xl shadow-xl relative animate-scaleIn">

//         {/* Close */}
//         <button
//           onClick={() => {
//             localStorage.setItem(
//               `popup_seen_${popup.id}`,
//               new Date().toISOString()
//             );
//             setOpen(false);
//           }}
//           className="absolute top-3 right-3 text-gray-500 hover:text-black"
//         >
//           ✕
//         </button>

//         {popup.image_url && (
//           <img
//             src={popup.image_url}
//             className="w-full h-40 object-cover rounded-t-2xl"
//             alt=""
//           />
//         )}

//         <div className="p-6 text-center">
//           {popup.logo_url && (
//             <img
//               src={popup.logo_url}
//               className="h-10 mx-auto mb-3"
//               alt=""
//             />
//           )}

//           <h3 className="text-xl font-semibold">
//             {popup.title}
//           </h3>

//           {popup.description && (
//             <p className="text-gray-600 mt-2">
//               {popup.description}
//             </p>
//           )}

//           {popup.has_timer && popup.timer_end_at && (
//             <CountdownTimer endAt={popup.timer_end_at} />
//           )}

//           {popup.primary_cta_label && popup.primary_cta_link && (
//             <a
//               href={popup.primary_cta_link}
//               className="inline-block mt-5 bg-rose-600 text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-rose-700 transition"
//             >
//               {popup.primary_cta_label}
//             </a>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }






'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase-browser';
import CountdownTimer from './CountdownTimer';
import { MarketingPopup as PopupType } from './popup.types';

/**
 * Title markup: wrap a phrase in *asterisks* to render it in the
 * italic serif accent style, e.g.  "Your first conversation is *on me.*"
 */
function renderTitle(title: string) {
  return title.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
      <em
        key={i}
        className="italic"
        style={{ color: 'var(--popup-accent)' }}
      >
        {part.slice(1, -1)}
      </em>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

const ArrowIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M3.5 10.5L10.5 3.5M10.5 3.5H4.5M10.5 3.5V9.5"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ChatIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 20.5l1.6-5.3A8.5 8.5 0 1 1 21 11.5Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function MarketingPopup({
  productId,
  serviceId,
}: {
  productId?: string;
  serviceId?: string;
}) {
  // create the client once, so it doesn't re-trigger the effect on every render
  const supabase = useMemo(() => createClient(), []);
  const [popup, setPopup] = useState<PopupType | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const fetchPopup = async () => {
      const nowIso = new Date().toISOString();

      const { data } = await supabase
        .from('marketing_popups')
        .select('*')
        .eq('is_active', true)
        // respect the schedule window (start_at / end_at)
        .or(`start_at.is.null,start_at.lte.${nowIso}`)
        .or(`end_at.is.null,end_at.gte.${nowIso}`)
        .order('priority', { ascending: false });

      if (cancelled || !data?.length) return;

      const matched = (data as PopupType[]).find((p) => {
        if (p.target_scope === 'global') return true;
        if (p.target_scope === 'product' && p.product_id === productId)
          return true;
        if (p.target_scope === 'service' && p.service_id === serviceId)
          return true;
        return false;
      });

      if (!matched) return;

      setPopup(matched);
      timer = setTimeout(
        () => setOpen(true),
        matched.show_after_seconds * 1000
      );
    };

    fetchPopup();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [productId, serviceId, supabase]);

  const dismiss = () => {
    if (popup) {
      try {
        localStorage.setItem(
          `popup_seen_${popup.id}`,
          new Date().toISOString()
        );
      } catch {
        /* ignore */
      }
    }
    setOpen(false);
  };

  // close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, popup]);

  if (!popup || !open) return null;

  // Theme can be overridden per popup from the `theme` jsonb column
  const t = popup.theme ?? {};
  const cssVars = {
    '--popup-accent': t.accent ?? '#b8860b',
    '--popup-text': t.text ?? '#1f1a17',
    '--popup-muted': t.muted ?? '#5b554f',
    '--popup-btn-bg': t.buttonBg ?? '#1f1a17',
    '--popup-btn-text': t.buttonText ?? '#ffffff',
  } as React.CSSProperties;

  // Brand logo: a per-popup override from the DB, otherwise the site logo
  const logo = popup.logo_url || '/hero-2.png';

  return (
    <>
      <style>{`
        @keyframes popupSlideIn {
          from { opacity: 0; transform: translateY(16px) scale(.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1); }
        }
      `}</style>

      <div
        role="dialog"
        aria-modal="false"
        aria-label={popup.title.replace(/\*/g, '')}
        style={{
          ...cssVars,
          animation: 'popupSlideIn .45s cubic-bezier(.22,1,.36,1) both',
        }}
        className="fixed bottom-4 left-4 right-4 z-[9999] sm:left-auto sm:right-6 sm:bottom-6 sm:w-[400px]"
      >
        <div
          className="relative overflow-hidden rounded-[28px] border border-white/70 p-5 shadow-[0_20px_60px_-15px_rgba(60,40,10,0.25)] backdrop-blur-xl sm:p-6"
          style={{
            background:
              t.background ??
              'linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(250,246,238,0.92) 100%)',
          }}
        >
          {/* soft gold glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-30 blur-3xl"
            style={{ background: 'var(--popup-accent)' }}
          />

          {/* Close */}
          <button
            onClick={dismiss}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-[var(--popup-muted)] transition hover:bg-black/5 hover:text-[var(--popup-text)]"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M2 2l8 8M10 2l-8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Header: avatar + eyebrow + title */}
          <div className="relative flex items-start gap-4">
            {/* Logo badge – contained (never cropped), so any logo shape fits */}
            <div
              className="flex h-[60px] min-w-[60px] max-w-[104px] shrink-0 items-center justify-center rounded-2xl bg-white/90 px-2.5 py-2 shadow-sm"
              style={{ boxShadow: '0 0 0 1.5px var(--popup-accent), 0 4px 12px -4px rgba(0,0,0,0.12)' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logo}
                alt="Logo"
                className="max-h-full max-w-full object-contain"
              />
            </div>


            <div className="min-w-0 pr-6">
              {popup.eyebrow && (
                <p
                  className="mb-1 text-[11px] font-medium uppercase tracking-[0.22em]"
                  style={{ color: 'var(--popup-accent)' }}
                >
                  {popup.eyebrow}
                </p>
              )}
              <h3
                className="font-serif text-[24px] leading-[1.15] sm:text-[26px]"
                style={{ color: 'var(--popup-text)' }}
              >
                {renderTitle(popup.title)}
              </h3>
            </div>
          </div>

          {/* Description */}
          {popup.description && (
            <p
              className="relative mt-4 text-[15px] leading-relaxed"
              style={{ color: 'var(--popup-muted)' }}
            >
              {popup.description}
            </p>
          )}

          {/* Timer */}
          {popup.has_timer && popup.timer_end_at && (
            <div className="relative mt-4">
              <CountdownTimer endAt={popup.timer_end_at} />
            </div>
          )}

          {/* CTAs */}
          <div className="relative mt-5 flex flex-col items-start gap-3">
            {popup.primary_cta_label && popup.primary_cta_link && (
              <a
                href={popup.primary_cta_link}
                onClick={dismiss}
                className="group inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-medium shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:shadow-xl"
                style={{
                  background: 'var(--popup-btn-bg)',
                  color: 'var(--popup-btn-text)',
                }}
              >
                {popup.primary_cta_label}
                <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowIcon />
                </span>
              </a>
            )}

            {popup.secondary_cta_label && popup.secondary_cta_link && (
              <a
                href={popup.secondary_cta_link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={dismiss}
                className="inline-flex items-center gap-2 text-[15px] transition hover:opacity-70"
                style={{ color: 'var(--popup-muted)' }}
              >
                <span style={{ color: 'var(--popup-accent)' }}>
                  <ChatIcon />
                </span>
                {popup.secondary_cta_label}
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}