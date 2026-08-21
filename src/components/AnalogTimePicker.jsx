import React, { useState, useEffect, useRef, useCallback } from "react";
import { Clock, X, Check, Sun, Moon } from "lucide-react";

/**
 * AnalogTimePicker Component
 * 
 * Provides an interactive analog clock dial to set hours, minutes, AM/PM, and target day (Today, Tomorrow, etc.)
 */
export default function AnalogTimePicker({
  value = "",
  onChange,
  label = "Delivery Deadline",
  placeholder = "Select deadline time...",
  required = false,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [dayPrefix, setDayPrefix] = useState("Today");
  const [customDate, setCustomDate] = useState("");
  const [hours, setHours] = useState(6);
  const [minutes, setMinutes] = useState(0);
  const [period, setPeriod] = useState("PM");
  const [mode, setMode] = useState("hours"); // 'hours' | 'minutes'
  const [isDragging, setIsDragging] = useState(false);

  const clockRef = useRef(null);
  const modalRef = useRef(null);

  // Parse incoming value string (e.g. "Today, 6:00 PM" or "Tomorrow, 09:30 AM" or "2026-08-22, 4:15 PM")
  useEffect(() => {
    if (!value) return;
    try {
      const parts = value.split(",");
      if (parts.length >= 2) {
        const prefix = parts[0].trim();
        if (prefix === "Today" || prefix === "Tomorrow" || prefix === "In 2 Days") {
          setDayPrefix(prefix);
        } else {
          setDayPrefix("Custom");
          setCustomDate(prefix);
        }

        const timePart = parts[1].trim(); // e.g. "6:00 PM"
        const [time, p] = timePart.split(" ");
        if (p) setPeriod(p.toUpperCase());
        if (time) {
          const [h, m] = time.split(":").map(Number);
          if (!isNaN(h) && h >= 1 && h <= 12) setHours(h);
          if (!isNaN(m) && m >= 0 && m <= 59) setMinutes(m);
        }
      }
    } catch {
      // ignore parse errors and keep defaults
    }
  }, [value]);

  // Format current state into deadline string
  const formatTimeString = useCallback(
    (h = hours, m = minutes, p = period, day = dayPrefix, cDate = customDate) => {
      const formattedMin = String(m).padStart(2, "0");
      const datePart = day === "Custom" && cDate ? cDate : day;
      return `${datePart}, ${h}:${formattedMin} ${p}`;
    },
    [hours, minutes, period, dayPrefix, customDate]
  );

  const handleConfirm = () => {
    const formatted = formatTimeString();
    if (onChange) onChange(formatted);
    setIsOpen(false);
  };

  const handleQuickPreset = (presetHours, presetMinutes, presetPeriod, presetDay = "Today") => {
    setHours(presetHours);
    setMinutes(presetMinutes);
    setPeriod(presetPeriod);
    setDayPrefix(presetDay);
    const formatted = formatTimeString(presetHours, presetMinutes, presetPeriod, presetDay);
    if (onChange) onChange(formatted);
  };

  // Close modal when clicking outside or pressing Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Calculate angle and value from mouse/touch position
  const calculateValueFromCoords = useCallback(
    (clientX, clientY) => {
      if (!clockRef.current) return;
      const rect = clockRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = clientX - centerX;
      const dy = clientY - centerY;

      // Angle in degrees from 12 o'clock clockwise
      let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      if (angle < 0) angle += 360;

      if (mode === "hours") {
        let selectedHour = Math.round(angle / 30) % 12;
        if (selectedHour === 0) selectedHour = 12;
        setHours(selectedHour);
      } else {
        let selectedMinute = Math.round(angle / 6) % 60;
        setMinutes(selectedMinute);
      }
    },
    [mode]
  );

  const handlePointerDown = (e) => {
    setIsDragging(true);
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX !== undefined && clientY !== undefined) {
      calculateValueFromCoords(clientX, clientY);
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX !== undefined && clientY !== undefined) {
      calculateValueFromCoords(clientX, clientY);
    }
  };

  const handlePointerUp = () => {
    if (isDragging) {
      setIsDragging(false);
      // Auto-advance to minutes mode when hour is picked
      if (mode === "hours") {
        setTimeout(() => setMode("minutes"), 120);
      }
    }
  };

  // Attach global pointer move & up for smooth dragging
  useEffect(() => {
    if (isDragging) {
      const onMouseMove = (e) => handlePointerMove(e);
      const onMouseUp = () => handlePointerUp();
      const onTouchMove = (e) => handlePointerMove(e);
      const onTouchEnd = () => handlePointerUp();

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
      window.addEventListener("touchmove", onTouchMove);
      window.addEventListener("touchend", onTouchEnd);

      return () => {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("touchend", onTouchEnd);
      };
    }
  }, [isDragging, mode, calculateValueFromCoords]);

  // Hand angle calculation
  const handAngle = mode === "hours" ? (hours % 12) * 30 : minutes * 6;

  // Preset hours positions around dial (1 to 12)
  const hourPositions = Array.from({ length: 12 }, (_, i) => {
    const num = i + 1;
    const angleRad = ((num * 30 - 90) * Math.PI) / 180;
    const radius = 84; // px from center
    const x = Math.cos(angleRad) * radius;
    const y = Math.sin(angleRad) * radius;
    return { num, x, y };
  });

  // Preset minute positions (multiples of 5: 00, 05, 10, 15... 55)
  const minutePositions = Array.from({ length: 12 }, (_, i) => {
    const num = i * 5;
    const angleRad = ((num * 6 - 90) * Math.PI) / 180;
    const radius = 84;
    const x = Math.cos(angleRad) * radius;
    const y = Math.sin(angleRad) * radius;
    return { num: String(num).padStart(2, "0"), val: num, x, y };
  });

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-xs font-medium text-text-muted">{label}</label>}

      {/* Input trigger with Clock Icon */}
      <div className="relative flex items-center">
        <input
          type="text"
          readOnly
          required={required}
          value={value}
          placeholder={placeholder}
          onClick={() => setIsOpen(true)}
          className="w-full cursor-pointer rounded-lg border border-border bg-surface-2 px-3 py-2 pr-10 text-sm text-text placeholder:text-text-faint focus:border-accent focus:outline-none transition-colors hover:border-accent/60"
        />
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="absolute right-2.5 flex h-7 w-7 items-center justify-center rounded-md text-text-muted hover:bg-surface-3 hover:text-accent transition-colors"
          title="Open Analog Clock"
        >
          <Clock size={16} className={value ? "text-accent" : ""} />
        </button>
      </div>

      {/* Clock Modal Popup */}
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div
            ref={modalRef}
            className="w-full max-w-[360px] rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden animate-rise-in text-text"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header / Digital Display */}
            <div className="bg-surface-2 border-b border-border p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-accent" />
                  <span className="font-display text-sm font-bold uppercase tracking-wider text-text">
                    Set Delivery Deadline
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-full p-1 text-text-muted hover:bg-surface-3 hover:text-text transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Day selection tabs */}
              <div className="flex items-center gap-1.5 mb-3">
                {["Today", "Tomorrow", "In 2 Days"].map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setDayPrefix(day)}
                    className={`flex-1 rounded-md px-2 py-1 text-xs font-semibold transition-all ${
                      dayPrefix === day
                        ? "bg-accent text-ink shadow-xs"
                        : "bg-surface text-text-muted hover:bg-surface-3 hover:text-text border border-border"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>

              {/* Digital Time & AM/PM Selector */}
              <div className="flex items-center justify-center gap-3">
                <div className="flex items-center font-mono text-3xl font-bold tracking-tight">
                  <button
                    type="button"
                    onClick={() => setMode("hours")}
                    className={`rounded-lg px-2.5 py-1 transition-all ${
                      mode === "hours"
                        ? "bg-accent text-ink shadow-glow"
                        : "bg-surface text-text hover:bg-surface-3 border border-border"
                    }`}
                  >
                    {String(hours).padStart(2, "0")}
                  </button>
                  <span className="px-1.5 text-text-muted animate-pulse">:</span>
                  <button
                    type="button"
                    onClick={() => setMode("minutes")}
                    className={`rounded-lg px-2.5 py-1 transition-all ${
                      mode === "minutes"
                        ? "bg-accent text-ink shadow-glow"
                        : "bg-surface text-text hover:bg-surface-3 border border-border"
                    }`}
                  >
                    {String(minutes).padStart(2, "0")}
                  </button>
                </div>

                {/* AM / PM Pills */}
                <div className="flex flex-col gap-1 font-mono text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setPeriod("AM")}
                    className={`flex items-center gap-1 rounded px-2 py-1 transition-colors ${
                      period === "AM"
                        ? "bg-accent text-ink"
                        : "bg-surface text-text-muted hover:text-text border border-border"
                    }`}
                  >
                    <Sun size={11} /> AM
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeriod("PM")}
                    className={`flex items-center gap-1 rounded px-2 py-1 transition-colors ${
                      period === "PM"
                        ? "bg-accent text-ink"
                        : "bg-surface text-text-muted hover:text-text border border-border"
                    }`}
                  >
                    <Moon size={11} /> PM
                  </button>
                </div>
              </div>
            </div>

            {/* Mode Switcher Banner */}
            <div className="flex items-center justify-between px-5 py-2 text-xs font-semibold bg-surface-3/50 text-text-muted border-b border-border/60">
              <span>Selecting: <strong className="text-accent uppercase">{mode}</strong></span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode("hours")}
                  className={`text-[11px] hover:underline ${mode === "hours" ? "text-accent font-bold" : "text-text-faint"}`}
                >
                  Hours Dial
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setMode("minutes")}
                  className={`text-[11px] hover:underline ${mode === "minutes" ? "text-accent font-bold" : "text-text-faint"}`}
                >
                  Minutes Dial
                </button>
              </div>
            </div>

            {/* Analog Clock Face Body */}
            <div className="flex justify-center p-5 select-none">
              <div
                ref={clockRef}
                onMouseDown={handlePointerDown}
                onTouchStart={handlePointerDown}
                className="relative h-56 w-56 cursor-pointer rounded-full border-2 border-border bg-surface-2 shadow-inner transition-transform active:scale-[0.99]"
              >
                {/* Center Pivot Dot */}
                <div className="absolute top-1/2 left-1/2 z-20 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-xs" />

                {/* Clock Hand with Pointer Disc */}
                <div
                  className="pointer-events-none absolute top-1/2 left-1/2 z-10 origin-bottom -translate-x-1/2 transition-transform duration-100 ease-out"
                  style={{
                    height: "84px",
                    width: "2px",
                    bottom: "50%",
                    transform: `rotate(${handAngle}deg)`,
                    transformOrigin: "50% 100%",
                  }}
                >
                  <div className="h-full w-full bg-accent" />
                  {/* Glowing Disc at Hand Tip */}
                  <div className="absolute -top-3.5 left-1/2 h-7 w-7 -translate-x-1/2 rounded-full bg-accent text-ink font-mono font-bold text-xs flex items-center justify-center shadow-glow">
                    {mode === "hours" ? hours : String(minutes).padStart(2, "0")}
                  </div>
                </div>

                {/* Dial Numbers: Hours */}
                {mode === "hours" &&
                  hourPositions.map(({ num, x, y }) => {
                    const isSelected = hours === num;
                    return (
                      <div
                        key={num}
                        onClick={(e) => {
                          e.stopPropagation();
                          setHours(num);
                          setTimeout(() => setMode("minutes"), 120);
                        }}
                        className={`absolute top-1/2 left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono text-xs font-semibold transition-all ${
                          isSelected
                            ? "text-ink font-bold"
                            : "text-text hover:bg-surface-3 hover:scale-110"
                        }`}
                        style={{
                          transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                        }}
                      >
                        {num}
                      </div>
                    );
                  })}

                {/* Dial Numbers: Minutes (Multiples of 5) */}
                {mode === "minutes" &&
                  minutePositions.map(({ num, val, x, y }) => {
                    const isSelected = minutes === val;
                    return (
                      <div
                        key={num}
                        onClick={(e) => {
                          e.stopPropagation();
                          setMinutes(val);
                        }}
                        className={`absolute top-1/2 left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono text-[11px] font-semibold transition-all ${
                          isSelected
                            ? "text-ink font-bold"
                            : "text-text-muted hover:bg-surface-3 hover:text-text hover:scale-110"
                        }`}
                        style={{
                          transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                        }}
                      >
                        {num}
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Quick Presets Shortcuts */}
            <div className="border-t border-border bg-surface-2/40 px-4 py-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-text-faint block mb-1.5">
                Quick Dispatch Presets
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickPreset(9, 0, "AM", "Today")}
                  className="rounded border border-border/80 bg-surface px-2 py-0.5 font-mono text-[10.5px] text-text hover:border-accent hover:text-accent transition-colors"
                >
                  Today 9:00 AM
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset(2, 30, "PM", "Today")}
                  className="rounded border border-border/80 bg-surface px-2 py-0.5 font-mono text-[10.5px] text-text hover:border-accent hover:text-accent transition-colors"
                >
                  Today 2:30 PM
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset(6, 0, "PM", "Today")}
                  className="rounded border border-border/80 bg-surface px-2 py-0.5 font-mono text-[10.5px] text-text hover:border-accent hover:text-accent transition-colors"
                >
                  Today 6:00 PM
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset(10, 0, "AM", "Tomorrow")}
                  className="rounded border border-border/80 bg-surface px-2 py-0.5 font-mono text-[10.5px] text-text hover:border-accent hover:text-accent transition-colors"
                >
                  Tomorrow 10:00 AM
                </button>
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="flex items-center justify-between gap-3 border-t border-border bg-surface p-3.5">
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  let h = now.getHours();
                  const p = h >= 12 ? "PM" : "AM";
                  h = h % 12 || 12;
                  const m = now.getMinutes();
                  setHours(h);
                  setMinutes(m);
                  setPeriod(p);
                  setDayPrefix("Today");
                }}
                className="text-xs font-semibold text-text-muted hover:text-text hover:underline"
              >
                Set to Now
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-text hover:bg-surface-2 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="flex items-center gap-1 rounded-lg bg-accent px-4 py-1.5 text-xs font-bold text-ink hover:bg-accent/90 shadow-glow transition-colors"
                >
                  <Check size={14} /> Set Deadline
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
