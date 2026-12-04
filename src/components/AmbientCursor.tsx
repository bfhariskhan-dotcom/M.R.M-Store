import React, { useEffect, useRef, useState } from 'react';

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  color: string;
}

const BURST_COLORS = ['#FF512F', '#EC4899', '#8B5CF6', '#0EA5E9', '#10B981', '#F59E0B'];

export const AmbientCursor: React.FC = () => {
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const hoveringInteractive = useRef(false);
  const [bursts, setBursts] = useState<BurstParticle[]>([]);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || reducedMotion) return;

    let rafId = 0;
    let targetX = -400;
    let targetY = -400;
    let glowX = -400;
    let glowY = -400;
    let ringX = -400;
    let ringY = -400;
    let visible = false;

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, input, select, textarea, [role="button"]')
      );
      hoveringInteractive.current = isInteractive;

      if (dotRef.current) {
        dotRef.current.style.opacity = '1';
        dotRef.current.style.transform = `translate3d(${targetX - 4}px, ${targetY - 4}px, 0) scale(${
          isInteractive ? 1.5 : 1
        })`;
      }
      if (glowRef.current) {
        glowRef.current.style.opacity = '0.2';
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = '1';
      }
    };

    const handleLeave = () => {
      visible = false;
      if (glowRef.current) glowRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
      if (dotRef.current) dotRef.current.style.opacity = '0';
    };

    const handleClick = (e: MouseEvent) => {
      const color = BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)];
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY, color }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 520);
    };

    const tick = () => {
      glowX += (targetX - glowX) * 0.14;
      glowY += (targetY - glowY) * 0.14;
      ringX += (targetX - ringX) * 0.24;
      ringY += (targetY - ringY) * 0.24;

      if (visible && glowRef.current) {
        glowRef.current.style.transform = `translate3d(${glowX - 210}px, ${glowY - 210}px, 0)`;
      }
      if (visible && ringRef.current) {
        const scale = hoveringInteractive.current ? 1.45 : 1;
        ringRef.current.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0) scale(${scale})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('mousedown', handleClick, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('mousedown', handleClick);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Prismatic Ambient Aura */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 hidden md:block w-[420px] h-[420px] rounded-full opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(236,72,153,0.45) 0%, rgba(139,92,246,0.34) 32%, rgba(14,165,233,0.24) 56%, rgba(245,158,11,0) 74%)',
          willChange: 'transform',
          transform: 'translate3d(-400px, -400px, 0)',
        }}
      />

      {/* Smooth Color-Gradient Trailing Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 hidden md:block w-9 h-9 rounded-full opacity-0 transition-opacity duration-200 p-[2px]"
        style={{
          background: 'linear-gradient(135deg, #FF512F, #EC4899, #8B5CF6, #0EA5E9, #10B981)',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          willChange: 'transform',
          transform: 'translate3d(-400px, -400px, 0)',
        }}
      />

      {/* Inner Cursor Accent Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 hidden md:block w-2 h-2 rounded-full opacity-0 transition-opacity duration-150"
        style={{
          background: 'linear-gradient(135deg, #EC4899, #8B5CF6)',
          willChange: 'transform',
          transform: 'translate3d(-400px, -400px, 0)',
        }}
      />

      {/* Click Color Ripple */}
      {bursts.map((b) => (
        <span
          key={b.id}
          aria-hidden="true"
          className="pointer-events-none fixed z-50 hidden md:block w-10 h-10 -ml-5 -mt-5 rounded-full animate-ping"
          style={{
            left: b.x,
            top: b.y,
            border: `2px solid ${b.color}`,
            opacity: 0.65,
          }}
        />
      ))}
    </>
  );
};
