'use client';

import { useEffect, useRef } from 'react';

/**
 * Rising embers on a canvas: warm sparks that drift up, sway, flicker and
 * fade, and scatter away from the pointer. Pauses off-screen and for
 * reduced motion. `density` scales the spark count to the canvas area.
 */
export default function Embers({ className = '', density = 1, intensity = 1 }: { className?: string; density?: number; intensity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // One pre-rendered glow sprite per hue, drawn scaled: far cheaper than shadows.
    const HUES = ['#e1420f', '#f05a1a', '#ff8a3d', '#ffb347', '#ffd27a'];
    const sprites = HUES.map((c) => {
      const s = document.createElement('canvas');
      s.width = s.height = 64;
      const g = s.getContext('2d')!;
      const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grd.addColorStop(0, '#fff6e0');
      grd.addColorStop(0.18, c);
      grd.addColorStop(0.5, c + '55');
      grd.addColorStop(1, c + '00');
      g.fillStyle = grd;
      g.fillRect(0, 0, 64, 64);
      return s;
    });

    type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; hue: number; phase: number; sway: number };
    let w = 0, h = 0, dpr = 1;
    let parts: P[] = [];
    const mouse = { x: -9999, y: -9999 };

    const spawn = (anywhere = false): P => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10 + Math.random() * 40,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.35 + Math.random() * 0.9),
      r: 1.2 + Math.random() * Math.random() * 3.4,
      life: 0,
      max: 260 + Math.random() * 380,
      hue: Math.floor(Math.random() * sprites.length),
      phase: Math.random() * Math.PI * 2,
      sway: 0.4 + Math.random() * 1.1,
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(((w * h) / 9000) * density);
      parts = Array.from({ length: Math.min(target, 220) }, () => spawn(true));
    };

    let raf = 0;
    let visible = true;
    let t = 0;
    const tick = () => {
      t += 1;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.life += 1;
        // Sway like rising heat, and drift away from the pointer.
        p.vx += Math.sin(t * 0.02 + p.phase) * 0.012 * p.sway;
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 14000) {
          const f = (1 - d2 / 14000) * 0.35;
          p.vx += (dx / Math.sqrt(d2 + 1)) * f;
          p.vy += (dy / Math.sqrt(d2 + 1)) * f * 0.5;
        }
        p.vx *= 0.985;
        p.vy = p.vy * 0.995 - 0.004;
        p.x += p.vx;
        p.y += p.vy;
        const k = p.life / p.max;
        if (k >= 1 || p.y < -20 || p.x < -30 || p.x > w + 30) { parts[i] = spawn(); continue; }
        // Fade in fast, burn, then cool off; flicker on top.
        const fade = k < 0.08 ? k / 0.08 : 1 - Math.pow((k - 0.08) / 0.92, 1.6);
        const flick = 0.72 + 0.28 * Math.sin(t * 0.25 + p.phase * 7);
        const a = Math.max(0, fade * flick * intensity);
        const size = p.r * (4.2 - k * 1.6);
        ctx.globalAlpha = a;
        ctx.drawImage(sprites[p.hue], p.x - size, p.y - size, size * 2, size * 2);
      }
      ctx.globalAlpha = 1;
      if (visible) raf = requestAnimationFrame(tick);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = () => { mouse.x = mouse.y = -9999; };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerleave', leave);
    if (reduce) { for (let i = 0; i < 40; i++) tick(); cancelAnimationFrame(raf); }
    else raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerleave', leave);
    };
  }, [density, intensity]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none ${className}`} />;
}
