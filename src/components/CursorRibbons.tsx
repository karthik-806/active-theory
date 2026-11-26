import { useEffect, useRef } from 'react';
import { ENVIRONMENTS } from '../data/projects';
import type { EnvironmentId } from '../types';
import { detectWebGLCapability } from '../utils/webglDetect';

interface CursorRibbonsProps {
  environmentId: EnvironmentId;
  reducedMotion: boolean;
}

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

export function CursorRibbons({
  environmentId,
  reducedMotion,
}: CursorRibbonsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const envRef = useRef<EnvironmentId>(environmentId);
  envRef.current = environmentId;

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { isSoftwareGl } = detectWebGLCapability();

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const userTrail: TrailPoint[] = [];
    const peerTopTrail: TrailPoint[] = [];
    const peerBottomTrail: TrailPoint[] = [];

    const onPointerMove = (e: PointerEvent) => {
      userTrail.push({ x: e.clientX, y: e.clientY, age: 0 });
      if (userTrail.length > 26) userTrail.shift();
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let timerId = 0;
    let t = 0;

    const drawSpline = (
      points: TrailPoint[],
      color: string,
      maxWidth: number,
      baseAlpha: number,
    ) => {
      if (points.length < 3) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < points.length - 1; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const next = points[i + 1];
        const progress = i / points.length;
        const life = Math.max(0, 1 - curr.age / 1.15);
        const alpha = progress * life * baseAlpha;
        if (alpha <= 0.01) continue;

        ctx.beginPath();
        ctx.moveTo((prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
        ctx.quadraticCurveTo(
          curr.x,
          curr.y,
          (curr.x + next.x) * 0.5,
          (curr.y + next.y) * 0.5,
        );
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = Math.max(0.8, progress * maxWidth);
        ctx.stroke();
      }
      ctx.restore();
    };

    const step = () => {
      const dt = isSoftwareGl ? 0.075 : 0.016;
      t += dt;

      ctx.clearRect(0, 0, width, height);

      // Update ages
      for (let i = userTrail.length - 1; i >= 0; i--) {
        userTrail[i].age += dt * 1.4;
        if (userTrail[i].age > 1.2) userTrail.splice(i, 1);
      }

      // 2 subtle networked peer cursors drifting gently along top & bottom edges
      const topX = width * (0.24 + 0.52 * (0.5 + 0.5 * Math.sin(t * 0.34)));
      const topY = 58 + Math.sin(t * 0.92) * 18;
      peerTopTrail.push({ x: topX, y: topY, age: 0 });
      if (peerTopTrail.length > 22) peerTopTrail.shift();
      for (const p of peerTopTrail) p.age += dt * 1.1;

      const botX = width * (0.76 - 0.52 * (0.5 + 0.5 * Math.cos(t * 0.28 + 1.2)));
      const botY = height - 88 + Math.cos(t * 0.78) * 18;
      peerBottomTrail.push({ x: botX, y: botY, age: 0 });
      if (peerBottomTrail.length > 22) peerBottomTrail.shift();
      for (const p of peerBottomTrail) p.age += dt * 1.1;

      const preset = ENVIRONMENTS[envRef.current - 1] ?? ENVIRONMENTS[0];

      drawSpline(peerTopTrail, preset.primaryHex, 2.2, 0.36);
      drawSpline(peerBottomTrail, preset.secondaryHex, 2.2, 0.32);
      drawSpline(userTrail, preset.secondaryHex, 3.6, 0.72);
      drawSpline(userTrail, preset.primaryHex, 1.5, 0.85);

      // Minimal peer cursor nodes
      const lastTop = peerTopTrail[peerTopTrail.length - 1];
      const lastBot = peerBottomTrail[peerBottomTrail.length - 1];
      if (lastTop) {
        ctx.fillStyle = preset.primaryHex;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(lastTop.x, lastTop.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (lastBot) {
        ctx.fillStyle = preset.secondaryHex;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.arc(lastBot.x, lastBot.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (isSoftwareGl) {
        timerId = window.setTimeout(step, 95);
      } else {
        rafId = requestAnimationFrame(step);
      }
    };

    step();

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[5] pointer-events-none"
      aria-hidden="true"
    />
  );
}
