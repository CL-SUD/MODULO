import { useEffect, useRef, useState, type VideoHTMLAttributes } from 'react';
import { Globe, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { num: '01.', label: 'GROUP' },
  { num: '02.', label: 'MERIDIAN' },
  { num: '03.', label: 'CARPENTHREE' },
  { num: '04.', label: 'GOVERNANCE' },
] as const;

const VERTICAL_LINES = [
  { left: '12.6%', delay: 0 },
  { left: '37.5%', delay: 100 },
  { left: '61.9%', delay: 200 },
  { left: '86.2%', delay: 300 },
] as const;

const HORIZONTAL_LINES = [
  { top: '32.7%', delay: 200 },
  { top: '71.4%', delay: 350 },
] as const;

const PLUS_INTERSECTIONS = HORIZONTAL_LINES.flatMap((h) =>
  VERTICAL_LINES.map((v) => ({ left: v.left, top: h.top })),
);

const CONNECTOR_LINES = [
  { x1: '38%', y1: '14%', x2: '52%', y2: '14%' },
  { x1: '52%', y1: '14%', x2: '60%', y2: '27%' },
  { x1: '32%', y1: '58%', x2: '20%', y2: '74%' },
  { x1: '20%', y1: '74%', x2: '6%', y2: '74%' },
  { x1: '78%', y1: '53%', x2: '63%', y2: '53%' },
  { x1: '63%', y1: '53%', x2: '50%', y2: '63%' },
] as const;

const NODE_ITEMS = [
  {
    title: '[ MODULO_GROUP ]',
    desc: 'Holding structure overseeing operating subsidiaries.',
    labelPos: 'top-[11%] left-[26%]',
    descWidth: 'max-w-[160px]',
    squarePos: 'top-[27%] left-[60%]',
  },
  {
    title: '[ MERIDIAN_RESOURCES ]',
    desc: 'Physical commodities sourcing and regional trade.',
    labelPos: 'top-[76%] left-[3%]',
    descWidth: 'max-w-[160px]',
    squarePos: 'top-[58%] left-[32%]',
  },
  {
    title: '[ CARPENTHREE_C3 ]',
    desc: 'Custom carpentry, restoration, and spatial fit-out.',
    labelPos: 'top-[50%] left-[78%]',
    descWidth: 'max-w-[180px]',
    squarePos: 'top-[63%] left-[50%]',
  },
] as const;

const MOBILE_ENTITIES = [
  { code: '[ 01 // MODULO ]', desc: 'Holding structure & governance' },
  { code: '[ 02 // MERIDIAN ]', desc: 'Physical commodities sourcing' },
  { code: '[ 03 // CARPENTHREE ]', desc: 'Carpentry & spatial fit-out' },
] as const;

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const touchStartYRef = useRef<number | null>(null);
  const isPinchingRef = useRef(false);
  const transitionLockRef = useRef(false);
  const lockTimeoutRef = useRef<number | null>(null);

  const triggerTransition = (nextEntered: boolean) => {
    if (transitionLockRef.current) return;
    transitionLockRef.current = true;
    if (lockTimeoutRef.current !== null) {
      window.clearTimeout(lockTimeoutRef.current);
    }
    lockTimeoutRef.current = window.setTimeout(() => {
      transitionLockRef.current = false;
    }, 650);

    setEntered(nextEntered);

    if (nextEntered) {
      const video = videoRef.current;
      if (video) {
        video.muted = true;
        video.play().catch(() => {});
      }
    }
  };

  useEffect(() => {
    return () => {
      if (lockTimeoutRef.current !== null) {
        window.clearTimeout(lockTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.playbackRate = 1.0;

    const removeUnlockListeners = () => {
      window.removeEventListener('touchstart', unlockPlayback);
      window.removeEventListener('touchend', unlockPlayback);
      window.removeEventListener('click', unlockPlayback);
      window.removeEventListener('scroll', unlockPlayback);
    };

    const unlockPlayback = () => {
      const currentVideo = videoRef.current;
      if (!currentVideo) return;
      currentVideo.muted = true;
      if (currentVideo.paused) {
        currentVideo
          .play()
          .then(removeUnlockListeners)
          .catch(() => {});
      } else {
        removeUnlockListeners();
      }
    };

    video
      .play()
      .then(removeUnlockListeners)
      .catch(() => {});

    window.addEventListener('touchstart', unlockPlayback, { passive: true });
    window.addEventListener('touchend', unlockPlayback, { passive: true });
    window.addEventListener('click', unlockPlayback, { passive: true });
    window.addEventListener('scroll', unlockPlayback, { passive: true });

    return removeUnlockListeners;
  }, []);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      if (window.visualViewport && window.visualViewport.scale > 1.05) return;
      if (!entered && e.deltaY > 15) {
        triggerTransition(true);
      } else if (entered && !menuOpen && e.deltaY < -15) {
        triggerTransition(false);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        isPinchingRef.current = true;
        touchStartYRef.current = null;
        return;
      }
      if (isPinchingRef.current) return;
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1 || isPinchingRef.current) return;
      if (window.visualViewport && window.visualViewport.scale > 1.05) return;
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY;
      if (currentY === undefined) return;
      const swipeUpDelta = touchStartYRef.current - currentY;
      const swipeDownDelta = currentY - touchStartYRef.current;
      if (!entered && swipeUpDelta > 40) {
        triggerTransition(true);
      } else if (entered && !menuOpen && swipeDownDelta > 45) {
        triggerTransition(false);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length > 1 || isPinchingRef.current) {
        touchStartYRef.current = null;
        if (e.touches.length === 0) {
          isPinchingRef.current = false;
        }
        return;
      }
      if (window.visualViewport && window.visualViewport.scale > 1.05) {
        touchStartYRef.current = null;
        return;
      }
      if (touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY;
      const startY = touchStartYRef.current;
      touchStartYRef.current = null;
      if (endY === undefined) return;
      const swipeUpDelta = startY - endY;
      const swipeDownDelta = endY - startY;
      if (!entered && swipeUpDelta > 40) {
        triggerTransition(true);
      } else if (entered && !menuOpen && swipeDownDelta > 45) {
        triggerTransition(false);
      }
    };

    const handleTouchCancel = (e: TouchEvent) => {
      touchStartYRef.current = null;
      if (e.touches.length === 0) {
        isPinchingRef.current = false;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!entered && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) {
        e.preventDefault();
        triggerTransition(true);
      } else if (entered && !menuOpen && (e.key === 'ArrowUp' || e.key === 'Escape')) {
        e.preventDefault();
        triggerTransition(false);
      }
    };

    sectionEl.addEventListener('wheel', handleWheel, { passive: true });
    sectionEl.addEventListener('touchstart', handleTouchStart, { passive: true });
    sectionEl.addEventListener('touchmove', handleTouchMove, { passive: true });
    sectionEl.addEventListener('touchend', handleTouchEnd, { passive: true });
    sectionEl.addEventListener('touchcancel', handleTouchCancel, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      sectionEl.removeEventListener('wheel', handleWheel);
      sectionEl.removeEventListener('touchstart', handleTouchStart);
      sectionEl.removeEventListener('touchmove', handleTouchMove);
      sectionEl.removeEventListener('touchend', handleTouchEnd);
      sectionEl.removeEventListener('touchcancel', handleTouchCancel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [entered, menuOpen]);

  return (
    <section
      ref={sectionRef}
      onClick={!entered ? () => triggerTransition(true) : undefined}
      className={`relative w-full h-[100dvh] min-h-[100dvh] overflow-hidden bg-black ${
        !entered ? 'cursor-pointer' : ''
      }`}
    >
      {/* Layer 0: Graded background video stack (dark obsidian & warm gold) */}
      <div
        className={`absolute inset-0 pointer-events-none isolate transition-opacity duration-[1200ms] ease-out ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transitionDelay: entered ? '250ms' : '0ms' }}
        aria-hidden="true"
      >
        <video
          ref={videoRef}
          className="hero-video-grade absolute inset-0 w-full h-full object-cover object-center opacity-100"
          src={`${import.meta.env.BASE_URL}media/hero-bg.mp4`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          {...({
            defaultMuted: true,
            'webkit-playsinline': 'true',
          } as VideoHTMLAttributes<HTMLVideoElement>)}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(135deg, rgba(201, 168, 106, 0.22) 0%, rgba(168, 130, 62, 0.14) 55%, rgba(60, 42, 16, 0.2) 100%)',
            mixBlendMode: 'overlay',
          }}
        />
        <div className="hero-scrim absolute inset-0 pointer-events-none" />
        <div
          className="md:hidden absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(5,5,5,0.84) 0%, rgba(5,5,5,0.58) 58%, rgba(5,5,5,0.2) 100%)',
          }}
        />
      </div>

      {/* GridLines: visible from page load (0ms-900ms wipe) and anchored throughout */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {VERTICAL_LINES.map((line) => (
          <div
            key={line.left}
            className="absolute top-0 w-px h-full bg-white/[0.04] anim-grid-v"
            style={{ left: line.left, animationDelay: `${line.delay}ms` }}
          />
        ))}
        {HORIZONTAL_LINES.map((line) => (
          <div
            key={line.top}
            className="absolute left-0 w-full h-px bg-white/[0.04] anim-grid-h"
            style={{ top: line.top, animationDelay: `${line.delay}ms` }}
          />
        ))}
        {PLUS_INTERSECTIONS.map((pt, idx) => (
          <div
            key={`${pt.left}-${pt.top}`}
            className="absolute anim-scale-in"
            style={{
              left: pt.left,
              top: pt.top,
              animationDelay: `${400 + idx * 70}ms`,
            }}
          >
            <div className="opacity-30 md:opacity-100">
              <div className="absolute w-[10px] h-px bg-white/70 -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute w-px h-[10px] bg-white/70 -translate-x-1/2 -translate-y-1/2" />
            </div>
          </div>
        ))}
      </div>

      {/* CentralNodes: 3 architectural node squares, labels, and 6 SVG connectors */}
      <div
        className={`absolute inset-0 pointer-events-none hidden md:block transition-opacity duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transitionDelay: entered ? '900ms' : '0ms' }}
        aria-hidden="true"
      >
        <svg className="absolute inset-0 w-full h-full">
          {CONNECTOR_LINES.map((conn, idx) => (
            <line
              key={idx}
              x1={conn.x1}
              y1={conn.y1}
              x2={conn.x2}
              y2={conn.y2}
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        {NODE_ITEMS.map((node) => (
          <div key={node.title}>
            <div className={`absolute ${node.labelPos}`}>
              <div className="font-manrope text-white text-[13px] leading-[15.6px] whitespace-nowrap">
                {node.title}
              </div>
              <p
                className={`font-manrope text-white/50 text-[11px] leading-[14px] mt-[4px] ${node.descWidth}`}
              >
                {node.desc}
              </p>
            </div>

            <div
              className={`absolute w-[80px] h-[80px] lg:w-[100px] lg:h-[100px] border border-white/80 ${node.squarePos}`}
            />
          </div>
        ))}
      </div>

      {/* Layer 1: Top navigation */}
      <nav
        className={`relative z-20 w-full flex items-center px-5 md:px-[35px] py-5 md:py-[27px] transition-opacity duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          entered ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{ transitionDelay: entered ? '550ms' : '0ms' }}
      >
        <div className="flex items-center gap-[40px]">
          <span className="font-graphik text-white text-[18px] md:text-[21px] leading-[21px] tracking-tight whitespace-nowrap">
            MODULO
          </span>

          <div className="hidden lg:flex items-center gap-[40px]">
            {NAV_ITEMS.map((item) => (
              <div key={item.num} className="flex items-center gap-[3px]">
                <span className="font-manrope text-[#C9A86A]/80 text-[13px] leading-[15.6px]">
                  {item.num}
                </span>
                <span className="font-manrope text-white text-[13px] leading-[15.6px] cursor-pointer hover:text-[#C9A86A] transition-colors">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-[12px] ml-auto">
          <Globe className="w-[15px] h-[15px] text-white" strokeWidth={1.5} />
          <span className="font-manrope text-white text-[13px] leading-[15.6px]">
            SINGAPORE_HQ
          </span>
          <span className="font-manrope text-[#C9A86A] text-[13px] leading-[15.6px]">
            [ ACTIVE ]
          </span>
          <span className="font-manrope text-white text-[13px] leading-[15.6px] ml-[20px]">
            ENTITY:
          </span>
          <span className="font-manrope bg-[#C9A86A] rounded-[3px] px-[5px] py-[2px] text-black text-[13px] leading-[15.6px]">
            HOLDINGS
          </span>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="lg:hidden ml-auto relative w-[40px] h-[40px] flex items-center justify-center"
        >
          <Menu
            className={`absolute w-[22px] h-[22px] text-white transition-all duration-300 ${
              menuOpen ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
            }`}
            strokeWidth={1.5}
            style={{ transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)' }}
          />
          <X
            className={`absolute w-[22px] h-[22px] text-white transition-all duration-300 ${
              menuOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            strokeWidth={1.5}
            style={{ transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)' }}
          />
        </button>
      </nav>

      {/* Mobile menu overlay */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-500 ${
          menuOpen ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
        style={{ transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)' }}
      >
        <div
          className="absolute inset-0 bg-black/90 backdrop-blur-md"
          onClick={() => setMenuOpen(false)}
        />

        <div className="relative h-full flex flex-col px-5 pt-24 pb-10 pointer-events-none">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMenuOpen(false)}
            className="absolute top-5 right-5 w-[40px] h-[40px] flex items-center justify-center pointer-events-auto"
          >
            <X className="w-[22px] h-[22px] text-white" strokeWidth={1.5} />
          </button>

          <div className="flex flex-col gap-8 pointer-events-auto">
            {NAV_ITEMS.map((item, i) => (
              <button
                key={item.num}
                type="button"
                onClick={() => setMenuOpen(false)}
                className={`flex items-baseline gap-3 text-left transition-all duration-500 ${
                  menuOpen
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-3'
                }`}
                style={{
                  transitionDelay: menuOpen ? `${150 + i * 75}ms` : '0ms',
                  transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
                }}
              >
                <span className="font-manrope text-[#C9A86A]/80 text-[14px]">
                  {item.num}
                </span>
                <span className="font-manrope text-white text-[28px] leading-[1.2] tracking-tight">
                  {item.label}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-auto pt-10 border-t border-white/10 pointer-events-auto">
            <div className="flex items-center gap-[10px] mb-3">
              <Globe className="w-[15px] h-[15px] text-white" strokeWidth={1.5} />
              <span className="font-manrope text-white text-[13px] leading-[15.6px]">
                SINGAPORE_HQ
              </span>
              <span className="font-manrope text-[#C9A86A] text-[13px] leading-[15.6px]">
                [ ACTIVE ]
              </span>
            </div>
            <div className="flex items-center gap-[8px]">
              <span className="font-manrope text-white text-[13px] leading-[15.6px]">
                ENTITY:
              </span>
              <span className="font-manrope bg-[#C9A86A] rounded-[3px] px-[5px] py-[2px] text-black text-[13px] leading-[15.6px]">
                HOLDINGS
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Shared Main Heading: glides smoothly from center splash to resting gutter */}
      <h1
        onClick={(e) => {
          if (!entered) {
            e.stopPropagation();
            triggerTransition(true);
          }
        }}
        className={`font-graphik font-normal leading-[1.05] md:leading-[1em] tracking-tight absolute z-10 anim-fade-in w-[calc(100%-40px)] max-w-[335px] sm:max-w-[420px] md:max-w-[554px] text-[40px] sm:text-[46px] md:text-[68px] transition-all duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          entered
            ? 'text-white top-[96px] sm:top-[140px] md:top-[178px] left-5 md:left-[35px] translate-x-0 translate-y-0 text-left'
            : 'text-white/90 hover:text-white cursor-pointer top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center'
        }`}
        style={{ animationDelay: '400ms' }}
      >
        Real Assets. Modular Scale.
        <span
          aria-hidden={entered}
          className={`block absolute left-0 right-0 top-full mt-6 text-center font-manrope text-[11px] leading-[14px] tracking-[0.22em] text-white/40 uppercase pointer-events-none transition-opacity duration-300 ${
            entered ? 'opacity-0' : 'opacity-100'
          }`}
          style={{ transitionDelay: entered ? '0ms' : '450ms' }}
        >
          SCROLL OR CLICK TO ENTER
        </span>
      </h1>

      {/* Mobile middle band: clean vertical stack of the 3 entities (< 768px) */}
      <div
        className={`md:hidden absolute left-5 right-5 top-[204px] sm:top-[245px] bottom-[calc(env(safe-area-inset-bottom)+14.5rem)] z-10 pointer-events-none flex flex-col justify-center gap-6 transition-opacity duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transitionDelay: entered ? '900ms' : '0ms' }}
        aria-hidden={!entered}
      >
        {MOBILE_ENTITIES.map((entity) => (
          <div
            key={entity.code}
            className="border-l border-[#C9A86A]/45 pl-3 py-[1px]"
            style={{ textShadow: '0 2px 14px rgba(0,0,0,0.95)' }}
          >
            <div className="font-manrope font-medium text-[#C9A86A] text-[11px] leading-[14px] tracking-[0.12em]">
              {entity.code}
            </div>
            <div className="font-manrope font-medium text-white/80 text-[12px] leading-[16px] mt-[2px]">
              {entity.desc}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom row */}
      <div
        className={`absolute z-10 bottom-0 left-5 right-5 md:left-[35px] md:right-[35px] pb-[calc(env(safe-area-inset-bottom)+1.5rem)] md:pb-[35px] flex flex-col-reverse gap-4 items-stretch md:flex-row md:items-end md:justify-between md:gap-0 transition-opacity duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          entered ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{ transitionDelay: entered ? '750ms' : '0ms' }}
      >
        <button
          type="button"
          className="bg-[#C9A86A] px-[16px] md:px-[20px] py-[10px] md:py-[12px] flex items-center justify-center md:justify-start gap-[10px] hover:bg-[#DCC08A] transition-colors font-manrope text-black text-[13px] leading-[15.6px] font-medium"
        >
          <span>&#10022;</span>
          <span className="uppercase">Explore Portfolio</span>
        </button>

        <div className="relative w-full md:max-w-[280px]">
          <span className="font-manrope text-black text-[13px] leading-[15.6px] bg-[#C9A86A] px-[6px] py-[2px] inline-block mb-[10px]">
            HOLDING STRUCTURE
          </span>

          <div className="relative p-4 md:p-[20px] bg-black/25 backdrop-blur-[2px] md:bg-transparent md:backdrop-blur-none">
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 280 168"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon
                points="0.5,0.5 279.5,0.5 279.5,167.5 30,167.5 0.5,137.5"
                fill="none"
                stroke="#C9A86A"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <p className="relative font-manrope text-white text-[13px] leading-[18px] mb-3 md:mb-[18px]">
              Connecting upstream physical resource trading and precision spatial
              fit-out under one disciplined Singapore umbrella.
            </p>
            <span className="relative font-manrope text-[#C9A86A] text-[13px] leading-[15.6px] cursor-pointer hover:underline">
              VIEW_GROUP_OVERVIEW
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default App;
