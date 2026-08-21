import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Play, Pause, FastForward, Sun, Moon } from "lucide-react";

const TILE_URLS = {
  light: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
  dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
};

// Destination coordinates for each route (from dummyData routes)
const DESTINATIONS = {
  "T-101": { lat: 23.0225, lng: 72.5714 }, // Ahmedabad
  "T-102": { lat: 18.5204, lng: 73.8567 }, // Pune
  "T-103": null,                             // idle — no movement
  "T-104": { lat: 20.0059, lng: 73.7898 }, // Nashik
  "T-105": { lat: 22.3039, lng: 70.8022 }, // Rajkot
  "T-106": null,                             // idle — no movement
};

function makeTruckIcon(v) {
  const colors = {
    moving: { bg: "linear-gradient(135deg,#15803d,#22c55e)", border: "#4ade80", anim: "gps-ping-moving" },
    delayed: { bg: "linear-gradient(135deg,#c2410c,#f97316)", border: "#fb923c", anim: "gps-ping-delayed" },
    idle: { bg: "linear-gradient(135deg,#374151,#6b7280)", border: "#9ca3af", anim: "" },
  };
  const c = colors[v.status] || colors.idle;
  const animStyle = c.anim ? `animation:${c.anim} 1.8s cubic-bezier(0.4,0,0.6,1) infinite;` : "";

  return L.divIcon({
    className: "",
    iconSize: [62, 76],
    iconAnchor: [31, 31],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
        <div style="
          width:52px;height:52px;
          border-radius:50% 50% 50% 8px;
          background:${c.bg};
          border:3px solid ${c.border};
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 6px 20px rgba(0,0,0,0.55);
          ${animStyle}
        ">
          <!-- Truck SVG -->
          <svg width="27" height="27" viewBox="0 0 24 24"
               fill="white" stroke="rgba(255,255,255,0.5)"
               stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="1" y="3" width="15" height="13" rx="1"/>
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
            <circle cx="5.5" cy="18.5" r="2.5"/>
            <circle cx="18.5" cy="18.5" r="2.5"/>
          </svg>
        </div>
        <div style="
          margin-top:4px;
          background:rgba(0,0,0,0.82);
          color:${c.border};
          font:700 10px/1 monospace;
          letter-spacing:0.5px;
          padding:2px 7px;
          border-radius:8px;
          border:1px solid ${c.border}44;
          white-space:nowrap;
        ">${v.id}</div>
      </div>
    `,
  });
}

function buildPopup(v, lat, lng) {
  const statusColor = v.status === "moving" ? "#34d399" : v.status === "delayed" ? "#fb923c" : "#94a3b8";
  const statusBg = v.status === "moving" ? "#064e3b" : v.status === "delayed" ? "#7c2d12" : "#1e293b";
  return `
    <div style="font-family:sans-serif;padding:8px;min-width:210px;">
      <div style="display:flex;justify-content:space-between;align-items:center;
                  border-bottom:1px solid #334155;padding-bottom:7px;margin-bottom:7px;">
        <strong style="font-size:15px;font-family:monospace;color:#38bdf8;">🚚 ${v.id}</strong>
        <span style="font-size:10px;font-weight:700;text-transform:uppercase;
                     padding:2px 8px;border-radius:10px;
                     background:${statusBg};color:${statusColor};">${v.status}</span>
      </div>
      <div style="font-size:12px;color:#cbd5e1;display:flex;flex-direction:column;gap:5px;">
        <div>👤 <b>Driver:</b> ${v.driver}</div>
        <div>🛣️ <b>Route:</b> ${v.route}</div>
        <div>⏱️ <b>ETA:</b> ${v.eta}</div>
        <div>📦 <b>Load:</b> ${v.load}%</div>
        <div style="font-size:10px;font-family:monospace;color:#38bdf8;
                    margin-top:4px;background:#0f172a;padding:3px 7px;border-radius:5px;">
          📍 ${lat.toFixed(4)}, ${lng.toFixed(4)}
        </div>
      </div>
    </div>
  `;
}

export default function LiveMap({ vehicles = [], selectedVehicle = null, height = "400px" }) {
  const mapRef = useRef(null);
  const mapObj = useRef(null);
  const markersRef = useRef({});
  const posRef = useRef({});   // { id: { lat, lng } }
  const animRef = useRef(null);

  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [mapTheme, setMapTheme] = useState("light");
  const tileLayerRef = useRef(null);
  const themeInitiated = useRef(false); // skip first mount for theme effect

  // Exclude 1 truck (T-103) from map coordinates display
  const visibleVehicles = vehicles.filter(v => v.id !== "T-103");

  // ── 1. Init map once ──────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || mapObj.current) return;

    const map = L.map(mapRef.current, {
      center: [21.3, 72.8],
      zoom: 7,
      zoomControl: false,
      attributionControl: false,
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);
    const tile = L.tileLayer(TILE_URLS.light, {
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);
    tileLayerRef.current = tile;

    mapObj.current = map;

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      map.remove();
      mapObj.current = null;
    };
    // ── Init only once ────────────────────────────────────────────────
  }, []);

  // ── Swap tile layer when theme changes (skip initial mount) ──────
  useEffect(() => {
    if (!themeInitiated.current) {
      themeInitiated.current = true;
      return; // skip first run — init effect already added the tile
    }
    const map = mapObj.current;
    if (!map || !tileLayerRef.current) return;
    tileLayerRef.current.remove();
    tileLayerRef.current = L.tileLayer(TILE_URLS[mapTheme], {
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);
    // Re-add all markers so they sit above the new tile layer
    Object.values(markersRef.current).forEach(({ marker }) => {
      marker.remove();
      marker.addTo(map);
    });
  }, [mapTheme]);

  // ── 2. Sync markers when vehicles load ────────────────────────────
  useEffect(() => {
    const map = mapObj.current;
    if (!map || !visibleVehicles.length) return;

    visibleVehicles.forEach((v) => {
      // Seed initial position from database lat/lng
      if (!posRef.current[v.id]) {
        posRef.current[v.id] = { lat: v.lat, lng: v.lng };
      }

      if (!markersRef.current[v.id]) {
        const pos = posRef.current[v.id];
        const marker = L.marker([pos.lat, pos.lng], { icon: makeTruckIcon(v) }).addTo(map);
        marker.bindPopup(buildPopup(v, pos.lat, pos.lng));
        markersRef.current[v.id] = { marker, vehicle: v };
      }
    });
  }, [visibleVehicles]);

  // ── 3. Live 5-second GPS Telemetry update ─────────────────────────
  useEffect(() => {
    if (!playing || !visibleVehicles.length) return;

    const interval = setInterval(() => {
      visibleVehicles.forEach((v) => {
        const dest = DESTINATIONS[v.id];
        if (!dest || v.status === "idle") return; // idle trucks stay put

        const pos = posRef.current[v.id];
        if (!pos) return;

        // Move a chunk of the distance towards the destination every 5 seconds
        const dLat = dest.lat - pos.lat;
        const dLng = dest.lng - pos.lng;
        const dist = Math.sqrt(dLat * dLat + dLng * dLng);

        if (dist < 0.015) {
          // Reached destination → bounce back to origin
          pos.lat = v.lat;
          pos.lng = v.lng;
        } else {
          // Travel a fraction of the remaining distance scaled by speed
          const stepFactor = 0.05 * speed;
          pos.lat += dLat * stepFactor;
          pos.lng += dLng * stepFactor;
        }

        // Update marker position + popup content
        const entry = markersRef.current[v.id];
        if (entry) {
          entry.marker.setLatLng([pos.lat, pos.lng]);
          if (entry.marker.isPopupOpen()) {
            entry.marker.getPopup().setContent(buildPopup(v, pos.lat, pos.lng));
          }
        }
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [playing, speed, visibleVehicles]);

  // ── 4. Focus map when a vehicle is selected ───────────────────────
  useEffect(() => {
    if (!selectedVehicle || !mapObj.current) return;
    const pos = posRef.current[selectedVehicle.id];
    if (!pos) return;

    mapObj.current.flyTo([pos.lat, pos.lng], 10, { duration: 1.2 });

    const entry = markersRef.current[selectedVehicle.id];
    if (entry) setTimeout(() => entry.marker.openPopup(), 1300);
  }, [selectedVehicle]);

  return (
    <div className="relative w-full overflow-hidden rounded-lg border border-border">
      {/* Control bar */}
      <div className={`absolute left-3 top-3 z-[1000] flex items-center gap-2 rounded-lg px-3 py-2 shadow-xl backdrop-blur-md ${mapTheme === 'dark'
          ? 'border border-slate-700 bg-slate-900/90'
          : 'border border-slate-300 bg-white/90'
        }`}>
        <button
          onClick={() => setPlaying((p) => !p)}
          className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${playing
              ? "bg-amber-500/20 text-amber-600 hover:bg-amber-500/30"
              : "bg-emerald-500/20 text-emerald-600 hover:bg-emerald-500/30"
            }`}
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
          {playing ? "Pause" : "Resume"}
        </button>

        <button
          onClick={() => setSpeed((s) => (s === 1 ? 3 : s === 3 ? 8 : 1))}
          className={`flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-xs transition ${mapTheme === 'dark'
              ? 'border-slate-700 bg-slate-800 text-slate-300 hover:text-white'
              : 'border-slate-300 bg-slate-100 text-slate-600 hover:text-slate-900'
            }`}
        >
          <FastForward size={13} />
          {speed}x
        </button>

        <div className={`h-4 w-px mx-0.5 ${mapTheme === 'dark' ? 'bg-slate-700' : 'bg-slate-300'}`} />

        {/* Light / Dark toggle */}
        <button
          onClick={() => setMapTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          title={mapTheme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${mapTheme === 'dark'
              ? 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30'
              : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
        >
          {mapTheme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
          {mapTheme === 'light' ? 'Dark' : 'Light'}
        </button>
      </div>

      {/* Live badge */}
      <div className={`absolute right-3 top-3 z-[1000] flex items-center gap-2 rounded-lg px-3 py-1.5 shadow-xl backdrop-blur-md ${mapTheme === 'dark'
          ? 'border border-slate-700 bg-slate-900/90'
          : 'border border-slate-300 bg-white/90'
        }`}>
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
        <span className="font-mono text-xs font-bold text-emerald-600">GPS TELEMETRY LIVE</span>
      </div>

      {/* Map canvas */}
      <div ref={mapRef} style={{ height }} className="w-full" />
    </div>
  );
}
