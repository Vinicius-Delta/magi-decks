'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotionPreference } from '@/lib/useReducedMotionPreference';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  decay: number;
  speedFactor: number;
  isEmber: boolean;
}

export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isReducedMotion = useReducedMotionPreference();
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });
  const scrollRef = useRef({ lastY: 0, velocity: 0, currentY: 0 });

  useEffect(() => {
    if (isReducedMotion) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    const particles: Particle[] = [];
    const maxParticles = 90;

    // Palette aligned with DESIGN.md
    const emberColors = [
      '213, 126, 80', // orange ember
      '152, 98, 69',  // curriculo-accent warm brown
      '182, 146, 110', // warning-fill gold
    ];
    const ashColors = [
      '154, 141, 130', // ash
      '124, 111, 99',  // text-muted
    ];

    function resize() {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function createParticle(initAtBottom = false): Particle {
      const isEmber = Math.random() > 0.45;
      const rgb = isEmber
        ? emberColors[Math.floor(Math.random() * emberColors.length)]
        : ashColors[Math.floor(Math.random() * ashColors.length)];

      const size = isEmber ? Math.random() * 2.8 + 0.8 : Math.random() * 3.5 + 1.2;
      const x = Math.random() * width;
      const y = initAtBottom ? height + 20 : Math.random() * height;
      const speedFactor = Math.random() * 0.6 + 0.4;

      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -(Math.random() * 1.0 + 0.5) * speedFactor,
        size,
        color: rgb,
        alpha: Math.random() * 0.5 + 0.2,
        life: 1.0,
        decay: Math.random() * 0.002 + 0.001,
        speedFactor,
        isEmber,
      };
    }

    // Seed initial particles across the screen height
    for (let i = 0; i < maxParticles; i++) {
      particles.push(createParticle(false));
    }

    function handleMouseMove(e: MouseEvent) {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    }

    function handleMouseLeave() {
      mouseRef.current.active = false;
    }

    function handleScroll() {
      const currentScrollY = window.scrollY;
      const diff = currentScrollY - scrollRef.current.lastY;
      scrollRef.current.velocity = Math.min(Math.abs(diff) * 0.15, 8.0);
      scrollRef.current.currentY = currentScrollY;
      scrollRef.current.lastY = currentScrollY;
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    resize();

    // Loop
    function loop() {
      if (!ctx || !canvas) return;

      ctx.clearRect(0, 0, width, height);

      // Decelerate scroll velocity impact back to normal
      scrollRef.current.velocity *= 0.94;

      // Scroll fade factor
      // Canvas is active/visible on Hero and Narrative sections.
      // Narrative has height 400vh, Hero is 100vh. Warm paper starts at ~500vh scroll height.
      // We start fading out the canvas from 3.8 * window.innerHeight to 4.8 * window.innerHeight.
      const scrollY = scrollRef.current.currentY;
      const fadeStart = window.innerHeight * 3.6;
      const fadeEnd = window.innerHeight * 4.6;
      let opacity = 1.0;

      if (scrollY > fadeStart) {
        opacity = Math.max(0, 1.0 - (scrollY - fadeStart) / (fadeEnd - fadeStart));
      }

      if (opacity > 0) {
        ctx.globalAlpha = opacity;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Upward force + scroll-induced upward draft
          const currentVy = p.vy - (scrollRef.current.velocity * 0.4 * p.speedFactor);
          p.y += currentVy;
          p.x += p.vx + Math.sin(p.y * 0.01 + p.size) * 0.18;

          // Interactive Gravity swirl
          if (mouseRef.current.active) {
            const dx = mouseRef.current.x - p.x;
            const dy = mouseRef.current.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 260) {
              const force = (260 - dist) / 260;
              // Subtle pull horizontally and vertically
              p.x += (dx / dist) * force * 0.7;
              p.y += (dy / dist) * force * 0.4;
            }
          }

          // Render particle
          ctx.beginPath();
          if (p.isEmber) {
            // Embers have a outer glow
            ctx.shadowBlur = p.size * 2.2;
            ctx.shadowColor = `rgba(${p.color}, ${p.alpha * p.life})`;
          } else {
            ctx.shadowBlur = 0;
          }
          ctx.fillStyle = `rgba(${p.color}, ${p.alpha * p.life})`;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          // Update life
          p.life -= p.decay;

          // Recycle dead/out-of-bounds particles
          if (p.life <= 0 || p.y < -20 || p.x < -20 || p.x > width + 20) {
            particles[i] = createParticle(true);
          }
        }

        ctx.shadowBlur = 0; // reset
      }

      animationFrameId = requestAnimationFrame(loop);
    }

    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isReducedMotion]);

  if (isReducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
