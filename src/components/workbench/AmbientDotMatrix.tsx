import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface AmbientDotMatrixProps {
  theme: 'dark' | 'light';
  isScanning: boolean;
}

interface DriftingNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  hasReticle: boolean;
}

interface PulseRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const GRID_SPACING = 36;
const NODE_COUNT = 46;
const LINK_DISTANCE = 145;

export function AmbientDotMatrix({
  theme,
  isScanning,
}: AmbientDotMatrixProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const isScanningRef = useRef(isScanning);
  const themeRef = useRef(theme);

  isScanningRef.current = isScanning;
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let lastTime = performance.now();
    let pulseCooldown = 0;

    const pointer = { x: -9999, y: -9999, active: false };
    const pulses: PulseRing[] = [];

    const nodes: DriftingNode[] = Array.from({ length: NODE_COUNT }, (_, i) => {
      const angle = ((i * 137.5) % 360) * (Math.PI / 180);
      const speed = 16 + (i % 5) * 6;
      return {
        x: ((i * 73) % Math.max(1, width)),
        y: ((i * 131) % Math.max(1, height)),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: i % 4 === 0 ? 2.2 : 1.5,
        phase: i * 0.65,
        hasReticle: i % 9 === 0,
      };
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === 'dark';
      const rgb = isDark ? '255, 255, 255' : '10, 10, 10';
      const scanActive = isScanningRef.current;
      const t = now * 0.001;
      const speedMult = scanActive ? 1.85 : 1;

      // 1. Traveling monochrome dot-grid wave
      const cols = Math.ceil(width / GRID_SPACING) + 1;
      const rows = Math.ceil(height / GRID_SPACING) + 1;
      const sweepY = ((t * (scanActive ? 280 : 68)) % (height + 260)) - 130;

      for (let row = 0; row < rows; row++) {
        const gy = row * GRID_SPACING;
        const distSweep = Math.abs(gy - sweepY);
        const sweepBoost =
          distSweep < 120 ? (1 - distSweep / 120) * (scanActive ? 0.24 : 0.09) : 0;

        for (let col = 0; col < cols; col++) {
          const gx = col * GRID_SPACING;
          const wave = shouldReduceMotion
            ? 0
            : Math.sin(col * 0.34 - t * 1.4 + Math.cos(row * 0.28 + t * 0.9)) *
                0.5 +
              0.5;
          const alpha =
            (isDark ? 0.07 : 0.06) +
            (shouldReduceMotion ? 0 : wave * 0.1) +
            sweepBoost;
          const r = 0.9 + (shouldReduceMotion ? 0 : wave * 0.65) + sweepBoost * 1.6;

          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(gx, gy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Update drifting perception nodes
      if (!shouldReduceMotion) {
        for (const node of nodes) {
          node.x += node.vx * speedMult * dt;
          node.y += node.vy * speedMult * dt;

          if (node.x < -30) node.x = width + 30;
          if (node.x > width + 30) node.x = -30;
          if (node.y < -30) node.y = height + 30;
          if (node.y > height + 30) node.y = -30;
        }

        // Spawn periodic subtle sonar/detection rings on active reticle nodes
        pulseCooldown -= dt * speedMult;
        if (pulseCooldown <= 0) {
          pulseCooldown = scanActive ? 0.55 : 1.75;
          const reticleNodes = nodes.filter((n) => n.hasReticle);
          const pick =
            reticleNodes[Math.floor((t * 10) % reticleNodes.length)] ?? nodes[0];
          if (pick) {
            pulses.push({
              x: pick.x,
              y: pick.y,
              radius: 4,
              maxRadius: scanActive ? 92 : 68,
              alpha: isDark ? 0.36 : 0.28,
            });
          }
        }
      }

      // 3. Draw monochrome proximity links between drifting nodes
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < LINK_DISTANCE * LINK_DISTANCE) {
            const dist = Math.sqrt(distSq);
            const alpha =
              (1 - dist / LINK_DISTANCE) * (isDark ? 0.16 : 0.13);
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Connect nearby nodes to pointer
        if (pointer.active && !shouldReduceMotion) {
          const pdx = a.x - pointer.x;
          const pdy = a.y - pointer.y;
          const pDistSq = pdx * pdx + pdy * pdy;
          if (pDistSq < 180 * 180) {
            const pDist = Math.sqrt(pDistSq);
            const pAlpha = (1 - pDist / 180) * (isDark ? 0.32 : 0.25);
            ctx.strokeStyle = `rgba(${rgb}, ${pAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // 4. Draw drifting nodes & micro-reticles
      for (const node of nodes) {
        const pulse = shouldReduceMotion
          ? 0.5
          : Math.sin(t * 2.2 + node.phase) * 0.5 + 0.5;
        const alpha = (isDark ? 0.26 : 0.22) + pulse * 0.28;

        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + pulse * 0.5, 0, Math.PI * 2);
        ctx.fill();

        if (node.hasReticle) {
          ctx.strokeStyle = `rgba(${rgb}, ${(alpha * 0.65).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(node.x - 6, node.y);
          ctx.lineTo(node.x - 3, node.y);
          ctx.moveTo(node.x + 3, node.y);
          ctx.lineTo(node.x + 6, node.y);
          ctx.moveTo(node.x, node.y - 6);
          ctx.lineTo(node.x, node.y - 3);
          ctx.moveTo(node.x, node.y + 3);
          ctx.lineTo(node.x, node.y + 6);
          ctx.stroke();
        }
      }

      // 5. Draw expanding monochrome detection rings
      for (let i = pulses.length - 1; i >= 0; i--) {
        const ring = pulses[i];
        ring.radius += (scanActive ? 75 : 38) * dt;
        const progress = ring.radius / ring.maxRadius;
        if (progress >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const currentAlpha = ring.alpha * (1 - progress);
        ctx.strokeStyle = `rgba(${rgb}, ${currentAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    resize();

    if (shouldReduceMotion) {
      drawFrame(performance.now());
      window.addEventListener('resize', resize);
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const renderLoop = (now: number) => {
      if (!document.hidden) {
        drawFrame(now);
      }
      animationFrameId = window.requestAnimationFrame(renderLoop);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    animationFrameId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [shouldReduceMotion, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
