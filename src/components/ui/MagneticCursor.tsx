import React, { useEffect, useRef, useState } from 'react';

type CursorMode = 'free' | 'snap' | 'view';

interface StrandNode {
  x: number;
  y: number;
}

interface SilkStrand {
  nodes: StrandNode[];
  follow: number;
  wavePhase: number;
  waveFreq: number;
  waveAmp: number;
  maxWidth: number;
  color: [number, number, number];
  maxAlpha: number;
}

interface ClickPulse {
  x: number;
  y: number;
  progress: number;
  rays: number[];
}

const NODE_COUNT = 16;

function createStrands(startX: number, startY: number): SilkStrand[] {
  const makeNodes = () =>
    Array.from({ length: NODE_COUNT }, () => ({ x: startX, y: startY }));

  return [
    {
      nodes: makeNodes(),
      follow: 0.44,
      wavePhase: 0,
      waveFreq: 0.42,
      waveAmp: 1.8,
      maxWidth: 1.7,
      color: [244, 240, 232], // Warm editorial ivory
      maxAlpha: 0.78,
    },
    {
      nodes: makeNodes(),
      follow: 0.31,
      wavePhase: (Math.PI * 2) / 3,
      waveFreq: 0.38,
      waveAmp: 3.6,
      maxWidth: 1.3,
      color: [179, 154, 101], // Muted antique gold
      maxAlpha: 0.65,
    },
    {
      nodes: makeNodes(),
      follow: 0.23,
      wavePhase: (Math.PI * 4) / 3,
      waveFreq: 0.34,
      waveAmp: 4.6,
      maxWidth: 0.95,
      color: [216, 211, 200], // Soft parchment silver
      maxAlpha: 0.45,
    },
  ];
}

function findSnapTarget(target: HTMLElement | null): HTMLElement | null {
  if (!target) return null;
  const interactive = target.closest(
    'a, button, [role="button"], summary'
  ) as HTMLElement | null;
  if (!interactive) return null;
  const rect = interactive.getBoundingClientRect();
  if (
    rect.width >= 16 &&
    rect.height >= 16 &&
    rect.width <= 280 &&
    rect.height <= 88
  ) {
    return interactive;
  }
  return null;
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  if (radius > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  if (radius > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  if (radius > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  if (radius > 0) ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export const MagneticCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewPillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    evaluate();
    finePointer.addEventListener('change', evaluate);
    reducedMotion.addEventListener('change', evaluate);
    return () => {
      finePointer.removeEventListener('change', evaluate);
      reducedMotion.removeEventListener('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let visible = false;
    let isPressed = false;
    let mode: CursorMode = 'free';
    let lockedEl: HTMLElement | null = null;
    let lockedRadius = 0;

    let mouseX = -100;
    let mouseY = -100;
    let prevMouseX = -100;
    let prevMouseY = -100;
    let smoothSpeed = 0;
    let globalOpacity = 0;
    let ribbonEnergy = 0;
    let time = 0;

    // Spring state for the magnetic morph-snap bounding frame (drawn on Retina canvas)
    let frameX = -100;
    let frameY = -100;
    let frameW = 14;
    let frameH = 14;
    let frameR = 2;
    let frameOpacity = 0;

    // View badge spring state
    let viewX = -100;
    let viewY = -100;
    let viewOpacity = 0;

    const strands = createStrands(-100, -100);
    const pulses: ClickPulse[] = [];
    let rafId: number | null = null;

    const startLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const syncTargetFromNode = (node: HTMLElement | null) => {
      if (node?.closest('[data-cursor="view"]')) {
        mode = 'view';
        lockedEl = null;
        return;
      }

      const snap = findSnapTarget(node);
      if (snap) {
        if (snap !== lockedEl) {
          lockedEl = snap;
          const computed = window.getComputedStyle(snap);
          const parsedRadius = parseFloat(computed.borderTopLeftRadius) || 0;
          lockedRadius = Math.min(parsedRadius > 0 ? parsedRadius + 3 : 0, 24);
        }
        mode = 'snap';
      } else {
        lockedEl = null;
        mode = 'free';
      }
    };

    const handleMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;

      if (!visible) {
        visible = true;
        mouseX = x;
        mouseY = y;
        prevMouseX = x;
        prevMouseY = y;
        frameX = x;
        frameY = y;
        viewX = x;
        viewY = y;
        for (const strand of strands) {
          for (const node of strand.nodes) {
            node.x = x;
            node.y = y;
          }
        }
      }

      mouseX = x;
      mouseY = y;
      syncTargetFromNode(e.target as HTMLElement | null);
      startLoop();
    };

    const handleDown = (e: MouseEvent) => {
      isPressed = true;
      const rayCount = 6;
      const baseAngle = Math.random() * Math.PI * 2;
      const rays = Array.from(
        { length: rayCount },
        (_, i) => baseAngle + (i * Math.PI * 2) / rayCount
      );
      pulses.push({
        x: e.clientX,
        y: e.clientY,
        progress: 0,
        rays,
      });
      startLoop();
    };

    const handleUp = () => {
      isPressed = false;
      startLoop();
    };

    const handleLeave = () => {
      visible = false;
      isPressed = false;
      lockedEl = null;
      mode = 'free';
      startLoop();
    };

    const handleScroll = () => {
      if (lockedEl) startLoop();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.085;

      const instDx = mouseX - prevMouseX;
      const instDy = mouseY - prevMouseY;
      const instSpeed = Math.hypot(instDx, instDy);
      prevMouseX = mouseX;
      prevMouseY = mouseY;

      smoothSpeed = smoothSpeed * 0.8 + instSpeed * 0.2;
      globalOpacity += ((visible ? 1 : 0) - globalOpacity) * 0.2;

      // Silk ribbon breathes alive when gliding, relaxes softly to zero when idle or snapped
      const targetRibbonEnergy =
        visible && mode === 'free'
          ? Math.min(1, smoothSpeed / 7.0)
          : visible && mode === 'snap'
          ? Math.min(0.32, smoothSpeed / 14)
          : 0;
      ribbonEnergy += (targetRibbonEnergy - ribbonEnergy) * 0.14;

      // 1. Update 3-strand spring-chain silk ribbon physics
      for (const strand of strands) {
        const head = strand.nodes[0];
        head.x += (mouseX - head.x) * strand.follow;
        head.y += (mouseY - head.y) * strand.follow;

        for (let i = 1; i < NODE_COUNT; i++) {
          const prev = strand.nodes[i - 1];
          const curr = strand.nodes[i];
          const segFollow = Math.min(0.58, strand.follow + 0.14);
          curr.x += (prev.x - curr.x) * segFollow;
          curr.y += (prev.y - curr.y) * segFollow;
        }
      }

      // Draw silk filaments with perpendicular harmonic wave braid
      if (globalOpacity > 0.01 && ribbonEnergy > 0.015) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (const strand of strands) {
          const displaced: StrandNode[] = new Array(NODE_COUNT);

          for (let i = 0; i < NODE_COUNT; i++) {
            const curr = strand.nodes[i];
            const ref = i === 0 ? strand.nodes[1] : strand.nodes[i - 1];
            const tx = i === 0 ? curr.x - ref.x : ref.x - curr.x;
            const ty = i === 0 ? curr.y - ref.y : ref.y - curr.y;
            const len = Math.hypot(tx, ty) || 1;
            const nx = -ty / len;
            const ny = tx / len;

            const t = i / (NODE_COUNT - 1);
            const envelope = Math.sin(t * Math.PI) * ribbonEnergy;
            const wave =
              Math.sin(time * 1.45 - i * strand.waveFreq + strand.wavePhase) *
              strand.waveAmp *
              envelope;

            displaced[i] = {
              x: curr.x + nx * wave,
              y: curr.y + ny * wave,
            };
          }

          for (let i = 1; i < NODE_COUNT - 1; i++) {
            const p0 = displaced[i - 1];
            const p1 = displaced[i];
            const p2 = displaced[i + 1];
            const mid1X = (p0.x + p1.x) * 0.5;
            const mid1Y = (p0.y + p1.y) * 0.5;
            const mid2X = (p1.x + p2.x) * 0.5;
            const mid2Y = (p1.y + p2.y) * 0.5;

            const progress = 1 - i / (NODE_COUNT - 1);
            const alpha = progress * progress * strand.maxAlpha * ribbonEnergy * globalOpacity;
            if (alpha < 0.01) continue;

            const lw = Math.max(0.35, progress * strand.maxWidth);
            const [r, g, b] = strand.color;

            ctx.beginPath();
            ctx.moveTo(mid1X, mid1Y);
            ctx.quadraticCurveTo(p1.x, p1.y, mid2X, mid2Y);
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = lw;
            ctx.stroke();
          }
        }
      }

      // 2. Magnetic Morph-Snap bounding frame drawn razor-sharp on Retina canvas
      let targetFrameX = mouseX;
      let targetFrameY = mouseY;
      let targetFrameW = 14;
      let targetFrameH = 14;
      let targetFrameR = 2;
      let targetFrameOpacity = 0;

      if (visible && mode === 'snap' && lockedEl && lockedEl.isConnected) {
        const rect = lockedEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const padX = isPressed ? 2 : 6;
          const padY = isPressed ? 1.5 : 4.5;
          const centerX = rect.left + rect.width * 0.5;
          const centerY = rect.top + rect.height * 0.5;
          const pullX = Math.max(-4, Math.min(4, (mouseX - centerX) * 0.09));
          const pullY = Math.max(-3, Math.min(3, (mouseY - centerY) * 0.09));

          targetFrameX = centerX + pullX;
          targetFrameY = centerY + pullY;
          targetFrameW = rect.width + padX * 2;
          targetFrameH = rect.height + padY * 2;
          targetFrameR = lockedRadius;
          targetFrameOpacity = 1;
        }
      }

      const snapEase = mode === 'snap' ? 0.26 : 0.22;
      frameX += (targetFrameX - frameX) * snapEase;
      frameY += (targetFrameY - frameY) * snapEase;
      frameW += (targetFrameW - frameW) * snapEase;
      frameH += (targetFrameH - frameH) * snapEase;
      frameR += (targetFrameR - frameR) * snapEase;
      frameOpacity += (targetFrameOpacity - frameOpacity) * 0.22;

      const finalFrameAlpha = frameOpacity * globalOpacity;
      if (finalFrameAlpha > 0.01) {
        const left = frameX - frameW * 0.5;
        const top = frameY - frameH * 0.5;

        traceRoundedRect(ctx, left, top, frameW, frameH, frameR);
        ctx.fillStyle = `rgba(244, 240, 232, ${(0.035 * finalFrameAlpha).toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(244, 240, 232, ${(0.36 * finalFrameAlpha).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Crisp architectural corner ticks on sharp/editorial controls
        if (frameR <= 6) {
          const tick = Math.min(6, frameW * 0.18, frameH * 0.25);
          ctx.strokeStyle = `rgba(244, 240, 232, ${(0.9 * finalFrameAlpha).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          // Top-left
          ctx.moveTo(left, top + tick);
          ctx.lineTo(left, top);
          ctx.lineTo(left + tick, top);
          // Top-right
          ctx.moveTo(left + frameW - tick, top);
          ctx.lineTo(left + frameW, top);
          ctx.lineTo(left + frameW, top + tick);
          // Bottom-left
          ctx.moveTo(left, top + frameH - tick);
          ctx.lineTo(left, top + frameH);
          ctx.lineTo(left + tick, top + frameH);
          // Bottom-right
          ctx.moveTo(left + frameW - tick, top + frameH);
          ctx.lineTo(left + frameW, top + frameH);
          ctx.lineTo(left + frameW, top + frameH - tick);
          ctx.stroke();
        }
      }

      // 3. Draw crisp pinpoint diamond core at exact pointer
      if (globalOpacity > 0.01 && mode !== 'view') {
        const coreAlpha = (mode === 'snap' ? 0.65 : 0.96) * globalOpacity;
        const coreSize = isPressed ? 2.1 : mode === 'snap' ? 2.2 : 3.0;

        ctx.save();
        ctx.translate(mouseX, mouseY);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = `rgba(244, 240, 232, ${coreAlpha.toFixed(3)})`;
        ctx.fillRect(-coreSize, -coreSize, coreSize * 2, coreSize * 2);
        ctx.restore();
      }

      // 4. Compact View badge over media showcase frames
      viewX += (mouseX - viewX) * 0.24;
      viewY += (mouseY - viewY) * 0.24;
      viewOpacity += ((visible && mode === 'view' ? 1 : 0) - viewOpacity) * 0.22;

      if (viewPillRef.current) {
        const viewScale = isPressed ? 0.9 : 0.85 + viewOpacity * 0.15;
        viewPillRef.current.style.opacity = (viewOpacity * globalOpacity).toFixed(3);
        viewPillRef.current.style.transform = `translate3d(${viewX.toFixed(2)}px, ${viewY.toFixed(
          2
        )}px, 0) translate(-50%, -50%) scale(${viewScale.toFixed(3)})`;
      }

      // 5. Crisp click shockwave ring + 6 hairline micro-rays
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.progress += 0.05;
        if (p.progress >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - p.progress, 3);
        const alpha = (1 - p.progress) * 0.68;

        const ringR = 5 + ease * 20;
        ctx.beginPath();
        ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(244, 240, 232, ${(alpha * 0.72).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();

        const innerR = 4 + ease * 15;
        const outerR = innerR + (1 - p.progress) * 7.5;
        ctx.lineCap = 'round';
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = `rgba(179, 154, 101, ${(alpha * 0.92).toFixed(3)})`;
        for (const angle of p.rays) {
          ctx.beginPath();
          ctx.moveTo(p.x + Math.cos(angle) * innerR, p.y + Math.sin(angle) * innerR);
          ctx.lineTo(p.x + Math.cos(angle) * outerR, p.y + Math.sin(angle) * outerR);
          ctx.stroke();
        }
      }

      // Auto-pause loop when fully settled and idle to save CPU
      const tail = strands[strands.length - 1].nodes[NODE_COUNT - 1];
      const strandsSettled =
        Math.hypot(mouseX - tail.x, mouseY - tail.y) < 0.35 && ribbonEnergy < 0.015;
      const frameSettled =
        Math.abs(targetFrameX - frameX) < 0.25 &&
        Math.abs(targetFrameY - frameY) < 0.25 &&
        Math.abs(targetFrameW - frameW) < 0.25 &&
        Math.abs(targetFrameH - frameH) < 0.25 &&
        Math.abs(targetFrameOpacity - frameOpacity) < 0.01;
      const viewSettled =
        Math.abs(mouseX - viewX) < 0.25 &&
        Math.abs(mouseY - viewY) < 0.25 &&
        Math.abs((visible && mode === 'view' ? 1 : 0) - viewOpacity) < 0.01;

      const settled =
        smoothSpeed < 0.05 &&
        strandsSettled &&
        frameSettled &&
        viewSettled &&
        pulses.length === 0 &&
        Math.abs((visible ? 1 : 0) - globalOpacity) < 0.01;

      if (!settled) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseleave', handleLeave);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 hidden md:block"
      aria-hidden="true"
    >
      {/* 3-strand silk harmonic streamers, Retina morph-snap frame, diamond core & click shockwave */}
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />

      {/* Crisp floating View frame over media cards */}
      <div
        ref={viewPillRef}
        style={{ opacity: 0, willChange: 'transform, opacity' }}
        className="fixed left-0 top-0 flex h-9 items-center justify-center border border-[#F4F0E8]/45 bg-[#101010]/85 px-3 backdrop-blur-md"
      >
        <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#F4F0E8]">
          View
        </span>
      </div>
    </div>
  );
};
