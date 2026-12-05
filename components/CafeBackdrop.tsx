"use client";

import { useState, type CSSProperties } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

/**
 * A moving cafe scene behind the cups: arched windows with sweeping light,
 * swinging pendant lamps, shelves, plants, a counter with steam, and drifting
 * bokeh. Pure SVG + CSS, tinted by the active colour world.
 */
export default function CafeBackdrop({
  progress,
  onVideo,
}: {
  progress: MotionValue<number>;
  onVideo?: (on: boolean) => void;
}) {
  // Real footage, when public/video/ has it. Until then the SVG scene shows.
  const [video, setVideo] = useState(false);
  // Slow parallax: the room slides a little less than the cups do.
  const far = useTransform(progress, (p) => `${-p * 2.5}vw`);
  const mid = useTransform(progress, (p) => `${-p * 5}vw`);

  return (
    <div aria-hidden className="cafe pointer-events-none absolute inset-0 overflow-hidden">
      <video
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
        style={{ opacity: video ? 1 : 0 }}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={() => {
          setVideo(true);
          onVideo?.(true);
        }}
        onError={() => {
          setVideo(false);
          onVideo?.(false);
        }}
      >
        <source src="/video/cafe-phone.mp4" type="video/mp4" media="(max-width: 767px)" />
        <source src="/video/cafe-desktop.mp4" type="video/mp4" />
      </video>
      {/* far layer: windows and light */}
      <motion.div className="absolute inset-y-0 -inset-x-[8vw]" style={{ x: far, display: video ? "none" : undefined }}>
        <svg className="h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="win" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff6dc" stopOpacity="0.55" />
              <stop offset="1" stopColor="#ffd9a0" stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff2cf" stopOpacity="0.28" />
              <stop offset="1" stopColor="#fff2cf" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[180, 600, 1020].map((x, i) => (
            <g key={x} transform={`translate(${x} 70)`}>
              <path d="M0 330V120a190 190 0 0 1 380 0v210z" fill="url(#win)" opacity="0.5" />
              <g className="outside" style={{ animationDelay: `${i * -6}s` }}>
                <circle cx="90" cy="260" r="22" fill="currentColor" opacity="0.1" />
                <rect x="72" y="278" width="36" height="52" rx="14" fill="currentColor" opacity="0.1" />
              </g>
              <path d="M0 330V120a190 190 0 0 1 380 0v210z" fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="7" />
              <path d="M190 -70V330M0 190H380M0 260H380" stroke="currentColor" strokeOpacity="0.22" strokeWidth="4" />
            </g>
          ))}
          <g className="beams">
            <path d="M120 60L560 900H280z" fill="url(#beam)" />
            <path d="M540 60L980 900H700z" fill="url(#beam)" />
            <path d="M960 60L1400 900H1120z" fill="url(#beam)" />
          </g>
        </svg>
      </motion.div>

      {/* mid layer: lamps, shelves, plants, counter */}
      <motion.div className="absolute inset-y-0 -inset-x-[8vw]" style={{ x: mid, display: video ? "none" : undefined }}>
        <svg className="h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          {/* pendant lamps */}
          {[330, 800, 1270].map((x, i) => (
            <g
              key={x}
              className="lamp"
              style={{ transformOrigin: `${x}px 0px`, animationDelay: `${i * -1.7}s`, animationDuration: `${5 + i}s` } as CSSProperties}
            >
              <line x1={x} y1="0" x2={x} y2={150 + (i % 2) * 40} stroke="currentColor" strokeOpacity="0.45" strokeWidth="3" />
              <path d={`M${x - 46} ${190 + (i % 2) * 40}a46 46 0 0 1 92 0z`} fill="currentColor" fillOpacity="0.55" />
              <circle cx={x} cy={196 + (i % 2) * 40} r="70" fill="#ffd9a0" className="lampglow" />
            </g>
          ))}
          {/* shelves, left and right */}
          <g fill="currentColor" fillOpacity="0.2">
            <rect x="40" y="430" width="260" height="8" rx="3" />
            <rect x="40" y="520" width="260" height="8" rx="3" />
            <rect x="60" y="388" width="26" height="42" rx="5" />
            <rect x="96" y="398" width="22" height="32" rx="5" />
            <path d="M150 430v-34h44v34z" />
            <path d="M210 430v-40h30v40z" />
            <rect x="62" y="478" width="40" height="42" rx="6" />
            <rect x="116" y="486" width="30" height="34" rx="6" />
            <rect x="160" y="470" width="44" height="50" rx="6" />
            <rect x="1300" y="430" width="260" height="8" rx="3" />
            <rect x="1300" y="520" width="260" height="8" rx="3" />
            <rect x="1320" y="392" width="40" height="38" rx="6" />
            <rect x="1376" y="400" width="26" height="30" rx="5" />
            <path d="M1430 430v-36h40v36z" />
            <rect x="1322" y="480" width="30" height="40" rx="6" />
            <rect x="1366" y="472" width="46" height="48" rx="6" />
          </g>
          {/* hanging plants, swaying */}
          {[
            { x: 1440, y: 60, s: 1 },
            { x: 120, y: 90, s: 0.85 },
          ].map((p) => (
            <g key={p.x} className="sway" style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
              <line x1={p.x} y1="0" x2={p.x} y2={p.y} stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" />
              <path d={`M${p.x - 34 * p.s} ${p.y}h${68 * p.s}l-8 34h${-52 * p.s}z`} fill="currentColor" fillOpacity="0.35" />
              {[-60, -35, -12, 14, 38, 62].map((dx, k) => (
                <path
                  key={k}
                  d={`M${p.x + dx * 0.3 * p.s} ${p.y + 30}q${dx * 0.5 * p.s} ${60 * p.s} ${dx * 0.35 * p.s} ${(110 + (k % 3) * 40) * p.s}`}
                  stroke="currentColor"
                  strokeOpacity="0.32"
                  strokeWidth="9"
                  strokeLinecap="round"
                  fill="none"
                />
              ))}
            </g>
          ))}
          {/* counter + espresso machine */}
          <g fill="currentColor" fillOpacity="0.12">
            <rect x="0" y="760" width="1600" height="140" />
            <rect x="1090" y="650" width="230" height="110" rx="10" />
            <rect x="1110" y="624" width="190" height="26" rx="8" />
            <rect x="1130" y="700" width="14" height="36" />
            <rect x="1250" y="700" width="14" height="36" />
            <rect x="300" y="690" width="52" height="70" rx="8" />
            <rect x="370" y="710" width="40" height="50" rx="6" />
          </g>
        </svg>
      </motion.div>

      {/* steam from the counter */}
      <div className="absolute bottom-[16%] left-[66%] h-40 w-24">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="steam" style={{ left: `${10 + i * 20}%`, animationDelay: `${i * -2.1}s` }} />
        ))}
      </div>

      {/* drifting bokeh: the street light outside */}
      {Array.from({ length: 14 }).map((_, i) => (
        <span
          key={i}
          className="bokeh"
          style={
            {
              left: `${(i * 37) % 100}%`,
              width: `${14 + ((i * 13) % 34)}px`,
              height: `${14 + ((i * 13) % 34)}px`,
              animationDuration: `${16 + ((i * 5) % 14)}s`,
              animationDelay: `${-i * 2.3}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
