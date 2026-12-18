import React, { useEffect, useRef, useState } from 'react';
import { Trophy, Sparkles, RotateCcw, Store, Gift } from 'lucide-react';
import levisLogoImg from '../assets/levis-logo.jpg';

const BLAST_COLORS = ['#D9232E', '#D4B483', '#FBF7F2', '#F59E0B', '#10B981', '#FBBF24'];

export default function VictoryCelebration({
  isOpen,
  seconds,
  moves,
  difficultyLabel,
  onPlayAgain,
  onClose
}) {
  const canvasRef = useRef(null);
  const [logoLoaded, setLogoLoaded] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setLogoLoaded(false);
      return;
    }
    const timer = setTimeout(() => setLogoLoaded(true), 60);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Full-screen firework & confetti blast animation while victory modal is open
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const particles = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnBlast = (originX, originY, count = 65) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 4 + Math.random() * 11;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.5,
          size: 5 + Math.random() * 6,
          color: BLAST_COLORS[Math.floor(Math.random() * BLAST_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          life: 1,
          decay: 0.009 + Math.random() * 0.008,
          shape: Math.random() > 0.35 ? 'rect' : 'circle'
        });
      }
    };

    // Initial grand triple blast
    const w = canvas.width;
    const h = canvas.height;
    spawnBlast(w * 0.5, h * 0.45, 95);
    setTimeout(() => spawnBlast(w * 0.22, h * 0.38, 60), 220);
    setTimeout(() => spawnBlast(w * 0.78, h * 0.38, 60), 420);

    // Follow-up celebratory firework pops
    const burstInterval = setInterval(() => {
      const bx = canvas.width * (0.18 + Math.random() * 0.64);
      const by = canvas.height * (0.2 + Math.random() * 0.35);
      spawnBlast(bx, by, 52);
    }, 1150);

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.19; // gravity + air drag
        p.rotation += p.vRot;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(burstInterval);
      window.removeEventListener('resize', resize);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      {/* Canvas Firework & Confetti Blast Layer */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-0"
      />

      {/* Center Shockwave Ring */}
      <div className="fixed w-72 h-72 rounded-full border-4 border-[#D4B483] pointer-events-none animate-shockwave z-0" />

      <div className="relative z-10 bg-gradient-to-br from-[#FBF7F2] via-[#FFF9F2] to-[#F2E2CC] border-4 border-[#D9232E] rounded-3xl max-w-md w-full p-5 sm:p-7 text-center shadow-[0_25px_70px_rgba(0,0,0,0.55)] animate-blast-pop">
        <div className="w-18 h-18 mx-auto -mt-13 mb-3 rounded-full bg-gradient-to-br from-[#D9232E] via-[#9E1B24] to-[#4A151B] flex items-center justify-center border-4 border-[#FBF7F2] shadow-xl">
          <Trophy className="w-9 h-9 text-[#D4B483]" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#D4B483]/45 via-[#F59E0B]/20 to-[#D4B483]/45 text-[#4A151B] text-xs font-extrabold uppercase tracking-wider mb-1.5 border border-[#D4B483]/60">
          <Sparkles className="w-3.5 h-3.5 text-[#D9232E]" />
          <span>Treasure Hunt Complete!</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-black font-serif text-[#4A151B] leading-tight">
          Congratulations! You Completed the Game
        </h2>

        {/* Animated Gradient Levi's Logo Showcase */}
        <div
          className={`mt-3.5 relative group animate-logo-reveal transition-all duration-700 ease-out ${
            logoLoaded ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-95'
          }`}
        >
          {/* Ambient Multi-Color Gradient Halo */}
          <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-[#D9232E] via-[#D4B483] to-[#1D4E89] opacity-65 blur-md animate-aura-pulse pointer-events-none" />

          {/* Animated Gradient Border Frame */}
          <div
            className="relative p-[3px] rounded-2xl animate-gradient-shift shadow-xl animate-logo-float"
            style={{
              backgroundImage: 'linear-gradient(120deg, #D9232E, #F59E0B, #1D4E89, #D9232E)'
            }}
          >
            <div className="relative h-32 sm:h-36 w-full rounded-[13px] overflow-hidden bg-gradient-to-br from-[#0F243E] via-[#1E3F66] to-[#3B0F16]">
              {/* Logo Artwork with Smooth Hover Zoom & Transition */}
              <img
                src={levisLogoImg}
                alt="Levi's Logo"
                className="w-full h-full object-cover object-[50%_46%] transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* Rich Gradient Vignette Blending Image Into Theme */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#26090C]/70 via-transparent to-[#0F243E]/35 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#D9232E]/20 via-transparent to-[#1D4E89]/25 mix-blend-overlay pointer-events-none" />

              {/* Glossy Diagonal Shimmer Sweep Effect */}
              <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer-sweep pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Treasure Claim Callout */}
        <div className="mt-3.5 bg-gradient-to-br from-[#4A151B] via-[#3A1015] to-[#2E0B0F] text-[#FBF7F2] rounded-2xl p-3.5 border-2 border-[#D4B483] shadow-md">
          <div className="flex items-center justify-center gap-2 text-[#D4B483] font-extrabold text-xs uppercase tracking-wider mb-1">
            <Store className="w-4 h-4 text-[#D9232E]" />
            <span>Claim Your Prize</span>
            <Gift className="w-4 h-4 text-[#D9232E]" />
          </div>
          <p className="text-sm font-bold leading-snug">
            Go to the shop, show this puzzle, and take your treasure!
          </p>
        </div>

        {/* Score Summary Grid */}
        <div className="grid grid-cols-3 gap-2.5 my-4 bg-gradient-to-r from-white via-[#FFFDF9] to-white p-3.5 rounded-2xl border-2 border-[#D4B483] shadow-sm">
          <div>
            <p className="text-[11px] font-bold uppercase text-[#4A151B]/60">Grid</p>
            <p className="text-base font-extrabold text-[#4A151B]">{difficultyLabel}</p>
          </div>
          <div className="border-x border-[#D4B483]/50">
            <p className="text-[11px] font-bold uppercase text-[#4A151B]/60">Time</p>
            <p className="text-base font-extrabold text-[#D9232E] tabular-nums">
              {formattedTime}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-[#4A151B]/60">Moves</p>
            <p className="text-base font-extrabold text-[#4A151B] tabular-nums">{moves}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl border-2 border-[#4A151B] text-[#4A151B] font-bold text-sm hover:bg-[#4A151B]/5 transition-all duration-200 cursor-pointer"
          >
            Show Completed Puzzle
          </button>
          <button
            onClick={onPlayAgain}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D9232E] via-[#C41E28] to-[#9E161F] text-white font-bold text-sm hover:brightness-110 shadow-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}
