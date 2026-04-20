'use client';

import { useEffect, useRef } from 'react';

export default function ScrollRevealText({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let ctx: any;

    const run = async () => {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');

      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const words = gsap.utils.toArray<HTMLElement>('.word');

        gsap.timeline({
          scrollTrigger: {
            trigger: ref.current,
            start: 'top bottom',
            end: '+=300',
            scrub: 1,
          },
        }).to(words, {
          color: '#1F2937',
          opacity: 1,
          ease: 'none',
          stagger: 0.08,
        });
      }, ref);
    };

    run();
    return () => ctx?.revert();
  }, []);

  return (
    <h2
      ref={ref}
      className="
        mx-auto
        max-w-5xl
        text-2xl
        md:text-[2.75rem]
        leading-[1.3]
        tracking-[-0.015em]
        font-medium
        text-center
      "
      style={{ fontFamily: 'Fraunces, serif' }}
    >
      {text.split(' ').map((word, i) => (
        <span
          key={i}
          className="word"
          style={{ color: '#D1D5DB', opacity: 0.6 }}
        >
          {word}{' '}
        </span>
      ))}
    </h2>
  );
}
