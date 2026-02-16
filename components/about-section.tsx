// "use client"
// import { ScrollReveal } from "./scroll-reveal"
// import { ShinyText } from "./shiny-text"
// import VariableProximityText from "./variable-proximity-text"

// export function AboutSection() {
//   return (
//     <section id="about-us" className="relative bg-white text-gray-900 px-8 md:px-14 pt-16 pb-10 md:pt-24 md:pb-16">
//       <div className="max-w-6xl mx-auto">
//         {/* Decorative faint curved lines behind headline */}
//         <div className="relative overflow-hidden">
//           <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20">
//             <svg className="w-[800px] max-w-[90%] h-auto text-gray-300" viewBox="0 0 600 300" fill="none">
//               <g stroke="currentColor" strokeWidth="0.8">
//                 <path d="M0 260 C150 210 450 210 600 260" />
//                 <path d="M0 235 C150 195 450 195 600 235" />
//                 <path d="M0 210 C150 180 450 180 600 210" />
//                 <path d="M0 185 C150 165 450 165 600 185" />
//                 <path d="M0 160 C150 150 450 150 600 160" />
//               </g>
//             </svg>
//           </div>

//           <ScrollReveal className="relative z-10 text-center mb-8 ">
//             <p className="text-sm tracking-wide text-gray-600 mb-2">About Chakra Healing Center</p>
//             <VariableProximityText
//               as="h2"
//               className="font-fraunces font-semibold text-2xl md:text-4xl leading-[1.35] text-balance mx-auto max-w-7xl"
//               text={
//                 "Founded in 2023 in Gurgaon, Chakra Healing Center was created as a sanctuary for people seeking peace in today’s fast‑paced world. We combine ancient healing wisdom with modern therapies to help you release stress, realign your energy, and rediscover balance."
//               }
//             />
//           </ScrollReveal>
//         </div>

//         {/* Mission + bullets */}
//         <div className="mt-12 grid md:grid-cols-2 gap-8 md:gap-12">
//           <div>
//             <ScrollReveal>
//               <h3 className="font-serif font-normal text-3xl md:text-4xl mb-2">
//                 Our Mission
//               </h3>
//             </ScrollReveal>
//             <p className="text-gray-600 mb-6">Guided by peace, rooted in healing.</p>
//           </div>

//           <div className="space-y-5">
//             {[
//               { lead: "Make peace and healing", rest: " accessible to everyone." },
//               { lead: "Provide personalized therapies", rest: " that restore clarity and calm." },
//               { lead: "Guide every person", rest: " toward Sukoon (tranquility) and Shanti (peace)." },
//             ].map((item, idx) => (
//               <ScrollReveal key={idx} delay={0.05 * idx} className="flex items-start gap-3">
//                 {/* leaf icon */}
//                 <svg
//                   className="mt-1 w-5 h-5 text-green-600 flex-shrink-0"
//                   viewBox="0 0 24 24"
//                   fill="currentColor"
//                   aria-hidden
//                 >
//                   <path d="M12 2c-1.7 3.2-4.4 5.3-8 6 2.6 1.2 5.3 1.1 8 0 2.7 1.1 5.4 1.2 8 0-3.6-.7-6.3-2.8-8-6zm-1 9c-3 0-5 2-5 5 3 0 5-2 5-5zm2 0c0 3 2 5 5 5 0-3-2-5-5-5z" />
//                 </svg>
//                 <div className="flex-1">
//                   <p className="text-gray-800">
//                     <span className="highlight">{item.lead}</span>
//                     {item.rest}
//                   </p>
//                   <div className="mt-3 h-px w-full bg-gray-200" />
//                 </div>
//               </ScrollReveal>
//             ))}
//           </div>
//         </div>

//         {/* Vision row */}
//         <div className="mt-12 grid md:grid-cols-2 gap-8 md:gap-12 items-start">
//           <div>
//             <ScrollReveal>
//               <h3 className="font-serif font-normal text-3xl md:text-4xl mb-2">
//                 Our Vision
//               </h3>
//             </ScrollReveal>
//             <p className="text-gray-600 mb-6">A future where inner peace is a way of life.</p>
//             <a
//               href="/about"
//               className="btn-shine inline-flex items-center rounded-full bg-[color:var(--color-secondary)] text-[color:var(--color-secondary-foreground)] px-6 py-2.5 text-sm font-medium transition-all hover:scale-[1.02] hover:bg-[color:var(--color-secondary)]/90"
//             >
//               Learn more about us
//             </a>
//           </div>
//           <div>
//             <p className="text-gray-800 leading-relaxed">
//               We envision a community where stress no longer dominates daily life — a space where healing, growth, and
//               inner harmony are part of everyday living.
//             </p>
//           </div>
//         </div>
//       </div>
//     </section>
//   )
// }













// 'use client';

// import React, { useEffect, useRef, useState } from 'react';

// const AboutSection = () => {
//   const sectionRef = useRef<HTMLElement>(null);
//   const textRef = useRef<HTMLParagraphElement>(null);
//   const [mounted, setMounted] = useState(false);

//   const text = "Founded in 2023 in Gurgaon, Chakra Healing Center was created as a sanctuary for people seeking peace in today's fast‑paced world. We combine ancient healing wisdom with modern therapies to help you release stress, realign your energy, and rediscover balance.";

//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   useEffect(() => {
//     if (!mounted || !textRef.current) return;

//     const initAnimations = async () => {
//       try {
//         const { gsap } = await import('gsap');
//         const { ScrollTrigger } = await import('gsap/ScrollTrigger');
        
//         gsap.registerPlugin(ScrollTrigger);

//         // Split text into words and wrap each in a span
//         const words = text.split(' ');
//         textRef.current!.innerHTML = words
//           .map((word) => `<span class="word">${word}</span>`)
//           .join(' ');

//         const wordElements = textRef.current!.querySelectorAll('.word');

//         // Animate each word from gray to black based on scroll
//         wordElements.forEach((word) => {
//           gsap.fromTo(
//             word,
//             {
//               color: '#D1D5DB',
//               opacity: 0.6,
//             },
//             {
//               color: '#1F2937',
//               opacity: 1,
//               ease: 'none',
//               scrollTrigger: {
//                 trigger: word,
//                 start: 'top 80%',
//                 end: 'top 30%',
//                 scrub: 1,
//               },
//             }
//           );
//         });

//         // Animate mission section
//         gsap.from('.mission-heading', {
//           y: 40,
//           opacity: 0,
//           duration: 0.8,
//           scrollTrigger: {
//             trigger: '.mission-heading',
//             start: 'top 85%',
//           }
//         });

//         // Animate mission items
//         gsap.from('.mission-item', {
//           x: -40,
//           opacity: 0,
//           duration: 0.6,
//           stagger: 0.15,
//           scrollTrigger: {
//             trigger: '.mission-items-container',
//             start: 'top 80%',
//           }
//         });

//         // Animate vision section
//         gsap.from('.vision-heading', {
//           y: 40,
//           opacity: 0,
//           duration: 0.8,
//           scrollTrigger: {
//             trigger: '.vision-heading',
//             start: 'top 85%',
//           }
//         });

//         gsap.from('.vision-content', {
//           x: 40,
//           opacity: 0,
//           duration: 0.8,
//           scrollTrigger: {
//             trigger: '.vision-content',
//             start: 'top 85%',
//           }
//         });

//       } catch (e) {
//         console.log('GSAP not available');
//       }
//     };

//     initAnimations();
//   }, [mounted, text]);

//   if (!mounted) return null;

//   return (
//     <section 
//       id="about-us"
//       ref={sectionRef}
//       className="relative bg-white text-gray-900 px-8 md:px-14 pt-16 pb-10 md:pt-24 md:pb-16"
//     >
//       <div className="max-w-6xl mx-auto">
//         {/* Decorative faint curved lines behind headline */}
//         <div className="relative overflow-hidden">
//           <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20">
//             <svg className="w-[800px] max-w-[90%] h-auto text-gray-300" viewBox="0 0 600 300" fill="none">
//               <g stroke="currentColor" strokeWidth="0.8">
//                 <path d="M0 260 C150 210 450 210 600 260" />
//                 <path d="M0 235 C150 195 450 195 600 235" />
//                 <path d="M0 210 C150 180 450 180 600 210" />
//                 <path d="M0 185 C150 165 450 165 600 185" />
//                 <path d="M0 160 C150 150 450 150 600 160" />
//               </g>
//             </svg>
//           </div>

//           <div className="relative z-10 text-center mb-8">
//             <p className="text-sm tracking-wide text-gray-600 mb-2">About Chakra Healing Center</p>
            
//             {/* Animated Text */}
//             <p
//               ref={textRef}
//               className="text-2xl md:text-4xl leading-[1.35] text-balance mx-auto max-w-7xl font-semibold"
//               style={{ fontFamily: 'Fraunces, serif' }}
//             >
//               {text}
//             </p>
//           </div>
//         </div>

//         {/* Mission + bullets */}
//         <div className="mt-12 grid md:grid-cols-2 gap-8 md:gap-12">
//           <div className="mission-heading">
//             <h3 className="font-serif font-normal text-3xl md:text-4xl mb-2">
//               Our Mission
//             </h3>
//             <p className="text-gray-600 mb-6">Guided by peace, rooted in healing.</p>
//           </div>

//           <div className="mission-items-container space-y-5">
//             {[
//               { lead: "Make peace and healing", rest: " accessible to everyone." },
//               { lead: "Provide personalized therapies", rest: " that restore clarity and calm." },
//               { lead: "Guide every person", rest: " toward Sukoon (tranquility) and Shanti (peace)." },
//             ].map((item, idx) => (
//               <div key={idx} className="mission-item flex items-start gap-3">
//                 {/* leaf icon */}
//                 <svg
//                   className="mt-1 w-5 h-5 text-green-600 flex-shrink-0"
//                   viewBox="0 0 24 24"
//                   fill="currentColor"
//                   aria-hidden
//                 >
//                   <path d="M12 2c-1.7 3.2-4.4 5.3-8 6 2.6 1.2 5.3 1.1 8 0 2.7 1.1 5.4 1.2 8 0-3.6-.7-6.3-2.8-8-6zm-1 9c-3 0-5 2-5 5 3 0 5-2 5-5zm2 0c0 3 2 5 5 5 0-3-2-5-5-5z" />
//                 </svg>
//                 <div className="flex-1">
//                   <p className="text-gray-800">
//                     <span className="font-semibold">{item.lead}</span>
//                     {item.rest}
//                   </p>
//                   <div className="mt-3 h-px w-full bg-gray-200" />
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Vision row */}
//         <div className="mt-12 grid md:grid-cols-2 gap-8 md:gap-12 items-start">
//           <div className="vision-heading">
//             <h3 className="font-serif font-normal text-3xl md:text-4xl mb-2">
//               Our Vision
//             </h3>
//             <p className="text-gray-600 mb-6">A future where inner peace is a way of life.</p>
//             <a
//               href="/about"
//               className="inline-flex items-center rounded-full bg-gray-900 text-white px-6 py-2.5 text-sm font-medium transition-all hover:scale-105 hover:bg-gray-800"
//             >
//               Learn more about us
//             </a>
//           </div>
//           <div className="vision-content">
//             <p className="text-gray-800 leading-relaxed">
//               We envision a community where stress no longer dominates daily life — a space where healing, growth, and
//               inner harmony are part of everyday living.
//             </p>
//           </div>
//         </div>
//       </div>

//       <style jsx>{`
//         .word {
//           display: inline-block;
//           margin: 0 0.15em;
//           transition: color 0.3s ease;
//         }
//       `}</style>
//     </section>
//   );
// };

// export default AboutSection;








// 'use client';

// import React, { useEffect, useRef, useState } from 'react';

// const AboutSection = () => {
//   const sectionRef = useRef<HTMLElement>(null);
//   const textRef = useRef<HTMLHeadingElement>(null);
//   const [mounted, setMounted] = useState(false);

//   const text =
//     "Founded in 2023 in Gurgaon, Chakra Healing Center was created as a sanctuary for people seeking peace in today’s fast-paced world. We combine ancient healing wisdom with modern therapies to help you release stress, realign your energy, and rediscover balance.";

//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   useEffect(() => {
//     if (!mounted || !textRef.current) return;

//     const initAnimation = async () => {
//       const { gsap } = await import('gsap');
//       const { ScrollTrigger } = await import('gsap/ScrollTrigger');

//       gsap.registerPlugin(ScrollTrigger);

//       // Split text into words
//       const words = text.split(' ');
//       textRef.current!.innerHTML = words
//         .map(word => `<span class="word-reveal">${word}</span>`)
//         .join(' ');

//       const wordElements = gsap.utils.toArray<HTMLElement>(
//         '.word-reveal',
//         textRef.current
//       );

//       // Initial state
//       gsap.set(wordElements, {
//         color: '#D1D5DB',
//         opacity: 0.6,
//       });

//       // Scroll-based reveal
//       gsap.timeline({
//         scrollTrigger: {
//           trigger: textRef.current,
//           start: 'top 75%',
//           end: 'bottom 35%',
//           scrub: 1,
//         },
//       }).to(wordElements, {
//         color: '#1F2937',
//         opacity: 1,
//         ease: 'none',
//         stagger: {
//           each: 0.08,
//           from: 'start',
//         },
//       });
//     };

//     initAnimation();
//   }, [mounted, text]);

//   if (!mounted) return null;

//   return (
//     <section
//       ref={sectionRef}
//       id="about-us"
//       className="relative bg-white px-6 md:px-14 pt-24 pb-20"
//     >
//       <div className="max-w-6xl mx-auto">
//         {/* Header */}
//         <div className="text-center mb-16">
//           <p className="text-sm tracking-wide text-gray-500 mb-4">
//             About Chakra Healing Center
//           </p>

//           {/* Scroll Reveal Text */}
//           <h2
//             ref={textRef}
//             className="
//               mx-auto
//               max-w-5xl
//               text-2xl
//               md:text-[2.75rem]
//               leading-[1.3]
//               tracking-[-0.015em]
//               font-medium
//               text-balance
//             "
//             style={{ fontFamily: 'Fraunces, serif' }}
//           >
//             {text}
//           </h2>
//         </div>

//         {/* Mission */}
//         <div className="grid md:grid-cols-2 gap-12 mb-20">
//           <div>
//             <h3 className="font-serif text-3xl md:text-4xl mb-2">
//               Our Mission
//             </h3>
//             <p className="text-gray-600">
//               Guided by peace, rooted in healing.
//             </p>
//           </div>

//           <div className="space-y-6">
//             {[
//               {
//                 lead: 'Make peace and healing',
//                 rest: ' accessible to everyone.',
//               },
//               {
//                 lead: 'Provide personalized therapies',
//                 rest: ' that restore clarity and calm.',
//               },
//               {
//                 lead: 'Guide every person',
//                 rest: ' toward Sukoon (tranquility) and Shanti (peace).',
//               },
//             ].map((item, idx) => (
//               <div key={idx} className="flex items-start gap-3">
//                 <span className="mt-2 h-2 w-2 rounded-full bg-green-600" />
//                 <p className="text-gray-800">
//                   <span className="font-semibold">{item.lead}</span>
//                   {item.rest}
//                 </p>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Vision */}
//         <div className="grid md:grid-cols-2 gap-12 items-start">
//           <div>
//             <h3 className="font-serif text-3xl md:text-4xl mb-2">
//               Our Vision
//             </h3>
//             <p className="text-gray-600 mb-6">
//               A future where inner peace is a way of life.
//             </p>

//             <a
//               href="/about"
//               className="
//                 inline-flex
//                 items-center
//                 rounded-full
//                 bg-gray-900
//                 text-white
//                 px-6
//                 py-2.5
//                 text-sm
//                 font-medium
//                 transition
//                 hover:scale-105
//               "
//             >
//               Learn more about us
//             </a>
//           </div>

//           <p className="text-gray-800 leading-relaxed">
//             We envision a community where stress no longer dominates daily life —
//             a space where healing, growth, and inner harmony are part of everyday
//             living.
//           </p>
//         </div>
//       </div>

//       {/* Word reveal styles */}
//       <style jsx>{`
//         .word-reveal {
//           display: inline;
//           will-change: color, opacity;
//         }
//       `}</style>
//     </section>
//   );
// };

// export default AboutSection;



import ScrollRevealText from './ScrollRevealText';

const ABOUT_TEXT =
  "Founded in 2023 in Gurgaon, Chakra Healing Center was created as a sanctuary for people seeking peace in today's fast-paced world. We combine ancient healing wisdom with modern therapies to help you release stress, realign your energy, and rediscover balance.";

const VISION_TEXT =
  "We envision a community where stress no longer dominates daily life - a space where healing, growth, and inner harmony are part of everyday living.";

export default function AboutSection() {
  return (
    <section className="bg-white px-6 md:px-14 pt-24 pb-20">
      <div className="max-w-6xl mx-auto">
        <p className="text-sm text-center text-gray-500 mb-4">
          About Chakra Healing Center
        </p>

        <ScrollRevealText text={ABOUT_TEXT} />

        {/* Mission */}
        <div className="grid md:grid-cols-2 gap-12 mt-20">
          <div>
            <h3 className="font-serif text-3xl mb-2">Our Mission</h3>
            <p className="text-gray-600">
              Guided by peace, rooted in healing.
            </p>
          </div>

          <div className="space-y-6">
            <p><b>Make peace and healing</b> accessible to everyone.</p>
            <p><b>Provide personalized therapies</b> that restore clarity and calm.</p>
            <p><b>Guide every person</b> toward Sukoon and Shanti.</p>
          </div>
        </div>

        {/* Vision */}
        <div className="grid md:grid-cols-2 gap-12 mt-20">
          <div>
            <h3 className="font-serif text-3xl mb-2">Our Vision</h3>
            <p className="text-gray-600">
              A future where inner peace is a way of life.
            </p>
          </div>

          <p className="text-gray-800 leading-relaxed">
            {VISION_TEXT}
          </p>
        </div>
      </div>
    </section>
  );
}
