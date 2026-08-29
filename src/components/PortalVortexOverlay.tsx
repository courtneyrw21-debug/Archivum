import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Sparkles, Key, Shield, Scroll, CheckCircle2 } from 'lucide-react';
import { playPortalWarpSound, playPortalButtonClickSound } from '../utils/portalAudio';

export interface PortalTransitionEventDetail {
  title?: string;
  subtitle?: string;
  color?: string;
  duration?: number;
  originX?: number;
  originY?: number;
}

/**
 * Global helper to trigger the Vatican Wax Seal portal warp transition from anywhere
 */
export function triggerPortalTransition(details?: PortalTransitionEventDetail) {
  const event = new CustomEvent<PortalTransitionEventDetail>('trigger-portal-warp', {
    detail: details || {}
  });
  window.dispatchEvent(event);
}

interface Particle {
  x: number;
  y: number;
  z: number;
  prevZ: number;
  color: string;
  size: number;
  angle: number;
  speed: number;
}

export function PortalVortexOverlay() {
  const [isActive, setIsActive] = useState<boolean>(false);
  const [portalTitle, setPortalTitle] = useState<string>('Archivum Secretum Apostolicum');
  const [portalSubtitle, setPortalSubtitle] = useState<string>('Unsealing pontifical archival codices...');
  const [accentColor, setAccentColor] = useState<string>('#d4af37');
  const [transitionProgress, setTransitionProgress] = useState<number>(0);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const progressRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const originRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 });

  const startTransition = useCallback((detail: PortalTransitionEventDetail = {}) => {
    setPortalTitle(detail.title || 'Archivum Secretum Apostolicum');
    setPortalSubtitle(detail.subtitle || 'Unsealing pontifical archival codices...');
    setAccentColor(detail.color || '#d4af37');
    setTransitionProgress(0);

    if (detail.originX !== undefined && detail.originY !== undefined) {
      originRef.current = {
        x: detail.originX / (window.innerWidth || 1),
        y: detail.originY / (window.innerHeight || 1)
      };
    } else {
      originRef.current = { x: 0.5, y: 0.5 };
    }

    if (!soundMuted) {
      playPortalWarpSound('warp');
    }

    setIsActive(true);
    progressRef.current = 0;

    // Initialize 240 golden dust motes & sacred sparks
    const particles: Particle[] = [];
    const colors = [detail.color || '#d4af37', '#ffd700', '#fef08a', '#fda4af', '#e11d48', '#ffffff'];
    for (let i = 0; i < 240; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 800 + 20;
      particles.push({
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: Math.random() * 1000 + 1,
        prevZ: 1000,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 2.5 + 1.2,
        angle: angle,
        speed: Math.random() * 16 + 10
      });
    }
    particlesRef.current = particles;
  }, [soundMuted]);

  useEffect(() => {
    const handleTrigger = (e: Event) => {
      const customEvent = e as CustomEvent<PortalTransitionEventDetail>;
      startTransition(customEvent.detail || {});
    };

    window.addEventListener('trigger-portal-warp', handleTrigger);
    return () => window.removeEventListener('trigger-portal-warp', handleTrigger);
  }, [startTransition]);

  // Global button click listener for tactile micro-portal audio & ripple
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const button = target.closest('button, [role="button"], a');
      if (button) {
        if (!soundMuted) {
          playPortalButtonClickSound();
        }

        const btnElement = button as HTMLElement;
        const rect = btnElement.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'portal-micro-ripple pointer-events-none';
        const size = Math.max(rect.width, rect.height) * 1.5;
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        btnElement.style.position = btnElement.style.position || 'relative';
        btnElement.style.overflow = 'hidden';
        btnElement.appendChild(ripple);
        setTimeout(() => {
          ripple.remove();
        }, 600);
      }
    };

    window.addEventListener('click', handleGlobalClick, { capture: true });
    return () => window.removeEventListener('click', handleGlobalClick, { capture: true });
  }, [soundMuted]);

  // Canvas animation loop
  useEffect(() => {
    if (!isActive) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      if (!canvasRef.current) return;
      const container = canvasRef.current.parentElement || document.getElementById('canvas-holder') || document.body;
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const displayWidth = rect.width || window.innerWidth;
      const displayHeight = rect.height || window.innerHeight;

      canvasRef.current.width = Math.round(displayWidth * dpr);
      canvasRef.current.height = Math.round(displayHeight * dpr);
      canvasRef.current.style.width = `${displayWidth}px`;
      canvasRef.current.style.height = `${displayHeight}px`;
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const startTime = performance.now();
    const duration = 1100; // ms: perfectly timed for wax seal stamp & transition reveal

    const render = (time: number) => {
      const dpr = window.devicePixelRatio || 1;
      const width = (canvas.width || window.innerWidth * dpr) / dpr;
      const height = (canvas.height || window.innerHeight * dpr) / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);

      const elapsed = time - startTime;
      const progress = Math.min(Math.max(elapsed / duration, 0), 1);
      progressRef.current = progress;
      setTransitionProgress(progress);

      const centerX = width * originRef.current.x;
      const centerY = height * originRef.current.y;

      // Dark Vatican Travertine background wash
      ctx.fillStyle = `rgba(12, 10, 9, ${0.45 + progress * 0.35})`;
      ctx.fillRect(0, 0, width, height);

      // Clamped easing factor
      const easeProgress = Math.max(0, Math.sin(Math.min(Math.max(progress, 0), 1) * Math.PI));

      // 1. Draw Sacred Geometry Archival Rings in Vatican Gold
      const ringCount = 5;
      for (let r = 0; r < ringCount; r++) {
        const ringProgress = (progress * 1.8 + r / ringCount) % 1;
        const ringRadius = Math.max(0, ringProgress * Math.max(width, height) * 0.65);
        const ringAlpha = Math.max(0, (1 - ringProgress) * easeProgress * 0.75);

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(progress * (r % 2 === 0 ? 1.5 : -1.5) + r);

        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0, ringRadius), 0, Math.PI * 2);
        ctx.strokeStyle = r % 2 === 0 ? '#d4af37' : '#e11d48';
        ctx.lineWidth = Math.max(1, 2.5 * (1 - ringProgress));
        ctx.globalAlpha = ringAlpha;
        ctx.shadowColor = '#d4af37';
        ctx.shadowBlur = 12;
        ctx.stroke();

        // 12-pointed Vatican / Celestial star geometry inlays
        if (r % 2 === 0 && ringRadius > 40) {
          const sides = 12;
          ctx.beginPath();
          for (let s = 0; s <= sides; s++) {
            const a = (s / sides) * Math.PI * 2;
            const px = Math.cos(a) * ringRadius;
            const py = Math.sin(a) * ringRadius;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 0.8;
          ctx.globalAlpha = ringAlpha * 0.4;
          ctx.stroke();
        }

        ctx.restore();
      }

      // 2. Subtle Radiant Core Glow
      const coreRadius = Math.max(0.1, 190 * easeProgress);
      const coreGradient = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        coreRadius
      );
      coreGradient.addColorStop(0, '#fef08a');
      coreGradient.addColorStop(0.25, '#d4af37');
      coreGradient.addColorStop(0.65, 'rgba(136, 19, 55, 0.4)');
      coreGradient.addColorStop(1, 'transparent');

      ctx.save();
      ctx.fillStyle = coreGradient;
      ctx.globalAlpha = easeProgress * 0.85;
      ctx.beginPath();
      ctx.arc(centerX, centerY, Math.max(0, 230 * easeProgress), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Floating Gold Motes & Sacred Embers
      const particles = particlesRef.current;
      particles.forEach((p) => {
        p.prevZ = p.z;
        p.z -= p.speed * (1 + easeProgress * 2.5);

        if (p.z <= 0) {
          p.z = 1000;
          p.prevZ = 1000;
        }

        const k = 380 / p.z;
        const px = centerX + p.x * k;
        const py = centerY + p.y * k;

        const prevK = 380 / p.prevZ;
        const prevPx = centerX + p.x * prevK;
        const prevPy = centerY + p.y * prevK;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const alpha = (1 - p.z / 1000) * easeProgress;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(prevPx, prevPy);
          ctx.lineTo(px, py);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = (p.size * (1 - p.z / 1000) + 0.5) * 1.6;
          ctx.globalAlpha = alpha;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.stroke();
          ctx.restore();
        }
      });

      ctx.restore(); // high-DPI scaling restore

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(render);
      } else {
        setIsActive(false);
      }
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isActive, accentColor]);

  if (!isActive) return null;

  return (
    <div
      id="portal-vortex-layer"
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none flex flex-col items-center justify-center select-none bg-black/60 backdrop-blur-md transition-opacity duration-300"
    >
      {/* Fullscreen Canvas for Sacred Celestial Aura inside #canvas-holder */}
      <div id="canvas-holder" className="canvas-holder absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden bg-transparent">
        <canvas
          ref={canvasRef}
          className="responsive-canvas w-full h-full"
        />
      </div>

      {/* CSS-Based Master Vatican Wax Seal Centerpiece */}
      <div className="relative z-10 flex flex-col items-center justify-center p-6 text-center max-w-lg mx-auto">
        {/* Archival Hanging Vellum / Velvet Ribbons */}
        <div className="relative flex justify-center gap-3 -mb-6 z-0">
          <div className="w-4 h-16 vatican-wax-ribbon rounded-b-xs transform -rotate-6 shadow-xl opacity-90 border-t-2 border-amber-300/40" />
          <div className="w-5 h-20 bg-gradient-to-b from-[#881337] via-[#991b1b] to-[#4c0519] rounded-b-xs transform rotate-3 shadow-xl border-t-2 border-rose-300/30" />
          <div className="w-4 h-16 vatican-wax-ribbon rounded-b-xs transform rotate-8 shadow-xl opacity-90 border-t-2 border-amber-300/40" />
        </div>

        {/* Master 3D Crimson & Gold Wax Seal */}
        <div className="relative z-10 flex items-center justify-center mb-5 animate-stamp-press animate-wax-pulse">
          {/* Molten Wax Outer Droplets */}
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#881337] opacity-80 blur-[0.5px] shadow-sm" />
          <div className="absolute -bottom-2 -left-2 w-6 h-6 rounded-full bg-[#991b1b] opacity-85 blur-[0.5px] shadow-sm" />
          <div className="absolute top-1/2 -right-3 w-4 h-5 rounded-full bg-[#7f1d1d] opacity-75 blur-[0.5px]" />
          <div className="absolute -top-2 left-1/3 w-4 h-4 rounded-full bg-[#881337] opacity-80 blur-[0.5px]" />

          {/* Grand Wax Seal Outer Body */}
          <div className="w-36 h-36 sm:w-44 sm:h-44 vatican-grand-wax-seal p-3 flex items-center justify-center overflow-hidden border border-rose-400/40">
            {/* Shimmering Metallic Sheen Sweep */}
            <div className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-12 animate-wax-sheen pointer-events-none" />

            {/* Inner Debossed Medallion */}
            <div className="w-full h-full vatican-wax-inner-bezel relative flex flex-col items-center justify-center p-2 text-amber-200">
              {/* Rotating Circular Latin Text Ring */}
              <div className="absolute inset-0 flex items-center justify-center animate-latin-ring pointer-events-none">
                <svg className="w-full h-full" viewBox="0 0 160 160">
                  <path
                    id="sealCirclePath"
                    d="M 80, 80 m -62, 0 a 62,62 0 1,1 124,0 a 62,62 0 1,1 -124,0"
                    fill="none"
                  />
                  <text className="font-cinzel text-[7.5px] font-bold tracking-[0.24em] fill-amber-200/90 select-none">
                    <textPath href="#sealCirclePath" startOffset="0%">
                      • ARCHIVUM SECRETUM APOSTOLICUM VATICANUM • ANNO MDCXII
                    </textPath>
                  </text>
                </svg>
              </div>

              {/* Embossed St. Peter's Crossed Keys & Papal Tiara Seal Heraldry */}
              <div className="relative z-10 flex flex-col items-center justify-center transform drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                {/* Papal Triregnum Crown */}
                <svg className="w-8 h-8 text-amber-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] mb-0.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L13.5 5H10.5L12 2Z" />
                  <path d="M7 6C7 6 9 5 12 5C15 5 17 6 17 6L18 8H6L7 6Z" fill="#fef08a" />
                  <path d="M5 9C5 9 8 8 12 8C16 8 19 9 19 9L20 11.5H4L5 9Z" fill="#d4af37" />
                  <path d="M3.5 12.5C3.5 12.5 7.5 11 12 11C16.5 11 20.5 12.5 20.5 12.5L21.5 15.5H2.5L3.5 12.5Z" fill="#b45309" />
                </svg>

                {/* St. Peter's Crossed Keys */}
                <div className="relative flex items-center justify-center w-12 h-10">
                  <Key className="w-8 h-8 text-amber-200 transform -rotate-45 absolute -translate-x-1 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
                  <Key className="w-8 h-8 text-amber-400 transform rotate-45 absolute translate-x-1 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
                </div>

                {/* Latin Pontifical Seal Year */}
                <span className="font-cinzel text-[7px] tracking-[0.2em] text-amber-300/90 font-bold -mt-0.5">
                  SIGILLUM AUTHENTICUM
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Vatican Vellum Card & Latin Classification Banner */}
        <div className="px-6 py-4 rounded-xl bg-[#141210]/95 backdrop-blur-xl border border-amber-500/40 shadow-[0_16px_50px_rgba(0,0,0,0.9)] max-w-md w-full animate-fade-in relative overflow-hidden">
          {/* Subtle Gilded Header Line */}
          <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

          <div className="flex items-center justify-center gap-2 mb-1">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-cinzel text-[10px] sm:text-xs font-bold tracking-[0.25em] text-amber-300/90 uppercase">
              Pontificia Commissio Archivorum
            </span>
          </div>

          <h2 className="text-base sm:text-xl font-cinzel font-bold text-amber-100 tracking-wider text-center drop-shadow-md">
            {portalTitle}
          </h2>

          <p className="text-xs sm:text-sm font-cormorant text-amber-200/90 italic mt-1 font-normal tracking-wide">
            {portalSubtitle}
          </p>

          {/* Vatican Molten Gold Unsealing Progress Bar */}
          <div className="w-full bg-black/60 rounded-full h-1.5 mt-3.5 overflow-hidden border border-amber-500/30 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-200 to-rose-500 transition-all duration-100 shadow-[0_0_10px_rgba(212,175,55,0.8)]"
              style={{ width: `${Math.round(transitionProgress * 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between mt-2 font-cinzel text-[8.5px] text-amber-300/70 tracking-widest uppercase">
            <span className="flex items-center gap-1">
              <Scroll className="w-2.5 h-2.5 text-amber-400" />
              STATUS: RESERVATUM
            </span>
            <span className="text-amber-200 font-bold">
              {Math.round(transitionProgress * 100)}%
            </span>
            <span className="text-emerald-400/90 flex items-center gap-1 font-semibold">
              <CheckCircle2 className="w-2.5 h-2.5" />
              IMPRIMATUR
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

