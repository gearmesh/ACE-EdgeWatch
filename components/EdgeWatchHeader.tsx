/**
 * ACE EdgeWatch 2026 Visual Header Component
 *
 * Web implementation of EdgeWatchHeader featuring:
 * - Full-bleed architectural glass backdrop with perspective curtain-wall reflections,
 *   luminous diagonal cyan ledge highlight, and dimensional mounted AAA building crest.
 * - Tightly cropped, flush-left AAA Automobile Club of Southern California logo asset.
 * - Responsive proportions (878 x 342 reference) with compact phone layout (< 440px).
 * - Interactive glowing cyan ECG pulse waveform linked to the Vital Signs Matrix.
 */

import React, { useEffect, useRef, useState } from 'react';

export interface EdgeWatchHeaderProps {
  version?: string;
  onPulseClick?: () => void;
  className?: string;
}

const HEADER_BACKGROUND_SRC = '/assets/aistudio/header_background_57027e6f.png';
const HEADER_REFERENCE_SRC = '/assets/aistudio/header_reference_crop_3e5973cd.png';
const PULSE_LINE_SRC = '/assets/aistudio/pulse_line_3035f312.png';

const EdgeWatchHeader: React.FC<EdgeWatchHeaderProps> = ({
  version = 'v1.0',
  onPulseClick,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number>(() => {
    if (typeof window === 'undefined') return 512;
    return Math.min(window.innerWidth, 512);
  });

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const updateWidth = () => {
      const nextWidth = node.getBoundingClientRect().width;
      if (nextWidth > 0) {
        setMeasuredWidth((prev) => (Math.abs(nextWidth - prev) > 1 ? nextWidth : prev));
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const nextWidth = entry.contentRect.width;
          if (nextWidth > 0) {
            setMeasuredWidth((prev) => (Math.abs(nextWidth - prev) > 1 ? nextWidth : prev));
          }
        }
      });
      observer.observe(node);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const width = measuredWidth || 420;
  const compact = width < 440;
  const height = compact ? 186 : width * (342 / 878);
  const factor = Math.min(width / 878, 1.5);
  const inset = compact ? 18 : 38 * factor;

  const pulseWidth = compact ? width * 0.46 : width * 0.43;
  const pulseHeight = compact ? 53 : 105 * factor;
  const pulseBottom = compact ? 4 : 13 * factor;

  // Exact undistorted 170x195 crop of the photorealistic AAA glass facade from
  // header_reference_crop_3e5973cd.png (878x342), spanning x: 708..878, y: 70..265
  // (completely clear of the top categories text, "v1.0", and the pulse waveform).
  const facadePatchWidth = compact ? width * 0.27 : width * (170 / 878);
  const facadePatchHeight = facadePatchWidth * (195 / 170);
  const facadePatchTop = compact ? 22 : height * (70 / 342);

  const pulseImage = (
    <img
      src={PULSE_LINE_SRC}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="w-full h-full object-fill select-none pointer-events-none"
      style={{
        filter: 'drop-shadow(0 0 8px rgba(0, 200, 250, 0.85))',
      }}
    />
  );

  return (
    <header
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#051223] border-b border-sky-300/15 select-none ${className}`}
      style={{ height }}
    >
      {/* Uploaded Base Header Background */}
      <img
        src={HEADER_BACKGROUND_SRC}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover object-right-top pointer-events-none"
      />

      {/* Subtle atmospheric blue bloom behind the upper-right glass tower */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-[42%] h-full"
        style={{
          background:
            'radial-gradient(circle at 88% 36%, rgba(14, 132, 224, 0.26) 0%, rgba(10, 62, 130, 0.12) 45%, transparent 78%)',
        }}
      />

      {/* Real Photorealistic Upper-Right AAA Glass Facade (undistorted crop from uploaded reference) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 overflow-hidden"
        style={{
          top: facadePatchTop,
          width: facadePatchWidth,
          height: facadePatchHeight,
          maskImage:
            'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 14%, black 26%), linear-gradient(to bottom, transparent 0%, black 10%, black 86%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 14%, black 26%), linear-gradient(to bottom, transparent 0%, black 10%, black 86%, transparent 100%)',
          maskComposite: 'intersect',
          WebkitMaskComposite: 'source-in',
        }}
      >
        <img
          src={HEADER_REFERENCE_SRC}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute max-w-none select-none pointer-events-none"
          style={{
            left: '-416.47%',
            top: '-35.90%',
            width: '516.47%',
            height: '175.38%',
          }}
        />
      </div>

      {/* Subtle bottom edge blend into page canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#050F24]/90 to-transparent"
      />

      {/* Top Row: Categories */}
      <div
        className={`relative z-10 flex items-center ${compact ? 'justify-start' : 'justify-end'}`}
        style={{
          paddingLeft: inset,
          paddingRight: inset,
          paddingTop: compact ? 22 : 28 * factor,
        }}
      >
        <span
          className="font-semibold text-[#E7EDF8] whitespace-nowrap drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]"
          style={{
            fontSize: compact ? (width < 380 ? 10 : 11) : Math.max(9.5, 16 * factor),
            letterSpacing: compact ? (width < 380 ? 1.3 : 2) : Math.max(1.2, 2.2 * factor),
          }}
        >
          EUC&nbsp;&nbsp;•&nbsp;&nbsp;VDI&nbsp;&nbsp;•&nbsp;&nbsp;CLOUD&nbsp;&nbsp;•&nbsp;&nbsp;INTUNE
        </span>
      </div>

      {/* Brand Title + Version */}
      <div
        className="absolute z-10 flex items-baseline whitespace-nowrap"
        style={{
          left: inset,
          right: inset,
          top: compact ? 64 : height * 0.435,
        }}
      >
        <h1
          className="text-[#F6F7FB] font-light leading-none tracking-tight m-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
          style={{
            fontSize: compact ? Math.min(34, width * 0.075) : 55 * factor,
          }}
        >
          <span className="font-extrabold">ACE</span> EdgeWatch 2026
        </h1>
        <span
          className="text-[#00C8FA] font-bold leading-none shrink-0 drop-shadow-[0_0_8px_rgba(0,200,250,0.45)]"
          style={{
            fontSize: compact ? 13 : 22 * factor,
            marginLeft: compact ? 6 : 9 * factor,
          }}
        >
          {version}
        </span>
      </div>

      {/* Gold Accent Line */}
      <div
        aria-hidden="true"
        className="absolute z-10 rounded-full"
        style={{
          left: inset + (compact ? 0 : 12 * factor),
          top: compact ? 114 : height * 0.668,
          width: compact ? 100 : 168 * factor,
          height: compact ? 3 : Math.max(2.5, 4 * factor),
          background:
            'linear-gradient(90deg, #F8BF30 0%, #F8BF30 58%, rgba(248, 191, 48, 0) 100%)',
          boxShadow: '0 0 10px rgba(248, 191, 48, 0.35)',
        }}
      />

      {/* Tagline */}
      <p
        className="absolute z-10 text-[#EDF1F9] font-normal uppercase leading-none m-0 whitespace-nowrap drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]"
        style={{
          left: inset + (compact ? 0 : 12 * factor),
          top: compact ? 134 : height * 0.745,
          fontSize: compact ? (width < 380 ? 10 : 11.5) : Math.max(11.5, 22 * factor),
          letterSpacing: compact ? 2.0 : Math.max(2.6, 5.0 * factor),
        }}
      >
        CHECK THE CLOUD&rsquo;S PULSE
      </p>

      {/* Pulse Waveform (Interactive Vital Signs trigger when onPulseClick is provided) */}
      {onPulseClick ? (
        <button
          id="vital-signs-eye-trigger"
          type="button"
          onClick={onPulseClick}
          title="Open Vital Signs Matrix"
          aria-label="Open Vital Signs Matrix"
          className="absolute z-20 right-0 p-0 border-0 bg-transparent cursor-pointer transition-all duration-200 hover:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-l-lg"
          style={{
            width: pulseWidth,
            height: pulseHeight,
            bottom: pulseBottom,
          }}
        >
          {pulseImage}
        </button>
      ) : (
        <div
          className="absolute z-20 right-0 pointer-events-none"
          style={{
            width: pulseWidth,
            height: pulseHeight,
            bottom: pulseBottom,
          }}
        >
          {pulseImage}
        </div>
      )}
    </header>
  );
};

export default EdgeWatchHeader;
