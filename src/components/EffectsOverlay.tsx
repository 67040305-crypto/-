import React, { useEffect, useRef } from 'react';
import type { FloatingPopup } from '../types';

interface ConfettiBurstProps {
  active: boolean;
  triggerKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  shape: 'rect' | 'circle';
}

const CONFETTI_COLORS = ['#F59E0B', '#FBBF24', '#16A34A', '#22C55E', '#0EA5E9', '#FFFFFF', '#D97706'];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active, triggerKey }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];
    const count = 90;
    const originX = canvas.width * 0.5;
    const originY = canvas.height * 0.35;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9;
      particles.push({
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.5,
        size: 6 + Math.random() * 7,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        life: 0,
        maxLife: 95 + Math.random() * 60,
        shape: i % 3 === 0 ? 'circle' : 'rect',
      });
    }

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;

      for (const p of particles) {
        if (p.life >= p.maxLife) continue;
        alive++;
        p.life++;
        p.vy += 0.19; // gravity
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        }
        ctx.restore();
      }

      if (alive > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, triggerKey]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      aria-hidden="true"
    />
  );
};

interface FloatingPopupsLayerProps {
  popups: FloatingPopup[];
}

export const FloatingPopupsLayer: React.FC<FloatingPopupsLayerProps> = ({ popups }) => {
  if (popups.length === 0) return null;

  const toneStyles: Record<FloatingPopup['tone'], string> = {
    gold: 'text-[#92400E] bg-[#FEF3C7] border-[#F59E0B]',
    green: 'text-[#14532D] bg-[#DCFCE7] border-[#22C55E]',
    blue: 'text-[#075985] bg-[#E0F2FE] border-[#0EA5E9]',
    red: 'text-[#991B1B] bg-[#FEE2E2] border-[#EF4444]',
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden" aria-hidden="true">
      {popups.map((popup) => (
        <div
          key={popup.id}
          style={{ left: `${popup.x}%`, top: `${popup.y}%` }}
          className={`absolute animate-coin-rise px-3 py-1 rounded-full border font-display font-bold text-sm shadow-md whitespace-nowrap ${toneStyles[popup.tone]}`}
        >
          {popup.text}
        </div>
      ))}
    </div>
  );
};
