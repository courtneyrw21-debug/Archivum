import React, { useEffect, useRef, useState } from 'react';
import { MANUSCRIPTS } from '../data/manuscripts';
import { MANUSCRIPT_LORE } from './BookOfEnochExhibition';
import { triggerPortalTransition } from './PortalVortexOverlay';
import { 
  Camera, 
  RotateCcw, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  X, 
  Layers, 
  Move3d, 
  Eye, 
  Maximize2,
  Minimize2,
  Info
} from 'lucide-react';

interface CodexARProps {
  onClose: () => void;
  onOpenWorkspace?: (manuscriptId?: string) => void;
}

interface PlacedCodex {
  id: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  manuscriptTitle: string;
  author: string;
  imageUrl: string;
  content: string;
  originalText?: string;
  placedTime: number;
}

export function CodexAR({ onClose, onOpenWorkspace }: CodexARProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Combine data items for rich selector
  const arItems = React.useMemo(() => {
    const fromLore = MANUSCRIPT_LORE.map((lore, i) => ({
      id: `lore-${i}`,
      title: lore.title,
      author: lore.author || 'Ancient Enochic Manuscript',
      content: lore.content,
      imageUrl: lore.thumbnail || `https://picsum.photos/id/${300 + i}/600/400`,
      originalScript: i % 2 === 0 ? 'በስመ፡ አብ፡ ወወልድ፡ ወመንፈስ፡ ቅዱስ፡' : 'וַיִּרְאוּ בְנֵי-הָאֱלֹהִים אֶת-בְּנוֹת הָאָדָם'
    }));

    const fromManuscripts = MANUSCRIPTS.map((m) => ({
      id: m.id,
      title: m.title,
      author: m.shelfmark,
      content: m.description,
      imageUrl: m.spectralImage || 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
      originalScript: m.originalText?.[0] || '1QIsa-a • Sacred Scripture'
    }));

    return [...fromLore, ...fromManuscripts];
  }, []);

  const [selectedItemIndex, setSelectedItemIndex] = useState<number>(0);
  const [placedCodices, setPlacedCodices] = useState<PlacedCodex[]>([]);
  const [hasCameraAccess, setHasCameraAccess] = useState<boolean | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(true);
  const [reticlePos, setReticlePos] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.55 });
  const [statusMessage, setStatusMessage] = useState<string>('Tap a manuscript below, then tap to place');
  const [showNarration, setShowNarration] = useState<boolean>(false);
  const [activeNarration, setActiveNarration] = useState<{ title: string; text: string; author: string } | null>(null);
  const [isTtsSpeaking, setIsTtsSpeaking] = useState<boolean>(false);
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Fullscreen Toggle Handler (Native API + In-App Fallback)
  const handleToggleFullscreen = () => {
    const elem = containerRef.current;
    if (!elem) return;
    if (!document.fullscreenElement) {
      if (elem.requestFullscreen) {
        elem.requestFullscreen().catch(() => {
          setIsFullscreen((prev) => !prev);
        });
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {
          setIsFullscreen(false);
        });
      } else {
        setIsFullscreen(false);
      }
    }
  };

  // Sync native fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, []);

  // Keyboard shortcut (Key: F)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'f' || e.key === 'F') {
        handleToggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const selectedItem = arItems[selectedItemIndex] || arItems[0];

  // Initialize Real Device Camera with fallback
  useEffect(() => {
    let currentStream: MediaStream | null = null;

    async function initCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraAccess(false);
        setStatusMessage('Camera API not available — Virtual Surface AR active');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });

        currentStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setHasCameraAccess(true);
        setStatusMessage('Surface detected • Tap screen to place manuscript in AR');

        // Check available devices
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevs = devices.filter((d) => d.kind === 'videoinput');
        setCameraDevices(videoDevs);
      } catch {
        setHasCameraAccess(false);
        setStatusMessage('Surface detected (Virtual Viewfinder) • Tap to place codex');
      }
    }

    if (isCameraActive) {
      initCamera();
    }

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach((track) => track.stop());
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [facingMode, isCameraActive]);

  // Preload Images for high-performance canvas rendering
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  useEffect(() => {
    arItems.forEach((item) => {
      if (!loadedImagesRef.current.has(item.imageUrl)) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = item.imageUrl;
        img.onload = () => {
          loadedImagesRef.current.set(item.imageUrl, img);
        };
      }
    });
  }, [arItems]);

  // Main Canvas AR Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Responsive High-DPI Resolution Sync
    const handleResize = () => {
      if (!canvas) return;
      const container = canvas.parentElement || document.getElementById('canvas-holder') || document.body;
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const displayWidth = rect.width || window.innerWidth;
      const displayHeight = rect.height || window.innerHeight;

      // Sync internal resolution to match physical pixels
      canvas.width = Math.round(displayWidth * dpr);
      canvas.height = Math.round(displayHeight * dpr);
      canvas.style.width = `${displayWidth}px`;
      canvas.style.height = `${displayHeight}px`;
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const render = () => {
      time += 0.02;
      const dpr = window.devicePixelRatio || 1;
      const totalWidth = canvas.width;
      const totalHeight = canvas.height;
      const width = totalWidth / dpr;
      const height = totalHeight / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Real Camera Video Feed or Simulated Cinematic AR Backdrop
      if (hasCameraAccess && videoRef.current && videoRef.current.readyState >= 2) {
        try {
          ctx.drawImage(videoRef.current, 0, 0, width, height);
          // Dark ambient overlay for AR contrast
          ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
          ctx.fillRect(0, 0, width, height);
        } catch {
          // fallback
        }
      } else {
        // Virtual Simulated Camera Room & Horizon Grid
        const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
        bgGrad.addColorStop(0, '#0d0f14');
        bgGrad.addColorStop(0.5, '#161922');
        bgGrad.addColorStop(1, '#08090c');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        // Simulated Camera Ambient Noise and Perspective Ground Plane
        ctx.save();
        const horizonY = height * 0.48;

        // Ground perspective grid
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.12)';
        ctx.lineWidth = 1;

        // Perspective depth lines
        for (let i = -10; i <= 10; i++) {
          ctx.beginPath();
          ctx.moveTo(width / 2 + (i * width) / 14, horizonY);
          ctx.lineTo(width / 2 + (i * width * 1.8) / 14, height);
          ctx.stroke();
        }

        // Horizontal depth rings
        for (let j = 1; j <= 8; j++) {
          const y = horizonY + (height - horizonY) * Math.pow(j / 8, 2);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Spatial Floating Particles & Sacred Starlight Embers
      ctx.save();
      for (let p = 0; p < 24; p++) {
        const px = (Math.sin(p * 99 + time * 0.5) * 0.5 + 0.5) * width;
        const py = ((p * 47 + time * 20) % height);
        const pSize = Math.max(0.1, (Math.sin(p + time) * 1.5 + 2));
        ctx.fillStyle = p % 2 === 0 ? 'rgba(212, 175, 55, 0.45)' : 'rgba(255, 235, 170, 0.3)';
        ctx.beginPath();
        ctx.arc(px, py, pSize, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. Ground Tracking AR Reticle (Plane Detection Radar)
      const retX = reticlePos.x * width;
      const retY = reticlePos.y * height;

      ctx.save();
      ctx.translate(retX, retY);
      ctx.scale(1, 0.4); // perspective tilt

      // Rotating Outer Laser Ring
      ctx.rotate(time * 0.8);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.8)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 8, 4, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0.1, 54 + Math.sin(time * 3) * 4), 0, Math.PI * 2);
      ctx.stroke();

      // Inner Pulse Target
      ctx.rotate(-time * 1.4);
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.stroke();

      // Center Anchor Dot
      ctx.setLineDash([]);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Render All Placed 3D Manuscript Codices
      placedCodices.forEach((codex, idx) => {
        const cx = codex.x * width;
        const cy = codex.y * height;
        const floatOffset = Math.sin(time * 2 + idx) * 8;
        const imgObj = loadedImagesRef.current.get(codex.imageUrl);

        ctx.save();
        ctx.translate(cx, cy + floatOffset);

        // Ground shadow below floating codex
        ctx.save();
        ctx.scale(1, 0.3);
        const shadowGrad = ctx.createRadialGradient(0, 70, 5, 0, 70, 75);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.arc(0, 70, 75, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Holographic Golden Sacred Light Pillar
        const beamGrad = ctx.createLinearGradient(0, -180, 0, 40);
        beamGrad.addColorStop(0, 'rgba(212, 175, 55, 0.4)');
        beamGrad.addColorStop(0.7, 'rgba(212, 175, 55, 0.15)');
        beamGrad.addColorStop(1, 'rgba(212, 175, 55, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(-70, -160);
        ctx.lineTo(70, -160);
        ctx.lineTo(95, 30);
        ctx.lineTo(-95, 30);
        ctx.closePath();
        ctx.fill();

        // 3D Codex Slate/Parchment Container
        const cardW = 190 * codex.scale;
        const cardH = 135 * codex.scale;

        // Card Drop Shadow & Glow
        ctx.shadowColor = 'rgba(212, 175, 55, 0.5)';
        ctx.shadowBlur = 20;

        // Slate Backdrop
        ctx.fillStyle = '#111318';
        ctx.beginPath();
        ctx.roundRect(-cardW / 2, -cardH / 2 - 40, cardW, cardH, 14);
        ctx.fill();

        // Image / Spectral Manuscript Texture
        if (imgObj && imgObj.complete) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(-cardW / 2 + 4, -cardH / 2 - 36, cardW - 8, cardH - 8, 10);
          ctx.clip();
          ctx.drawImage(imgObj, -cardW / 2 + 4, -cardH / 2 - 36, cardW - 8, cardH - 8);
          // Dark gradient over image for text readability
          const imgOverlay = ctx.createLinearGradient(0, -cardH / 2 - 36, 0, cardH / 2 - 44);
          imgOverlay.addColorStop(0, 'rgba(0,0,0,0.1)');
          imgOverlay.addColorStop(0.7, 'rgba(0,0,0,0.4)');
          imgOverlay.addColorStop(1, 'rgba(10,10,10,0.9)');
          ctx.fillStyle = imgOverlay;
          ctx.fillRect(-cardW / 2 + 4, -cardH / 2 - 36, cardW - 8, cardH - 8);
          ctx.restore();
        }

        // Golden Filigree Border
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.roundRect(-cardW / 2, -cardH / 2 - 40, cardW, cardH, 14);
        ctx.stroke();

        // Top Header Tag
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.beginPath();
        ctx.roundRect(-cardW / 2 + 8, -cardH / 2 - 32, cardW - 16, 22, 6);
        ctx.fill();

        ctx.fillStyle = '#f0d070';
        ctx.font = 'bold 10px Inter, system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(codex.manuscriptTitle.substring(0, 24), 0, -cardH / 2 - 17);

        // Bottom Inscription & Ge'ez/Hebrew Subtext
        if (codex.originalText) {
          ctx.fillStyle = 'rgba(212, 175, 55, 0.9)';
          ctx.font = '9px "Playfair Display", Georgia, serif';
          ctx.fillText(codex.originalText.substring(0, 30), 0, cardH / 2 - 50);
        }

        // Floating Title Floating Badge
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Inter, system-ui';
        ctx.fillText(`Codex #${idx + 1}`, 0, -cardH / 2 - 52);

        ctx.restore();
      });

      ctx.restore(); // high-DPI scaling restore

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, [hasCameraAccess, placedCodices, reticlePos]);

  // Handle Canvas Tap to update Reticle or Place Codex
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    setReticlePos({ x: nx, y: ny });
    handlePlaceCurrentManuscript(nx, ny);
  };

  // Place Manuscript Logic
  const handlePlaceCurrentManuscript = (customX?: number, customY?: number) => {
    const targetX = customX !== undefined ? customX : reticlePos.x;
    const targetY = customY !== undefined ? customY : reticlePos.y;

    const newCodex: PlacedCodex = {
      id: `codex-${Date.now()}`,
      x: targetX,
      y: targetY,
      scale: 1,
      rotation: 0,
      manuscriptTitle: selectedItem.title,
      author: selectedItem.author,
      imageUrl: selectedItem.imageUrl,
      content: selectedItem.content,
      originalText: selectedItem.originalScript,
      placedTime: Date.now()
    };

    setPlacedCodices((prev) => [...prev, newCodex]);
    setStatusMessage(`Placed "${selectedItem.title}" into world space`);

    triggerPortalTransition({
      title: `Projecting ${selectedItem.title}`,
      subtitle: `Augmented Spatial Anchor established at (${Math.round(targetX * 100)}%, ${Math.round(targetY * 100)}%)`,
      color: '#00d9ff'
    });

    // Trigger Audio Narration & open Narration Drawer
    playAudioNarration(selectedItem.title, selectedItem.content, selectedItem.author);
  };

  // Audio Speech Narration
  const playAudioNarration = (title: string, content: string, author: string) => {
    setActiveNarration({ title, text: content, author });
    setShowNarration(true);

    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const textToSpeak = `${title}. ${author ? `From ${author}.` : ''} ${content}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsTtsSpeaking(true);
    utterance.onend = () => setIsTtsSpeaking(false);
    utterance.onerror = () => setIsTtsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopAudioNarration = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsTtsSpeaking(false);
  };

  const handleSelectManuscript = (index: number) => {
    setSelectedItemIndex(index);
    const item = arItems[index];
    if (item) {
      setStatusMessage(`Selected "${item.title}" • Tap surface to place`);
    }
  };

  const handleClearWorld = () => {
    setPlacedCodices([]);
    stopAudioNarration();
    setShowNarration(false);
    setStatusMessage('World cleared • Tap a manuscript to place anew');
  };

  const toggleCameraFacing = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  return (
    <div
      ref={containerRef}
      id="codex-ar-root-container"
      className={`codex-ar-wrapper relative w-full h-full min-h-0 flex-1 select-none overflow-hidden ${
        isFullscreen ? 'fixed inset-0 z-50 w-screen h-screen' : ''
      }`}
    >
      {/* Hidden Real Video Stream Capture */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="hidden"
      />

      {/* AR Rendering Canvas inside Responsive #canvas-holder */}
      <div id="canvas-holder" className="canvas-holder absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden bg-black">
        <canvas
          id="ar-canvas"
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="responsive-canvas cursor-crosshair w-full h-full"
        />
      </div>

      {/* Top Header Bar */}
      <div className="header codex-ar-header">
        <div className="flex items-center gap-3">
          <div className="logo codex-ar-logo">Codex AR</div>
          <span className="hidden md:inline-block text-xs text-amber-200/60 font-mono border-l border-white/20 pl-3">
            Spatial Paleography • 3D World Anchors
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="status codex-ar-status font-medium" id="status">
            {statusMessage}
          </div>

          {/* Camera Switch button if multiple cameras exist */}
          {hasCameraAccess && cameraDevices.length > 1 && (
            <button
              onClick={toggleCameraFacing}
              className="p-2 rounded-full bg-black/60 hover:bg-stone-800 text-[#d4af37] border border-[#d4af37]/30 transition-colors"
              title="Flip Camera (Front / Rear)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          {/* Clear World Button */}
          {placedCodices.length > 0 && (
            <button
              onClick={handleClearWorld}
              className="px-3 py-1.5 rounded-full bg-red-950/60 hover:bg-red-900/80 text-red-200 border border-red-500/40 text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset ({placedCodices.length})</span>
            </button>
          )}

          {/* Fullscreen Mode Button */}
          <button
            onClick={handleToggleFullscreen}
            id="toggle-codex-ar-fullscreen-btn"
            className={`p-2 rounded-full border transition-all cursor-pointer ${
              isFullscreen
                ? 'bg-[#d4af37] text-stone-950 border-[#d4af37] shadow-lg scale-105'
                : 'bg-black/80 hover:bg-stone-800 text-[#d4af37] border-[#d4af37]/30'
            }`}
            title={isFullscreen ? 'Exit Fullscreen (Key: F / Esc)' : 'Enter Fullscreen AR (Key: F)'}
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>

          {/* Exit / Close AR */}
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-black/80 hover:bg-[#d4af37] text-white hover:text-black border border-white/20 transition-all cursor-pointer"
            title="Exit AR View"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Floating Spatial Instructions */}
      <div className="instructions" id="instructions">
        Point your camera at a flat surface • Tap to place the manuscript in your real world
      </div>

      {/* Central Place Button (Always active and clickable) */}
      <button
        className={`place-btn ${selectedItem ? 'active' : ''}`}
        id="place-btn"
        onClick={() => handlePlaceCurrentManuscript()}
      >
        Place {selectedItem ? selectedItem.title.substring(0, 18) : 'Codex'}
      </button>

      {/* Audio Narration / Lore Overlay Card */}
      <div className={`narration ${showNarration ? 'show' : ''}`} id="narration">
        <span
          className="close-narration"
          onClick={() => {
            setShowNarration(false);
            stopAudioNarration();
          }}
          title="Dismiss Narration"
        >
          &times;
        </span>
        {activeNarration && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-[#d4af37] font-semibold uppercase tracking-wider">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Manuscript Narration</span>
            </div>
            <h4 className="font-serif font-bold text-sm text-amber-100">
              {activeNarration.title}
            </h4>
            <p className="text-xs text-slate-200 line-clamp-4 leading-relaxed">
              {activeNarration.text}
            </p>
            <p className="text-[10px] text-amber-200/70 italic font-mono pt-1">
              — {activeNarration.author}
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => {
                  if (isTtsSpeaking) {
                    stopAudioNarration();
                  } else {
                    playAudioNarration(activeNarration.title, activeNarration.text, activeNarration.author);
                  }
                }}
                className="px-2.5 py-1 rounded-md bg-[#d4af37] text-black text-[11px] font-bold cursor-pointer"
              >
                {isTtsSpeaking ? 'Pause Audio' : 'Replay Voice'}
              </button>
              {onOpenWorkspace && (
                <button
                  onClick={() => onOpenWorkspace()}
                  className="px-2.5 py-1 rounded-md bg-stone-800 text-slate-200 text-[11px] font-medium border border-slate-700 hover:bg-stone-700"
                >
                  Analyze in Lab
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Manuscript Selector Strip */}
      <div className="manuscript-selector">
        <div className="selector-header">
          <div className="selector-title">
            Select Ancient Manuscript to Project into Your Room
          </div>
          <div className="text-xs text-slate-400 font-mono">
            {selectedItemIndex + 1} of {arItems.length} Artifacts
          </div>
        </div>

        <div className="manuscript-grid" id="manuscript-grid">
          {arItems.map((item, idx) => {
            const isCurrent = idx === selectedItemIndex;
            return (
              <div
                key={item.id}
                onClick={() => handleSelectManuscript(idx)}
                className={`manuscript-card ${isCurrent ? 'active' : ''}`}
                title={item.title}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                />
                <div className="info">
                  <div className="title truncate">{item.title}</div>
                  <div className="author truncate">{item.author}</div>
                </div>
                {isCurrent && (
                  <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#d4af37] shadow-[0_0_8px_#ffd700]" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
