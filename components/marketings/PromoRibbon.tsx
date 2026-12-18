// 'use client';

// import { useEffect, useState } from 'react';
// import { createClient } from '@/lib/supabase-browser';

// type Ribbon = {
//   id: string;
//   text: string;
//   link?: string;
//   background_color: string;
//   text_color: string;
// };

// const REPEAT_COUNT = 12; // 🔥 controls density (desktop safe)

// export default function PromoRibbon() {
//   const supabase = createClient();
//   const [ribbon, setRibbon] = useState<Ribbon | null>(null);

//   useEffect(() => {
//     const fetchRibbon = async () => {
//       const { data } = await supabase
//         .from('marketing_ribbons')
//         .select('*')
//         .eq('is_active', true)
//         .order('priority', { ascending: false })
//         .limit(1)
//         .single();

//       if (data) setRibbon(data);
//     };

//     fetchRibbon();
//   }, [supabase]);

//   if (!ribbon) return null;

//   return (
//     <div
//       className="relative w-full overflow-hidden"
//       style={{ backgroundColor: ribbon.background_color }}
//     >
//       <div className="marquee-wrapper">
//         {/* Track 1 */}
//         <div className="marquee-track">
//           <MarqueeContent ribbon={ribbon} />
//         </div>

//         {/* Track 2 (duplicate for seamless loop) */}
//         <div className="marquee-track">
//           <MarqueeContent ribbon={ribbon} />
//         </div>
//       </div>
//     </div>
//   );
// }

// function MarqueeContent({ ribbon }: { ribbon: Ribbon }) {
//   return (
//     <div
//       className="marquee-content"
//       style={{ color: ribbon.text_color }}
//     >
//       {Array.from({ length: REPEAT_COUNT }).map((_, i) => (
//         <span key={i} className="flex items-center">
//           <a
//             href={ribbon.link || '#'}
//             className="hover:underline whitespace-nowrap"
//           >
//             {ribbon.text}
//           </a>
//           <span className="mx-6 text-lg">•</span>
//         </span>
//       ))}
//     </div>
//   );
// }



'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase-browser';

type Ribbon = {
  id: string;
  text: string;
  link?: string;
  background_color: string;
  text_color: string;
};

const REPEAT_COUNT = 20; // Increased for smoother loops

export default function PromoRibbon() {
  const supabase = createClient();
  const [ribbon, setRibbon] = useState<Ribbon | null>(null);

  useEffect(() => {
    const fetchRibbon = async () => {
      const { data } = await supabase
        .from('marketing_ribbons')
        .select('*')
        .eq('is_active', true)
        .order('priority', { ascending: false })
        .limit(1)
        .single();

      if (data) setRibbon(data);
    };

    fetchRibbon();
  }, [supabase]);

  if (!ribbon) return null;

  return (
    <div
      className="relative w-full overflow-hidden "
      style={{ backgroundColor: ribbon.background_color }}
    >
      <div className="marquee-wrapper">
        <MarqueeContent ribbon={ribbon} />
        <MarqueeContent ribbon={ribbon} />
      </div>
    </div>
  );
}

function MarqueeContent({ ribbon }: { ribbon: Ribbon }) {
  return (
    <div
      className="marquee-content"
      style={{ color: ribbon.text_color }}
    >
      {Array.from({ length: REPEAT_COUNT }).map((_, i) => (
        <span key={i} className="inline-flex items-center">
          <a
            href={ribbon.link || '#'}
            className="hover:underline whitespace-nowrap px-1"
          >
            {ribbon.text}
          </a>
          <span className="mx-4 text-lg">•</span>
        </span>
      ))}
    </div>
  );
}