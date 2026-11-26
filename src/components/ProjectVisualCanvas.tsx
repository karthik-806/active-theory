import { useEffect, useRef } from 'react';
import { detectWebGLCapability } from '../utils/webglDetect';

interface ProjectVisualCanvasProps {
  slug: string;
  palette: [string, string, string];
  variant?: 0 | 1 | 2;
  active?: boolean;
  reducedMotion?: boolean;
  className?: string;
}

export function ProjectVisualCanvas({
  slug,
  palette,
  variant = 0,
  active = false,
  reducedMotion = false,
  className = '',
}: ProjectVisualCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { isSoftwareGl } = detectWebGLCapability();
    let rafId = 0;
    let timerId = 0;
    let phase = variant * 2.15 + slug.length * 0.43;

    const renderFrame = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width || 480));
      const h = Math.max(160, Math.floor(rect.height || 300));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const [bg, primary, secondary] = palette;
      const cx = w * 0.5;
      const cy = h * 0.5;

      // Base atmospheric gradient
      const bgGrad = ctx.createRadialGradient(
        cx + Math.cos(time * 0.5) * w * 0.12,
        cy + Math.sin(time * 0.4) * h * 0.1,
        12,
        cx,
        cy,
        Math.max(w, h) * 0.78,
      );
      bgGrad.addColorStop(0, primary + '33');
      bgGrad.addColorStop(0.42, bg);
      bgGrad.addColorStop(1, '#04060A');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.save();

      if (slug === 'cyera-ai-guardian') {
        // Cosmic geodesic defense shield + sweeping anomaly rings
        const baseR = Math.min(w, h) * (0.28 + variant * 0.03);
        for (let r = 0; r < 6; r++) {
          ctx.beginPath();
          const rad = baseR * (0.45 + r * 0.22);
          ctx.strokeStyle = r % 2 === 0 ? primary : secondary;
          ctx.globalAlpha = 0.22 + (r === 2 ? 0.45 : 0.12);
          ctx.lineWidth = r === 2 ? 1.8 : 1;
          ctx.ellipse(
            cx,
            cy,
            rad,
            rad * (0.55 + Math.sin(time * 0.6 + r) * 0.2),
            time * 0.25 + r * 0.55,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
        }
        // Orbiting telemetry nodes
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2 + time * 0.45;
          const dist = baseR * (0.55 + ((i * 19) % 10) * 0.08);
          const px = cx + Math.cos(a) * dist;
          const py = cy + Math.sin(a) * dist * 0.68;
          ctx.fillStyle = i % 3 === 0 ? '#F5F5F7' : primary;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(px, py, i % 4 === 0 ? 2.8 : 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (slug === 'santioni-spirits') {
        // Liquid golden botanical refraction caustics & fluted bottle silhouette
        for (let i = 0; i < 7; i++) {
          const offset = (i - 3) * 26;
          const grad = ctx.createLinearGradient(0, 0, w, h);
          grad.addColorStop(0, primary + '00');
          grad.addColorStop(0.5, i % 2 === 0 ? primary + '66' : secondary + '55');
          grad.addColorStop(1, secondary + '00');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 14 + (i % 3) * 8;
          ctx.beginPath();
          for (let x = -20; x <= w + 20; x += 24) {
            const y =
              cy +
              offset +
              Math.sin(x * 0.012 + time * 0.8 + i * 0.7 + variant) * 34;
            if (x === -20) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        // Sculpted amber crystal vessel center glow
        const vesselW = Math.min(w, h) * 0.26;
        const vesselH = Math.min(w, h) * 0.62;
        const vGrad = ctx.createLinearGradient(cx - vesselW / 2, cy - vesselH / 2, cx + vesselW / 2, cy + vesselH / 2);
        vGrad.addColorStop(0, '#FFF4D8AA');
        vGrad.addColorStop(0.45, primary + '88');
        vGrad.addColorStop(1, secondary + '44');
        ctx.fillStyle = vGrad;
        ctx.strokeStyle = '#FFF4D899';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(cx - vesselW / 2, cy - vesselH / 2, vesselW, vesselH, 28);
        ctx.fill();
        ctx.stroke();
      } else if (slug === 'spotify-wrapped-party') {
        // Synchronized kinetic audio avatars & neon frequency spectrum
        const bars = 24;
        const barSpan = w * 0.72;
        const startX = (w - barSpan) * 0.5;
        for (let i = 0; i < bars; i++) {
          const bh =
            26 +
            Math.abs(Math.sin(time * 2.2 + i * 0.42 + variant * 1.4)) *
              h *
              0.42;
          const bx = startX + (i / bars) * barSpan;
          ctx.fillStyle = i % 2 === 0 ? primary : secondary;
          ctx.globalAlpha = 0.58;
          ctx.beginPath();
          ctx.roundRect(bx, cy - bh / 2, barSpan / bars - 5, bh, 4);
          ctx.fill();
        }
        // Three kinetic dancing avatar orbs
        for (let j = 0; j < 3; j++) {
          const ax = cx + (j - 1) * (w * 0.19);
          const ay = cy + Math.sin(time * 2.5 + j * 1.6) * 18;
          const r = Math.min(w, h) * (j === 1 ? 0.12 : 0.085);
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = j === 1 ? '#F5F5F7' : j === 0 ? primary : secondary;
          ctx.beginPath();
          ctx.arc(ax, ay, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (slug === 'anduril-industries') {
        // Tactical topographic contour terrain mesh & autonomous flight arc
        const rows = 10;
        const cols = 16;
        ctx.strokeStyle = primary;
        for (let r = 0; r < rows; r++) {
          ctx.beginPath();
          ctx.globalAlpha = 0.16 + (r / rows) * 0.5;
          ctx.lineWidth = 1;
          for (let c = 0; c <= cols; c++) {
            const x = (c / cols) * w;
            const normX = (c / cols) * 4.2;
            const elev =
              Math.sin(normX + r * 0.45 + time * 0.6 + variant) * 18 +
              Math.cos(normX * 1.8 - r * 0.3) * 10;
            const y = h * 0.34 + r * (h * 0.062) + elev;
            if (c === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        // Precision reticle
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = '#F5F5F7';
        ctx.lineWidth = 1;
        const rx = cx + Math.cos(time * 0.7) * w * 0.16;
        const ry = cy * 0.85 + Math.sin(time * 0.5) * 20;
        ctx.beginPath();
        ctx.arc(rx, ry, 24, 0, Math.PI * 2);
        ctx.moveTo(rx - 36, ry);
        ctx.lineTo(rx - 14, ry);
        ctx.moveTo(rx + 14, ry);
        ctx.lineTo(rx + 36, ry);
        ctx.moveTo(rx, ry - 36);
        ctx.lineTo(rx, ry - 14);
        ctx.moveTo(rx, ry + 14);
        ctx.lineTo(rx, ry + 36);
        ctx.stroke();
      } else if (slug === 'msi-ai-pc') {
        // Exploded isometric silicon strata + thermal streamline arcs
        const layers = 4;
        for (let l = 0; l < layers; l++) {
          const ly = cy + (l - 1.5) * 26 + Math.sin(time + l) * 4;
          const rw = w * 0.38;
          const rh = h * 0.18;
          ctx.save();
          ctx.translate(cx, ly);
          ctx.strokeStyle = l === 1 ? primary : secondary;
          ctx.fillStyle = l === 1 ? primary + '22' : '#0F172A88';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, -rh);
          ctx.lineTo(rw, 0);
          ctx.lineTo(0, rh);
          ctx.lineTo(-rw, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        // Thermal flow particles
        for (let p = 0; p < 18; p++) {
          const prog = ((time * 0.35 + p / 18) % 1);
          const px = w * 0.1 + prog * w * 0.8;
          const py = cy + Math.sin(prog * Math.PI * 3 + p + variant) * 44;
          ctx.fillStyle = p % 2 === 0 ? primary : secondary;
          ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.85;
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (slug === 'google-io') {
        // Multiplayer festival isometric pavilion nodes & spatial constellation
        const nodes = [
          { x: cx - w * 0.24, y: cy + h * 0.08, r: 22, c: primary },
          { x: cx, y: cy - h * 0.06, r: 34, c: secondary },
          { x: cx + w * 0.24, y: cy + h * 0.08, r: 22, c: primary },
          { x: cx - w * 0.12, y: cy - h * 0.2, r: 16, c: '#F5F5F7' },
          { x: cx + w * 0.14, y: cy + h * 0.2, r: 16, c: '#E5C17B' },
        ];
        ctx.strokeStyle = primary;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const pulse = 1 + Math.sin(time * 1.8 + i + variant) * 0.12;
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = n.c + '33';
          ctx.strokeStyle = n.c;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (slug === 'welcome-to-hogwarts') {
        // Moonlit spires silhouette + volumetric mist + floating golden embers
        const moonGrad = ctx.createRadialGradient(cx, cy - h * 0.14, 4, cx, cy - h * 0.14, Math.min(w, h) * 0.34);
        moonGrad.addColorStop(0, '#FFF5D6CC');
        moonGrad.addColorStop(0.4, primary + '44');
        moonGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = moonGrad;
        ctx.fillRect(0, 0, w, h);

        // Stylized castle spire silhouettes
        ctx.fillStyle = '#070912';
        const spires = [-0.24, -0.14, -0.04, 0.06, 0.15, 0.23];
        const heights = [0.24, 0.38, 0.5, 0.44, 0.32, 0.22];
        for (let i = 0; i < spires.length; i++) {
          const sx = cx + spires[i] * w;
          const sh = heights[i] * h;
          ctx.beginPath();
          ctx.moveTo(sx - 20, h);
          ctx.lineTo(sx - 12, h - sh * 0.72);
          ctx.lineTo(sx, h - sh);
          ctx.lineTo(sx + 12, h - sh * 0.72);
          ctx.lineTo(sx + 20, h);
          ctx.closePath();
          ctx.fill();
        }
        // Floating golden candle embers
        for (let i = 0; i < 24; i++) {
          const ex = ((i * 53 + Math.sin(time + i) * 18) % w + w) % w;
          const ey = ((h - ((time * 24 + i * 31) % h)) % h + h) % h;
          ctx.fillStyle = primary;
          ctx.globalAlpha = 0.45 + 0.45 * Math.sin(time * 3 + i + variant);
          ctx.beginPath();
          ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Dreamwave Spatial Wall — sweeping generative luminous particle ribbons
        for (let line = 0; line < 9; line++) {
          ctx.beginPath();
          ctx.strokeStyle = line % 2 === 0 ? primary : secondary;
          ctx.globalAlpha = 0.25 + (line / 9) * 0.55;
          ctx.lineWidth = 1.6;
          for (let x = 0; x <= w; x += 12) {
            const norm = x / w;
            const y =
              cy +
              Math.sin(norm * Math.PI * 3 + time * 1.1 + line * 0.45 + variant) *
                (h * 0.26) *
                Math.sin(norm * Math.PI);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    // Always draw an immediate crisp initial frame
    renderFrame(phase);

    if (reducedMotion) return;

    const tick = () => {
      const speed = activeRef.current ? 0.045 : 0.016;
      phase += isSoftwareGl ? speed * 1.6 : speed;
      renderFrame(phase);

      if (isSoftwareGl) {
        // Light pacing on software WebGL/headless to keep CPU free
        timerId = window.setTimeout(tick, activeRef.current ? 120 : 280);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      timerId = window.setTimeout(tick, 220);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [slug, palette, variant, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={`block w-full h-full ${className}`}
      aria-hidden="true"
    />
  );
}
