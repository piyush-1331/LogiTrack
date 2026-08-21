import React, { useState } from "react";

/**
 * MovingTruckFooter Component
 * 
 * Renders a stylized logistics highway track at the bottom of the screen with a 
 * miniature animated LogiTrack container truck cruising smoothly from left to right,
 * complete with rotating wheels, headlight glow, exhaust particles, and interactive honk.
 */
export default function MovingTruckFooter() {
  const [honked, setHonked] = useState(false);
  const [speedBoost, setSpeedBoost] = useState(false);

  const handleTruckClick = () => {
    setHonked(true);
    setSpeedBoost(true);
    setTimeout(() => setHonked(false), 2000);
    setTimeout(() => setSpeedBoost(false), 3000);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none select-none">
      {/* Highway Strip */}
      <div className="relative h-7 w-full overflow-hidden border-t border-border/80 bg-surface-2/90 backdrop-blur-xs flex items-center shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        {/* Animated Dashed Lane Center Line */}
        <div className="absolute inset-0 flex items-center">
          <div className="highway-strip-lines w-full h-[2px]" />
        </div>

        {/* Moving Truck Entity */}
        <div
          className={`absolute flex items-center pointer-events-auto cursor-pointer transition-transform ${
            speedBoost ? "truck-drive-fast" : "truck-drive-normal"
          }`}
          onClick={handleTruckClick}
          title="Click to honk! 🚚💨"
        >
          {/* Honk Speech Bubble */}
          {honked && (
            <div className="absolute -top-7 left-2 flex items-center gap-1 rounded bg-accent px-2 py-0.5 font-mono text-[10px] font-bold text-ink shadow-glow animate-bounce whitespace-nowrap">
              <span>BEEP BEEP! 💨</span>
            </div>
          )}

          {/* SVG Truck Graphic */}
          <div className="relative flex items-center filter drop-shadow-md">
            {/* Tiny Exhaust Smoke Puffs behind truck */}
            <div className="absolute -left-3 top-1.5 flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-text-faint/40 animate-ping" />
              <span className="h-1 w-1 rounded-full bg-text-faint/30 animate-pulse" />
            </div>

            {/* Container Body & Cab */}
            <svg
              width="68"
              height="22"
              viewBox="0 0 68 22"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="overflow-visible"
            >
              {/* Headlight Beam */}
              <polygon
                points="66,8 92,3 92,19 66,16"
                fill="url(#headlightGradient)"
                opacity="0.5"
              />

              <defs>
                <linearGradient id="headlightGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffb020" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ffb020" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="truckBodyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#d97706" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>
                <linearGradient id="cabGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#252a2c" />
                  <stop offset="100%" stopColor="#15181a" />
                </linearGradient>
              </defs>

              {/* Main Cargo Container (LogiTrack Box) */}
              <rect
                x="2"
                y="3"
                width="38"
                height="13"
                rx="1.5"
                fill="url(#truckBodyGradient)"
                stroke="#78350f"
                strokeWidth="0.8"
              />

              {/* Container Vertical Ribs */}
              <line x1="10" y1="4" x2="10" y2="15" stroke="#fbbf24" strokeWidth="0.75" strokeOpacity="0.6" />
              <line x1="18" y1="4" x2="18" y2="15" stroke="#fbbf24" strokeWidth="0.75" strokeOpacity="0.6" />
              <line x1="26" y1="4" x2="26" y2="15" stroke="#fbbf24" strokeWidth="0.75" strokeOpacity="0.6" />
              <line x1="34" y1="4" x2="34" y2="15" stroke="#fbbf24" strokeWidth="0.75" strokeOpacity="0.6" />

              {/* Container Logo Mark "LT" */}
              <text
                x="19"
                y="11.5"
                fill="#ffffff"
                fontSize="5.5"
                fontWeight="900"
                fontFamily="sans-serif"
                textAnchor="middle"
                opacity="0.9"
              >
                LOGITRACK
              </text>

              {/* Hitch Connector */}
              <rect x="40" y="11" width="3" height="3" fill="#64748b" />

              {/* Front Cabin */}
              <path
                d="M43 6C43 4.89543 43.8954 4 45 4H56C58.5 4 62 7.5 63.5 10.5L65.5 13C65.8 13.5 66 14 66 14.5V16H43V6Z"
                fill="url(#cabGradient)"
                stroke="#334155"
                strokeWidth="0.8"
              />

              {/* Cabin Windshield */}
              <path
                d="M55 5.5H48V10H60L57 6.5C56.5 5.8 55.8 5.5 55 5.5Z"
                fill="#38bdf8"
                opacity="0.85"
              />

              {/* Front Headlight */}
              <rect x="64.5" y="12" width="2" height="3" rx="0.5" fill="#fef08a" />

              {/* Mudguards / Chassis Base */}
              <rect x="2" y="15" width="63" height="1.8" fill="#1e293b" />

              {/* Left Back Wheels */}
              <g className="wheel-rotate">
                <circle cx="8" cy="17" r="3.2" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />
                <circle cx="8" cy="17" r="1.2" fill="#e2e8f0" />
                <line x1="8" y1="14.5" x2="8" y2="19.5" stroke="#64748b" strokeWidth="0.5" />
                <line x1="5.5" y1="17" x2="10.5" y2="17" stroke="#64748b" strokeWidth="0.5" />
              </g>
              <g className="wheel-rotate">
                <circle cx="16" cy="17" r="3.2" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />
                <circle cx="16" cy="17" r="1.2" fill="#e2e8f0" />
                <line x1="16" y1="14.5" x2="16" y2="19.5" stroke="#64748b" strokeWidth="0.5" />
                <line x1="13.5" y1="17" x2="18.5" y2="17" stroke="#64748b" strokeWidth="0.5" />
              </g>

              {/* Middle Wheel */}
              <g className="wheel-rotate">
                <circle cx="34" cy="17" r="3.2" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />
                <circle cx="34" cy="17" r="1.2" fill="#e2e8f0" />
                <line x1="34" y1="14.5" x2="34" y2="19.5" stroke="#64748b" strokeWidth="0.5" />
                <line x1="31.5" y1="17" x2="36.5" y2="17" stroke="#64748b" strokeWidth="0.5" />
              </g>

              {/* Front Cabin Wheel */}
              <g className="wheel-rotate">
                <circle cx="56" cy="17" r="3.2" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />
                <circle cx="56" cy="17" r="1.2" fill="#e2e8f0" />
                <line x1="56" y1="14.5" x2="56" y2="19.5" stroke="#64748b" strokeWidth="0.5" />
                <line x1="53.5" y1="17" x2="58.5" y2="17" stroke="#64748b" strokeWidth="0.5" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
