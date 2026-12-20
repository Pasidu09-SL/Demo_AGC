'use client';

import React, { useEffect, useRef, useCallback } from 'react';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  shape: 'square' | 'circle' | 'star' | 'cap';
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  decay: number;
}

const PALETTE = [
  '#f59e0b', // Amber / Gold
  '#fbbf24', // Bright Gold
  '#3b82f6', // Sapphire Blue
  '#6366f1', // Indigo
  '#ec4899', // Crimson Pink
  '#10b981', // Emerald Green
  '#8b5cf6', // Purple
  '#ffffff', // Silver/White
];

export function CelebrationConfetti({ triggerSignal }: { triggerSignal?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);

  const createConfetti = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particleCount = width < 640 ? 70 : 130;
    const newParticles: ConfettiParticle[] = [];

    // Launch from top-left and top-right corners towards center
    for (let i = 0; i < particleCount; i++) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? Math.random() * 0.2 * width : (0.8 + Math.random() * 0.2) * width;
      const originY = Math.random() * 0.3 * height;

      const angle = fromLeft
        ? (Math.random() * 45 + 15) * (Math.PI / 180)
        : (Math.random() * 45 + 120) * (Math.PI / 180);

      const speed = Math.random() * 14 + 8;
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const shapes: ('square' | 'circle' | 'star' | 'cap')[] = ['square', 'square', 'circle', 'star', 'cap'];
      const shape = shapes[Math.floor(Math.random() * shapes.length)];

      newParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (Math.random() * 4 + 2),
        size: Math.random() * 9 + 6,
        color,
        shape,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        opacity: 1,
        decay: Math.random() * 0.008 + 0.005,
      });
    }

    particlesRef.current = newParticles;

    let lastTime = performance.now();

    const render = (time: number) => {
      const delta = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let activeCount = 0;

      particlesRef.current.forEach((p) => {
        if (p.opacity <= 0) return;
        activeCount++;

        // Apply physics
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 9.8 * 1.5 * delta; // Gravity
        p.vx *= 0.99; // Air resistance
        p.rotation += p.rotationSpeed;
        p.opacity -= p.decay;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;

        if (p.shape === 'square') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'star') {
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            ctx.lineTo(Math.cos(((18 + i * 72) * Math.PI) / 180) * p.size, -Math.sin(((18 + i * 72) * Math.PI) / 180) * p.size);
            ctx.lineTo(Math.cos(((54 + i * 72) * Math.PI) / 180) * (p.size / 2), -Math.sin(((54 + i * 72) * Math.PI) / 180) * (p.size / 2));
          }
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'cap') {
          // Graduation Cap shape
          ctx.beginPath();
          ctx.moveTo(0, -p.size / 2);
          ctx.lineTo(p.size, 0);
          ctx.lineTo(0, p.size / 2);
          ctx.lineTo(-p.size, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillRect(-p.size / 3, 0, (p.size * 2) / 3, p.size / 2);
        }

        ctx.restore();
      });

      if (activeCount > 0) {
        animationFrameRef.current = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    animationFrameRef.current = requestAnimationFrame(render);
  }, []);

  useEffect(() => {
    if (triggerSignal && triggerSignal > 0) {
      createConfetti();
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [triggerSignal, createConfetti]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
